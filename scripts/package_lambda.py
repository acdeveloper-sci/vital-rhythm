"""Build twice from verified wheels. Never import the foreign runtime."""
import ast
import base64
import csv
import hashlib
import io
import json
import re
import subprocess
import sys
import tempfile
import tomllib
import zipfile
from importlib.metadata import distributions
from pathlib import Path

from packaging.requirements import Requirement
from packaging.utils import canonicalize_name, parse_wheel_filename

ROOT = Path(__file__).resolve().parents[1]
BACKEND = ROOT / "backend"
OUTPUT = ROOT / ".scratch" / "lambda"
TARGET = {"sys_platform": "linux", "platform_machine": "aarch64", "os_name": "posix",
          "platform_system": "Linux", "python_version": "3.13", "extra": ""}
FIXTURE = "domain/scenarios.v1.json"


def check(ok, message):
    if not ok:
        raise ValueError(message)


def digest(data):
    return hashlib.sha256(data).hexdigest()


def select():
    export = subprocess.check_output(
        ["uv", "export", "--locked", "--no-cache", "--offline", "--no-dev", "--no-emit-project",
         "--no-header", "--no-annotate"], cwd=BACKEND, text=True)
    lock = tomllib.loads((BACKEND / "uv.lock").read_text("utf8"))
    packages = {item["name"]: item for item in lock["package"]}
    selected = {}
    for line in export.replace("\\\n", " ").splitlines():
        if not line.strip():
            continue
        spec, *hashes = line.split("--hash=")
        req = Requirement(spec.strip())
        if req.marker and not req.marker.evaluate(TARGET):
            continue
        name = canonicalize_name(req.name)
        item = packages[name]
        version = item["version"]
        check(str(req.specifier) == "==" + version, name)
        wheels = []
        for wheel in item["wheels"]:
            filename = wheel["url"].split("/")[-1]
            dist, ver, _, tags = parse_wheel_filename(filename)
            if dist != name or str(ver) != version:
                continue
            if any(str(tag) in ("py3-none-any", "cp313-cp313-manylinux2014_aarch64",
                                 "cp313-cp313-manylinux_2_17_aarch64") for tag in tags):
                wheels.append(wheel)
        check(len(wheels) == 1, "Ambiguous or unsupported wheel " + name)
        wheel = wheels[0]
        check(wheel["url"].startswith("https://files.pythonhosted.org/") and
              wheel["hash"] in {h.strip() for h in hashes} and
              re.fullmatch("sha256:[a-f0-9]{64}", wheel["hash"]), name)
        selected[name] = (version, wheel["hash"])
    check(len(selected) == 19, "Review changed production lock")
    return selected


def verify(stage, pins):
    installed = {canonicalize_name(d.name): d for d in distributions(path=[str(stage)])}
    check({n: d.version for n, d in installed.items()} == {n: p[0] for n, p in pins.items()},
          "Unexpected installed distribution")
    todo = list(tomllib.loads((BACKEND / "pyproject.toml").read_text())["project"]["dependencies"])
    reached = set()
    while todo:
        req = Requirement(todo.pop())
        if req.marker and not req.marker.evaluate(TARGET):
            continue
        name = canonicalize_name(req.name)
        check(not req.extras and installed[name].version in req.specifier, str(req))
        if name not in reached:
            reached.add(name)
            todo.extend(installed[name].requires or [])
    check(reached == set(pins), "Incorrect dependency closure")
    files = {}
    native = []
    launchers = set()
    for record in stage.glob("*.dist-info/RECORD"):
        rows = []
        with record.open(encoding="utf8", newline="") as stream:
            for path, signature, size in csv.reader(stream):
                file = stage / path
                check(file.resolve().is_relative_to(stage.resolve()) and not file.is_symlink(), path)
                data = file.read_bytes()
                if file != record:
                    encoded = base64.urlsafe_b64encode(hashlib.sha256(data).digest()).decode().rstrip("=")
                    check(signature == "sha256=" + encoded and int(size) == len(data), path)
                # uv creates host-side console wrappers even for a foreign target.
                if path in {"bin/fastapi", "bin/fastapi.exe", "bin/idna", "bin/idna.exe", "bin/jp.py"}:
                    launchers.add(path)
                    continue
                check(not path.lower().startswith(("bin/", "scripts/")) and path not in files
                      and not path.lower().endswith((".pyc", ".pyd", ".dll", ".exe"))
                      and not data.startswith(b"MZ"), path)
                if data.startswith(b"\x7fELF") or path.endswith(".so"):
                    check(data[:6] == b"\x7fELF\x02\x01" and data[18:20] == b"\xb7\x00"
                          and path.endswith(".cpython-313-aarch64-linux-gnu.so"), path)
                    native.append(path)
                files[path] = data
                rows.append((path, signature, size))
        # RECORD has no self hash. Make its row order deterministic.
        out = io.StringIO()
        csv.writer(out, lineterminator="\n").writerows(sorted(rows))
        files[record.relative_to(stage).as_posix()] = out.getvalue().encode()
    check(len(native) == 1 and native[0].startswith("pydantic_core/"), "Missing native core")
    extra = {p.relative_to(stage).as_posix() for p in stage.rglob("*") if p.is_file()} - files.keys() - launchers
    if (stage / ".lock").is_file() and (stage / ".lock").stat().st_size == 0:
        extra.discard(".lock")
    check(not extra, f"Untracked installed files: {sorted(extra)[:5]}")
    print("Verified native", native[0])
    return files


def build(folder, pins):
    stage = folder / "stage"
    req = folder / "requirements.txt"
    req.write_text("".join(f"{n}=={v} --hash={h}\n" for n, (v, h) in pins.items()), "utf8")
    subprocess.run(["uv", "pip", "install", "--target", stage, "--python-version", "3.13",
                    "--python-platform", "aarch64-manylinux2014", "--only-binary", ":all:",
                    "--require-hashes", "--no-deps", "--no-config", "--cache-dir", OUTPUT / "cache", "--link-mode", "hardlink", "-r", req],
                   check=True, cwd=BACKEND)
    files = verify(stage, pins)
    src = BACKEND / "src"
    tracked = subprocess.check_output(["git", "ls-files", "."], cwd=src, text=True).splitlines()
    for path in tracked:
        check(path not in files and (path.endswith(".py") or path == FIXTURE), path)
        files[path] = (src / path).read_bytes()
    check(json.loads(files[FIXTURE]), "Missing scenarios")
    check(any(ast.unparse(node) == "handler = Mangum(app)" for node in
              ast.parse(files["main.py"]).body), "Unexpected handler")
    archive = folder / "lambda.zip"
    with zipfile.ZipFile(archive, "x") as z:
        for path, data in sorted(files.items()):
            info = zipfile.ZipInfo(path)
            info.create_system = 3
            info.external_attr = 0o100644 << 16
            z.writestr(info, data, compress_type=zipfile.ZIP_DEFLATED, compresslevel=9)
    with zipfile.ZipFile(archive) as z:
        check(z.namelist() == sorted(files) and all(z.read(n) == b for n,b in files.items()), "ZIP")
    size = sum(map(len, files.values()))
    data = archive.read_bytes()
    check(size < 250 * 1024**2 and len(data) < 50 * 1024**2, "Package too large")
    print(len(pins), "pins", len(files), "files", len(data), "compressed", size, "expanded", digest(data))
    return data


if __name__ == "__main__":
    check(sys.version_info[:2] == (3, 13), "Python 3.13 required")
    OUTPUT.mkdir(parents=True, exist_ok=True)
    pins = select()
    with tempfile.TemporaryDirectory(dir=OUTPUT) as first, tempfile.TemporaryDirectory(dir=OUTPUT) as second:
        a = build(Path(first), pins)
        b = build(Path(second), pins)
        check(a == b, "Non-reproducible ZIP")
        (OUTPUT / "lambda.zip").write_bytes(a)
        (OUTPUT / "manifest.json").write_text(json.dumps(
            dict(sha256=digest(a), lock=digest((BACKEND / "uv.lock").read_bytes()), pins=pins),
            indent=2, sort_keys=True), "utf8")
