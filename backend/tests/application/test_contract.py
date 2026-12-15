"""F00-TC07. Compare independent FastAPI schemas with the approved consumer contract."""
import ast
import json
from pathlib import Path

from fastapi.openapi.models import OpenAPI
from pydantic import TypeAdapter

import guidance_models
from main import app
import replay
import wire

ROOT = Path(__file__).resolve().parents[3]
SPEC = json.loads((ROOT / "docs/openapi.json").read_bytes())


def resolve(document, node):
    if "$ref" not in node:
        return node
    target = document
    for part in node["$ref"].removeprefix("#/").split("/"):
        target = target[part]
    return target | {k: v for k, v in node.items() if k != "$ref"}


def exclusive(variants):
    # anyOf is equivalent only for mutually exclusive alternatives.
    if all(v.get("type") == "string" for v in variants):
        return len(variants) == 2 and {v["pattern"] for v in variants} == {
            SPEC["components"]["schemas"][key]["pattern"] for key in ("DemoId", "PersonalId")}
    for name in ("activity_type", "kind", "op"):
        if all(name in v.get("required", []) for v in variants):
            options = [v["properties"][name] for v in variants]
            values = [value for o in options for value in o.get("enum", [o.get("const")])]
            if None not in values and len(values) == len(set(values)):
                return True
    return False


def normalize(document, node):
    if isinstance(node, list):
        return [normalize(document, value) for value in node]
    if not isinstance(node, dict):
        return node
    result = {}
    for key, value in resolve(document, node).items():
        if key in {"title", "description", "example", "examples", "summary"}:
            continue
        if key == "default" and value is None:
            continue
        value = normalize(document, value)
        if key == "anyOf":
            assert exclusive(value)
            key = "oneOf"
        if key in ("required", "enum") and isinstance(value, list):
            value = sorted(value)
        if key == "parameters":
            value = sorted(value, key=lambda p: (p["in"], p["name"]))
        result[key] = value
    return result


def test_tc07_openapi():
    runtime = app.openapi()
    for doc in (runtime, SPEC):
        OpenAPI.model_validate(doc)
        assert doc["openapi"].startswith("3.1.")
    assert runtime["info"]["version"] == SPEC["info"]["version"]
    assert normalize(runtime, runtime["components"]["securitySchemes"]) == normalize(
        SPEC, SPEC["components"]["securitySchemes"])
    assert runtime["paths"].keys() == SPEC["paths"].keys()
    count = 0
    for path, operations in SPEC["paths"].items():
        actual = runtime["paths"][path]
        assert operations.keys() == actual.keys()
        for method, operation in operations.items():
            count += 1
            generated = dict(security=runtime.get("security", []), parameters=[]) | actual[method]
            assert normalize(runtime, generated) == normalize(SPEC, operation), (path, method)
    assert count == 10


def test_tc07_examples():
    count = 0
    for name, schema in SPEC["components"]["schemas"].items():
        examples = schema.get("examples", [schema["example"]] if "example" in schema else [])
        for value in examples:
            model = next(getattr(module, name) for module in (wire, guidance_models, replay)
                         if hasattr(module, name))
            adapter = TypeAdapter(model)
            parsed = adapter.validate_python(value)
            assert adapter.dump_python(parsed, exclude_none=True) == value
            count += 1
    assert count == 13


def test_tc07_deployment_imports():
    for path in (ROOT / "backend/src").rglob("*.py"):
        tree = ast.parse(path.read_text("utf8"))
        imports = [n.module or "" for n in ast.walk(tree) if isinstance(n, ast.ImportFrom)]
        imports += [a.name for n in ast.walk(tree) if isinstance(n, ast.Import) for a in n.names]
        assert not {"tests", "pytest", "unittest"}.intersection(k.split(".")[0] for k in imports)
        assert "dependency_overrides" not in path.read_text("utf8")
    assert app.dependency_overrides == {}
