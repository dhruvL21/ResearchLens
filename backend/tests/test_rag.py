from app.rag.ingestion import extract_text
from app.rag.engine import index_document, ask_rag, get_vector_store
from app.rag.retriever import get_retriever, retrieve_relevant_documents


def test_extract_text_txt(sample_text_file):
    """Test text extraction from a .txt file."""
    text = extract_text(str(sample_text_file))
    assert "Quantum computing" in text
    assert "qubits" in text.lower()


def test_index_and_retrieve_document(sample_text_file):
    """Test indexing document into vector store and retrieving chunks."""
    text = extract_text(str(sample_text_file))
    chunk_count = index_document(text, "test_quantum.txt")
    assert chunk_count >= 1

    # Verify vector store is available
    store = get_vector_store()
    assert store is not None

    # Test retrieve_relevant_documents
    docs = retrieve_relevant_documents("What are qubits?", k=2)
    assert len(docs) > 0
    assert any("qubit" in doc.page_content.lower() for doc in docs)

    # Test retriever helper
    retriever = get_retriever(k=2)
    assert retriever is not None
    retriever_docs = retriever.invoke("superposition")
    assert len(retriever_docs) > 0


def test_ask_rag_response():
    """Test ask_rag returns structured answer and sources."""
    result = ask_rag("What is a qubit?")
    assert isinstance(result, dict)
    assert "answer" in result
    assert "sources" in result
    assert len(result["answer"]) > 0
