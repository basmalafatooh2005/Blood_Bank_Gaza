from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status

from app.auth import get_current_user, require_roles
from app.database import db_cursor
from app.schemas import InstitutionCreate, InstitutionType, InstitutionUpdate

router = APIRouter(prefix="/api/institutions", tags=["Institutions"])


@router.get("", status_code=status.HTTP_200_OK)
def list_institutions(
    institution_type: Optional[InstitutionType] = Query(None, description="Filter by hospital or blood_bank"),
    active_only: bool = Query(False, description="Return only active institutions"),
    current_user: dict = Depends(get_current_user),
):
    """List hospitals and blood banks."""
    conditions = []
    params: list = []

    if institution_type:
        conditions.append("institution_type = %s")
        params.append(institution_type)
    if active_only or current_user["role"] != "admin":
        conditions.append("is_active = TRUE")

    sql = "SELECT institution_id, name, institution_type, location, phone, is_active FROM institutions"
    if conditions:
        sql += " WHERE " + " AND ".join(conditions)
    sql += " ORDER BY institution_type ASC, name ASC"

    with db_cursor() as cur:
        cur.execute(sql, params)
        rows = cur.fetchall()
    return [dict(r) for r in rows]


@router.post("", status_code=status.HTTP_201_CREATED)
def create_institution(
    body: InstitutionCreate,
    current_user: dict = Depends(require_roles("admin")),
):
    """Create a new hospital or blood bank (Admin only)."""
    with db_cursor(commit=True) as cur:
        cur.execute(
            """
            INSERT INTO institutions (name, institution_type, location, phone, is_active)
            VALUES (%s, %s, %s, %s, %s)
            RETURNING institution_id, name, institution_type, location, phone, is_active
            """,
            (body.name, body.institution_type, body.location, body.phone, body.is_active),
        )
        created = cur.fetchone()
    return dict(created)


@router.put("/{institution_id}", status_code=status.HTTP_200_OK)
def update_institution(
    institution_id: int,
    body: InstitutionUpdate,
    current_user: dict = Depends(require_roles("admin")),
):
    """Update institution details or activate/deactivate it (Admin only)."""
    updates = body.model_dump(exclude_unset=True)
    if not updates:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="No fields provided for update.")

    with db_cursor(commit=True) as cur:
        cur.execute("SELECT * FROM institutions WHERE institution_id = %s", (institution_id,))
        if not cur.fetchone():
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Institution not found.")

        set_clauses = [f"{col} = %s" for col in updates.keys()]
        values = list(updates.values()) + [institution_id]
        cur.execute(
            f"""
            UPDATE institutions
            SET {', '.join(set_clauses)}
            WHERE institution_id = %s
            RETURNING institution_id, name, institution_type, location, phone, is_active
            """,
            values,
        )
        updated = cur.fetchone()
    return dict(updated)
