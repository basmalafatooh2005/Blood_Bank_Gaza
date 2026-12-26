from fastapi import APIRouter, Depends, HTTPException, status

from app.auth import create_access_token, get_current_user, verify_password
from app.database import db_cursor
from app.schemas import LoginRequest

router = APIRouter(prefix="/api/auth", tags=["Authentication"])


@router.post("/login", status_code=status.HTTP_200_OK)
def login(body: LoginRequest):
    """Authenticate a user by email & password and return a JWT access token."""
    with db_cursor() as cur:
        cur.execute(
            """
            SELECT u.user_id, u.institution_id, u.full_name, u.email, u.password_hash,
                   u.role, u.is_active,
                   i.name AS institution_name, i.institution_type, i.location AS institution_location,
                   i.is_active AS institution_is_active
            FROM users u
            LEFT JOIN institutions i ON i.institution_id = u.institution_id
            WHERE LOWER(u.email) = LOWER(%s)
            """,
            (body.email,),
        )
        user = cur.fetchone()

    if not user or not verify_password(body.password, user["password_hash"]):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password.",
        )

    if not user["is_active"]:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="This user account is disabled.",
        )

    if user["role"] != "admin" and not user["institution_is_active"]:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Your institution account is currently disabled.",
        )

    token = create_access_token(user)
    return {
        "access_token": token,
        "token_type": "bearer",
        "user": {
            "user_id": user["user_id"],
            "full_name": user["full_name"],
            "email": user["email"],
            "role": user["role"],
            "institution_id": user["institution_id"],
            "institution_name": user["institution_name"],
            "institution_type": user["institution_type"],
            "institution_location": user["institution_location"],
        },
    }


@router.get("/me", status_code=status.HTTP_200_OK)
def get_me(current_user: dict = Depends(get_current_user)):
    """Return the currently authenticated user's profile, role, and institution."""
    return {
        "user_id": current_user["user_id"],
        "full_name": current_user["full_name"],
        "email": current_user["email"],
        "role": current_user["role"],
        "institution_id": current_user["institution_id"],
        "institution_name": current_user["institution_name"],
        "institution_type": current_user["institution_type"],
        "institution_location": current_user["institution_location"],
        "is_active": current_user["is_active"],
    }
