from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status

from app.auth import get_current_user, require_roles
from app.database import db_cursor
from app.schemas import RequestCreate, RequestPriority, RequestStatus, RequestStatusUpdate

router = APIRouter(prefix="/api/requests", tags=["Blood Requests"])

REQUEST_SELECT = """
SELECT
    br.request_id,
    br.hospital_id,
    h.name AS hospital_name,
    br.blood_bank_id,
    b.name AS blood_bank_name,
    br.requested_by,
    u.full_name AS requested_by_name,
    br.inventory_id,
    bi.blood_group,
    bi.blood_component,
    br.requested_quantity,
    br.priority,
    br.status,
    br.created_at,
    br.updated_at
FROM blood_requests br
JOIN institutions h ON h.institution_id = br.hospital_id
JOIN institutions b ON b.institution_id = br.blood_bank_id
JOIN users u ON u.user_id = br.requested_by
JOIN blood_inventory bi ON bi.inventory_id = br.inventory_id
"""


def _assert_can_view_request(req: dict, user: dict):
    role = user["role"]
    if role == "admin":
        return
    if role == "hospital" and req["hospital_id"] == user["institution_id"]:
        return
    if role == "blood_bank" and req["blood_bank_id"] == user["institution_id"]:
        return
    raise HTTPException(
        status_code=status.HTTP_403_FORBIDDEN,
        detail="Forbidden: you cannot access requests belonging to another institution.",
    )


@router.get("", status_code=status.HTTP_200_OK)
def list_requests(
    req_status: Optional[RequestStatus] = Query(None, alias="status", description="Filter by request status"),
    priority: Optional[RequestPriority] = Query(None, description="Filter by priority"),
    current_user: dict = Depends(get_current_user),
):
    """List requests scoped to the caller's institution (or all requests for Admin)."""
    conditions = []
    params: list = []

    if current_user["role"] == "hospital":
        conditions.append("br.hospital_id = %s")
        params.append(current_user["institution_id"])
    elif current_user["role"] == "blood_bank":
        conditions.append("br.blood_bank_id = %s")
        params.append(current_user["institution_id"])

    if req_status:
        conditions.append("br.status = %s")
        params.append(req_status)
    if priority:
        conditions.append("br.priority = %s")
        params.append(priority)

    sql = REQUEST_SELECT
    if conditions:
        sql += " WHERE " + " AND ".join(conditions)
    sql += " ORDER BY br.created_at DESC"

    with db_cursor() as cur:
        cur.execute(sql, params)
        rows = cur.fetchall()
    return [dict(r) for r in rows]


@router.get("/{request_id}", status_code=status.HTTP_200_OK)
def get_request_detail(
    request_id: int,
    current_user: dict = Depends(get_current_user),
):
    """Get details of a specific blood request (institution-isolated)."""
    with db_cursor() as cur:
        cur.execute(REQUEST_SELECT + " WHERE br.request_id = %s", (request_id,))
        row = cur.fetchone()
    if not row:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Blood request not found.")
    _assert_can_view_request(row, current_user)
    return dict(row)


@router.post("", status_code=status.HTTP_201_CREATED)
def create_request(
    body: RequestCreate,
    current_user: dict = Depends(require_roles("hospital")),
):
    """
    Create a new Pending blood request.
    Hospital ID and user ID are derived strictly from the JWT token;
    Blood Bank ID is derived from the referenced inventory record.
    """
    hospital_id = current_user["institution_id"]
    user_id = current_user["user_id"]

    with db_cursor(commit=True) as cur:
        cur.execute(
            """
            SELECT bi.inventory_id, bi.institution_id AS blood_bank_id,
                   bi.blood_group, bi.blood_component,
                   i.name AS blood_bank_name, i.institution_type, i.is_active
            FROM blood_inventory bi
            JOIN institutions i ON i.institution_id = bi.institution_id
            WHERE bi.inventory_id = %s
            """,
            (body.inventory_id,),
        )
        inv = cur.fetchone()
        if not inv or not inv["is_active"] or inv["institution_type"] != "blood_bank":
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Referenced blood inventory record not found or blood bank is inactive.",
            )

        if inv["blood_bank_id"] == hospital_id:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="A hospital cannot send a blood request to itself.",
            )

        cur.execute(
            """
            INSERT INTO blood_requests
                (hospital_id, blood_bank_id, requested_by, inventory_id, requested_quantity, priority, status, created_at, updated_at)
            VALUES (%s, %s, %s, %s, %s, %s, 'Pending', NOW(), NOW())
            RETURNING request_id
            """,
            (hospital_id, inv["blood_bank_id"], user_id, body.inventory_id, body.requested_quantity, body.priority),
        )
        request_id = cur.fetchone()["request_id"]

        # Log initial history entry
        cur.execute(
            """
            INSERT INTO request_history (request_id, changed_by, old_status, new_status, changed_at)
            VALUES (%s, %s, NULL, 'Pending', NOW())
            """,
            (request_id, user_id),
        )

        # Notify receiving blood bank
        alert_type = "urgent_request" if body.priority in ("Urgent", "Critical") else "status_change"
        cur.execute(
            """
            INSERT INTO alerts (institution_id, request_id, alert_type, message, is_read, created_at)
            VALUES (%s, %s, %s, %s, FALSE, NOW())
            """,
            (
                inv["blood_bank_id"],
                request_id,
                alert_type,
                f"New {body.priority} request #{request_id} from {current_user['institution_name']} for {body.requested_quantity} units of {inv['blood_group']} ({inv['blood_component']}).",
            ),
        )

        cur.execute(REQUEST_SELECT + " WHERE br.request_id = %s", (request_id,))
        created = cur.fetchone()

    return dict(created)


@router.patch("/{request_id}/status", status_code=status.HTTP_200_OK)
def update_request_status(
    request_id: int,
    body: RequestStatusUpdate,
    current_user: dict = Depends(require_roles("hospital", "blood_bank")),
):
    """
    Transition a blood request through its lifecycle inside a single locked DB transaction:
      - Pending  -> Accepted  (Blood Bank only; reserves stock if available >= requested)
      - Pending  -> Rejected  (Blood Bank only; no stock change)
      - Pending  -> Cancelled (Hospital only; own request; no stock change)
      - Accepted -> Completed (Blood Bank only; deducts total & reserved stock)
      - Accepted -> Cancelled (Blood Bank only; releases reserved stock)
    """
    new_status = body.status
    role = current_user["role"]
    inst_id = current_user["institution_id"]
    user_id = current_user["user_id"]

    with db_cursor(commit=True) as cur:
        # Lock request row first
        cur.execute(
            "SELECT * FROM blood_requests WHERE request_id = %s FOR UPDATE",
            (request_id,),
        )
        req = cur.fetchone()
        if not req:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Blood request not found.")

        old_status = req["status"]
        qty = req["requested_quantity"]

        # Verify ownership & allowed transitions strictly on the server
        if role == "hospital":
            if req["hospital_id"] != inst_id:
                raise HTTPException(
                    status_code=status.HTTP_403_FORBIDDEN,
                    detail="Forbidden: you can only cancel requests created by your own hospital.",
                )
            if new_status != "Cancelled":
                raise HTTPException(
                    status_code=status.HTTP_403_FORBIDDEN,
                    detail="Forbidden: hospital staff can only cancel a Pending request.",
                )
            if old_status != "Pending":
                raise HTTPException(
                    status_code=status.HTTP_409_CONFLICT,
                    detail=f"Cannot cancel request in '{old_status}' status. Hospital can only cancel Pending requests.",
                )

        elif role == "blood_bank":
            if req["blood_bank_id"] != inst_id:
                raise HTTPException(
                    status_code=status.HTTP_403_FORBIDDEN,
                    detail="Forbidden: you can only manage requests directed to your own blood bank.",
                )

            allowed_transitions = {
                "Pending": {"Accepted", "Rejected"},
                "Accepted": {"Completed", "Cancelled"},
            }
            if new_status not in allowed_transitions.get(old_status, set()):
                raise HTTPException(
                    status_code=status.HTTP_409_CONFLICT,
                    detail=f"Invalid status transition from '{old_status}' to '{new_status}'.",
                )

        # Lock inventory row for transactional stock updates
        cur.execute(
            "SELECT * FROM blood_inventory WHERE inventory_id = %s FOR UPDATE",
            (req["inventory_id"],),
        )
        inv = cur.fetchone()

        if old_status == "Pending" and new_status == "Accepted":
            available = inv["total_quantity"] - inv["reserved_quantity"]
            if available < qty:
                raise HTTPException(
                    status_code=status.HTTP_409_CONFLICT,
                    detail=f"Insufficient available stock: requested {qty}, available {available}.",
                )
            new_reserved = inv["reserved_quantity"] + qty
            cur.execute(
                """
                UPDATE blood_inventory
                SET reserved_quantity = %s, last_updated = NOW()
                WHERE inventory_id = %s
                """,
                (new_reserved, inv["inventory_id"]),
            )
            new_available = inv["total_quantity"] - new_reserved
            if new_available < inv["minimum_stock"]:
                cur.execute(
                    """
                    INSERT INTO alerts (institution_id, request_id, alert_type, message, is_read, created_at)
                    VALUES (%s, NULL, 'low_stock', %s, FALSE, NOW())
                    """,
                    (
                        inv["institution_id"],
                        f"Low stock alert: {inv['blood_group']} ({inv['blood_component']}) available quantity ({new_available}) is below minimum stock ({inv['minimum_stock']}).",
                    ),
                )

        elif old_status == "Accepted" and new_status == "Completed":
            cur.execute(
                """
                UPDATE blood_inventory
                SET total_quantity = total_quantity - %s,
                    reserved_quantity = reserved_quantity - %s,
                    last_updated = NOW()
                WHERE inventory_id = %s
                """,
                (qty, qty, inv["inventory_id"]),
            )

        elif old_status == "Accepted" and new_status == "Cancelled":
            cur.execute(
                """
                UPDATE blood_inventory
                SET reserved_quantity = reserved_quantity - %s,
                    last_updated = NOW()
                WHERE inventory_id = %s
                """,
                (qty, inv["inventory_id"]),
            )

        # Update request status
        cur.execute(
            """
            UPDATE blood_requests
            SET status = %s, updated_at = NOW()
            WHERE request_id = %s
            """,
            (new_status, request_id),
        )

        # Record audit history
        cur.execute(
            """
            INSERT INTO request_history (request_id, changed_by, old_status, new_status, changed_at)
            VALUES (%s, %s, %s, %s, NOW())
            """,
            (request_id, user_id, old_status, new_status),
        )

        # Notify the counterparty institution
        notify_institution = req["blood_bank_id"] if role == "hospital" else req["hospital_id"]
        cur.execute(
            """
            INSERT INTO alerts (institution_id, request_id, alert_type, message, is_read, created_at)
            VALUES (%s, %s, 'status_change', %s, FALSE, NOW())
            """,
            (
                notify_institution,
                request_id,
                f"Request #{request_id} ({qty} units of {inv['blood_group']} {inv['blood_component']}) status changed from {old_status} to {new_status}.",
            ),
        )

        cur.execute(REQUEST_SELECT + " WHERE br.request_id = %s", (request_id,))
        updated = cur.fetchone()

    return dict(updated)


@router.get("/{request_id}/history", status_code=status.HTTP_200_OK)
def get_request_history(
    request_id: int,
    current_user: dict = Depends(get_current_user),
):
    """Return the chronological status transition history for a request."""
    with db_cursor() as cur:
        cur.execute("SELECT request_id, hospital_id, blood_bank_id FROM blood_requests WHERE request_id = %s", (request_id,))
        req = cur.fetchone()
        if not req:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Blood request not found.")
        _assert_can_view_request(req, current_user)

        cur.execute(
            """
            SELECT rh.history_id, rh.request_id, rh.changed_by,
                   u.full_name AS changed_by_name, u.role AS changed_by_role,
                   rh.old_status, rh.new_status, rh.changed_at
            FROM request_history rh
            JOIN users u ON u.user_id = rh.changed_by
            WHERE rh.request_id = %s
            ORDER BY rh.changed_at ASC, rh.history_id ASC
            """,
            (request_id,),
        )
        rows = cur.fetchall()
    return [dict(r) for r in rows]
