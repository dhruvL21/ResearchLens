from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.api.upload import router as upload_router
from app.api.qa import router as qa_router
from app.api.report import router as report_router


app = FastAPI(
    title="ResearchLens",
    description=(
        "AI Research Assistant "
        "with RAG and LangGraph"
    ),
    version="1.0.0"
)


# --------------------------------------------------
# CORS
# --------------------------------------------------

app.add_middleware(

    CORSMiddleware,

    allow_origins=[
        "http://localhost:3000",
        "http://localhost:5173"
    ],

    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"]
)


# --------------------------------------------------
# Routes
# --------------------------------------------------

app.include_router(
    upload_router
)

app.include_router(
    qa_router
)

app.include_router(
    report_router
)


# --------------------------------------------------
# Root
# --------------------------------------------------

@app.get("/")
def home():

    return {
        "name": "ResearchLens",
        "description": (
            "AI Research Assistant"
        ),
        "status": "running"
    }


# --------------------------------------------------
# Health
# --------------------------------------------------

@app.get("/health")
def health():

    return {
        "status": "healthy"
    }

