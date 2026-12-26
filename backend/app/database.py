from contextlib import contextmanager
import psycopg2
from psycopg2.extras import RealDictCursor
from fastapi import HTTPException, status

from app.config import DATABASE_URL


def get_connection():
    """Open a new PostgreSQL connection with RealDictCursor."""
    if not DATABASE_URL:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="DATABASE_URL is not configured in backend/.env",
        )
    try:
        return psycopg2.connect(DATABASE_URL, cursor_factory=RealDictCursor)
    except psycopg2.Error as exc:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Database connection failed: {exc.pgerror or str(exc)}",
        )


@contextmanager
def db_cursor(commit: bool = False):
    """
    Context manager providing a PostgreSQL RealDictCursor.
    Automatically commits on success (when commit=True), rolls back on error,
    and closes both cursor and connection cleanly.
    """
    conn = get_connection()
    cur = conn.cursor()
    try:
        yield cur
        if commit:
            conn.commit()
    except Exception:
        conn.rollback()
        raise
    finally:
        cur.close()
        conn.close()
