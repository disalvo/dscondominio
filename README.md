# DSCondominio

Condo management SaaS for Brazilian condominiums: residents view and pay their
monthly fees (boletos), reserve common areas, receive documents and notices,
vote in polls and talk to the building manager. Managers get an admin panel for
units, users, expenses, reports and recurring billing.

Built end to end as a freelance product: database design, Laravel API, React SPA,
Docker setup, mobile builds, LGPD (Brazilian data protection) pages and docs.

## Repository layout

This is a working monorepo; the `v2` applications are the current product, the
older AngularJS/Laravel pair is kept for history.

| Directory | What it is | Stack |
| --- | --- | --- |
| `dscondominio-api-v2/` | Current REST API | PHP 8.2+, Laravel 12, MySQL, Passport (OAuth2) |
| `dscondominio-v2/` | Current web/mobile frontend | React 19, Vite, Tailwind CSS, Capacitor (Android/iOS) |
| `dscondominio-api/` | Legacy API (v1) | Lumen 8 on PHP 7.3–8.x, MySQL |
| `dscondominio/` | Legacy frontend (v1) | AngularJS, Gulp |
| `landing-page/` | Marketing site (EN/PT) | Static HTML |

## PHP history

The product started in **PHP 5.6** (Lumen API + AngularJS). It has been ported
forward version by version: PHP 7.3/8.0 on Lumen 8 for v1, then a rewrite of the
API as Laravel 12 on PHP 8.2+ with a React 19 front end (v2). The next step is
the latest PHP release; both generations live side by side here.

## What the API does

- Auth with Laravel Passport; roles for admin, manager (síndico), staff and residents
- Multi-condominium, multi-unit, per-role authorisation
- Recurring billing: charges, boletos and webhook handling with **Asaas**
- Documents, notices, polls, reservations and maintenance requests
- PDF generation (dompdf) and Excel export (maatwebsite/excel)
- Transactional e-mail via Elastic Email / SMTP (PHPMailer)
- Migrations, seeders, queues/jobs and a service layer between controllers and models
- PHPUnit feature and unit tests

## Running locally

```bash
make up        # docker compose: app (v2), nginx (v1), MySQL, frontend
make down
```

- Frontend: http://localhost:5173
- API v2: http://localhost:8080
- API v1 (nginx): http://localhost:8081
- MySQL: localhost:3307

Copy `.env.example` to `.env` and fill in the values. All credentials in this
repository are placeholders; nothing here talks to real accounts.

## Frontend highlights

- Manager dashboard, billing screens, calendar (FullCalendar), charts (ApexCharts)
- Drag-and-drop unit/resident management (react-dnd), dropzone uploads
- PT/EN interface with dark mode; ships to Android and iOS through Capacitor

See `dscondominio-api-v2/` for the API code and `AGENTS.md` for working
conventions used in this repo.
