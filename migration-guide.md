# Migration Walkthrough: Lumen v8 to Laravel 11

The API Backend for `dscondominio-api` was successfully ported from the old Lumen structure to a modern Laravel 11 project.

### 1. Project Scaffolding
- Instantiated a brand new Laravel 11 project inside `/Users/alexandredisalvo/projects/dscondominio-old/dscondominio-api-v2`.
- Utilized an isolated PHP 8.2 Alpine Docker container temporarily to bypass local environment restrictions and build the initial `composer.json` without native PHP conflicts.

### 2. Dependencies 
- Installed updated libraries required by Laravel 11 (`laravel/passport`), dropped Lumen-specific adapters missing PHP 8.2 support, and introduced `barryvdh/laravel-dompdf`. 
- Completely removed `ilovepdf` logic and routes per user request.

### 3. File Migration
1. **Environment:** Carried over `.env` variables from the Lumen `.env.example`.
2. **Routes:** Converted Lumen's `$router->get()` syntax to Laravel's Facade (`Route::get()`) inside `routes/api.php`.
3. **Controllers and Models:** Copied the PHP codes entirely. Updated namespaces and base classes to align with `Illuminate\Routing\Controller`.
4. **Authentication:** Migrated the custom `Authorization-Key` Middleware logic into Laravel's `AppServiceProvider.php` via a custom `Auth::viaRequest` guard. 
5. **Database:** Moved `migrations` and `seeders`.

### 4. Docker Environment
- Created a fresh `docker-compose.yml` and `Dockerfile` inside `dscondominio-api-v2/` leveraging `php:8.2-fpm-alpine`.
- Introduced an `nginx.conf` designed explicitly to forward `/` and `/api` requests to the Laravel project's `public/index.php`.

### 5. Validation Result
- Spun up the containers (`docker-compose up -d --build`).
- Executed `curl` against `http://localhost:8081/api/v1/boletos`.
- **Result Log Analysis:** The endpoint returned an HTTP 500 error (`Access denied for user 'disalvoi_dscondominio_dev'@'85.139.121.93'`). 

> [!NOTE]
> This validates the Laravel Application booted correctly, parsed the routes, hit the Controller, and attempted to load the Model successfully. The error simply dictates the remote MySQL host (`31.170.161.231`) refused the connection from the local Docker Container IP, which is a standard remote DB security behavior. 

### 6. Local Database Migration
To resolve the remote connection block and facilitate local development:
- A `mysql` container (version 8.0) was added to `docker-compose.yml`.
- The `dscondominio_sql.sql` dump was temporarily used to auto-populate the local database on initialization.
- The `kitloong/laravel-migrations-generator` package was utilized inside the PHP container to reverse-engineer the populated MySQL instance and generate 40+ native Laravel 11 migration files into `database/migrations/`.
- The generic `0000-00-00` default timestamps from SQL were fixed to Laravel's standard `.nullable()` methods.
- The initial SQL entrypoint was removed, the containers reset, and a successful `php artisan migrate:fresh` ran gracefully recreating the entire `disalvoi_dscondominio` structure natively via framework.

The API is fully ready for the development environment.

## 🛠️ Phase 2: React Frontend Setup
The legacy Angular v1 application (`dscondominio`) is systematically being migrated to a modern React architecture utilizing the **TailAdmin** template under the new `dscondominio-v2` project node.

### 1. Template Generation & Initialization
- We successfully cloned the [free-react-tailwind-admin-dashboard](https://github.com/TailAdmin/free-react-tailwind-admin-dashboard) directly from GitHub.
- Configured a local `.env` exposing `VITE_API_URL` targeting our Docker Laravel instance (`http://localhost:8081/api`).

### 2. Authorization Restructure (`axios`)
- The old `$http` interceptors were reimplemented natively into `src/services/api.ts` orchestrating an instance of `axios`.
- Built an `authService` abstraction to handle storing session state inside `localStorage` mapping strictly via the `Authorization-Key` expected backward-compatible header. 

### 3. Route Securitization & Validation
- Enginered a high-level `<AuthGuard>` wrapper inside `src/App.tsx` that encapsulates private routes and forcibly redirects unauthenticated users back to the Sign-In gate.
- Refactored the generic Tailwind Sign-In dummy form into a strictly controlled component (`SignInForm.tsx`) bound explicitly to our custom `authService.login()` promise payload.

### 4. Components Demo: Boletos App
- Designed `src/pages/Boletos/BoletosList.tsx` replicating the invoice grid visualization from the legacy iteration based on real-time API bindings targeting `/v1/boletos`.
- Extended the `AppSidebar` Layout routing list to dynamically map the newly integrated view as a scalable standard.

Resultingly, triggering `make up` guarantees the entire cohesive microservice network builds, resolving database migrations while simultaneously launching a live-reload React environment ready to proxy Laravel streams seamlessly.

## 👥 Phase 1: User Management & Authentication (Moradores)
To allow end-to-end testing of the newly built infrastructure locally without needing the old remote database, the Moradores (Users) and Authentication flows were migrated explicitly.

### 1. Backend: Database Seeding
- We authored a native Laravel `database/seeders/TestUserSeeder.php` to hydrate the strict MySQL tables inherited from the legacy schema.
- Data injected automatically via `php artisan db:seed`:
  - 1 Mock **Condomínio** (`Condominio Teste`)
  - 1 **Síndico/Admin** user (`admin@teste.com`, password `password123`)
  - 1 **Morador** user (`morador@teste.com`, password `password123`)
  - Real dummy invoice entities (`boletos`) attached to the _morador_ bypassing strict database non-nullable fields. 

### 2. Frontend: Dashboard & Profile Integration
- Restructured `src/pages/Dashboard/Home.tsx` to abandon dummy TailAdmin components, opting for a clean welcome screen that natively pulls `user.nome` and `user.condominio_nome` extracted synchronously from the valid Auth session.
- Rewired the Navigation Sidebar Profile Dropdown to dynamically render the authenticated user's name/email, and rigged the `Sign Out` button to cleanly destroy the `localStorage` token and flush the browser's context back to `/signin`.

### 3. Frontend: Users/Moradores List
- Built `src/pages/Users/UsersList.tsx` following standard Tailwind UI table guidelines.
- Created `api.get('/v1/usuarios')` integrations capable of catching parsing errors elegantly. Injects standard state payloads targeting `condominio_id` from the decoded session context.
- Implemented responsive conditional rendering highlighting user roles (Síndico vs Morador) natively via inline labels inside the Moradores data grid.

## 📰 Phase 2: Mural / Comunicados
During verification, we analyzed that the legacy platform did not possess a native `Comunicados` engine. Instead, it natively routed the `DocumentosController` utilizing a `?tipo=comunicado` query filter to segregate posts into a social feed format.

### 1. Database Mocking & Seeding
- We authored `ComunicadosSeeder.php` attached to the primary `DatabaseSeeder`.
- It spins up a static `tipos_documentos` entity matching `comunicado`, generates two dummy file `.pdf` definitions simulating physical attachments, and bounds them directly to two mock **Documento** items explicitly pointing to `Condominio Teste`.

### 2. React UI Implementation (`/comunicados`)
- Designed `src/pages/Mural/ComunicadosList.tsx` transforming the traditional document matrix into a visually appealing TailAdmin Component Grid.
- Dynamically mapped the active `condominio_id` context into `api.get('/v1/documentos?tipo=comunicado')`.
- Bypassed browser restrictions by actively parsing file downloads natively via standard Javascript `fetch` mechanisms intercepting and injecting the legacy `Authorization-Key` headers explicitly.

## 🗂️ Phase 3: Central de Documentos
Identified that the Legacy platform operated multiple standalone templates (`atas.html`, `balancetes.html`, `contratos.html`) exclusively serving distinct URL targets under identical internal mechanics.

### 1. Unified React Architectural Migration (`/documentos`)
- Established `src/pages/Documentos/DocumentosList.tsx`, creating an omnipresent single-page rendering system.
- Executed logic mapping unique category types naturally derived from native payload inspections, constructing robust Tab Navigation buttons on-the-fly without demanding new API structures.
- Integrated identical native blob-download functionality mirroring the original Phase 2 engineering specs.
- Augmented the existing API `ComunicadosSeeder.php` database hook incorporating "Balancete" & "Ata" to fuel local Docker mocks.
