from typing import Optional
import psycopg2
from fastapi import APIRouter, Depends, HTTPException, Query, Response, status

from app.auth import get_current_user, require_roles
from app.database import db_cursor
from app.schemas import BloodComponent, BloodGroup, InventoryCreate, InventoryUpdate

router = APIRouter(prefix="/api/inventory", tags=["Blood Inventory"])

INVENTORY_SELECT = """
SELECT
    bi.inventory_id,
    bi.institution_id,
    i.name AS institution_name,
    i.location,
    bi.blood_group,
    bi.blood_component,
    bi.total_quantity,
    bi.reserved_quantity,
    (bi.total_quantity - bi.reserved_quantity) AS available_quantity,
    bi.minimum_stock,
    ((bi.total_quantity - bi.reserved_quantity) < bi.minimum_stock) AS is_low_stock,
    bi.last_updated
FROM blood_inventory bi
JOIN institutions i ON i.institution_id = bi.institution_id
"""


@router.get("", status_code=status.HTTP_200_OK)
def list_inventory(
    blood_group: Optional[BloodGroup] = Query(None, description="Filter by blood group, e.g. A+ or O-"),
    blood_component: Optional[BloodComponent] = Query(None, description="Filter by blood component"),
    location: Optional[str] = Query(None, description="Case-insensitive partial match on institution location"),
    institution_id: Optional[int] = Query(None, gt=0, description="Filter by blood bank institution_id"),
    current_user: dict = Depends(get_current_user),
):
    """List and search blood inventory across active blood banks."""
    conditions = ["i.is_active = TRUE", "i.institution_type = 'blood_bank'"]
    params: list = []

    if blood_group:
        conditions.append("bi.blood_group = %s")
        params.append(blood_group)
    if blood_component:
        conditions.append("bi.blood_component = %s")
        params.append(blood_component)
    if location:
        conditions.append("LOWER(i.location) LIKE LOWER(%s)")
        params.append(f"%{location.strip()}%")
    if institution_id:
        conditions.append("bi.institution_id = %s")
        params.append(institution_id)

    sql = (
        INVENTORY_SELECT
        + " WHERE "
        + " AND ".join(conditions)
        + " ORDER BY i.name ASC, bi.blood_group ASC, bi.blood_component ASC"
    )
    with db_cursor() as cur:
        cur.execute(sql, params)
        rows = cur.fetchall()
    return [dict(r) for r in rows]


@router.get("/{inventory_id}", status_code=status.HTTP_200_OK)
def get_inventory_item(
    inventory_id: int,
    current_user: dict = Depends(get_current_user),
):
    """Get a single blood inventory record by ID."""
    with db_cursor() as cur:
        cur.execute(INVENTORY_SELECT + " WHERE bi.inventory_id = %s", (inventory_id,))
        row = cur.fetchone()
    if not row:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Inventory record not found.")
    return dict(row)


@router.post("", status_code=status.HTTP_201_CREATED)
def create_inventory_item(
    body: InventoryCreate,
    current_user: dict = Depends(require_roles("blood_bank")),
):
    """Create a new blood inventory record for the authenticated blood bank."""
    institution_id = current_user["institution_id"]
    try:
        with db_cursor(commit=True) as cur:
            cur.execute(
                """
                INSERT INTO blood_inventory
                    (institution_id, blood_group, blood_component, total_quantity, reserved_quantity, minimum_stock, last_updated)
                VALUES (%s, %s, %s, %s, 0, %s, NOW())
                RETURNING inventory_id
                """,
                (institution_id, body.blood_group, body.blood_component, body.total_quantity, body.minimum_stock),
            )
            new_id = cur.fetchone()["inventory_id"]

            if body.total_quantity < body.minimum_stock:
                cur.execute(
                    """
                    INSERT INTO alerts (institution_id, request_id, alert_type, message, is_read, created_at)
                    VALUES (%s, NULL, 'low_stock', %s, FALSE, NOW())
                    """,
                    (
                        institution_id,
                        f"Low stock alert: {body.blood_group} ({body.blood_component}) available quantity ({body.total_quantity}) is below minimum stock ({body.minimum_stock}).",
                    ),
                )

            cur.execute(INVENTORY_SELECT + " WHERE bi.inventory_id = %s", (new_id,))
            created = cur.fetchone()
        return dict(created)
    except psycopg2.errors.UniqueViolation:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="An inventory record for this blood group and component already exists in your blood bank.",
        )


@router.put("/{inventory_id}", status_code=status.HTTP_200_OK)
def update_inventory_item(
    inventory_id: int,
    body: InventoryUpdate,
    current_user: dict = Depends(require_roles("blood_bank")),
):
    """Update total_quantity and/or minimum_stock for an inventory record owned by the caller's blood bank."""
    if body.total_quantity is None and body.minimum_stock is None:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Provide at least one field to update: total_quantity or minimum_stock.",
        )

    with db_cursor(commit=True) as cur:
        cur.execute(
            "SELECT * FROM blood_inventory WHERE inventory_id = %s FOR UPDATE",
            (inventory_id,),
        )
        existing = cur.fetchone()
        if not existing:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Inventory record not found.")

        if existing["institution_id"] != current_user["institution_id"]:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Forbidden: you can only update inventory belonging to your own blood bank.",
            )

        new_total = body.total_quantity if body.total_quantity is not None else existing["total_quantity"]
        new_min = body.minimum_stock if body.minimum_stock is not None else existing["minimum_stock"]

        if new_total < existing["reserved_quantity"]:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail=f"total_quantity ({new_total}) cannot be less than reserved_quantity ({existing['reserved_quantity']}).",
            )

        cur.execute(
            """
            UPDATE blood_inventory
            SET total_quantity = %s,
                minimum_stock = %s,
                last_updated = NOW()
            WHERE inventory_id = %s
            """,
            (new_total, new_min, inventory_id),
        )

        new_available = new_total - existing["reserved_quantity"]
        if new_available < new_min:
            cur.execute(
                """
                INSERT INTO alerts (institution_id, request_id, alert_type, message, is_read, created_at)
                VALUES (%s, NULL, 'low_stock', %s, FALSE, NOW())
                """,
                (
                    existing["institution_id"],
                    f"Low stock alert: {existing['blood_group']} ({existing['blood_component']}) available quantity ({new_available}) is below minimum stock ({new_min}).",
                ),
            )

        cur.execute(INVENTORY_SELECT + " WHERE bi.inventory_id = %s", (inventory_id,))
        updated = cur.fetchone()

    return dict(updated)


@router.delete("/{inventory_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_inventory_item(
    inventory_id: int,
    current_user: dict = Depends(require_roles("blood_bank")),
):
    """Delete an UNUSED blood inventory record owned by the caller's blood bank."""
    with db_cursor(commit=True) as cur:
        cur.execute(
            "SELECT * FROM blood_inventory WHERE inventory_id = %s FOR UPDATE",
            (inventory_id,),
        )
        existing = cur.fetchone()
        if not existing:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Inventory record not found.")

        if existing["institution_id"] != current_user["institution_id"]:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Forbidden: you can only delete inventory belonging to your own blood bank.",
            )

        cur.execute(
            "SELECT COUNT(*) AS cnt FROM blood_requests WHERE inventory_id = %s",
            (inventory_id,),
        )
        linked_count = cur.fetchone()["cnt"]
        if linked_count > 0 or existing["reserved_quantity"] > 0:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="Cannot delete this inventory record because it is linked to existing blood requests.",
            )

        cur.execute("DELETE FROM blood_inventory WHERE inventory_id = %s", (inventory_id,))

    return Response(status_code=status.HTTP_204_NO_CONTENT)
