from pathlib import Path
from langchain_openai import OpenAIEmbeddings,ChatOpenAI
from langchain_community.vectorstores import FAISS
from langchain_text_splitters import RecursiveCharacterTextSplitter
from app.config import VECTORSTORE_DIR,OPENAI_CHAT_MODEL,OPENAI_EMBEDDING_MODEL

# --------------------------------------------------
# Models
# --------------------------------------------------

embeddings = OpenAIEmbeddings(
    model=OPENAI_EMBEDDING_MODEL
)


llm = ChatOpenAI(
    model=OPENAI_CHAT_MODEL,
    temperature=0
)

# --------------------------------------------------
# Vector store
# --------------------------------------------------

vector_store = None

# --------------------------------------------------
# Load existing FAISS database
# --------------------------------------------------

def load_vector_store():

    global vector_store

    index_file = (
        Path(VECTORSTORE_DIR)
        / "index.faiss"
    )

    if not index_file.exists():

        vector_store = None

        return None

    vector_store = FAISS.load_local(
        str(VECTORSTORE_DIR),
        embeddings,
        allow_dangerous_deserialization=True
    )

    return vector_store


# --------------------------------------------------
# Get vector store
# --------------------------------------------------

def get_vector_store():

    global vector_store

    if vector_store is None:

        load_vector_store()

    return vector_store


# --------------------------------------------------
# Index document
# --------------------------------------------------

def index_document(
    text: str,
    filename: str
):

    global vector_store

    splitter = RecursiveCharacterTextSplitter(

        chunk_size=800,
        chunk_overlap=150
    )


    chunks = splitter.create_documents(

        [text],
        metadatas=[
            {
                "source": filename
            }
        ]
    )

    if vector_store is None:

        vector_store = FAISS.from_documents(
            chunks,
            embeddings
        )

    else:

        vector_store.add_documents(
            chunks
        )


    # Save FAISS to disk

    vector_store.save_local(
        str(VECTORSTORE_DIR)
    )

    return len(chunks)

# --------------------------------------------------
# RAG Q&A
# --------------------------------------------------

def ask_rag(question: str):

    store = get_vector_store()


    if store is None:

        return {
            "answer": (
                "Please upload a document first."
            ),
            "sources": []
        }


    # Retrieve relevant chunks

    docs = store.similarity_search(
        question,
        k=4
    )


    if not docs:

        return {
            "answer": (
                "I could not find relevant "
                "information in the uploaded documents."
            ),
            "sources": []
        }


    # Build context

    context = "\n\n".join(

        doc.page_content

        for doc in docs
    )


    # Prompt

    prompt = f"""
You are ResearchLens, an AI research assistant.

Answer the user's question using ONLY
the provided document context.

Do not use outside knowledge.

If the answer is not present in the
context, say:

"I could not find this information
in the uploaded documents."

Context:

{context}

Question:

{question}

Give a clear and accurate answer.
"""


    # LLM

    response = llm.invoke(
        prompt
    )


    # Sources

    sources = []

    for doc in docs:

        source = doc.metadata.get(
            "source",
            "Unknown"
        )

        if source not in sources:

            sources.append(source)


    return {
        "answer": response.content,
        "sources": sources
    }