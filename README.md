# Blood Bank Cloud Platform (Gaza)

A shared cloud web platform connecting hospitals and blood banks in Gaza to view blood inventory in real time, coordinate emergency blood requests, prevent double-reservation of stock, and track request history and alerts.

## Project Structure

```text
Blood-Bank/
├── backend/         # Python FastAPI REST API + JWT Auth
├── database/        # PostgreSQL ERD.png, schema.sql, seed.sql
├── frontend/        # Responsive HTML5, CSS3, Bootstrap 5, JS (Fetch API)
├── documentation/   # API_Endpoints.md, diagrams, report, test screenshots
├── README.md
└── .gitignore
```

## Quick Start — Backend & Database

### 1. Set up PostgreSQL Database
Run the two SQL files in order on PostgreSQL (Supabase / AWS RDS / Azure PostgreSQL / Local):
1. `database/schema.sql` — creates the 6 tables, keys, constraints, and indexes.
2. `database/seed.sql` — inserts 112 realistic synthetic test records (including 64 blood inventory records).

### 2. Configure Environment Variables
Copy `backend/.env.example` to `backend/.env` and set your PostgreSQL `DATABASE_URL` and `JWT_SECRET`.

### 3. Install Dependencies & Run API
```bash
cd backend
pip install -r requirements.txt
uvicorn app.main:app --reload
```

- **Health Check:** `http://127.0.0.1:8000/health`
- **Swagger UI Docs:** `http://127.0.0.1:8000/docs`

### 4. Demo Accounts (Password for all: `password`)
- **Admin:** `admin@bloodbank.local`
- **Blood Bank Staff:** `bank1@bloodbank.local` (and `bank2`..`bank4`)
- **Hospital Staff:** `hosp1@bloodbank.local` (and `hosp2`..`hosp4`)
- **Disabled Account (Test 403):** `disabled@bloodbank.local`

See `documentation/API_Endpoints.md` for the full Frontend/Backend API contract.
