from fastapi import APIRouter, Depends, HTTPException, Query, status

from app.auth import get_current_user
from app.database import db_cursor

router = APIRouter(prefix="/api/alerts", tags=["Alerts"])


@router.get("", status_code=status.HTTP_200_OK)
def list_alerts(
    unread_only: bool = Query(False, description="Set true to return only unread alerts"),
    current_user: dict = Depends(get_current_user),
):
    """List alerts for the authenticated user's institution (or all alerts for Admin)."""
    conditions = []
    params: list = []

    if current_user["role"] != "admin":
        conditions.append("a.institution_id = %s")
        params.append(current_user["institution_id"])

    if unread_only:
        conditions.append("a.is_read = FALSE")

    sql = """
    SELECT a.alert_id, a.institution_id, i.name AS institution_name,
           a.request_id, a.alert_type, a.message, a.is_read, a.created_at
    FROM alerts a
    JOIN institutions i ON i.institution_id = a.institution_id
    """
    if conditions:
        sql += " WHERE " + " AND ".join(conditions)
    sql += " ORDER BY a.created_at DESC"

    with db_cursor() as cur:
        cur.execute(sql, params)
        rows = cur.fetchall()
    return [dict(r) for r in rows]


@router.patch("/{alert_id}/read", status_code=status.HTTP_200_OK)
def mark_alert_read(
    alert_id: int,
    current_user: dict = Depends(get_current_user),
):
    """Mark an alert belonging to the caller's institution as read."""
    with db_cursor(commit=True) as cur:
        cur.execute("SELECT * FROM alerts WHERE alert_id = %s", (alert_id,))
        alert = cur.fetchone()
        if not alert:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Alert not found.")

        if current_user["role"] != "admin" and alert["institution_id"] != current_user["institution_id"]:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Forbidden: you can only update alerts belonging to your own institution.",
            )

        cur.execute(
            """
            UPDATE alerts
            SET is_read = TRUE
            WHERE alert_id = %s
            RETURNING alert_id, institution_id, request_id, alert_type, message, is_read, created_at
            """,
            (alert_id,),
        )
        updated = cur.fetchone()
    return dict(updated)
