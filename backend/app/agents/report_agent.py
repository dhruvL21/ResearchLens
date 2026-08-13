from typing import TypedDict

from langgraph.graph import (
    StateGraph,
    START,
    END
)

from langchain_openai import ChatOpenAI

from app.config import (
    OPENAI_CHAT_MODEL
)

from app.rag.engine import (
    get_vector_store
)


# --------------------------------------------------
# State
# --------------------------------------------------

class ResearchState(TypedDict):

    question: str

    documents: list

    analysis: str

    draft: str

    final_report: str


# --------------------------------------------------
# LLM
# --------------------------------------------------

llm = ChatOpenAI(
    model=OPENAI_CHAT_MODEL,
    temperature=0
)


# --------------------------------------------------
# Node 1: Retrieve
# --------------------------------------------------

def retrieve_documents(
    state: ResearchState
):

    vector_store = get_vector_store()


    if vector_store is None:

        return {
            "documents": []
        }


    documents = vector_store.similarity_search(
        state["question"],
        k=5
    )


    return {
        "documents": documents
    }


# --------------------------------------------------
# Node 2: Analyze
# --------------------------------------------------

def analyze_documents(
    state: ResearchState
):

    documents = state["documents"]


    if not documents:

        return {
            "analysis": (
                "No relevant documents "
                "were found."
            )
        }


    context = "\n\n".join(

        doc.page_content

        for doc in documents
    )


    prompt = f"""
You are a research analyst.

Analyze the following document evidence.

Research Question:

{state["question"]}

Evidence:

{context}

Identify:

1. Key findings
2. Important evidence
3. Patterns
4. Risks
5. Limitations
6. Contradictions

Only use the supplied evidence.

Do not invent information.
"""


    response = llm.invoke(
        prompt
    )


    return {
        "analysis": response.content
    }


# --------------------------------------------------
# Node 3: Draft
# --------------------------------------------------

def draft_report(
    state: ResearchState
):

    prompt = f"""
You are a professional research writer.

Create a research report using
the analysis below.

Research Question:

{state["question"]}

Analysis:

{state["analysis"]}

Use this structure:

# Research Report

## Executive Summary

## Research Question

## Key Findings

## Evidence

## Risks and Limitations

## Conclusion

## Recommendations

Only use information supported
by the analysis.
"""


    response = llm.invoke(
        prompt
    )


    return {
        "draft": response.content
    }


# --------------------------------------------------
# Node 4: Review
# --------------------------------------------------

def review_report(
    state: ResearchState
):

    prompt = f"""
You are the final quality reviewer
for a research report.

Review this report:

{state["draft"]}

Check for:

- Unsupported claims
- Hallucinations
- Missing findings
- Contradictions
- Poor organization
- Unclear recommendations

Then produce the corrected
final report.

Do not introduce information
that was not already present.
"""


    response = llm.invoke(
        prompt
    )


    return {
        "final_report": response.content
    }


# --------------------------------------------------
# Build graph
# --------------------------------------------------

builder = StateGraph(
    ResearchState
)


builder.add_node(
    "retrieve",
    retrieve_documents
)

builder.add_node(
    "analyze",
    analyze_documents
)

builder.add_node(
    "draft",
    draft_report
)

builder.add_node(
    "review",
    review_report
)


builder.add_edge(
    START,
    "retrieve"
)

builder.add_edge(
    "retrieve",
    "analyze"
)

builder.add_edge(
    "analyze",
    "draft"
)

builder.add_edge(
    "draft",
    "review"
)

builder.add_edge(
    "review",
    END
)


research_graph = builder.compile()


# --------------------------------------------------
# Public function
# --------------------------------------------------

def generate_report(
    question: str
):

    result = research_graph.invoke({

        "question": question,

        "documents": [],

        "analysis": "",

        "draft": "",

        "final_report": ""
    })


    sources = []


    for doc in result["documents"]:

        source = doc.metadata.get(
            "source",
            "Unknown"
        )


        if source not in sources:

            sources.append(source)


    return {

        "report": result["final_report"],

        "sources": sources
    }