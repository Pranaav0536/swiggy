"""Pydantic schemas for FoodTrust API requests and responses."""

from datetime import datetime
from typing import List, Optional
from pydantic import BaseModel, EmailStr, Field


class UserRegisterRequest(BaseModel):
    email: EmailStr
    full_name: str = Field(min_length=2, max_length=120)
    password: str = Field(min_length=6, max_length=128)
    role: str = Field(default="student", pattern="^(student|restaurant|admin)$")
    restaurant_id: Optional[int] = None


class UserLoginRequest(BaseModel):
    email: EmailStr
    password: str = Field(min_length=1)


class UserOut(BaseModel):
    id: int
    email: str
    full_name: str
    role: str
    restaurant_id: Optional[int] = None


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserOut


class ComplaintCreateRequest(BaseModel):
    restaurant_id: str
    order_id: str = Field(min_length=3, max_length=64)
    category: str = Field(
        pattern="^(FOOD_QUALITY|PACKAGING|FOREIGN_OBJECT|SUSPECTED_HYGIENE)$"
    )
    description: str = Field(min_length=5, max_length=2000)


class RestaurantResponseCreate(BaseModel):
    message: str = Field(min_length=3, max_length=2000)


class CorrectiveActionCreate(BaseModel):
    complaint_id: Optional[int] = None
    issue_summary: str = Field(min_length=5, max_length=500)
    action_taken: str = Field(min_length=5, max_length=2000)
    evidence_file_name: Optional[str] = None


class AdminReviewCreate(BaseModel):
    decision: str = Field(min_length=2, max_length=64)
    notes: str = Field(default="", max_length=2000)
    new_status: Optional[str] = Field(
        default=None, pattern="^(pending|in_review|resolved|rejected|approved)$"
    )
