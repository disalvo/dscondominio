# DSCondomínio v2 — Frontend

## Project Overview

SPA de administração condominial. Frontend React que consome uma API Laravel/Lumen separada. Baseado no template TailAdmin React.

## Tech Stack

- **Framework:** React 19 + TypeScript
- **Build:** Vite 6
- **Styling:** Tailwind CSS v4 (dark mode via `dark:` class)
- **Routing:** react-router v7 (client-side)
- **HTTP:** Axios com interceptors
- **Charts:** ApexCharts
- **Calendar:** FullCalendar
- **Icons:** SVG React components (vite-plugin-svgr), exportados como `ReactComponent` em `src/icons/index.ts`
- **Head management:** react-helmet-async

## Project Structure

```
src/
  App.tsx                    — Rotas principais
  main.tsx                   — Entry point
  index.css                  — Estilos globais + Tailwind theme
  pages/                     — Uma pasta por entidade
    AuthPages/               — SignIn, SignUp
    Boletos/BoletosList.tsx
    Categorias/CategoriasList.tsx
    Classificados/ClassificadosList.tsx
    Condominios/CondominiosList.tsx
    Dashboard/Home.tsx
    Despesas/DespesasList.tsx
    Documentos/DocumentosList.tsx
    Enquetes/EnquetesList.tsx
    Mural/ComunicadosList.tsx
    Ocorrencias/OcorrenciasList.tsx
    Recursos/RecursosList.tsx
    Relatorios/RelatoriosList.tsx
    Reservas/ReservasList.tsx
    Users/UsersList.tsx
  components/
    auth/                    — AuthGuard, SignInForm, SignUpForm
    common/                  — PageMeta, PageBreadcrumb, ScrollToTop, ...
    charts/, ecommerce/, form/, header/, tables/, ui/, UserProfile/
  context/                   — ThemeContext, SidebarContext
  hooks/                     — useGoBack, useModal
  icons/                     — SVG components (index.ts + .svg files)
  layout/                    — AppLayout, AppSidebar, AppHeader
  services/                  — api.ts (axios instance), auth.ts
```

## Key Commands

```bash
npm run dev      — Iniciar dev server (Vite)
npm run build    — Typecheck + build
npm run lint     — ESLint
npm run preview  — Preview build
```

## Environment

`.env`:
```
VITE_API_URL=http://localhost:8080/api
```

## Architecture & Conventions

### Data Fetching
- Axios instance pré-configurada em `src/services/api.ts`, baseURL do `.env`
- Token injetado via interceptor (header custom `Authorization-Key` + Bearer)
- Response interceptor faz logout automático em 401/403/410
- Respostas da API Laravel/Lumen: `response.data.data || response.data`
- **Sem React Query/SWR** — `useState` + `useEffect` com loading/error state manual

### State Management
- **Sem biblioteca externa** — apenas `useState` local nos componentes
- Padrão de estado em listas:
  ```tsx
  const [items, setItems] = useState<EntityType[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  ```

### CRUD Pages
- Arquivo único `{Entidade}List.tsx` por página
- Create via modal inline quando existe (Ocorrências, Reservas); Update/Delete ausentes
- Formulários com `handleInputChange` genérico e `formData` objeto
- Validação de array das respostas: sempre usar `Array.isArray()` antes de `setItems`

### Authentication
- `localStorage` com chaves `api_token` e `user`
- `authService.login()` faz POST `/v1/login` — pode exigir seleção de unidade
- `AuthGuard` no layout principal redireciona para `/signin`

### Styling
- Tailwind CSS v4 — **sem** `tailwind.config.js` (config via CSS `@theme`)
- Container de página padrão:
  ```html
  <div class="rounded-2xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/[0.03]">
  ```
- Tabela segue padrão `overflow-x-auto > table.min-w-full > thead + tbody`
- Botão primário: `rounded-lg bg-blue-500 px-4 py-2 text-sm font-medium text-white hover:bg-blue-600`
- Três estados na tabela: loading | error | vazia | dados

### Routing (src/App.tsx)
- Layout autenticado: `<AuthGuard><AppLayout /></AuthGuard>` com `<Outlet />`
- Rotas públicas: `/signin`, `/signup`
- Rota coringa: `*` → NotFound

### SVG Icons
- Arquivos `.svg` em `src/icons/`, compilados via vite-plugin-svgr
- Import nomeado: `import { GridIcon } from "../icons"`
- Nome do componente = PascalCase do filename + `Icon` (ex: `grid.svg` → `GridIcon`)

### Shared Components (usados nas páginas CRUD)
- `PageMeta` — título e description
- `PageBreadcrumb` — breadcrumb com pageTitle
- Demais componentes compartilhados (Button, Modal, Badge, etc.) **não** são usados nas CRUD pages — todo markup é inline

## Notas para o agente

- **Sempre validar resposta da API com `Array.isArray()`** antes de setar estado — o backend Lumen pode retornar `{ data: [...] }` ou `[...]` diretamente, ou objetos error imprevisíveis
- **NUNCA adicionar comentários** ao código a menos que explicitamente solicitado
- Seguir o padrão de CSS inline com Tailwind, sem módulos CSS ou styled-components
- Dark mode já configurado globalmente — usar prefixo `dark:` nos estilos
- Backend é externo (não neste repo) — não modificar URLs ou headers de API sem confirmação
- Não adicionar novas dependências sem necessidade justificada
- Preferir editar arquivos existentes a criar novos; nomes de arquivo sem index (ex: `Button.tsx` e não `button/index.tsx`)
- Código sem ponto-e-vírgula, aspas duplas, JSX multi-line
