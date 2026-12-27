# Blood Bank Gaza — Frontend integration handoff

## Frontend
- Twelve HTML pages (including sign-in), CSS and JavaScript, Arabic/English.
- The active pages use `js/config.js`, `js/api.js`, and `js/auth.js` for the API base URL, authenticated JSON requests and session token handling.
- Role-specific pages use the FastAPI routes for authentication, dashboard, inventory, requests, alerts, institutions and users.
- The legacy mock-data scripts remain in the source tree but are not loaded by the active HTML pages.

## Local development
1. Follow the backend README and configure a development PostgreSQL database and backend environment variables. Do not commit real secrets or `.env`.
2. Run the FastAPI backend at http://127.0.0.1:8000 and the frontend through an HTTP server (e.g. VS Code Live Server on port 5500).
3. Confirm `/health` reports that the database is connected; then test all three roles with authorized development accounts.

## Deployment and final acceptance
- Set API_BASE_URL in frontend/js/config.js to the deployed HTTPS API URL, without a trailing slash.
- Configure backend CORS_ORIGINS for the actual frontend origin, set production secrets on the server, and use a dedicated non-production database for demo accounts.
- Test login and access controls, hospital search/request/cancel, bank inventory and request status changes, alerts, and admin institution/user management against PostgreSQL. Confirm inventory reservations and completion are consistent in the database. Verify both UI languages and responsive behavior in the actual browser.
- Enforce any last-active-admin protection in the backend as well; frontend checks alone are not security controls.

## Review status
- All 18 JavaScript files passed Node.js syntax checking.
- All 12 HTML pages were checked for referenced local files and duplicate element IDs.
- An isolated JavaScript smoke test with simulated API responses and a lightweight DOM stub exercised initial loading on all 11 authenticated pages. This is not a browser or end-to-end test.
- A real local login request reached FastAPI previously (HTTP 500), and /health reported DATABASE_URL was not configured. Database-backed login and end-to-end operations are not verified yet.
