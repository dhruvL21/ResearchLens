import sys
from pathlib import Path
import pytest
from fastapi.testclient import TestClient

# Add backend directory to sys.path
BACKEND_DIR = Path(__file__).resolve().parent.parent
if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))

from app.main import app


@pytest.fixture(scope="session")
def client():
    """FastAPI TestClient fixture."""
    with TestClient(app) as test_client:
        yield test_client


@pytest.fixture
def sample_text_file(tmp_path):
    """Create a temporary text file for testing upload and indexing."""
    content = (
        "Quantum computing harnesses the phenomena of quantum mechanics "
        "such as superposition and entanglement to perform complex computations. "
        "Qubits are the basic unit of quantum information, analogous to classical bits. "
        "Quantum supremacy refers to the demonstration of a programmable quantum device "
        "solving a problem that no classical supercomputer can solve in any feasible amount of time."
    )
    file_path = tmp_path / "quantum_research.txt"
    file_path.write_text(content, encoding="utf-8")
    return file_path
