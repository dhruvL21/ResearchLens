from app.agents.report_agent import (
    generate_report,
    retrieve_documents,
    analyze_documents,
    draft_report,
    review_report,
    ResearchState
)


def test_agent_nodes_individually():
    """Test individual LangGraph node functions."""
    # 1. Test retrieve node
    state: ResearchState = {
        "question": "What is quantum computing?",
        "documents": [],
        "analysis": "",
        "draft": "",
        "final_report": ""
    }
    retrieval_output = retrieve_documents(state)
    assert "documents" in retrieval_output
    state["documents"] = retrieval_output["documents"]

    # 2. Test analyze node
    analyze_output = analyze_documents(state)
    assert "analysis" in analyze_output
    assert len(analyze_output["analysis"]) > 0
    state["analysis"] = analyze_output["analysis"]

    # 3. Test draft node
    draft_output = draft_report(state)
    assert "draft" in draft_output
    assert len(draft_output["draft"]) > 0
    state["draft"] = draft_output["draft"]

    # 4. Test review node
    review_output = review_report(state)
    assert "final_report" in review_output
    assert len(review_output["final_report"]) > 0


def test_generate_report_end_to_end():
    """Test complete LangGraph workflow via generate_report."""
    result = generate_report("Summarize quantum computing principles.")
    assert isinstance(result, dict)
    assert "report" in result
    assert len(result["report"]) > 0
    assert "sources" in result
    assert isinstance(result["sources"], list)
