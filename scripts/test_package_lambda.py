"""Independent acceptance checks for the verified artifact and lock selection."""
import hashlib
import json
import subprocess
import tomllib
import unittest
import zipfile
from unittest.mock import patch

import package_lambda as package


class PackageTests(unittest.TestCase):
    def test_reject_wrong_hash_or_missing_wheel(self):
        for change in ("hash", "wheels"):
            lock = tomllib.loads((package.BACKEND / "uv.lock").read_text("utf8"))
            core = next(p for p in lock["package"] if p["name"] == "pydantic-core")
            if change == "hash":
                for wheel in core["wheels"]:
                    wheel["hash"] = "sha256:" + "0" * 64
            else:
                core["wheels"] = []
            with patch.object(package.tomllib, "loads", return_value=lock):
                with self.assertRaises(ValueError):
                    package.select()

    def test_archive(self):
        manifest = json.loads((package.OUTPUT / "manifest.json").read_text("utf8"))
        path = package.OUTPUT / "lambda.zip"
        self.assertEqual(hashlib.sha256(path.read_bytes()).hexdigest(), manifest["sha256"])
        self.assertEqual(len(manifest["pins"]), 19)
        with zipfile.ZipFile(path) as archive:
            names = archive.namelist()
            self.assertEqual(names, sorted(set(names)))
            tracked = subprocess.check_output(["git", "ls-files", "."], text=True,
                                              cwd=package.BACKEND / "src").splitlines()
            self.assertIn("main.py", names)
            self.assertIn(package.FIXTURE, names)
            for name in tracked:
                self.assertEqual(archive.read(name), (package.BACKEND / "src" / name).read_bytes())
            for name in names:
                self.assertFalse(name.startswith(("src/", "bin/", ".venv/", "pytest", "uvicorn",
                                                  "httpx", "tests/", "tzdata", "scripts/")), name)
                self.assertFalse(name.lower().endswith((".exe", ".dll", ".pyd", ".pyc")), name)
                self.assertNotIn("..", name.split("/"))
            binaries = [n for n in names if n.endswith(".so")]
            self.assertEqual(binaries, ["pydantic_core/_pydantic_core.cpython-313-aarch64-linux-gnu.so"])
            self.assertEqual(archive.read(binaries[0])[18:20], b"\xb7\x00")


if __name__ == "__main__":
    unittest.main()
