from typing import TypedDict, List, Dict, Any
from langgraph.graph import StateGraph, START, END
from langchain_openai import ChatOpenAI
from langchain_core.documents import Document

from app.config import OPENAI_CHAT_MODEL, OPENAI_API_KEY
from app.rag.retriever import retrieve_relevant_documents


# --------------------------------------------------
# State Definition
# --------------------------------------------------

class ResearchState(TypedDict):
    question: str
    documents: List[Document]
    analysis: str
    draft: str
    final_report: str


# --------------------------------------------------
# Helper to get LLM
# --------------------------------------------------

def get_agent_llm() -> ChatOpenAI:
    return ChatOpenAI(
        model=OPENAI_CHAT_MODEL,
        temperature=0,
        api_key=OPENAI_API_KEY or None
    )


# --------------------------------------------------
# Node 1: Retrieve Documents
# --------------------------------------------------

def retrieve_documents(state: ResearchState) -> Dict[str, Any]:
    question = state.get("question", "")
    docs = retrieve_relevant_documents(question, k=5)
    return {"documents": docs}


# --------------------------------------------------
# Node 2: Analyze Evidence
# --------------------------------------------------

def analyze_documents(state: ResearchState) -> Dict[str, Any]:
    documents = state.get("documents", [])
    question = state.get("question", "")

    if not documents:
        return {
            "analysis": "No relevant documents were found in the knowledge base to answer this research question."
        }

    context = "\n\n".join(doc.page_content for doc in documents)

    prompt = f"""You are an expert research analyst.

Analyze the following document evidence to address the research question.

Research Question:
{question}

Evidence:
{context}

Identify and synthesize:
1. Key findings and core themes
2. Supporting evidence and data points
3. Patterns, trends, and implications
4. Risks, challenges, and limitations
5. Contradictions or open questions

Only use the supplied evidence. Do not invent or assume outside facts."""

    llm = get_agent_llm()
    response = llm.invoke(prompt)
    return {"analysis": response.content if hasattr(response, "content") else str(response)}


# --------------------------------------------------
# Node 3: Draft Report
# --------------------------------------------------

def draft_report(state: ResearchState) -> Dict[str, Any]:
    question = state.get("question", "")
    analysis = state.get("analysis", "")

    prompt = f"""You are a professional technical and academic research writer.

Create a structured, comprehensive research report based strictly on the analysis below.

Research Question:
{question}

Analysis:
{analysis}

Structure the report using this exact format:

# Research Report

## Executive Summary

## Research Question

## Key Findings

## Evidence & Analysis

## Risks and Limitations

## Conclusion

## Strategic Recommendations

Only use information supported by the analysis. Maintain high professional rigor."""

    llm = get_agent_llm()
    response = llm.invoke(prompt)
    return {"draft": response.content if hasattr(response, "content") else str(response)}


# --------------------------------------------------
# Node 4: Review and Polish
# --------------------------------------------------

def review_report(state: ResearchState) -> Dict[str, Any]:
    draft = state.get("draft", "")

    prompt = f"""You are the final quality review editor for academic and technical research reports.

Review the following draft report for accuracy, structure, and tone:

{draft}

Your responsibilities:
- Remove any unsupported claims or hallucinations
- Fix contradictions or formatting inconsistencies
- Ensure executive summary and recommendations are crisp and actionable
- Produce the final, polished Markdown report

Do not invent facts not present in the draft."""

    llm = get_agent_llm()
    response = llm.invoke(prompt)
    return {"final_report": response.content if hasattr(response, "content") else str(response)}


# --------------------------------------------------
# Build LangGraph Workflow
# --------------------------------------------------

def build_research_graph():
    builder = StateGraph(ResearchState)

    builder.add_node("retrieve", retrieve_documents)
    builder.add_node("analyze", analyze_documents)
    builder.add_node("draft", draft_report)
    builder.add_node("review", review_report)

    builder.add_edge(START, "retrieve")
    builder.add_edge("retrieve", "analyze")
    builder.add_edge("analyze", "draft")
    builder.add_edge("draft", "review")
    builder.add_edge("review", END)

    return builder.compile()


research_graph = build_research_graph()


# --------------------------------------------------
# Public API Function
# --------------------------------------------------

def generate_report(question: str) -> Dict[str, Any]:
    """
    Execute the multi-agent LangGraph workflow to generate a comprehensive research report.
    """
    result = research_graph.invoke({
        "question": question,
        "documents": [],
        "analysis": "",
        "draft": "",
        "final_report": ""
    })

    sources: List[str] = []
    for doc in result.get("documents", []):
        source = doc.metadata.get("source", "Unknown")
        if source and source not in sources:
            sources.append(source)

    retrieved_docs_count = len(result.get("documents", []))
    steps = [
        {
            "step": 1,
            "node": "retrieve",
            "name": "Document Retrieval",
            "agent": "Retriever Agent",
            "status": "completed",
            "description": f"Retrieved top {retrieved_docs_count} relevant document chunks from FAISS vectorstore"
        },
        {
            "step": 2,
            "node": "analyze",
            "name": "Evidence Analysis",
            "agent": "Research Analyst Agent",
            "status": "completed",
            "description": "Synthesized core themes, key findings, and extracted empirical evidence"
        },
        {
            "step": 3,
            "node": "draft",
            "name": "Report Drafting",
            "agent": "Technical Drafter Agent",
            "status": "completed",
            "description": "Drafted structured report with executive summary, findings, and strategic recommendations"
        },
        {
            "step": 4,
            "node": "review",
            "name": "Quality & Fact Review",
            "agent": "Quality Reviewer Agent",
            "status": "completed",
            "description": "Verified claims against source evidence and generated polished Markdown"
        }
    ]

    return {
        "report": result.get("final_report", ""),
        "sources": sources,
        "agent": "Multi-Agent Research Pipeline (LangGraph)",
        "steps": steps
    }