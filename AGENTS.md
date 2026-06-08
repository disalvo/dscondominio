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

## Page Architecture Pattern

Every feature page follows a three-layer separation:

```
src/hooks/use{Entidade}.ts    — data fetching, filtering, pagination, mutation calls
src/components/{entidade}/{Entidade}View.tsx — pure rendering (table/cards, pagination)
src/pages/{Entidade}/{Entidade}List.tsx      — thin orchestrator (modals, user actions, wires hook to view)
```

### Layer Rules

1. **Hook** (`hooks/use{Entidade}.ts`)
   - Owns all state: `useState` for items, loading, error, filters, pagination
   - Exports `Documento` / `{Entidade}` interfaces used by both view and page
   - Returns everything the view and page need: `paginated`, `totalPages`, `totalCount`, `page`, `setPage`, loading/error state, `refetch`
   - Does **not** import or reference React Router, auth stores, toast, or modals

2. **View** (`components/{entidade}/{Entidade}View.tsx`)
   - Pure presentational component — no data fetching, no side effects
   - Receives typed props: items array, pagination state, action callbacks (`onDownload`, `onRename`, `onDelete`)
   - Renders both desktop table (`hidden md:block`) and mobile card layout (`block md:hidden`)
   - Does **not** call APIs, read stores, or manage state

3. **Page** (`pages/{Entidade}/{Entidade}List.tsx`)
   - Thin orchestrator: reads auth from Zustand store, calls the hook, manages modal state
   - Passes data from hook to view; wires action callbacks to API calls
   - Owns modals (add/rename/delete) and toast notifications
   - Minimal JSX — just the container, filter bar, loading/error/empty states, and modals

### Benefits
- View is reusable and testable without API mocking
- Hook is testable in isolation
- Page is easy to reason about (modals + wiring only)
- Consistent structure across all features

- **State:** Zustand with `persist` middleware — stores user, token, auth status.
- **Store file:** `src/stores/authStore.ts`
- **Backward compat:** The store syncs to legacy `localStorage` keys (`api_token`, `user`) so existing `authService` calls still work.
- **Menu config:** `src/config/menu.ts` — each nav item has a `perfis` array of allowed profiles.

### User Profiles (perfil)

| Code | Name |
|------|------|
| A | Administrador |
| S | Síndico |
| M | Morador |
| Z | Zelador |
| P | Porteiro |

### Sidebar Menu — Profile Permission Matrix

| Route | Page | A | S | M | Z | P |
|---|---|---|---|---|---|---|
| `/` | Dashboard | ✓ | ✓ | ✓ | ✓ | ✓ |
| `/boletos` | Meus Boletos | | ✓ | ✓ | | |
| `/comunicados` | Mural de Avisos | ✓ | ✓ | ✓ | ✓ | ✓ |
| `/documentos` | Documentos | ✓ | ✓ | ✓ | | |
| `/reservas` | Reservas | ✓ | ✓ | ✓ | ✓ | |
| `/recursos` | Recursos | ✓ | ✓ | | | |
| `/ocorrencias` | Ocorrências | ✓ | ✓ | ✓ | ✓ | |
| `/enquetes` | Enquetes | ✓ | | | | |
| `/classificados` | Classificados | ✓ | ✓ | ✓ | | |
| `/despesas` | Despesas | ✓ | ✓ | | | |
| `/relatorios` | Relatórios | ✓ | ✓ | | ✓ | |
| `/condominios` | Condomínios | ✓ | | | | |
| `/moradores` | Moradores | ✓ | | | | |
| `/categorias` | Categorias | ✓ | ✓ | | | |
| `/calendar` | Calendário | ✓ | ✓ | ✓ | ✓ | ✓ |
| `/profile` | Perfil | ✓ | ✓ | ✓ | ✓ | ✓ |

### Adding a New Menu Item

```typescript
// src/config/menu.ts
{
  name: "My Page",
  icon: <MyIcon />,
  path: "/my-page",
  perfis: ["A", "S"], // which profiles can see it
}
```

Then register the route in `src/App.tsx` inside the `<AuthGuard>` block.
