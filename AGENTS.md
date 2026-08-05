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
  - **Exception:** For public endpoints (no auth required), override `__construct()` with an empty body to avoid triggering the auth middleware and SQL views that don't exist in all environments.
- API responses use `response()->json(['error' => false, 'result' => ...])`.
- Models use a static `setFields()` method for mass assignment alternative.
- Seeders go in `database/seeders/` and are registered in `DatabaseSeeder.php`.

## Password Reset (Esqueci Minha Senha)

### Endpoints

| Method | Path | Description |
|--------|------|-------------|
| POST | `/api/v1/password/forgot` | Solicitar link de redefinição de senha (recebe `email`) |
| POST | `/api/v1/password/reset` | Redefinir senha com token (recebe `token` + `senha`) |

### Controller: `PasswordResetController`

- **No auth middleware** — endpoints públicos. Construtor vazio (`public function __construct() {}`) para não chamar `parent::__construct()`.
- **Rate limit:** Máximo 1 solicitação a cada 30 minutos por email (verifica `password_reset_requested_at`). Retorna 429 se excedido.
- **Segurança:** Mensagem genérica idêntica para email existente e inexistente: "Se o e-mail existir na base, você receberá um link para criar uma nova senha."
- **Token:** Gerado com `Str::random(64)`, expira em 1 hora (`password_reset_expires_at`).
- **Login bloqueado:** `login_blocked = true` após solicitar reset. Verificado no `UsuariosController::login()`.
- **Senha forte:** 8+ chars, pelo menos 1 maiúscula, 1 minúscula, 1 número, 1 caractere especial (@$!%*?&#).
- **Emails:** Enviados via `Mail::send()` com blade views em `resources/views/emails/`.

### Migrations

Migration `2026_06_29_000001_add_password_reset_fields_to_usuarios_table.php` adiciona à tabela `usuarios`:
- `password_reset_token` (string 100, nullable)
- `password_reset_expires_at` (datetime, nullable)
- `password_reset_requested_at` (datetime, nullable)
- `login_blocked` (boolean, default false)

### Login Blocking

No `UsuariosController::login()`, após validar email + senha, verifica:

```php
if ($user->login_blocked) {
    throw new \Exception('Sua conta está temporariamente bloqueada. Crie uma nova senha através do link "Esqueci minha senha".');
}
```

### Email Templates

- `resources/views/emails/reset_senha.blade.php` — Link para redefinição de senha
- `resources/views/emails/senha_alterada.blade.php` — Confirmação de nova senha

### Testes (PHPUnit)

- Testes em `tests/Feature/PasswordResetTest.php`
- Usam `RefreshDatabase` trait com banco SQLite (configurado no `.env.example`)
- **Não** testam envio real de email (Mail facade com `Mail::send()` e views não é capturado por `MailFake` — usa Mailable objects se precisar de asserções de envio)
- Testam: fluxo feliz, rate limit, token expirado, token inválido, senha fraca, bloqueio/desbloqueio de login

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

## Theme Persistence (Tema do Usuário)

### Visão Geral

A preferência de tema claro/escuro do frontend (`dscondominio-v2`) é persistida no backend, na coluna `tema` da tabela `usuarios`. Isso permite que a preferência de tema persista entre dispositivos e sessões, não apenas no `localStorage` local do navegador.

### Backend (Laravel)

- **Coluna:** `tema` (string, 10 chars, default `'light'`) na tabela `usuarios` — valores válidos: `'light'` | `'dark'`
- **Migration:** `2026_07_13_000001_add_tema_to_usuarios_table.php` (adiciona a coluna)
- **Model:** `Usuario.php` — `tema` está em `$fillable`
- **Controller:** `UsuariosController@updateTema` — valida `tema ∈ {light, dark}` (retorna 422 se inválido), salva e retorna `{error: false, result: {tema: ...}}`
- **Rota:** `PUT /api/v1/usuarios/updateTema/{id}` (auth obrigatória via `Authorization-Key`)
- **Endpoints que retornam `tema`:** `POST /api/v1/login`, `GET /api/v1/logged`, `GET /api/v1/usuarios/{id}` (show) — todos incluem o campo `tema` para o frontend inicializar o ThemeContext corretamente

### Frontend (React)

- **ThemeContext** (`src/context/ThemeContext.tsx`):
  - Lê o tema inicial do usuário logado (via `useAuthStore`); se não houver, faz fallback para `localStorage`
  - Expõe `theme`, `setTheme(t)` (que aplica + sincroniza com backend), e `toggleTheme()`
  - `setTheme` aplica no `document.documentElement` + salva em `localStorage` + chama `PUT /v1/usuarios/updateTema/{id}`
  - Para usuário não logado: mantém o comportamento legado (apenas localStorage), sem chamar a API
- **authStore** (`src/stores/authStore.ts`): a interface `User` inclui o campo opcional `tema?: string`
- **Página de Perfil** (`src/pages/UserProfiles.tsx`): seção "Aparência" com botões Claro/Escuro que chamam `setTheme` do ThemeContext
  - **Observação:** A implementação inline na página UserProfiles foi preferida sobre um componente separado `ThemeSettingsView` para reduzir indireção (mas segue o mesmo padrão visual)

### Testes

- **PHPUnit** (`tests/Feature/UsuariosUpdateTemaTest.php`): cobre update para dark/light, valor inválido (422), usuário inexistente (500), sem auth (401), show retorna `tema`, e fluxo update → show reflete mudança
- **Vitest** (`src/test/pages/UserProfiles.test.tsx`): mocka `ThemeContext` e testa renderização da seção "Aparência", botões Claro/Escuro, e chamadas a `setTheme`

### Pitfalls Conhecidos

- **Tests PHPUnit com SQLite:** A função `setUp()` de cada teste de feature precisa criar a view SQL `v_condominio_usuario_logado` manualmente porque o SQLite de teste não tem as views de produção. Ver `UsuariosUpdateTemaTest.php` como exemplo de setUp/tearDown correto.
- **authStore + ThemeContext:** O ThemeContext chama diretamente `useAuthStore.getState()` dentro do `syncThemeToBackend` para acessar o usuário atual sem precisar incluir `user` nas dependências do `useEffect` (evitar re-runs).

## SaaS: Planos, Assinaturas e Integração Asaas (Backend)

### Visão Geral

Sistema de cobrança recorrente via API do **Asaas** integrado ao Laravel 11. Permite que condomínios contratem planos pagos (PIX recorrente), com webhook de confirmação, validação de limites por plano e reconciliação via cron.

> **Issues relacionadas:** #19 (épico), #20 (backend — esta seção), #21 (frontend React)

### Configuração

- **Variáveis de ambiente** (`.env`, ver `.env.example`):
  - `ASAAS_BASE_URL` (default sandbox: `https://sandbox.asaas.com/api`)
  - `ASAAS_API_KEY`, `ASAAS_WEBHOOK_TOKEN`
  - `ASAAS_SANDBOX` (boolean, default true)
  - `ASAAS_DIAS_INADIMPLENCIA` (default 7), `ASAAS_DIAS_SUSPENSAO` (default 15)
- **Config Laravel:** seção `asaas` em `config/services.php`

### Modelagem de Dados

| Tabela | Propósito | Notas |
|--------|-----------|-------|
| `planos` | Catálogo de planos (Gratuito, Essencial, Premium, Administradora) | Seeder `PlanosSeeder` popula os 4 planos. Campos `limite_*` nullable (Administradora = N/A). `recursos` é JSON. |
| `condominio_assinaturas` | Assinatura ativa de cada condomínio | `asaas_subscription_id` UNIQUE (idempotência), `asaas_customer_id` INDEX, `status` enum (ativo, inadimplente, suspenso, cancelado, trial), soft delete |
| `webhook_events` | Auditoria de webhooks Asaas | `asaas_webhook_id` UNIQUE (dedup), `raw_payload` JSON sanitizado, `status` (success/fail) |
| `assinatura_logs` | Log de ações de assinatura | `origem` enum (webhook, cron, manual) |

- **`condominios`** ganhou coluna nullable `plano_id` (FK → `planos.id`).
- Migrations: `2026_07_15_000001..000005` — todas com `down()` funcional.

### Endpoints da API

| Método | Rota | Controller | Auth |
|--------|------|------------|------|
| GET | `/api/v1/planos` | `PlanosController@index` | **Público** (construtor vazio + sem middleware) |
| POST | `/api/v1/assinaturas/contratar` | `AssinaturasController@contratar` | Síndico (`auth:api`) |
| POST | `/api/v1/assinaturas/cancelar` | `AssinaturasController@cancelar` | Síndico (`auth:api`) |
| GET | `/api/v1/condominios/{id}/assinatura` | `AssinaturasController@status` | Síndico (`auth:api`) |
| POST | `/api/v1/webhooks/asaas` | `WebhookAsaasController@handle` | Token webhook (`ASAAS_WEBHOOK_TOKEN` via header `Authorization-Key` ou query — NÃO usa `auth:api`) |

### AsaasService (`app/Services/AsaasService.php`)

Classe central de integração. Métodos:
- `criarCliente($nome, $cpfCnpj, $email)` — reutiliza cliente existente via `GET /v3/customers?cpfCnpj=...` (evita 422 de duplicidade)
- `criarAssinatura($condominioId, $planoId)` — idempotente: se `asaas_subscription_id` ativo já existe, retorna sem chamar API. `POST /v3/subscriptions` com `cycle: "MONTHLY"`, `billingType: "PIX"`
- `cancelarAssinatura($subscriptionId)` — `DELETE /v3/subscriptions/{id}`
- `processarWebhook($payload)` — despacha por `event_type`
- `sincronizarStatus()` — reconciliação via `GET /v3/subscriptions`

**Resiliência:** HTTP client `->timeout(15)->retry(3, [2, 10, 60])`. Circuit breaker retorna HTTP 503 `{error: true, msg: "Serviço de pagamento indisponível..."}` em falhas consecutivas.

### Jobs & Cron

- `app/Jobs/ProcessAsaasWebhookJob.php` — processa webhook async
- `app/Console/Commands/` — commands de reconciliação
- Registrados em `routes/console.php` (schedule)

### Testes PHPUnit

4 arquivos em `tests/Feature/`, total 16 testes / 47 assertions:
- `PlanosTest.php` — index retorna apenas planos ativos
- `AssinaturasTest.php` — contratar (200/422), cancelar (200), status (retorna limites), sem auth (401)
- `AsaasServiceTest.php` — criar cliente (reutiliza/novo), criar assinatura idempotente, cancelar
- `WebhookAsaasTest.php` — token válido (200), token inválido (401), webhook duplicado ignorado, payment received completo (ativa) vs parcial (mantém inadimplente)

**Padrões dos testes:**
- `RefreshDatabase` trait; banco SQLite de teste
- Webhook controller tem construtor vazio (NÃO chama `parent::__construct()`) — segue o mesmo pattern de endpoints públicos
- Mocks do `AsaasService` via `$this->mock()` ou binding de container para evitar chamadas HTTP reais

### Pitfalls Conhecidos (SaaS)

- **Idempotência de assinatura:** Sempre checar `asaas_subscription_id` antes de chamar `POST /v3/subscriptions` — duplicar cobrança no Asaas é o bug mais grave.
- **Webhook NÃO usa `auth:api`:** O webhook recebe um header `Authorization-Key` com `ASAAS_WEBHOOK_TOKEN` (valor fixo da config), validado manualmente no controller. Não pode passar pelo `auth:api` porque o token do Asaas não é um `api_token` de `usuarios`.
- **Cliente Asaas reutilizável:** Antes de criar, sempre `GET /v3/customers?cpfCnpj=...` — o Asaas retorna 422 ao criar cliente duplicado.
- **Sanitização de payload:** `webhook_events.raw_payload` deve ser sanitizado (remover dados sensíveis de cartão etc.) antes de persistir.

## SaaS Frontend (React)

Issue #21 — Telas de Planos, Contratação e Status de Assinatura.

### Telas

| Página | Rota | Descrição |
|--------|------|-----------|
| PlanosList | `/planos` | Comparação de planos (Gratuito, Essencial, Premium, Administradora) |
| AssinaturaStatus | `/assinatura` | Status da assinatura + progress bars de limites |
| Contratar | `/assinatura/contratar/:planoId` | Contratação com QR Code PIX + polling |

### Hooks

- **`usePlanos`** (`src/hooks/usePlanos.ts`): `GET /v1/planos` → `{ planos, loading, error, refetch }`
- **`useAssinatura`** (`src/hooks/useAssinatura.ts`): `buscarStatus(condominioId)`, `contratar(planoId)`, `cancelar()`, `pollingStatus(condominioId, onComplete)` (10s interval, max 60 iterações)

### Componentes

| Componente | Localização | Purpose |
|------------|-------------|---------|
| `PlanoCard` | `src/components/planos/PlanoCard.tsx` | Card individual de plano |
| `PlanosView` | `src/components/planos/PlanosView.tsx` | Grid de cards + loading skeleton |
| `LimiteIndicator` | `src/components/assinatura/LimiteIndicator.tsx` | Progress bar reutilizável |
| `AssinaturaStatus` | `src/components/assinatura/AssinaturaStatus.tsx` | Status + progress bars + botões |
| `ContratacaoForm` | `src/components/assinatura/ContratacaoForm.tsx` | Form com checkbox LGPD + display PIX |
| `PixQRCode` | `src/components/assinatura/PixQRCode.tsx` | QR Code + Copia e Cola + countdown |
| `CancelarModal` | `src/components/assinatura/CancelarModal.tsx` | Modal de confirmação de cancelamento |
| `UpgradeBanner` | `src/components/assinatura/UpgradeBanner.tsx` | Banner dismissível no Dashboard |
| `MobileRedirect` | `src/components/assinatura/MobileRedirect.tsx` | Tela de redirecionamento mobile |

### Store

- `src/stores/upgradeBannerStore.ts` — Zustand session store: `dismissed: boolean`, `dismiss(): void`

### API Response Shapes

**GET /v1/planos** → `{ error: false, result: [{ id, nome, slug, preco, limite_unidades, limite_armazenamento_mb, limite_reservas_mes, recursos: string[], ativo: bool }] }`

**GET /v1/condominios/{id}/assinatura** → `{ error: false, result: { plano: Plano, limites: { unidades, documentos, reservas }, proximo_vencimento, status } }`

**POST /v1/assinaturas/contratar** → `{ error: false, result: { assinatura, plano, pix: { encodedImage, payload, expirationDate } } }`

### Comportamentos de UX

- **Polling:** Após contratar, auto-poll a cada 10s por 10 min até status `ativo`. Se confirmado → redirect Dashboard. Se expirar → "Pagamento não confirmado".
- **UpgradeBanner:** Visível para síndicos (perfil="S") no Plano Gratuito. Dispensível por sessão (Zustand).
- **MobileRedirect:** Nenhum pagamento nativo em mobile — redirecionamento para painel web com `window.open()`.
- **Consentimento LGPD:** Checkbox obrigatório antes de contratar. Mensagem: "Concordo que meus dados sejam compartilhados com a Asaas para processamento de pagamentos."

### Testes (Vitest)

5 novos arquivos com 20 testes:
- `usePlanos.test.tsx` (4 testes) — loading, sucesso, erro
- `useAssinatura.test.tsx` (6 testes) — buscarStatus, contratar, cancelar, polling, clearPixInfo
- `PlanosView.test.tsx` (5 testes) — renderização dos 4 planos, loading skeleton, botão Assinar
- `AssinaturaStatus.test.tsx` (4 testes) — progress bars, status, botões upgrade/cancelar
- `ContratacaoForm.test.tsx` (5 testes) — validação do checkbox LGPD obrigatório

Total: 10 test files, 57 tests passando (incluindo existentes).

### Menu (src/config/menu.tsx)

- "Planos" (`/planos`) — Admin (A) e Síndico (S)
- "Assinatura" (`/assinatura`) — Admin (A) e Síndico (S)
- "Histórico de Pagamentos" (`/assinatura/historico-pagamentos`) — Admin (A) e Síndico (S)

---

## Issue #25: Histórico de Pagamentos + Notificação de Vencimento + Ajuste Automático

### Visão Geral

Três features adicionadas em cima da base SaaS:

1. **Histórico de Pagamentos** — tabela `pagamentos`, endpoint `GET /api/v1/condominios/{id}/pagamentos`, tela `/assinatura/historico-pagamentos`
2. **Notificações de Vencimento Antecipado** — cron `assinaturas:notificar-vencimento`, push notifications via Web Push API, tabela `push_subscriptions`, endpoint `POST /api/v1/push/subscribe`
3. **Ajuste Automático da Data de Vencimento** — ao receber webhook `PAYMENT_RECEIVED`, atualizar `condominio_assinaturas.proximo_vencimento` para o próximo ciclo

### Modelagem de Dados (novas tabelas)

| Tabela | Propósito | Notas |
|--------|-----------|-------|
| `pagamentos` | Registro de cada pagamento recebido | `gateway_payment_id` UNIQUE + `gateway` (default `'asaas'`), soft deletes, vinculado a `condominio_assinatura_id` e `condominio_id` |
| `push_subscriptions` | Inscrições push dos usuários | `usuario_id` indexado, armazena endpoint + chaves VAPID |

### Endpoints da API (novos)

| Método | Rota | Controller | Auth |
|--------|------|------------|------|
| GET | `/api/v1/condominios/{id}/pagamentos` | `PagamentosController@index` | `auth:api` (apenas A/S do mesmo condomínio) |
| POST | `/api/v1/push/subscribe` | `PushSubscriptionController@store` | `auth:api` |

### Command

- `assinaturas:notificar-vencimento` — roda diariamente às 08:00. Busca assinaturas ativas com `proximo_vencimento = hoje + N dias` (config `ASAAS_DIAS_ANTES_VENCIMENTO`, default 5). Envia push notification para síndicos/admins com `email_reservas=true`. Idempotente: não reenvia se já enviou hoje.

### Ajuste Automático de Vencimento

Em `AsaasService::handlePaymentReceived()`:
1. Cria registro em `pagamentos` (idempotente por `gateway_payment_id`)
2. Se `payment.nextDueDate` existe → usa essa data; senão → `proximo_vencimento + 1 mês`
3. Validação: nova data DEVE ser maior que a atual
4. `AssinaturaLog` com `duplicado (bool)` e `novo_vencimento`

### Dependência Composer

- `minishlink/web-push` — necessário para Web Push API (instalar com `composer require minishlink/web-push`)

### Config (.env)

```
ASAAS_DIAS_ANTES_VENCIMENTO=5
VAPID_PUBLIC_KEY=
VAPID_PRIVATE_KEY=
VAPID_SUBJECT=mailto:admin@dscondominio.com.br
```

### Pattern de Permissão Server-Side (PagamentosController)

- Perfil `A` (Admin) vê pagamentos de qualquer condomínio
- Perfil `S` (Síndico) vê apenas do próprio condomínio
- Perfil `M/Z/P` recebe 403

### Service Worker

`public/sw.js` — arquivo estático (sem bundling). Listeners:
- `push`: exibe notificação com título, corpo, ícone
- `notificationclick`: fecha notificação e abre URL

Registrado em `main.tsx` apenas em produção (`import.meta.env.PROD`).

### Frontend (novos arquivos)

| Arquivo | Tipo | Propósito |
|---------|------|-----------|
| `src/hooks/usePagamentos.ts` | Hook | Fetch pagamentos, filtros (status/data), paginação, total pago |
| `src/components/pagamentos/PagamentosView.tsx` | View | Tabela + cards mobile, filtros, paginação, loading/error/empty |
| `src/pages/Assinatura/HistoricoPagamentos.tsx` | Page | Orchestrator: auth store → hook → view |

### Testes (novos)

Backend (PHPUnit):
- `PagamentosTest.php` — 6 testes: lista paginada, permissão 403, 404, 401, filtro status, soma total
- `NotificarVencimentoTest.php` — 4 testes: envia, email_reservas false, duplicata, cancelada
- `PushSubscriptionTest.php` — 3 testes: 200, 401, 422
- `WebhookAsaasTest.php` — +4 testes: cria pagamento, nextDueDate, duplicado, inadimplente→ativo

Frontend (Vitest):
- `usePagamentos.test.tsx` — 2 testes: sucesso, erro
- `PagamentosView.test.tsx` — 4 testes: render status, empty, loading, error
- `HistoricoPagamentos.test.tsx` — 1 teste: render sem crash

Total: 71 testes backend (248 assertions), 64 testes frontend (13 files).

## Gateway-Agnostic Payments (Issue #27)

A tabela `pagamentos` foi desacoplada do gateway Asaas para permitir múltiplos provedores de pagamento (Stripe, MercadoPago, etc.):

- **`gateway_payment_id`** (string 100, UNIQUE) — identificador do pagamento no gateway externo. **Substituiu** `asaas_payment_id` (mantido na migration original para histórico; renomeado pela migration `2026_07_29_000001_rename_asaas_payment_id_to_gateway_payment_id.php`).
- **`gateway`** (string 30, default `'asaas'`) — identifica qual gateway gerou o pagamento. Novas integrações devem setar seu próprio valor (ex: `'stripe'`, `'mercadopago'`).
- O arquivo `AsaasService.php`, `WebhookAsaasController.php` e rotas `webhooks/asaas` **não foram renomeados** — apenas o schema foi generalizado. O Asaas continua sendo o gateway atual; o campo `gateway = 'asaas'` é setado por padrão.

### Como adicionar um novo gateway

1. Criar novo Service (ex: `StripeService.php`) com método `handlePaymentReceived()` que cria `Pagamento` com `'gateway' => 'stripe'` + o id do pagamento no Stripe em `gateway_payment_id`.
2. Criar webhook controller separado (ex: `WebhookStripeController.php`) — cada gateway tem seu próprio formato de payload e token.
3. Reutilizar a mesma tabela `pagamentos` e o mesmo modelo `Pagamento`. Idempotência fica por `gateway_payment_id` (UNIQUE globalmente, então o id do Stripe não pode colidir com o do Asaas — garantido por namespaces diferentes dos provedores).
4. O histórico (`/condominios/{id}/pagamentos`) e os testes de `PagamentosController` já são gateway-agnósticos.


