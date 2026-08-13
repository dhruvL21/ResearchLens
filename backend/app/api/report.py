from fastapi import APIRouter,HTTPException
from app.models.schemas import ReportRequest
from app.agents.report_agent import generate_report

router = APIRouter(
    prefix="/report",
    tags=["Reports"]
)


@router.post("/")
def create_report(
    request: ReportRequest
):

    try:

        result = generate_report(
            request.question
        )

        return result

    except Exception as error:

        raise HTTPException(
            status_code=500,
            detail=(
                f"Report generation failed: "
                f"{str(error)}"
            )
        )