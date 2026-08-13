from pathlib import Path
from langchain_community.document_loaders import PyPDFLoader,TextLoader

def extract_text(file_path: str):

    path = Path(file_path)

    extension = path.suffix.lower()
    if extension == ".pdf":

        loader = PyPDFLoader(
            str(path)
        )

        documents = loader.load()

        text = "\n\n".join(
            doc.page_content
            for doc in documents
        )

        return text


    if extension == ".txt":

        loader = TextLoader(
            str(path),
            encoding="utf-8"
        )

        documents = loader.load()

        return "\n\n".join(
            doc.page_content
            for doc in documents
        )


    raise ValueError(
        "Unsupported file type"
    )