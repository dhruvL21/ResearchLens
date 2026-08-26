from pathlib import Path
from langchain_community.document_loaders import PyPDFLoader, TextLoader


def extract_text(file_path: str) -> str:
    """Extract raw text from PDF or TXT files with encoding fallbacks."""
    path = Path(file_path)
    if not path.exists():
        raise FileNotFoundError(f"File not found: {file_path}")

    extension = path.suffix.lower()

    if extension == ".pdf":
        loader = PyPDFLoader(str(path))
        documents = loader.load()
        text = "\n\n".join(doc.page_content for doc in documents if doc.page_content)
        return text

    if extension == ".txt":
        # Attempt decoding with UTF-8 first, then common fallbacks
        encodings = ["utf-8", "latin-1", "cp1252", "iso-8859-1"]
        for encoding in encodings:
            try:
                loader = TextLoader(str(path), encoding=encoding)
                documents = loader.load()
                return "\n\n".join(doc.page_content for doc in documents if doc.page_content)
            except (UnicodeDecodeError, Exception):
                continue

        # If all loaders failed, try standard open with errors='ignore'
        with open(str(path), "r", encoding="utf-8", errors="ignore") as f:
            return f.read()

    raise ValueError(f"Unsupported file type: {extension}. Only .pdf and .txt are supported.")