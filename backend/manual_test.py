"""
ResearchLens Backend Manual Test Script
=======================================
This script exercises all main backend endpoints and workflows:
1. GET  / (Root)
2. GET  /health (Health check)
3. POST /upload (Document upload & FAISS indexing)
4. POST /ask (RAG Question & Answering)
5. POST /report (Multi-agent LangGraph Report Generation)
"""

import sys
import io
from pathlib import Path

# Add backend directory to sys.path
BASE_DIR = Path(__file__).resolve().parent
if str(BASE_DIR) not in sys.path:
    sys.path.insert(0, str(BASE_DIR))

from fastapi.testclient import TestClient
from app.main import app

def print_separator(title: str):
    print("\n" + "=" * 60)
    print(f" {title.upper()} ")
    print("=" * 60)

def main():
    client = TestClient(app)
    tests_passed = 0
    total_tests = 5

    # --------------------------------------------------
    # 1. Test Root Endpoint
    # --------------------------------------------------
    print_separator("1. Testing GET / (Root Status)")
    res = client.get("/")
    print(f"Status Code: {res.status_code}")
    print(f"Response Body: {res.json()}")
    if res.status_code == 200 and res.json().get("status") == "running":
        print(">> [PASS] Root endpoint working as expected.")
        tests_passed += 1
    else:
        print(">> [FAIL] Root endpoint failed.")

    # --------------------------------------------------
    # 2. Test Health Endpoint
    # --------------------------------------------------
    print_separator("2. Testing GET /health (Health Check)")
    res = client.get("/health")
    print(f"Status Code: {res.status_code}")
    print(f"Response Body: {res.json()}")
    if res.status_code == 200 and res.json().get("status") == "healthy":
        print(">> [PASS] Health check endpoint working as expected.")
        tests_passed += 1
    else:
        print(">> [FAIL] Health check failed.")

    # --------------------------------------------------
    # 3. Test Upload & Indexing Endpoint
    # --------------------------------------------------
    print_separator("3. Testing POST /upload (Document Ingestion & Indexing)")
    sample_content = (
        "Artificial Intelligence in Healthcare:\n"
        "AI algorithms, particularly deep learning models, are revolutionizing medical diagnosis. "
        "Convolutional Neural Networks (CNNs) are widely used for analyzing radiological images, "
        "such as X-rays and MRIs, achieving diagnostic accuracy comparable to expert radiologists. "
        "Natural Language Processing (NLP) enables the extraction of actionable insights from unstructured "
        "electronic health records (EHRs), assisting clinicians in personalized treatment planning."
    )
    file_bytes = io.BytesIO(sample_content.encode("utf-8"))
    res = client.post(
        "/upload",
        files={"file": ("ai_healthcare_research.txt", file_bytes, "text/plain")}
    )
    print(f"Status Code: {res.status_code}")
    print(f"Response Body: {res.json()}")
    if res.status_code == 200 and res.json().get("chunks", 0) > 0:
        print(">> [PASS] Document upload & FAISS indexing successful.")
        tests_passed += 1
    else:
        print(">> [FAIL] Document upload failed.")

    # --------------------------------------------------
    # 4. Test Q&A Endpoint (RAG)
    # --------------------------------------------------
    print_separator("4. Testing POST /ask (RAG Q&A)")
    question = "How are Convolutional Neural Networks used in healthcare?"
    print(f"Asking question: {question}")
    res = client.post(
        "/ask",
        json={"question": question}
    )
    print(f"Status Code: {res.status_code}")
    data = res.json()
    print(f"Answer: {data.get('answer')}")
    print(f"Sources: {data.get('sources')}")
    if res.status_code == 200 and data.get("answer"):
        print(">> [PASS] RAG Q&A answered successfully with sources.")
        tests_passed += 1
    else:
        print(">> [FAIL] RAG Q&A failed.")

    # --------------------------------------------------
    # 5. Test Report Generation (LangGraph Multi-Agent Workflow)
    # --------------------------------------------------
    print_separator("5. Testing POST /report (LangGraph Report Generation)")
    report_topic = "Synthesize findings on AI and NLP applications in healthcare."
    print(f"Requesting report on: {report_topic}")
    res = client.post(
        "/report",
        json={"question": report_topic}
    )
    print(f"Status Code: {res.status_code}")
    report_data = res.json()
    report_text = report_data.get("report", "")
    print(f"Report length: {len(report_text)} characters")
    print(f"Report Preview:\n{report_text[:400]}...")
    print(f"Report Sources: {report_data.get('sources')}")
    if res.status_code == 200 and len(report_text) > 50:
        print(">> [PASS] LangGraph report generation workflow executed successfully.")
        tests_passed += 1
    else:
        print(">> [FAIL] Report generation failed.")

    # --------------------------------------------------
    # Summary
    # --------------------------------------------------
    print_separator("TEST SUMMARY")
    print(f"Total Tests: {total_tests} | Passed: {tests_passed} | Failed: {total_tests - tests_passed}")
    if tests_passed == total_tests:
        print(">>> ALL TESTS PASSED SUCCESSFULLY! <<<\n")
        return 0
    else:
        print(">>> SOME TESTS FAILED! <<<\n")
        return 1

if __name__ == "__main__":
    exit_code = main()
    sys.exit(exit_code)
