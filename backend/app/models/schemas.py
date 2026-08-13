from pydantic import BaseModel, Field

class QuestionRequest(BaseModel):
    question: str = Field(
        ...,
        min_length=3,
        max_length=1000
    )

class ReportRequest(BaseModel):
    question: str = Field(
        ...,
        min_length=5,
        max_length=1000
    )