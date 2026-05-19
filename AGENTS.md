# DSCondominio — Agent Guide

## Project Structure

```
dscondominio-old/
├── dscondominio-api-v2/     # Laravel 11 backend (PHP 8.2)
├── dscondominio-v2/         # React 19 + Vite + TypeScript frontend
├── dscondominio/            # Old AngularJS frontend (legacy)
├── dscondominio-api/        # Old Lumen API (legacy)
├── docker-compose.yml       # Docker setup for all services
├── Makefile                 # Dev workflow shortcuts
└── DOCUMENTATION.md         # API documentation
```

## Dev Workflow (Docker)

All services run in Docker. Use the Makefile for common tasks:

```bash
make npm.install <package>   # Install npm package inside frontend container
make npm.run <script>        # Run npm script inside container
make artisan <command>       # Run artisan command on backend container
make composer.install        # Install composer deps on backend
```

**Important:** node_modules is isolated inside the frontend container (anonymous volume). Always use `make npm.install` instead of installing on the host.

## Backend (Laravel)

- **Port:** 8080 (via nginx)
- **Auth:** Custom token-based. `POST /api/v1/login` with `email` + `senha`. Returns `api_token`.
- **API auth header:** `Authorization-Key: <token>` **or** `Authorization: Bearer <token>`
- **Models:** Use `App\Models\Usuario` (not `App\Models\User`). All models extend `App\Models\BaseModel`.
- **Base Controller:** `App\Http\Controllers\Controller` auto-populates `$this->usuario`, `$this->condominio`, `$this->authorizationKey` from the auth token.
- **Auth guard:** `auth:api` — custom `Auth::viaRequest()` registered in `AppServiceProvider`.
- **Token column:** `api_token` on `usuarios` table, validated against `api_token_validade`.
- **Validation:** Always return JSON responses with `['error' => true/false, 'msg' => ...]`.
- **API routes:** All under `/api/v1/`, defined in `routes/api.php`.
- **AuthenticationException:** Custom handler in `bootstrap/app.php` returns JSON `401`.

## Frontend (React)

- **Port:** 5173 (Vite dev server)
- **Styling:** Tailwind CSS 4
- **State:** React hooks only (no Redux)
- **HTTP:** Axios via `src/services/api.ts`
- **Forms:** react-hook-form with Controller for custom components like DatePicker
- **Toasts:** react-hot-toast (`<Toaster position="top-right" />` in App.tsx)
- **Datepicker:** flatpickr via `src/components/form/date-picker.tsx` (outputs `Y-m-d`)
- **Auth:** Token stored in localStorage, sent as `Authorization-Key` header by default from `services/api.ts`.

## Common Patterns

- Controllers call `parent::__construct()` to populate `$this->usuario`, `$this->condominio`, etc.
- API responses use `response()->json(['error' => false, 'result' => ...])`.
- Models use a static `setFields()` method for mass assignment alternative.
- Seeders go in `database/seeders/` and are registered in `DatabaseSeeder.php`.

## Testing (Vitest)

Run tests inside frontend container: `make npm.run test`

Conventions:
- Mock `api.ts` using `vi.hoisted()` for mock fns, wrap in `vi.mock("../../services/api", ...)`.
- Mock `react-hot-toast` with `toastSuccess`/`toastError` spies.
- Mock `PageMeta` (react-helmet-async) and `date-picker` (simple `<input type="date">`).
- Wrap components in `<MemoryRouter>` for tests using `PageBreadcrumb` (react-router `<Link>`).
- Use unique recurso names in mock data (no duplicate text that `getByText` would match).
- Diario reservations: `horario` field is `unregister()`'d — not included in POST payload.
- Horario reservations: `horario` field is included in POST payload.
