import pytest

from .support import Server


@pytest.fixture
def api():
    return Server()
