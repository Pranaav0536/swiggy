"""Seed initial FoodTrust data into the database idempotently."""

import json
from sqlalchemy.orm import Session

from app.core.security import hash_password
from app.db.models import (
    Complaint,
    CorrectiveAction,
    HygieneRating,
    Restaurant,
    ReviewHistory,
    User,
    VerificationRecord,
)


SEED_RESTAURANTS = [
    {
        "slug": "rest-1",
        "name": "Campus Spice Bowl",
        "cuisine": "North Indian, Bowls, Thalis",
        "area": "North Campus Gate 2",
        "price_for_one": 120,
        "rating": 4.3,
        "rating_count": "1.2K+",
        "delivery_time": "20-25 mins",
        "image_url": "https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=800&q=80",
        "menu": [
            {"id": "m-101", "name": "Student Rajma Chawal Bowl", "price": 99, "veg": True, "tag": "Bestseller"},
            {"id": "m-102", "name": "Paneer Bhurji Mini Thali", "price": 135, "veg": True, "tag": "High Protein"},
            {"id": "m-103", "name": "Egg Curry & 3 Rotis", "price": 125, "veg": False, "tag": "Budget Pick"},
        ],
        "fssai_status": "verified",
        "fssai_number": "21524089001421",
        "verification_source": "FSSAI FoSCoS Registry & State Food Safety Audit",
        "last_verified_date": "2026-11-18",
        "credentials": ["Valid FSSAI Registration", "Tamper-Evident Packaging", "Separate Veg/Non-Veg Prep"],
        "hygiene_status": "verified",
        "hygiene_rating_text": "4.5 / 5 (Hygiene Grade A)",
        "inspection_source": "Municipal Food Safety Audit",
        "inspected_at": "2026-11-18",
    },
    {
        "slug": "rest-2",
        "name": "South Tiffin Express",
        "cuisine": "South Indian, Idli, Dosa",
        "area": "Hostel Block C Road",
        "price_for_one": 85,
        "rating": 4.5,
        "rating_count": "2.4K+",
        "delivery_time": "15-20 mins",
        "image_url": "https://images.unsplash.com/photo-1630383249896-424e482df921?auto=format&fit=crop&w=800&q=80",
        "menu": [
            {"id": "m-201", "name": "2 Masala Dosa Combo", "price": 89, "veg": True, "tag": "Under ₹100"},
            {"id": "m-202", "name": "4 Idli + Vada + Sambar", "price": 75, "veg": True, "tag": "Morning Favorite"},
            {"id": "m-203", "name": "Ghee Podi Uttapam", "price": 110, "veg": True, "tag": "Campus Hit"},
        ],
        "fssai_status": "verified",
        "fssai_number": "21523071000894",
        "verification_source": "FSSAI FoSCoS Registry (No recent municipal hygiene inspection on file)",
        "last_verified_date": "2026-11-05",
        "credentials": ["Valid FSSAI Registration"],
        "hygiene_status": "unavailable",
        "hygiene_rating_text": None,
        "inspection_source": "No official hygiene inspection on file",
        "inspected_at": None,
    },
    {
        "slug": "rest-3",
        "name": "Hostel Night Canteen",
        "cuisine": "Rolls, Maggi, Fast Food",
        "area": "Main University Square",
        "price_for_one": 110,
        "rating": 3.9,
        "rating_count": "640+",
        "delivery_time": "25-30 mins",
        "image_url": "https://images.unsplash.com/photo-1626700051175-6818013e1d4f?auto=format&fit=crop&w=800&q=80",
        "menu": [
            {"id": "m-301", "name": "Double Egg Kathi Roll", "price": 95, "veg": False, "tag": "Late Night"},
            {"id": "m-302", "name": "Cheese Masala Maggi", "price": 79, "veg": True, "tag": "Under ₹100"},
            {"id": "m-303", "name": "Paneer Tikka Wrap", "price": 129, "veg": True, "tag": ""},
        ],
        "fssai_status": "not_verified",
        "fssai_number": "Pending Partner Submission",
        "verification_source": "Awaiting FSSAI document verification",
        "last_verified_date": "2026-10-28",
        "credentials": [],
        "hygiene_status": "unavailable",
        "hygiene_rating_text": None,
        "inspection_source": "Not inspected",
        "inspected_at": None,
    },
    {
        "slug": "rest-4",
        "name": "Metro Biryani Point",
        "cuisine": "Biryani, Kebabs, Mughlai",
        "area": "Engineering Enclave",
        "price_for_one": 149,
        "rating": 4.1,
        "rating_count": "910+",
        "delivery_time": "25-35 mins",
        "image_url": "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=800&q=80",
        "menu": [
            {"id": "m-401", "name": "Chicken Dum Biryani (Half)", "price": 145, "veg": False, "tag": "Bestseller"},
            {"id": "m-402", "name": "Veg Subz Biryani", "price": 129, "veg": True, "tag": "Budget Pick"},
            {"id": "m-403", "name": "Egg Biryani Bowl", "price": 135, "veg": False, "tag": ""},
        ],
        "fssai_status": "unable_to_verify",
        "fssai_number": "21521044009912 (Mismatch reported)",
        "verification_source": "FoSCoS API lookup returned ambiguous branch match",
        "last_verified_date": "2026-11-01",
        "credentials": ["Branch Address Verification Pending"],
        "hygiene_status": "unable_to_verify",
        "hygiene_rating_text": "3.4 / 5 (Last audit 2025)",
        "inspection_source": "Branch mismatch",
        "inspected_at": "2025-08-14",
    },
    {
        "slug": "rest-5",
        "name": "Green Leaf Mess & Tiffins",
        "cuisine": "Home Style, Meals, Rotis",
        "area": "Girls Hostel Lane",
        "price_for_one": 95,
        "rating": 4.4,
        "rating_count": "1.5K+",
        "delivery_time": "18-22 mins",
        "image_url": "https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=800&q=80",
        "menu": [
            {"id": "m-501", "name": "Homestyle Dal Tadka + 4 Roti", "price": 90, "veg": True, "tag": "Under ₹100"},
            {"id": "m-502", "name": "Balanced Student Mini Meal", "price": 115, "veg": True, "tag": "Daily Special"},
            {"id": "m-503", "name": "Curd Rice & Pickle Bowl", "price": 85, "veg": True, "tag": "Light Meal"},
        ],
        "fssai_status": "verified",
        "fssai_number": "21524011003387",
        "verification_source": "FSSAI FoSCoS Registry & Certified Kitchen Audit",
        "last_verified_date": "2026-11-29",
        "credentials": ["Valid FSSAI Registration", "Verified Kitchen Audit", "Daily Fresh Prep"],
        "hygiene_status": "verified",
        "hygiene_rating_text": "4.6 / 5 (Hygiene Grade A+)",
        "inspection_source": "Certified Kitchen Audit",
        "inspected_at": "2026-11-29",
    },
    {
        "slug": "rest-6",
        "name": "Old Town Chinese Wok",
        "cuisine": "Chinese, Noodles, Momos",
        "area": "Market Crossroad",
        "price_for_one": 135,
        "rating": 3.8,
        "rating_count": "420+",
        "delivery_time": "30-35 mins",
        "image_url": "https://images.unsplash.com/photo-1585032226651-759b368d7246?auto=format&fit=crop&w=800&q=80",
        "menu": [
            {"id": "m-601", "name": "Veg Hakka Noodles", "price": 119, "veg": True, "tag": ""},
            {"id": "m-602", "name": "Steamed Chicken Momos (8 pcs)", "price": 129, "veg": False, "tag": ""},
        ],
        "fssai_status": "expired",
        "fssai_number": "21519033001105 (Expired Oct 2026)",
        "verification_source": "FSSAI FoSCoS Registry (Renewal overdue)",
        "last_verified_date": "2026-11-25",
        "credentials": [],
        "hygiene_status": "unavailable",
        "hygiene_rating_text": None,
        "inspection_source": "No inspection on file",
        "inspected_at": None,
    },
]


def seed_database(db: Session) -> None:
    """Populate initial restaurants, users, complaints, and corrective actions if empty."""
    if db.query(Restaurant).count() > 0:
        return

    rest_map = {}
    for item in SEED_RESTAURANTS:
        rest = Restaurant(
            slug=item["slug"],
            name=item["name"],
            cuisine=item["cuisine"],
            area=item["area"],
            price_for_one=item["price_for_one"],
            rating=item["rating"],
            rating_count=item["rating_count"],
            delivery_time=item["delivery_time"],
            image_url=item["image_url"],
            menu_json=json.dumps(item["menu"]),
        )
        db.add(rest)
        db.flush()
        rest_map[item["slug"]] = rest

        db.add(
            VerificationRecord(
                restaurant_id=rest.id,
                fssai_status=item["fssai_status"],
                fssai_number=item["fssai_number"],
                verification_source=item["verification_source"],
                last_verified_date=item["last_verified_date"],
                credentials_json=json.dumps(item["credentials"]),
            )
        )
        db.add(
            HygieneRating(
                restaurant_id=rest.id,
                hygiene_status=item["hygiene_status"],
                hygiene_rating_text=item["hygiene_rating_text"],
                inspection_source=item["inspection_source"],
                inspected_at=item["inspected_at"],
            )
        )

    student = User(
        email="student@campus.edu",
        full_name="Aarav Sharma (Student)",
        password_hash=hash_password("student123"),
        role="student",
    )
    partner = User(
        email="partner@campusspice.in",
        full_name="Campus Spice Bowl Manager",
        password_hash=hash_password("partner123"),
        role="restaurant",
        restaurant_id=rest_map["rest-1"].id,
    )
    admin = User(
        email="admin@swiggy.com",
        full_name="Swiggy Quality Reviewer",
        password_hash=hash_password("admin123"),
        role="admin",
    )
    db.add_all([student, partner, admin])
    db.flush()

    cmp1 = Complaint(
        complaint_code="CMP-2026-1042",
        restaurant_id=rest_map["rest-1"].id,
        student_id=student.id,
        order_id="SWG-994120",
        category="PACKAGING",
        description="Gravy container lid was slightly loose on arrival; small leak inside bag.",
        status="resolved",
    )
    cmp2 = Complaint(
        complaint_code="CMP-2026-1089",
        restaurant_id=rest_map["rest-4"].id,
        student_id=student.id,
        order_id="SWG-998311",
        category="FOOD_QUALITY",
        description="Biryani arrived lukewarm and rice felt undercooked in the center.",
        status="in_review",
    )
    db.add_all([cmp1, cmp2])
    db.flush()

    ca1 = CorrectiveAction(
        action_code="IMP-101",
        restaurant_id=rest_map["rest-1"].id,
        complaint_id=cmp1.id,
        issue_summary="Recurring gravy leakage in budget thali boxes",
        action_taken="Switched to heat-sealed spill-proof containers; verified via partner photo audit.",
        evidence_file_name="sealed_containers_audit.jpg",
        status="approved",
        verified_at="2026-10-12",
    )
    ca2 = CorrectiveAction(
        action_code="IMP-104",
        restaurant_id=rest_map["rest-4"].id,
        complaint_id=None,
        issue_summary="Temperature drop & soggy raita cups during transit",
        action_taken="Added insulated foil pouches and separate sealed raita tubs.",
        evidence_file_name="insulated_pouches.jpg",
        status="approved",
        verified_at="2026-09-20",
    )
    ca3 = CorrectiveAction(
        action_code="IMP-108",
        restaurant_id=rest_map["rest-5"].id,
        complaint_id=None,
        issue_summary="Occasional missing cutlery on hostel deliveries",
        action_taken="Added pre-packed bio-spoon checklist at dispatch counter.",
        evidence_file_name="dispatch_checklist.jpg",
        status="approved",
        verified_at="2026-11-10",
    )
    db.add_all([ca1, ca2, ca3])
    db.flush()

    db.add(
        ReviewHistory(
            complaint_id=cmp1.id,
            corrective_action_id=ca1.id,
            reviewer_id=admin.id,
            decision="approved_corrective_action",
            notes="Verified heat-sealed container photos submitted by Campus Spice Bowl.",
        )
    )
    db.commit()
