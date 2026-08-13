from pathlib import Path

from fastapi import (
    APIRouter,
    UploadFile,
    File,
    HTTPException
)

from app.config import UPLOAD_DIR

from app.rag.ingestion import (
    extract_text
)

from app.rag.engine import (
    index_document
)


router = APIRouter(
    prefix="/upload",
    tags=["Documents"]
)


ALLOWED_EXTENSIONS = {
    ".txt",
    ".pdf"
}


@router.post("/")
async def upload_document(
    file: UploadFile = File(...)
):

    if not file.filename:

        raise HTTPException(
            status_code=400,
            detail="Filename is required"
        )


    extension = Path(
        file.filename
    ).suffix.lower()


    if extension not in ALLOWED_EXTENSIONS:

        raise HTTPException(
            status_code=400,
            detail=(
                "Only PDF and TXT files "
                "are supported."
            )
        )


    # Prevent path traversal

    filename = Path(
        file.filename
    ).name


    file_path = (
        UPLOAD_DIR / filename
    )


    # Read file

    contents = await file.read()


    # Save file

    with open(
        file_path,
        "wb"
    ) as output:

        output.write(
            contents
        )


    try:

        # Extract text

        text = extract_text(
            str(file_path)
        )


        if not text.strip():

            raise HTTPException(
                status_code=400,
                detail="Document is empty."
            )


        # Index

        chunk_count = index_document(
            text,
            filename
        )


        return {
            "message": (
                "Document uploaded and "
                "indexed successfully."
            ),
            "filename": filename,
            "chunks": chunk_count
        }


    except HTTPException:

        raise


    except Exception as error:

        raise HTTPException(
            status_code=500,
            detail=(
                f"Document indexing failed: "
                f"{str(error)}"
            )
        )