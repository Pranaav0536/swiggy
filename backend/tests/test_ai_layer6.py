"""Unit and integration tests for Layer 6: AI Food Quality Intelligence."""

from datetime import datetime, timezone

import pytest
from fastapi.testclient import TestClient

from app.main import app
from app.services.ai_intelligence import (
    classify_complaint,
    detect_recurring_issues,
    find_similar_complaints,
    recommend_priority,
)


@pytest.fixture(scope="module")
def client():
    with TestClient(app) as c:
        yield c


def test_nlp_classification_and_explanation() -> None:
    res1 = classify_complaint("Found a piece of plastic and hair inside the curry.")
    assert res1["predicted_category"] == "FOREIGN_OBJECT"
    assert res1["confidence"] >= 0.5
    assert "plastic" in res1["matched_signals"]

    res2 = classify_complaint("Gravy container lid was cracked and leaked everywhere.")
    assert res2["predicted_category"] == "PACKAGING"
    assert "leaked" in res2["matched_signals"] or "lid" in res2["matched_signals"]

    res3 = classify_complaint("Had stomach pain and vomiting after eating rotten dal.")
    assert res3["predicted_category"] == "SUSPECTED_HYGIENE"

    res4 = classify_complaint("The biryani was cold and rice was undercooked.")
    assert res4["predicted_category"] == "FOOD_QUALITY"


def test_semantic_similarity_and_duplicate_detection() -> None:
    existing = [
        {
            "complaint_code": "CMP-1",
            "category": "PACKAGING",
            "description": "Gravy container lid cracked and leaked inside delivery bag.",
        }
    ]
    matches = find_similar_complaints(
        "Gravy container lid cracked and leaked inside bag.", existing
    )
    assert len(matches) == 1
    assert matches[0]["complaint_code"] == "CMP-1"
    assert matches[0]["similarity_score"] >= 0.7
    assert matches[0]["is_potential_duplicate"] is True


def test_recurring_issue_detection_and_priority() -> None:
    now = datetime.now(timezone.utc).isoformat()
    complaints = [
        {
            "restaurant_id": "rest-1",
            "restaurant_name": "Campus Spice Bowl",
            "category": "PACKAGING",
            "created_at": now,
        },
        {
            "restaurant_id": "rest-1",
            "restaurant_name": "Campus Spice Bowl",
            "category": "PACKAGING",
            "created_at": now,
        },
    ]
    alerts = detect_recurring_issues(complaints, window_days=30, min_frequency=2)
    assert len(alerts) == 1
    assert alerts[0]["severity"] == "warning"

    prio, _ = recommend_priority("PACKAGING", has_evidence=False, recurring_count=2)
    assert prio == "high"


def test_api_ai_pipeline_on_complaint_submission(client: TestClient) -> None:
    res = client.post(
        "/api/complaints",
        data={
            "restaurant_id": "rest-1",
            "order_id": "SWG-777888",
            "category": "PACKAGING",
            "description": "Gravy container lid was loose and leaked inside bag.",
        },
    )
    assert res.status_code == 201
    data = res.json()
    assert data["aiAnalysis"]["predictedCategory"] == "PACKAGING"
    assert "Predicted PACKAGING" in data["aiAnalysis"]["explanation"]

    rec_res = client.get("/api/complaints/analytics/recurring?restaurant_id=rest-1")
    assert rec_res.status_code == 200
    assert isinstance(rec_res.json(), list)
