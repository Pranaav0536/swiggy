"""Corrective actions (restaurant-scoped) and Swiggy admin review endpoints."""

import random
from datetime import datetime, timezone
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.security import require_roles
from app.db.database import get_db
from app.db.models import Complaint, CorrectiveAction, ReviewHistory, User
from app.routers.complaints import resolve_complaint
from app.schemas.foodtrust import AdminReviewCreate, CorrectiveActionCreate

router = APIRouter(tags=["Corrective Actions & Admin Review"])


def serialize_action(act: CorrectiveAction) -> dict:
    return {
        "id": act.action_code,
        "db_id": act.id,
        "restaurantId": act.restaurant.slug if act.restaurant else str(act.restaurant_id),
        "restaurantName": act.restaurant.name if act.restaurant else "Unknown",
        "complaintId": act.complaint.complaint_code if act.complaint else None,
        "issueSummary": act.issue_summary,
        "actionTaken": act.action_taken,
        "evidenceFileName": act.evidence_file_name,
        "status": act.status,
        "verifiedAt": act.verified_at,
        "createdAt": act.created_at.isoformat(),
    }


@router.get("/corrective-actions")
def list_corrective_actions(
    current_user: User = Depends(require_roles("restaurant", "admin")),
    db: Session = Depends(get_db),
) -> list[dict]:
    """List corrective actions; restaurant partners only see their own restaurant's actions."""
    query = db.query(CorrectiveAction).order_by(CorrectiveAction.created_at.desc())
    if current_user.role == "restaurant":
        query = query.filter(CorrectiveAction.restaurant_id == current_user.restaurant_id)
    return [serialize_action(a) for a in query.all()]


@router.post("/corrective-actions", status_code=status.HTTP_201_CREATED)
def submit_corrective_action(
    payload: CorrectiveActionCreate,
    current_user: User = Depends(require_roles("restaurant", "admin")),
    db: Session = Depends(get_db),
) -> dict:
    """Submit a corrective action for partner improvement."""
    if not current_user.restaurant_id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="User is not linked to a restaurant partner account.",
        )

    code = f"IMP-{random.randint(200, 999)}"
    action = CorrectiveAction(
        action_code=code,
        restaurant_id=current_user.restaurant_id,
        complaint_id=payload.complaint_id,
        issue_summary=payload.issue_summary.strip(),
        action_taken=payload.action_taken.strip(),
        evidence_file_name=payload.evidence_file_name,
        status="pending",
    )
    db.add(action)
    db.commit()
    db.refresh(action)
    return serialize_action(action)


@router.get("/admin/reviews")
def list_admin_reviews(
    current_user: User = Depends(require_roles("admin")),
    db: Session = Depends(get_db),
) -> list[dict]:
    """List immutable admin review audit history."""
    reviews = db.query(ReviewHistory).order_by(ReviewHistory.created_at.desc()).all()
    return [
        {
            "id": r.id,
            "complaintCode": r.complaint.complaint_code if r.complaint else None,
            "correctiveActionCode": r.corrective_action.action_code if r.corrective_action else None,
            "reviewerEmail": r.reviewer.email if r.reviewer else "unknown",
            "decision": r.decision,
            "notes": r.notes,
            "createdAt": r.created_at.isoformat(),
        }
        for r in reviews
    ]


@router.post("/admin/complaints/{id_or_code}/review")
def review_complaint(
    id_or_code: str,
    payload: AdminReviewCreate,
    current_user: User = Depends(require_roles("admin")),
    db: Session = Depends(get_db),
) -> dict:
    """Record a human reviewer decision on a complaint."""
    cmp = resolve_complaint(db, id_or_code)
    if payload.new_status:
        cmp.status = payload.new_status

    review = ReviewHistory(
        complaint_id=cmp.id,
        reviewer_id=current_user.id,
        decision=payload.decision,
        notes=payload.notes,
    )
    db.add(review)
    db.commit()
    return {
        "complaintCode": cmp.complaint_code,
        "status": cmp.status,
        "decision": review.decision,
        "notes": review.notes,
    }


@router.post("/admin/corrective-actions/{action_code}/review")
def review_corrective_action(
    action_code: str,
    payload: AdminReviewCreate,
    current_user: User = Depends(require_roles("admin")),
    db: Session = Depends(get_db),
) -> dict:
    """Approve or reject a restaurant's corrective-action evidence."""
    action = (
        db.query(CorrectiveAction)
        .filter(CorrectiveAction.action_code == action_code)
        .first()
    )
    if not action:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Corrective action not found."
        )

    if payload.new_status in {"approved", "rejected"}:
        action.status = payload.new_status
        if payload.new_status == "approved":
            action.verified_at = datetime.now(timezone.utc).strftime("%Y-%m-%d")

    review = ReviewHistory(
        complaint_id=action.complaint_id,
        corrective_action_id=action.id,
        reviewer_id=current_user.id,
        decision=payload.decision,
        notes=payload.notes,
    )
    db.add(review)
    db.commit()
    db.refresh(action)
    return serialize_action(action)
