"""Complaint submission, tracking, AI analysis, and restaurant response endpoints."""

import json
import os
import random
from pathlib import Path
from typing import Optional

from fastapi import APIRouter, Depends, File, Form, HTTPException, UploadFile, status
from sqlalchemy.orm import Session

from app.core.config import get_settings
from app.core.security import get_optional_user, require_roles
from app.db.database import get_db
from app.db.models import (
    AIAnalysis,
    Complaint,
    ComplaintEvidence,
    Restaurant,
    RestaurantResponse,
    User,
)
from app.routers.restaurants import resolve_restaurant
from app.schemas.foodtrust import RestaurantResponseCreate

router = APIRouter(prefix="/complaints", tags=["Complaints"])
settings = get_settings()


def serialize_complaint(cmp: Complaint) -> dict:
    """Serialize a Complaint with evidence, AI analysis, responses, and review updates."""
    updates = [
        {
            "date": cmp.created_at.strftime("%Y-%m-%d"),
            "note": "Complaint received and queued for FoodTrust review.",
        }
    ]
    for resp in cmp.responses:
        updates.append(
            {
                "date": resp.created_at.strftime("%Y-%m-%d"),
                "note": f"Partner response: {resp.message}",
            }
        )
    for rev in cmp.review_history:
        updates.append(
            {
                "date": rev.created_at.strftime("%Y-%m-%d"),
                "note": f"Reviewer ({rev.decision}): {rev.notes}".strip(),
            }
        )

    return {
        "id": cmp.complaint_code,
        "db_id": cmp.id,
        "restaurantId": cmp.restaurant.slug if cmp.restaurant else str(cmp.restaurant_id),
        "restaurantName": cmp.restaurant.name if cmp.restaurant else "Unknown",
        "orderId": cmp.order_id,
        "category": cmp.category,
        "description": cmp.description,
        "status": cmp.status,
        "createdAt": cmp.created_at.isoformat(),
        "photoName": cmp.evidence_items[0].file_name if cmp.evidence_items else None,
        "updates": updates,
        "aiAnalysis": {
            "predictedCategory": cmp.ai_analysis.predicted_category,
            "confidence": cmp.ai_analysis.confidence,
            "explanation": cmp.ai_analysis.explanation,
            "similarComplaintIds": json.loads(cmp.ai_analysis.similar_complaint_ids_json or "[]"),
            "priorityRecommendation": cmp.ai_analysis.priority_recommendation,
        }
        if cmp.ai_analysis
        else None,
    }


def resolve_complaint(db: Session, id_or_code: str) -> Complaint:
    """Find complaint by complaint_code (CMP-...) or integer ID."""
    query = db.query(Complaint)
    if id_or_code.isdigit():
        cmp = query.filter(Complaint.id == int(id_or_code)).first()
    else:
        cmp = query.filter(Complaint.complaint_code == id_or_code).first()
    if not cmp:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Complaint not found.")
    return cmp


@router.get("")
def list_complaints(
    restaurant_id: Optional[str] = None,
    current_user: Optional[User] = Depends(get_optional_user),
    db: Session = Depends(get_db),
) -> list[dict]:
    """List complaints, scoped to the restaurant if authenticated as a restaurant partner."""
    query = db.query(Complaint).order_by(Complaint.created_at.desc())

    if current_user and current_user.role == "restaurant":
        if current_user.restaurant_id is None:
            return []
        query = query.filter(Complaint.restaurant_id == current_user.restaurant_id)
    elif restaurant_id:
        rest = resolve_restaurant(db, restaurant_id)
        query = query.filter(Complaint.restaurant_id == rest.id)

    return [serialize_complaint(c) for c in query.all()]


@router.post("", status_code=status.HTTP_201_CREATED)
async def create_complaint(
    restaurant_id: str = Form(...),
    order_id: str = Form(...),
    category: str = Form(...),
    description: str = Form(...),
    photo: Optional[UploadFile] = File(default=None),
    current_user: Optional[User] = Depends(get_optional_user),
    db: Session = Depends(get_db),
) -> dict:
    """Submit a new food-quality complaint with optional photographic evidence."""
    valid_categories = {"FOOD_QUALITY", "PACKAGING", "FOREIGN_OBJECT", "SUSPECTED_HYGIENE"}
    if category not in valid_categories:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail=f"Category must be one of: {', '.join(sorted(valid_categories))}.",
        )
    if len(description.strip()) < 5:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="Description must be at least 5 characters.",
        )

    rest = resolve_restaurant(db, restaurant_id)
    code = f"CMP-2026-{random.randint(1200, 9999)}"
    while db.query(Complaint).filter(Complaint.complaint_code == code).first():
        code = f"CMP-2026-{random.randint(1200, 9999)}"

    cmp = Complaint(
        complaint_code=code,
        restaurant_id=rest.id,
        student_id=current_user.id if current_user else None,
        order_id=order_id.strip().upper(),
        category=category,
        description=description.strip(),
        status="pending",
    )
    db.add(cmp)
    db.flush()

    if photo and photo.filename:
        upload_root = Path(settings.upload_dir)
        upload_root.mkdir(parents=True, exist_ok=True)
        safe_name = f"{code}_{os.path.basename(photo.filename)}"
        dest = upload_root / safe_name
        content = await photo.read()
        dest.write_bytes(content)
        db.add(
            ComplaintEvidence(
                complaint_id=cmp.id,
                file_name=photo.filename,
                file_path=str(dest),
                mime_type=photo.content_type or "image/jpeg",
            )
        )

    # Baseline AI analysis record (upgraded to full NLP/similarity pipeline in Layer 6)
    db.add(
        AIAnalysis(
            complaint_id=cmp.id,
            predicted_category=category,
            confidence=0.75,
            explanation="Initial triage recorded; Layer 6 NLP pipeline provides full explanation.",
            similar_complaint_ids_json="[]",
            priority_recommendation="high"
            if category in {"FOREIGN_OBJECT", "SUSPECTED_HYGIENE"}
            else "medium",
        )
    )
    db.commit()
    db.refresh(cmp)
    return serialize_complaint(cmp)


@router.get("/{id_or_code}")
def get_complaint(id_or_code: str, db: Session = Depends(get_db)) -> dict:
    """Retrieve a single complaint and its resolution timeline."""
    cmp = resolve_complaint(db, id_or_code)
    return serialize_complaint(cmp)


@router.get("/{id_or_code}/ai-analysis")
def get_complaint_ai_analysis(id_or_code: str, db: Session = Depends(get_db)) -> dict:
    """Retrieve AI analysis for a complaint (separate from official verification records)."""
    cmp = resolve_complaint(db, id_or_code)
    if not cmp.ai_analysis:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="AI analysis not found.")
    return serialize_complaint(cmp)["aiAnalysis"]


@router.post("/{id_or_code}/responses", status_code=status.HTTP_201_CREATED)
def add_restaurant_response(
    id_or_code: str,
    payload: RestaurantResponseCreate,
    current_user: User = Depends(require_roles("restaurant", "admin")),
    db: Session = Depends(get_db),
) -> dict:
    """Allow an authenticated restaurant partner (scoped to their restaurant) or admin to respond."""
    cmp = resolve_complaint(db, id_or_code)
    if current_user.role == "restaurant" and cmp.restaurant_id != current_user.restaurant_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You can only respond to complaints for your own restaurant.",
        )

    resp = RestaurantResponse(
        complaint_id=cmp.id,
        responder_id=current_user.id,
        message=payload.message.strip(),
    )
    db.add(resp)
    db.commit()
    db.refresh(cmp)
    return serialize_complaint(cmp)
