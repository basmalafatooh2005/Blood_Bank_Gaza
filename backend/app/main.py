from fastapi import FastAPI, status
from fastapi.middleware.cors import CORSMiddleware

from app.config import CORS_ORIGINS
from app.database import db_cursor
from app.routers import alerts, auth, dashboard, institutions, inventory, requests, users

app = FastAPI(
    title="Blood Bank Cloud Platform API (Gaza)",
    description=(
        "Shared cloud REST API connecting hospitals and blood banks in Gaza for "
        "blood inventory visibility, emergency blood request coordination, and alerts."
    ),
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register all agreed routers
app.include_router(auth.router)
app.include_router(inventory.router)
app.include_router(requests.router)
app.include_router(alerts.router)
app.include_router(dashboard.router)
app.include_router(institutions.router)
app.include_router(users.router)


@app.get("/health", tags=["System"], status_code=status.HTTP_200_OK)
def health_check():
    """Verify API and PostgreSQL database connectivity."""
    try:
        with db_cursor() as cur:
            cur.execute("SELECT 1 AS ok")
            cur.fetchone()
        return {"status": "ok", "database": "connected"}
    except Exception as exc:
        return {"status": "degraded", "database": "disconnected", "detail": str(exc)}


# Optional AWS Lambda handler (used when deploying to AWS Lambda via Mangum)
try:
    from mangum import Mangum
    handler = Mangum(app)
except ImportError:
    handler = None
