"""SQLAlchemy ORM models for all 10 FoodTrust entities."""

from datetime import datetime, timezone
from typing import Optional

from sqlalchemy import DateTime, Float, ForeignKey, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.database import Base


def utcnow() -> datetime:
    return datetime.now(timezone.utc)


class User(Base):
    """1. Users (student, restaurant partner, admin reviewer)."""

    __tablename__ = "users"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    email: Mapped[str] = mapped_column(String(255), unique=True, index=True, nullable=False)
    full_name: Mapped[str] = mapped_column(String(120), nullable=False)
    password_hash: Mapped[str] = mapped_column(String(255), nullable=False)
    role: Mapped[str] = mapped_column(String(32), default="student", nullable=False)
    restaurant_id: Mapped[Optional[int]] = mapped_column(
        ForeignKey("restaurants.id"), nullable=True
    )
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow)

    restaurant = relationship("Restaurant", back_populates="staff_users")
    complaints = relationship("Complaint", back_populates="student")
    responses = relationship("RestaurantResponse", back_populates="responder")
    reviews = relationship("ReviewHistory", back_populates="reviewer")


class Restaurant(Base):
    """2. Restaurants."""

    __tablename__ = "restaurants"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    slug: Mapped[str] = mapped_column(String(64), unique=True, index=True, nullable=False)
    name: Mapped[str] = mapped_column(String(160), nullable=False)
    cuisine: Mapped[str] = mapped_column(String(200), nullable=False)
    area: Mapped[str] = mapped_column(String(120), nullable=False)
    price_for_one: Mapped[int] = mapped_column(Integer, nullable=False)
    rating: Mapped[float] = mapped_column(Float, default=4.0)
    rating_count: Mapped[str] = mapped_column(String(32), default="100+")
    delivery_time: Mapped[str] = mapped_column(String(40), default="20-25 mins")
    image_url: Mapped[str] = mapped_column(Text, default="")
    menu_json: Mapped[str] = mapped_column(Text, default="[]")
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow)

    staff_users = relationship("User", back_populates="restaurant")
    verification_records = relationship(
        "VerificationRecord", back_populates="restaurant", cascade="all, delete-orphan"
    )
    hygiene_ratings = relationship(
        "HygieneRating", back_populates="restaurant", cascade="all, delete-orphan"
    )
    complaints = relationship(
        "Complaint", back_populates="restaurant", cascade="all, delete-orphan"
    )
    corrective_actions = relationship(
        "CorrectiveAction", back_populates="restaurant", cascade="all, delete-orphan"
    )


class VerificationRecord(Base):
    """3. VerificationRecords (FSSAI licence verification, separate from hygiene)."""

    __tablename__ = "verification_records"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    restaurant_id: Mapped[int] = mapped_column(ForeignKey("restaurants.id"), nullable=False)
    fssai_status: Mapped[str] = mapped_column(String(32), default="unavailable", nullable=False)
    fssai_number: Mapped[str] = mapped_column(String(120), default="Unavailable")
    verification_source: Mapped[str] = mapped_column(String(255), default="")
    last_verified_date: Mapped[str] = mapped_column(String(32), default="")
    credentials_json: Mapped[str] = mapped_column(Text, default="[]")
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow)

    restaurant = relationship("Restaurant", back_populates="verification_records")


class HygieneRating(Base):
    """4. HygieneRatings (Official hygiene inspection rating, independent of FSSAI)."""

    __tablename__ = "hygiene_ratings"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    restaurant_id: Mapped[int] = mapped_column(ForeignKey("restaurants.id"), nullable=False)
    hygiene_status: Mapped[str] = mapped_column(String(32), default="unavailable", nullable=False)
    hygiene_rating_text: Mapped[Optional[str]] = mapped_column(String(120), nullable=True)
    inspection_source: Mapped[str] = mapped_column(String(255), default="")
    inspected_at: Mapped[Optional[str]] = mapped_column(String(32), nullable=True)

    restaurant = relationship("Restaurant", back_populates="hygiene_ratings")


class Complaint(Base):
    """5. Complaints."""

    __tablename__ = "complaints"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    complaint_code: Mapped[str] = mapped_column(String(40), unique=True, index=True, nullable=False)
    restaurant_id: Mapped[int] = mapped_column(ForeignKey("restaurants.id"), nullable=False)
    student_id: Mapped[Optional[int]] = mapped_column(ForeignKey("users.id"), nullable=True)
    order_id: Mapped[str] = mapped_column(String(64), nullable=False)
    category: Mapped[str] = mapped_column(String(40), nullable=False)
    description: Mapped[str] = mapped_column(Text, nullable=False)
    status: Mapped[str] = mapped_column(String(32), default="pending", nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow)

    restaurant = relationship("Restaurant", back_populates="complaints")
    student = relationship("User", back_populates="complaints")
    evidence_items = relationship(
        "ComplaintEvidence", back_populates="complaint", cascade="all, delete-orphan"
    )
    ai_analysis = relationship(
        "AIAnalysis", back_populates="complaint", uselist=False, cascade="all, delete-orphan"
    )
    responses = relationship(
        "RestaurantResponse", back_populates="complaint", cascade="all, delete-orphan"
    )
    corrective_actions = relationship("CorrectiveAction", back_populates="complaint")
    review_history = relationship(
        "ReviewHistory", back_populates="complaint", cascade="all, delete-orphan"
    )


class ComplaintEvidence(Base):
    """6. ComplaintEvidence."""

    __tablename__ = "complaint_evidence"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    complaint_id: Mapped[int] = mapped_column(ForeignKey("complaints.id"), nullable=False)
    file_name: Mapped[str] = mapped_column(String(255), nullable=False)
    file_path: Mapped[str] = mapped_column(String(500), nullable=False)
    mime_type: Mapped[str] = mapped_column(String(80), default="image/jpeg")
    uploaded_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow)

    complaint = relationship("Complaint", back_populates="evidence_items")


class AIAnalysis(Base):
    """7. AIAnalysis."""

    __tablename__ = "ai_analysis"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    complaint_id: Mapped[int] = mapped_column(
        ForeignKey("complaints.id"), unique=True, nullable=False
    )
    predicted_category: Mapped[str] = mapped_column(String(40), nullable=False)
    confidence: Mapped[float] = mapped_column(Float, default=0.0)
    explanation: Mapped[str] = mapped_column(Text, default="")
    similar_complaint_ids_json: Mapped[str] = mapped_column(Text, default="[]")
    priority_recommendation: Mapped[str] = mapped_column(String(16), default="medium")
    analyzed_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow)

    complaint = relationship("Complaint", back_populates="ai_analysis")


class RestaurantResponse(Base):
    """8. RestaurantResponses."""

    __tablename__ = "restaurant_responses"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    complaint_id: Mapped[int] = mapped_column(ForeignKey("complaints.id"), nullable=False)
    responder_id: Mapped[int] = mapped_column(ForeignKey("users.id"), nullable=False)
    message: Mapped[str] = mapped_column(Text, nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow)

    complaint = relationship("Complaint", back_populates="responses")
    responder = relationship("User", back_populates="responses")


class CorrectiveAction(Base):
    """9. CorrectiveActions."""

    __tablename__ = "corrective_actions"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    action_code: Mapped[str] = mapped_column(String(40), unique=True, nullable=False)
    restaurant_id: Mapped[int] = mapped_column(ForeignKey("restaurants.id"), nullable=False)
    complaint_id: Mapped[Optional[int]] = mapped_column(ForeignKey("complaints.id"), nullable=True)
    issue_summary: Mapped[str] = mapped_column(Text, nullable=False)
    action_taken: Mapped[str] = mapped_column(Text, nullable=False)
    evidence_file_name: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    status: Mapped[str] = mapped_column(String(32), default="pending", nullable=False)
    verified_at: Mapped[Optional[str]] = mapped_column(String(32), nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow)

    restaurant = relationship("Restaurant", back_populates="corrective_actions")
    complaint = relationship("Complaint", back_populates="corrective_actions")
    review_history = relationship("ReviewHistory", back_populates="corrective_action")


class ReviewHistory(Base):
    """10. ReviewHistory."""

    __tablename__ = "review_history"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    complaint_id: Mapped[Optional[int]] = mapped_column(ForeignKey("complaints.id"), nullable=True)
    corrective_action_id: Mapped[Optional[int]] = mapped_column(
        ForeignKey("corrective_actions.id"), nullable=True
    )
    reviewer_id: Mapped[int] = mapped_column(ForeignKey("users.id"), nullable=False)
    decision: Mapped[str] = mapped_column(String(64), nullable=False)
    notes: Mapped[str] = mapped_column(Text, default="")
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow)

    complaint = relationship("Complaint", back_populates="review_history")
    corrective_action = relationship("CorrectiveAction", back_populates="review_history")
    reviewer = relationship("User", back_populates="reviews")
