import psycopg2
from fastapi import APIRouter, Depends, HTTPException, status

from app.auth import hash_password, require_roles
from app.database import db_cursor
from app.schemas import UserCreate, UserUpdate

router = APIRouter(prefix="/api/users", tags=["Users (Admin)"])

USER_SELECT = """
SELECT u.user_id, u.institution_id, i.name AS institution_name,
       u.full_name, u.email, u.role, u.is_active
FROM users u
LEFT JOIN institutions i ON i.institution_id = u.institution_id
"""


@router.get("", status_code=status.HTTP_200_OK)
def list_users(current_user: dict = Depends(require_roles("admin"))):
    """List all user accounts (Admin only, password hashes are never returned)."""
    with db_cursor() as cur:
        cur.execute(USER_SELECT + " ORDER BY u.user_id ASC")
        rows = cur.fetchall()
    return [dict(r) for r in rows]


@router.post("", status_code=status.HTTP_201_CREATED)
def create_user(
    body: UserCreate,
    current_user: dict = Depends(require_roles("admin")),
):
    """Create a new user account with a bcrypt-hashed password (Admin only)."""
    if body.role != "admin" and body.institution_id is None:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="institution_id is required for hospital and blood_bank users.",
        )

    pw_hash = hash_password(body.password)
    try:
        with db_cursor(commit=True) as cur:
            if body.institution_id is not None:
                cur.execute(
                    "SELECT institution_id, institution_type FROM institutions WHERE institution_id = %s",
                    (body.institution_id,),
                )
                inst = cur.fetchone()
                if not inst:
                    raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Institution not found.")
                if body.role in ("hospital", "blood_bank") and inst["institution_type"] != body.role:
                    raise HTTPException(
                        status_code=status.HTTP_400_BAD_REQUEST,
                        detail=f"User role '{body.role}' does not match institution_type '{inst['institution_type']}'.",
                    )

            cur.execute(
                """
                INSERT INTO users (institution_id, full_name, email, password_hash, role, is_active)
                VALUES (%s, %s, %s, %s, %s, %s)
                RETURNING user_id
                """,
                (body.institution_id, body.full_name, body.email.lower(), pw_hash, body.role, body.is_active),
            )
            new_id = cur.fetchone()["user_id"]
            cur.execute(USER_SELECT + " WHERE u.user_id = %s", (new_id,))
            created = cur.fetchone()
        return dict(created)
    except psycopg2.errors.UniqueViolation:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="A user with this email already exists.",
        )


@router.put("/{user_id}", status_code=status.HTTP_200_OK)
def update_user(
    user_id: int,
    body: UserUpdate,
    current_user: dict = Depends(require_roles("admin")),
):
    """Update a user's profile, role, institution, active status, or password (Admin only)."""
    updates = body.model_dump(exclude_unset=True)
    if not updates:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="No fields provided for update.")

    with db_cursor(commit=True) as cur:
        cur.execute("SELECT * FROM users WHERE user_id = %s", (user_id,))
        existing = cur.fetchone()
        if not existing:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found.")

        new_role = updates.get("role", existing["role"])
        new_inst = updates["institution_id"] if "institution_id" in updates else existing["institution_id"]

        if new_role != "admin" and new_inst is None:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="institution_id is required for hospital and blood_bank users.",
            )

        if new_inst is not None:
            cur.execute(
                "SELECT institution_id, institution_type FROM institutions WHERE institution_id = %s",
                (new_inst,),
            )
            inst = cur.fetchone()
            if not inst:
                raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Institution not found.")
            if new_role in ("hospital", "blood_bank") and inst["institution_type"] != new_role:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail=f"User role '{new_role}' does not match institution_type '{inst['institution_type']}'.",
                )

        if "password" in updates:
            updates["password_hash"] = hash_password(updates.pop("password"))

        set_clauses = [f"{col} = %s" for col in updates.keys()]
        values = list(updates.values()) + [user_id]
        cur.execute(
            f"UPDATE users SET {', '.join(set_clauses)} WHERE user_id = %s",
            values,
        )
        cur.execute(USER_SELECT + " WHERE u.user_id = %s", (user_id,))
        updated = cur.fetchone()
    return dict(updated)
