from fastapi import APIRouter, Depends, status

from app.auth import get_current_user
from app.database import db_cursor

router = APIRouter(prefix="/api/dashboard", tags=["Dashboard"])


@router.get("", status_code=status.HTTP_200_OK)
def get_dashboard(current_user: dict = Depends(get_current_user)):
    """Return role-appropriate summary statistics for the authenticated user."""
    role = current_user["role"]
    inst_id = current_user["institution_id"]

    with db_cursor() as cur:
        if role == "hospital":
            cur.execute(
                """
                SELECT
                    COUNT(*) AS total_requests,
                    COUNT(*) FILTER (WHERE status = 'Pending') AS pending_requests,
                    COUNT(*) FILTER (WHERE status = 'Accepted') AS accepted_requests,
                    COUNT(*) FILTER (WHERE status = 'Completed') AS completed_requests,
                    COUNT(*) FILTER (WHERE status = 'Rejected') AS rejected_requests,
                    COUNT(*) FILTER (WHERE status = 'Cancelled') AS cancelled_requests
                FROM blood_requests
                WHERE hospital_id = %s
                """,
                (inst_id,),
            )
            req_stats = dict(cur.fetchone())

            cur.execute(
                "SELECT COUNT(*) AS unread_alerts FROM alerts WHERE institution_id = %s AND is_read = FALSE",
                (inst_id,),
            )
            unread_alerts = cur.fetchone()["unread_alerts"]

            cur.execute(
                """
                SELECT COALESCE(SUM(total_quantity - reserved_quantity), 0) AS network_available_units
                FROM blood_inventory bi
                JOIN institutions i ON i.institution_id = bi.institution_id
                WHERE i.is_active = TRUE
                """
            )
            net_units = cur.fetchone()["network_available_units"]

            return {
                "role": role,
                "institution_id": inst_id,
                "institution_name": current_user["institution_name"],
                "network_available_units": net_units,
                "unread_alerts": unread_alerts,
                **req_stats,
            }

        if role == "blood_bank":
            cur.execute(
                """
                SELECT
                    COUNT(*) AS inventory_records,
                    COALESCE(SUM(total_quantity), 0) AS total_units,
                    COALESCE(SUM(reserved_quantity), 0) AS reserved_units,
                    COALESCE(SUM(total_quantity - reserved_quantity), 0) AS available_units,
                    COUNT(*) FILTER (WHERE (total_quantity - reserved_quantity) < minimum_stock) AS low_stock_count
                FROM blood_inventory
                WHERE institution_id = %s
                """,
                (inst_id,),
            )
            inv_stats = dict(cur.fetchone())

            cur.execute(
                """
                SELECT
                    COUNT(*) AS total_incoming_requests,
                    COUNT(*) FILTER (WHERE status = 'Pending') AS pending_requests,
                    COUNT(*) FILTER (WHERE status = 'Accepted') AS accepted_requests,
                    COUNT(*) FILTER (WHERE status = 'Completed') AS completed_requests
                FROM blood_requests
                WHERE blood_bank_id = %s
                """,
                (inst_id,),
            )
            req_stats = dict(cur.fetchone())

            cur.execute(
                "SELECT COUNT(*) AS unread_alerts FROM alerts WHERE institution_id = %s AND is_read = FALSE",
                (inst_id,),
            )
            unread_alerts = cur.fetchone()["unread_alerts"]

            return {
                "role": role,
                "institution_id": inst_id,
                "institution_name": current_user["institution_name"],
                "unread_alerts": unread_alerts,
                **inv_stats,
                **req_stats,
            }

        # Admin system-wide summary
        cur.execute(
            """
            SELECT
                COUNT(*) AS total_institutions,
                COUNT(*) FILTER (WHERE institution_type = 'hospital') AS total_hospitals,
                COUNT(*) FILTER (WHERE institution_type = 'blood_bank') AS total_blood_banks,
                COUNT(*) FILTER (WHERE is_active = TRUE) AS active_institutions
            FROM institutions
            """
        )
        inst_stats = dict(cur.fetchone())

        cur.execute(
            """
            SELECT
                COUNT(*) AS total_users,
                COUNT(*) FILTER (WHERE is_active = TRUE) AS active_users
            FROM users
            """
        )
        user_stats = dict(cur.fetchone())

        cur.execute(
            """
            SELECT
                COUNT(*) AS total_inventory_records,
                COALESCE(SUM(total_quantity), 0) AS total_units,
                COALESCE(SUM(reserved_quantity), 0) AS reserved_units,
                COALESCE(SUM(total_quantity - reserved_quantity), 0) AS available_units,
                COUNT(*) FILTER (WHERE (total_quantity - reserved_quantity) < minimum_stock) AS low_stock_records
            FROM blood_inventory
            """
        )
        inv_stats = dict(cur.fetchone())

        cur.execute(
            """
            SELECT
                COUNT(*) AS total_requests,
                COUNT(*) FILTER (WHERE status = 'Pending') AS pending_requests,
                COUNT(*) FILTER (WHERE status = 'Accepted') AS accepted_requests,
                COUNT(*) FILTER (WHERE status = 'Completed') AS completed_requests,
                COUNT(*) FILTER (WHERE status = 'Rejected') AS rejected_requests,
                COUNT(*) FILTER (WHERE status = 'Cancelled') AS cancelled_requests
            FROM blood_requests
            """
        )
        req_stats = dict(cur.fetchone())

        return {
            "role": "admin",
            "institutions": inst_stats,
            "users": user_stats,
            "inventory": inv_stats,
            "requests": req_stats,
        }
