"""Restaurant discovery, details, and FoodTrust verification endpoints."""

import json
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.db.models import Restaurant

router = APIRouter(prefix="/restaurants", tags=["Restaurants"])


def serialize_restaurant(rest: Restaurant) -> dict:
    """Serialize a Restaurant with its verification, hygiene, and improvement records."""
    ver = rest.verification_records[0] if rest.verification_records else None
    hyg = rest.hygiene_ratings[0] if rest.hygiene_ratings else None
    approved_actions = [a for a in rest.corrective_actions if a.status == "approved"]

    return {
        "id": rest.slug,
        "db_id": rest.id,
        "name": rest.name,
        "cuisine": rest.cuisine,
        "area": rest.area,
        "priceForOne": rest.price_for_one,
        "rating": rest.rating,
        "ratingCount": rest.rating_count,
        "deliveryTime": rest.delivery_time,
        "image": rest.image_url,
        "menu": json.loads(rest.menu_json or "[]"),
        "fssaiStatus": ver.fssai_status if ver else "unavailable",
        "fssaiNumber": ver.fssai_number if ver else "Unavailable",
        "verificationSource": ver.verification_source if ver else "",
        "lastVerifiedDate": ver.last_verified_date if ver else "",
        "credentials": json.loads(ver.credentials_json or "[]") if ver else [],
        "hygieneStatus": hyg.hygiene_status if hyg else "unavailable",
        "hygieneRating": hyg.hygiene_rating_text if hyg else None,
        "improvementRecords": [
            {
                "id": act.action_code,
                "date": act.verified_at or act.created_at.strftime("%Y-%m-%d"),
                "issue": act.issue_summary,
                "action": act.action_taken,
            }
            for act in approved_actions
        ],
    }


def resolve_restaurant(db: Session, slug_or_id: str) -> Restaurant:
    """Find a restaurant by slug (e.g. rest-1) or integer primary key."""
    query = db.query(Restaurant)
    if slug_or_id.isdigit():
        rest = query.filter(Restaurant.id == int(slug_or_id)).first()
    else:
        rest = query.filter(Restaurant.slug == slug_or_id).first()
    if not rest:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Restaurant not found.")
    return rest


@router.get("")
def list_restaurants(
    q: Optional[str] = Query(default=None),
    max_price: Optional[int] = Query(default=None, ge=1),
    verified_only: bool = Query(default=False),
    db: Session = Depends(get_db),
) -> list[dict]:
    """List campus restaurants with optional search, affordability, and verification filters."""
    restaurants = db.query(Restaurant).order_by(Restaurant.id.asc()).all()
    results = []
    q_lower = q.strip().lower() if q else ""

    for rest in restaurants:
        serialized = serialize_restaurant(rest)
        if q_lower and not (
            q_lower in serialized["name"].lower()
            or q_lower in serialized["cuisine"].lower()
            or q_lower in serialized["area"].lower()
        ):
            continue
        if max_price is not None and serialized["priceForOne"] > max_price:
            continue
        if verified_only and serialized["fssaiStatus"] != "verified":
            continue
        results.append(serialized)
    return results


@router.get("/{slug_or_id}")
def get_restaurant(slug_or_id: str, db: Session = Depends(get_db)) -> dict:
    """Retrieve full restaurant details, menu, and FoodTrust transparency panel data."""
    rest = resolve_restaurant(db, slug_or_id)
    return serialize_restaurant(rest)


@router.get("/{slug_or_id}/verification")
def get_restaurant_verification(slug_or_id: str, db: Session = Depends(get_db)) -> dict:
    """Retrieve separated FSSAI verification and official hygiene inspection records."""
    rest = resolve_restaurant(db, slug_or_id)
    data = serialize_restaurant(rest)
    return {
        "restaurant_id": data["id"],
        "restaurant_name": data["name"],
        "fssaiStatus": data["fssaiStatus"],
        "fssaiNumber": data["fssaiNumber"],
        "hygieneStatus": data["hygieneStatus"],
        "hygieneRating": data["hygieneRating"],
        "verificationSource": data["verificationSource"],
        "lastVerifiedDate": data["lastVerifiedDate"],
        "credentials": data["credentials"],
        "improvementRecords": data["improvementRecords"],
        "note": "Valid FSSAI registration is not proof of a recent kitchen hygiene inspection.",
    }
