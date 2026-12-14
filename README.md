# BizNexa — Accounting, Financial Management & Business Advisory

A responsive multi-page consultancy website with interactive financial calculators and a FastAPI + PostgreSQL enquiry backend.

## Project structure

```text
biznexa_consultancy/
├── frontend/
│   ├── index.html
│   ├── about.html
│   ├── services.html
│   ├── industries.html
│   ├── software.html
│   ├── pricing.html
│   ├── insights.html
│   ├── assessment.html
│   ├── contact.html
│   └── assets/
│       ├── styles.css
│       └── app.js
└── backend/
    ├── app/
    │   ├── __init__.py
    │   └── main.py
    ├── requirements.txt
    ├── .env.example
    └── README.md
```

## 1. Run the website frontend

The frontend is plain HTML, CSS and JavaScript.

For local development, open a terminal in `frontend` and run:

```bash
python -m http.server 5500
```

Open `http://localhost:5500`.

Do not open the HTML files using `file://` if you want the forms to call the backend.

## 2. Configure PostgreSQL

Create a PostgreSQL database, for example:

```sql
CREATE DATABASE biznexa;
```

Copy `backend/.env.example` to `backend/.env` and set your database connection string.

Example:

```env
DATABASE_URL=postgresql+psycopg://postgres:YOUR_PASSWORD@localhost:5432/biznexa
CORS_ORIGINS=http://localhost:5500
```

Use a strong password. Do not commit `.env` to GitHub.

## 3. Run the FastAPI backend

```bash
cd backend
python -m venv .venv
```

Windows:

```powershell
.venv\Scripts\activate
```

macOS/Linux:

```bash
source .venv/bin/activate
```

Install and start:

```bash
pip install -r requirements.txt
uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

API documentation: `http://127.0.0.1:8000/docs`

The API creates its initial tables automatically on startup. For a production system, use Alembic migrations rather than relying on automatic table creation.

## 4. Connect frontend to backend

In `frontend/assets/app.js`, set:

```js
const API_BASE = "http://127.0.0.1:8000";
```

For deployment, replace it with your HTTPS backend URL.

Set the backend `CORS_ORIGINS` environment variable to your exact frontend domain(s), separated by commas. Avoid `*` in production.

## 5. API endpoints

- `GET /api/health` — health check
- `POST /api/quotes` — save a quotation request
- `POST /api/contacts` — save a contact request
- `POST /api/assessments` — save a financial health assessment

Submissions are stored in PostgreSQL. This starter project does not send email notifications; configure an email provider or CRM integration before going live.

## 6. Important production checklist

Before accepting real client data:

- Register the correct UAE business activities and obtain required approvals.
- Confirm the BizNexa trade name, domain and trademark availability. The name in this project is a working brand, not a confirmed registered name.
- Publish your actual legal company name, licence details, address, phone, email and privacy notice.
- Replace all placeholder contact details and example pricing with approved commercial terms.
- Add HTTPS, database backups, monitoring and production logging.
- Add authentication and role-based access before building any client portal or admin dashboard.
- Add a proper production rate limiter (e.g. Redis/API gateway); the included in-memory limiter is only a basic demonstration.
- Review privacy, data retention and UAE regulatory requirements before collecting personal or financial data.
- Do not collect bank statements, identity documents or sensitive accounting attachments through this public enquiry form.
- Confirm professional authorisations for regulated tax-agent, audit or other reserved services. The site describes support services and does not claim to provide statutory audit or registered Tax Agent representation.

## 7. Pricing notes

The website uses indicative starting prices and clearly labels them as subject to scope assessment. Confirm transaction limits, branches, inventory complexity, payroll, tax requirements and reporting expectations before issuing a formal quotation. VAT is excluded unless stated otherwise.

## 8. Customisation

Search the frontend files for:
- `BizNexa` — brand name
- `Hellow@biznexa.live` — placeholder email
- `+971 55 894 7115` — BizNexa WhatsApp number
- `Abu Dhabi, United Arab Emirates` — location text
- `AED` — currency
- `17+` — experience statement

Only use the 17-year experience claim if it accurately reflects the professional experience being represented and can be substantiated.
