import datetime
from pathlib import Path
from typing import Dict, Any
from fastapi import APIRouter, UploadFile, File, HTTPException, Body
from app.config import UPLOAD_DIR
from app.rag.ingestion import extract_text
from app.rag.engine import index_document, clear_vector_store, get_vector_store

router = APIRouter(
    prefix="/upload",
    tags=["Documents"]
)

ALLOWED_EXTENSIONS = {
    ".txt",
    ".pdf"
}


@router.get("/documents")
@router.get("/files")
def list_documents() -> Dict[str, Any]:
    """
    List all uploaded documents with size and metadata.
    """
    documents = []
    if UPLOAD_DIR.exists():
        for file_path in sorted(UPLOAD_DIR.iterdir(), key=lambda p: p.stat().st_mtime, reverse=True):
            if file_path.is_file() and file_path.suffix.lower() in ALLOWED_EXTENSIONS:
                stat = file_path.stat()
                documents.append({
                    "filename": file_path.name,
                    "extension": file_path.suffix.lower(),
                    "size_bytes": stat.st_size,
                    "modified_at": datetime.datetime.fromtimestamp(stat.st_mtime).isoformat()
                })

    store = get_vector_store()
    is_indexed = store is not None

    return {
        "count": len(documents),
        "is_indexed": is_indexed,
        "documents": documents
    }


@router.delete("/clear")
def clear_all_documents() -> Dict[str, Any]:
    """
    Remove all uploaded documents and reset FAISS vector store.
    """
    deleted_files = 0
    if UPLOAD_DIR.exists():
        for file_path in list(UPLOAD_DIR.iterdir()):
            if file_path.is_file():
                try:
                    file_path.unlink()
                    deleted_files += 1
                except Exception:
                    pass

    cleared_store = clear_vector_store()
    return {
        "message": f"Successfully deleted {deleted_files} files and reset vector store.",
        "deleted_count": deleted_files,
        "vector_store_reset": cleared_store
    }


@router.post("/sample")
def load_sample_document(topic: str = Body(default="quantum", embed=True)) -> Dict[str, Any]:
    """
    Load a pre-configured high quality sample research document for instant testing.
    """
    if topic == "healthcare":
        filename = "ai_healthcare_clinical_research.txt"
        sample_text = (
            "Artificial Intelligence in Healthcare and Clinical Diagnostics:\n\n"
            "Overview:\n"
            "Artificial intelligence (AI) and deep learning models are revolutionizing modern medical diagnosis and clinical workflows. "
            "Convolutional Neural Networks (CNNs) have shown exceptional accuracy in analyzing medical imaging modalities such as chest X-rays, "
            "magnetic resonance imaging (MRI), and computed tomography (CT) scans, matching or exceeding diagnostic accuracy of expert radiologists.\n\n"
            "Key Breakthroughs:\n"
            "1. Radiology & Imaging: Deep learning architectures trained on millions of annotated scans detect pulmonary nodules, early-stage cancers, and fractures with under 2% false-negative rates.\n"
            "2. Electronic Health Record (EHR) Mining: Natural Language Processing (NLP) models, specifically clinical transformer models, extract structured diagnostic codes, medication history, and patient risk scores from unstructured clinical notes.\n"
            "3. Drug Discovery: Generative diffusion models predict molecular binding affinities, compressing target discovery timelines from years to months.\n\n"
            "Challenges & Limitations:\n"
            "Algorithmic bias across demographic groups, data privacy regulations (HIPAA/GDPR), lack of clinical explainability in black-box neural networks, and domain drift when deploying models across different hospital EHR systems remain critical hurdles."
        )
    else:
        filename = "quantum_computing_principles.txt"
        sample_text = (
            "Principles and Applications of Quantum Computing:\n\n"
            "Core Fundamentals:\n"
            "Quantum computing harnesses the fundamental principles of quantum mechanics—primarily superposition, entanglement, and quantum interference—to perform calculations exponentially faster than classical Turing machines for specific problem classes.\n\n"
            "Qubits and Quantum Superposition:\n"
            "Unlike classical bits that represent either 0 or 1, quantum bits (qubits) exist in a coherent linear superposition state |psi> = a|0> + b|1>, where |a|^2 + |b|^2 = 1. "
            "Entanglement allows pairs or groups of qubits to be correlated such that the quantum state of each qubit cannot be described independently of the state of the others.\n\n"
            "Quantum Supremacy and Advantage:\n"
            "Quantum supremacy refers to the empirical demonstration of a programmable quantum device outperforming the world's most powerful classical supercomputers on a well-defined computational benchmark.\n\n"
            "Applications & Domains:\n"
            "1. Cryptography: Shor's algorithm demonstrates polynomial-time factorization of large integers, posing a threat to RSA encryption and driving adoption of post-quantum cryptography (PQC).\n"
            "2. Quantum Simulation: Simulating complex molecular structures for battery materials and room-temperature superconductors using the Variational Quantum Eigensolver (VQE).\n"
            "3. Quantum Optimization: Quantum Approximate Optimization Algorithm (QAOA) for logistics, portfolio optimization, and route planning.\n\n"
            "Current Challenges:\n"
            "Noisy Intermediate-Scale Quantum (NISQ) devices suffer from quantum decoherence and gate infidelities. Fault-tolerant quantum computing requires quantum error correction (QEC) with physical qubit-to-logical qubit ratios exceeding 1000:1."
        )

    file_path = UPLOAD_DIR / filename
    with open(file_path, "w", encoding="utf-8") as f:
        f.write(sample_text)

    chunk_count = index_document(sample_text, filename)
    return {
        "message": f"Sample document '{filename}' indexed successfully.",
        "filename": filename,
        "chunks": chunk_count
    }


@router.post("")
@router.post("/")
async def upload_document(
    file: UploadFile = File(...)
):
    if not file.filename:
        raise HTTPException(
            status_code=400,
            detail="Filename is required."
        )

    extension = Path(file.filename).suffix.lower()
    if extension not in ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=400,
            detail="Only PDF and TXT files are supported."
        )

    # Prevent path traversal
    filename = Path(file.filename).name
    file_path = UPLOAD_DIR / filename

    contents = await file.read()
    if not contents:
        raise HTTPException(
            status_code=400,
            detail="Uploaded file is empty."
        )

    with open(file_path, "wb") as output:
        output.write(contents)

    try:
        text = extract_text(str(file_path))
        if not text.strip():
            raise HTTPException(
                status_code=400,
                detail="Document contains no readable text."
            )

        chunk_count = index_document(text, filename)
        return {
            "message": "Document uploaded and indexed successfully.",
            "filename": filename,
            "chunks": chunk_count
        }

    except HTTPException:
        raise
    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=f"Document indexing failed: {str(error)}"
        )