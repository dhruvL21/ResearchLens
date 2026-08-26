import io
from fastapi.testclient import TestClient


def test_root_endpoint(client: TestClient):
    """Test GET / endpoint returns 200 and valid status."""
    response = client.get("/")
    assert response.status_code == 200
    data = response.json()
    assert data.get("name") == "ResearchLens"
    assert data.get("status") == "running"


def test_health_endpoint(client: TestClient):
    """Test GET /health endpoint returns 200 healthy."""
    response = client.get("/health")
    assert response.status_code == 200
    data = response.json()
    assert data.get("status") == "healthy"


def test_upload_txt_endpoint(client: TestClient, sample_text_file):
    """Test POST /upload with a valid txt file."""
    with open(sample_text_file, "rb") as f:
        response = client.post(
            "/upload",
            files={"file": ("quantum_research.txt", f, "text/plain")}
        )
    assert response.status_code == 200
    data = response.json()
    assert data.get("filename") == "quantum_research.txt"
    assert "chunks" in data
    assert data["chunks"] > 0


def test_upload_invalid_extension(client: TestClient):
    """Test POST /upload rejects unsupported file extensions."""
    file_content = io.BytesIO(b"id,val\n1,2")
    response = client.post(
        "/upload",
        files={"file": ("data.csv", file_content, "text/csv")}
    )
    assert response.status_code == 400
    data = response.json()
    assert "Only PDF and TXT files are supported" in data.get("detail", "")


def test_upload_empty_file(client: TestClient):
    """Test POST /upload rejects empty files."""
    file_content = io.BytesIO(b"")
    response = client.post(
        "/upload",
        files={"file": ("empty.txt", file_content, "text/plain")}
    )
    assert response.status_code == 400
    data = response.json()
    assert "empty" in data.get("detail", "").lower()


def test_ask_endpoint_validation(client: TestClient):
    """Test POST /ask validates short questions (less than min_length=3)."""
    response = client.post(
        "/ask",
        json={"question": "hi"}
    )
    assert response.status_code == 422


def test_ask_endpoint_success(client: TestClient):
    """Test POST /ask with valid question returns an answer and sources list."""
    response = client.post(
        "/ask",
        json={"question": "What is quantum supremacy?"}
    )
    assert response.status_code == 200
    data = response.json()
    assert "answer" in data
    assert isinstance(data["answer"], str)
    assert "sources" in data
    assert isinstance(data["sources"], list)


def test_report_endpoint_validation(client: TestClient):
    """Test POST /report validates short questions (less than min_length=5)."""
    response = client.post(
        "/report",
        json={"question": "what"}
    )
    assert response.status_code == 422


def test_report_endpoint_success(client: TestClient):
    """Test POST /report with valid question generates report and sources."""
    response = client.post(
        "/report",
        json={"question": "Explain the principles and applications of quantum computing."}
    )
    assert response.status_code == 200
    data = response.json()
    assert "report" in data
    assert isinstance(data["report"], str)
    assert len(data["report"]) > 0
    assert "sources" in data
    assert isinstance(data["sources"], list)
