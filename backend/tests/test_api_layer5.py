"""Integration tests for Layer 5: Database, Auth, RBAC, and REST APIs."""

import pytest
from fastapi.testclient import TestClient

from app.main import app


@pytest.fixture(scope="module")
def client():
    with TestClient(app) as c:
        yield c


def get_token(client: TestClient, email: str, password: str) -> str:
    res = client.post("/api/auth/login", json={"email": email, "password": password})
    assert res.status_code == 200
    return res.json()["access_token"]


def test_seeded_restaurants_and_filters(client: TestClient) -> None:
    all_res = client.get("/api/restaurants")
    assert all_res.status_code == 200
    assert len(all_res.json()) >= 6

    budget_res = client.get("/api/restaurants?max_price=100")
    assert budget_res.status_code == 200
    assert all(r["priceForOne"] <= 100 for r in budget_res.json())

    verified_res = client.get("/api/restaurants?verified_only=true")
    assert verified_res.status_code == 200
    assert all(r["fssaiStatus"] == "verified" for r in verified_res.json())


def test_verification_separates_fssai_and_hygiene(client: TestClient) -> None:
    res = client.get("/api/restaurants/rest-2/verification")
    assert res.status_code == 200
    data = res.json()
    assert data["fssaiStatus"] == "verified"
    assert data["hygieneStatus"] == "unavailable"


def test_auth_and_rbac(client: TestClient) -> None:
    student_token = get_token(client, "student@campus.edu", "student123")
    me_res = client.get("/api/auth/me", headers={"Authorization": f"Bearer {student_token}"})
    assert me_res.status_code == 200
    assert me_res.json()["role"] == "student"

    # Student cannot access admin reviews
    forbidden = client.get(
        "/api/admin/reviews", headers={"Authorization": f"Bearer {student_token}"}
    )
    assert forbidden.status_code == 403


def test_complaint_submission_response_and_admin_review_flow(client: TestClient) -> None:
    student_token = get_token(client, "student@campus.edu", "student123")
    partner_token = get_token(client, "partner@campusspice.in", "partner123")
    admin_token = get_token(client, "admin@swiggy.com", "admin123")

    # 1. Submit complaint
    create_res = client.post(
        "/api/complaints",
        headers={"Authorization": f"Bearer {student_token}"},
        data={
            "restaurant_id": "rest-1",
            "order_id": "SWG-555123",
            "category": "PACKAGING",
            "description": "Dal container lid cracked during delivery.",
        },
    )
    assert create_res.status_code == 201
    cmp_code = create_res.json()["id"]

    # 2. Partner responds to own restaurant complaint
    resp_res = client.post(
        f"/api/complaints/{cmp_code}/responses",
        headers={"Authorization": f"Bearer {partner_token}"},
        json={"message": "Replacing lid supplier this week."},
    )
    assert resp_res.status_code == 201
    assert any("Replacing lid supplier" in u["note"] for u in resp_res.json()["updates"])

    # 3. Partner submits corrective action
    ca_res = client.post(
        "/api/corrective-actions",
        headers={"Authorization": f"Bearer {partner_token}"},
        json={
            "issue_summary": "Cracked dal lids",
            "action_taken": "Upgraded to double-lock PP containers.",
        },
    )
    assert ca_res.status_code == 201
    action_code = ca_res.json()["id"]

    # 4. Admin approves corrective action
    rev_res = client.post(
        f"/api/admin/corrective-actions/{action_code}/review",
        headers={"Authorization": f"Bearer {admin_token}"},
        json={
            "decision": "approved_corrective_action",
            "notes": "Verified new container photos.",
            "new_status": "approved",
        },
    )
    assert rev_res.status_code == 200
    assert rev_res.json()["status"] == "approved"
