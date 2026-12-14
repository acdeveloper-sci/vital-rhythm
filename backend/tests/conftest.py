"""No external connections, including credential metadata endpoints."""
import socket

import pytest


@pytest.fixture(autouse=True)
def offline(monkeypatch):
    def denied(*args, **kwargs):
        pytest.fail("Network access is disabled")
    # Windows asyncio constructs a loopback socket pair for its wake-up pipe.
    connect = socket.socket.connect

    def local(sock, address):
        if address[0] not in ("127.0.0.1", "::1"):
            denied()
        return connect(sock, address)

    monkeypatch.setattr(socket.socket, "connect", local)
    monkeypatch.setattr(socket.socket, "connect_ex", denied)
    monkeypatch.setattr(socket, "getaddrinfo", denied)
