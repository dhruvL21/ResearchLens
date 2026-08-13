from fastapi import (
    APIRouter,
    HTTPException
)

from app.models.schemas import (
    QuestionRequest
)

from app.rag.engine import (
    ask_rag
)


router = APIRouter(
    prefix="/ask",
    tags=["Q&A"]
)


@router.post("/")
def ask_question(
    request: QuestionRequest
):

    try:

        result = ask_rag(
            request.question
        )

        return result

    except Exception as error:

        raise HTTPException(
            status_code=500,
            detail=(
                f"Question answering failed: "
                f"{str(error)}"
            )
        )