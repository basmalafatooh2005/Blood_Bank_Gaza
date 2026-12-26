from typing import Literal, Optional
from pydantic import BaseModel, Field

EMAIL_PATTERN = r"^[^@\s]+@[^@\s]+\.[^@\s]+$"

# Agreed Enum Literals (matching database/schema.sql & Team Agreement 100%)
InstitutionType = Literal["hospital", "blood_bank"]
UserRole = Literal["hospital", "blood_bank", "admin"]
BloodGroup = Literal["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"]
BloodComponent = Literal["Whole Blood", "Red Cells", "Platelets", "Plasma"]
RequestPriority = Literal["Normal", "Urgent", "Critical"]
RequestStatus = Literal["Pending", "Accepted", "Rejected", "Completed", "Cancelled"]


# ---------- Auth ----------
class LoginRequest(BaseModel):
    email: str = Field(..., pattern=EMAIL_PATTERN, max_length=150)
    password: str = Field(..., min_length=1)


# ---------- Blood Inventory ----------
class InventoryCreate(BaseModel):
    blood_group: BloodGroup
    blood_component: BloodComponent
    total_quantity: int = Field(..., ge=0)
    minimum_stock: int = Field(5, ge=0)


class InventoryUpdate(BaseModel):
    total_quantity: Optional[int] = Field(None, ge=0)
    minimum_stock: Optional[int] = Field(None, ge=0)


# ---------- Blood Requests ----------
class RequestCreate(BaseModel):
    inventory_id: int = Field(..., gt=0)
    requested_quantity: int = Field(..., gt=0)
    priority: RequestPriority = "Normal"


class RequestStatusUpdate(BaseModel):
    status: Literal["Accepted", "Rejected", "Completed", "Cancelled"]


# ---------- Institutions (Admin) ----------
class InstitutionCreate(BaseModel):
    name: str = Field(..., min_length=2, max_length=120)
    institution_type: InstitutionType
    location: str = Field(..., min_length=2, max_length=150)
    phone: Optional[str] = Field(None, max_length=25)
    is_active: bool = True


class InstitutionUpdate(BaseModel):
    name: Optional[str] = Field(None, min_length=2, max_length=120)
    institution_type: Optional[InstitutionType] = None
    location: Optional[str] = Field(None, min_length=2, max_length=150)
    phone: Optional[str] = Field(None, max_length=25)
    is_active: Optional[bool] = None


# ---------- Users (Admin) ----------
class UserCreate(BaseModel):
    institution_id: Optional[int] = None
    full_name: str = Field(..., min_length=2, max_length=100)
    email: str = Field(..., pattern=EMAIL_PATTERN, max_length=150)
    password: str = Field(..., min_length=6, max_length=100)
    role: UserRole
    is_active: bool = True


class UserUpdate(BaseModel):
    institution_id: Optional[int] = None
    full_name: Optional[str] = Field(None, min_length=2, max_length=100)
    role: Optional[UserRole] = None
    is_active: Optional[bool] = None
    password: Optional[str] = Field(None, min_length=6, max_length=100)
