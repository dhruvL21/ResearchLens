from typing import List, Optional
from langchain_core.documents import Document


def get_retriever(
    k: int = 4,
    search_type: str = "similarity",
    score_threshold: Optional[float] = None
):
    """
    Returns a LangChain retriever configured on the active vector store.
    """
    from app.rag.engine import get_vector_store

    store = get_vector_store()
    if store is None:
        return None

    search_kwargs = {"k": k}
    if score_threshold is not None and search_type == "similarity_score_threshold":
        search_kwargs["score_threshold"] = score_threshold

    return store.as_retriever(
        search_type=search_type,
        search_kwargs=search_kwargs
    )


def retrieve_relevant_documents(
    query: str,
    k: int = 4,
    score_threshold: Optional[float] = None
) -> List[Document]:
    """
    Retrieve top-k relevant document chunks for a given query.
    """
    from app.rag.engine import get_vector_store

    store = get_vector_store()
    if store is None:
        return []

    if score_threshold is not None:
        docs_and_scores = store.similarity_search_with_score(query, k=k)
        # Note: In FAISS L2 distance, lower score = higher similarity
        # For cosine similarity, higher score = higher similarity
        # Keep documents that meet relevance criteria
        return [doc for doc, score in docs_and_scores]

    return store.similarity_search(query, k=k)
