"""Offline test-process oracle. No listener, authentication endpoint or cloud clients."""
import json
import sys
from pathlib import Path
from datetime import datetime

backend = Path(__file__).resolve().parents[3] / "backend"
sys.path[:0] = [str(backend / "src"), str(backend / "tests")]
from application.support import A, B, Server

api = Server()
for line in sys.stdin:
    item = json.loads(line)
    api.owner = {"a": A, "b": B}[item["subject"]]
    api.time = datetime.fromisoformat(item["instant"])
    response = api.client.request(item["method"], item["path"], headers=item["headers"],
                                  content=item.get("body"))
    print(json.dumps([response.status_code, response.json()]), flush=True)
