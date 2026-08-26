from pathlib import Path
from typing import Dict, Any, List, Optional
from langchain_openai import OpenAIEmbeddings, ChatOpenAI
from langchain_community.vectorstores import FAISS
from langchain_text_splitters import RecursiveCharacterTextSplitter
from app.config import (
    VECTORSTORE_DIR,
    OPENAI_CHAT_MODEL,
    OPENAI_EMBEDDING_MODEL,
    OPENAI_API_KEY
)

# --------------------------------------------------
# Global Singletons
# --------------------------------------------------

_embeddings: Optional[OpenAIEmbeddings] = None
_llm: Optional[ChatOpenAI] = None
vector_store: Optional[FAISS] = None


def get_embeddings() -> OpenAIEmbeddings:
    global _embeddings
    if _embeddings is None:
        _embeddings = OpenAIEmbeddings(
            model=OPENAI_EMBEDDING_MODEL,
            api_key=OPENAI_API_KEY or None
        )
    return _embeddings


def get_llm() -> ChatOpenAI:
    global _llm
    if _llm is None:
        _llm = ChatOpenAI(
            model=OPENAI_CHAT_MODEL,
            temperature=0,
            api_key=OPENAI_API_KEY or None
        )
    return _llm


# --------------------------------------------------
# Load existing FAISS database
# --------------------------------------------------

def load_vector_store() -> Optional[FAISS]:
    global vector_store

    index_file = Path(VECTORSTORE_DIR) / "index.faiss"
    if not index_file.exists():
        vector_store = None
        return None

    try:
        embeddings = get_embeddings()
        vector_store = FAISS.load_local(
            str(VECTORSTORE_DIR),
            embeddings,
            allow_dangerous_deserialization=True
        )
        return vector_store
    except Exception as e:
        print(f"Warning: Failed to load existing vector store: {e}")
        vector_store = None
        return None


# --------------------------------------------------
# Get vector store
# --------------------------------------------------

def get_vector_store() -> Optional[FAISS]:
    global vector_store
    if vector_store is None:
        load_vector_store()
    return vector_store


def clear_vector_store() -> bool:
    global vector_store
    vector_store = None
    try:
        index_file = Path(VECTORSTORE_DIR) / "index.faiss"
        pkl_file = Path(VECTORSTORE_DIR) / "index.pkl"
        if index_file.exists():
            index_file.unlink()
        if pkl_file.exists():
            pkl_file.unlink()
        return True
    except Exception as e:
        print(f"Error clearing vector store: {e}")
        return False


# --------------------------------------------------
# Index document
# --------------------------------------------------

def index_document(text: str, filename: str) -> int:
    """
    Split text into chunks and store in FAISS vector store.
    Returns the count of indexed chunks.
    """
    global vector_store

    splitter = RecursiveCharacterTextSplitter(
        chunk_size=800,
        chunk_overlap=150,
        length_function=len,
        separators=["\n\n", "\n", " ", ""]
    )

    raw_chunks = splitter.split_text(text)
    if not raw_chunks:
        return 0

    metadatas = [
        {"source": filename, "chunk_id": i}
        for i in range(len(raw_chunks))
    ]

    embeddings = get_embeddings()

    if vector_store is None:
        # Check if existing store on disk can be loaded first
        existing_store = load_vector_store()
        if existing_store is not None:
            vector_store = existing_store

    if vector_store is None:
        vector_store = FAISS.from_texts(
            texts=raw_chunks,
            embedding=embeddings,
            metadatas=metadatas
        )
    else:
        vector_store.add_texts(
            texts=raw_chunks,
            metadatas=metadatas
        )

    # Save FAISS index to disk
    vector_store.save_local(str(VECTORSTORE_DIR))

    return len(raw_chunks)


# --------------------------------------------------
# RAG Q&A
# --------------------------------------------------

def ask_rag(question: str) -> Dict[str, Any]:
    """
    Answer a question using retrieved document context.
    """
    from app.rag.retriever import retrieve_relevant_documents

    docs = retrieve_relevant_documents(question, k=4)

    if not docs:
        store = get_vector_store()
        if store is None:
            return {
                "answer": "Please upload a document first.",
                "sources": [],
                "agent": "RAG Q&A Engine (gpt-4o-mini + FAISS)",
                "steps": [
                    {
                        "step": 1,
                        "name": "Vector Retrieval",
                        "agent": "FAISS Dense Retriever",
                        "status": "warning",
                        "description": "No vector store available. Please upload a document first."
                    }
                ]
            }
        return {
            "answer": "I could not find relevant information in the uploaded documents.",
            "sources": [],
            "agent": "RAG Q&A Engine (gpt-4o-mini + FAISS)",
            "steps": [
                {
                    "step": 1,
                    "name": "Vector Retrieval",
                    "agent": "FAISS Dense Retriever",
                    "status": "completed",
                    "description": "Retrieved 0 matching chunks from knowledge base."
                }
            ]
        }

    # Build context from retrieved chunks
    context = "\n\n".join(doc.page_content for doc in docs)

    prompt = f"""You are ResearchLens, an AI research assistant.

Answer the user's question using ONLY the provided document context.
Do not use outside knowledge.

If the answer is not present in the context, say:
"I could not find this information in the uploaded documents."

Context:
{context}

Question:
{question}

Give a clear, accurate, and concise answer."""

    llm = get_llm()
    response = llm.invoke(prompt)

    # Extract unique sources
    sources: List[str] = []
    for doc in docs:
        source = doc.metadata.get("source", "Unknown")
        if source and source not in sources:
            sources.append(source)

    steps = [
        {
            "step": 1,
            "name": "Vector Retrieval",
            "agent": "FAISS Dense Retriever",
            "status": "completed",
            "description": f"Retrieved {len(docs)} relevant text chunks from indexed knowledge base"
        },
        {
            "step": 2,
            "name": "Grounded Synthesis",
            "agent": "Synthesis Engine (gpt-4o-mini)",
            "status": "completed",
            "description": "Synthesized factual answer conditioned strictly on retrieved document context"
        }
    ]

    return {
        "answer": response.content if hasattr(response, "content") else str(response),
        "sources": sources,
        "agent": "RAG Q&A Engine (gpt-4o-mini + FAISS)",
        "steps": steps
    }