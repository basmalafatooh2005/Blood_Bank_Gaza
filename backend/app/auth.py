from datetime import datetime, timedelta, timezone
from typing import Callable, Iterable

import bcrypt
import jwt
from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer

from app.config import JWT_ALGORITHM, JWT_EXPIRE_MINUTES, JWT_SECRET
from app.database import db_cursor

bearer_scheme = HTTPBearer(auto_error=False)


def hash_password(plain_password: str) -> str:
    """Hash a plaintext password securely using bcrypt."""
    return bcrypt.hashpw(plain_password.encode("utf-8"), bcrypt.gensalt()).decode("utf-8")


def verify_password(plain_password: str, password_hash: str) -> bool:
    """Verify a plaintext password against a stored bcrypt hash ($2b$ / $2y$)."""
    try:
        normalized = password_hash
        if normalized.startswith("$2y$"):
            normalized = "$2b$" + normalized[4:]
        return bcrypt.checkpw(plain_password.encode("utf-8"), normalized.encode("utf-8"))
    except Exception:
        return False


def create_access_token(user: dict) -> str:
    """Generate a signed JWT access token containing user identity and role."""
    now = datetime.now(timezone.utc)
    payload = {
        "sub": str(user["user_id"]),
        "email": user["email"],
        "role": user["role"],
        "institution_id": user["institution_id"],
        "iat": now,
        "exp": now + timedelta(minutes=JWT_EXPIRE_MINUTES),
    }
    return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALGORITHM)


def get_current_user(
    credentials: HTTPAuthorizationCredentials | None = Depends(bearer_scheme),
) -> dict:
    """
    Decode JWT token, load fresh user + institution state from PostgreSQL,
    and block inactive users or users belonging to inactive institutions.
    """
    if credentials is None or credentials.scheme.lower() != "bearer":
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Authentication required. Provide Authorization: Bearer <token>.",
            headers={"WWW-Authenticate": "Bearer"},
        )

    token = credentials.credentials
    try:
        payload = jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGORITHM])
        user_id = int(payload["sub"])
    except jwt.ExpiredSignatureError:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Access token has expired. Please log in again.",
        )
    except (jwt.InvalidTokenError, KeyError, ValueError):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid authentication token.",
        )

    with db_cursor() as cur:
        cur.execute(
            """
            SELECT u.user_id, u.institution_id, u.full_name, u.email, u.role, u.is_active,
                   i.name AS institution_name, i.institution_type, i.location AS institution_location,
                   i.is_active AS institution_is_active
            FROM users u
            LEFT JOIN institutions i ON i.institution_id = u.institution_id
            WHERE u.user_id = %s
            """,
            (user_id,),
        )
        user = cur.fetchone()

    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="User account not found.",
        )
    if not user["is_active"]:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="User account is disabled.",
        )
    if user["role"] != "admin" and not user["institution_is_active"]:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Your institution account is disabled.",
        )

    return dict(user)


def require_roles(*allowed_roles: str) -> Callable:
    """FastAPI dependency enforcing server-side Role-Based Access Control (RBAC)."""
    allowed: Iterable[str] = set(allowed_roles)

    def _checker(current_user: dict = Depends(get_current_user)) -> dict:
        if current_user["role"] not in allowed:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail=f"Forbidden: this action requires role in {sorted(allowed)}.",
            )
        return current_user

    return _checker
