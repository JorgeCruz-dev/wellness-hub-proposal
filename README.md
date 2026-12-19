# Wellbeing Hub: employee wellness platform (proposal)

Front-end-only proposal of an employee wellness ecosystem with five areas: Mental health, Physical exercise,
Nutrition, Meditation and Financial education. All data comes from a mocked REST API that runs in the browser,
so no backend is needed. **Internal proposal, not official company material. All people and data are fictional.**

Plan: see the "Employee wellness platform: front-end proposal plan" document.

## Run it (Windows, macOS or Linux)

Requirements: [Node.js 22 or newer](https://nodejs.org/).

```powershell
corepack enable          # once, makes the pinned pnpm version available
pnpm install
pnpm dev                 # opens http://localhost:5173
```

Other commands:

| Command | What it does |
| --- | --- |
| `pnpm build` | Production build into `apps/shell/dist` |
| `pnpm preview` | Serves the production build locally (good for the leadership demo) |
| `pnpm typecheck` | TypeScript check of every package |
| `pnpm test` | Unit tests (Vitest), including the mock API |

## Demo controls (header and footer)

- **View as:** switch between the two demo accounts, *Employee* (user) and *Admin*. Admins also see **Content review**.
- **EN / ES:** language switch. English is the default; the choice is remembered.
- **Moon / sun:** light and dark mode.
- **Nutrition:** as Employee, start a consultation, book a session and see your plan. As Admin, the *Nutritionist view* tab lists every booked consultation and lets you edit it.
- **Reset demo data** (footer): clears everything you changed and reloads the seed data. Use it before each demo.

## Structure

```
apps/shell/                  the site: layout, home dashboard, admin content review, routing, i18n, mock start-up
packages/ui/                 design tokens (brand colors, Ubuntu font) and shared components
packages/contracts/          Zod schemas + TypeScript types: the API contract, plus role permissions
packages/api-client/         typed fetch client and TanStack Query hooks
packages/mocks/              MSW handlers, JSON seed data, sessionStorage store
packages/section-*/          one package per area; each exports a SectionDefinition for the shell
```

Sections never import each other. A new area is a new `packages/section-<name>` plus one line in
`apps/shell/src/sections.ts`.

## Mocked API

Screens call real URLs (`/api/...`). In the browser, [MSW](https://mswjs.io/) intercepts them and answers from
`sessionStorage`, with 200 to 600 ms of latency. Each browser tab starts from the seed data in
`packages/mocks/src/seed/`.

| Endpoint | Who | Notes |
| --- | --- | --- |
| `GET /api/me` | everyone | Demo profile for the current role |
| `GET /api/dashboard/summary` | everyone | Personal wellness score, streak, progress per area, suggestions |
| `GET /api/content?section=` | everyone | Published content only, in the `Accept-Language` language |
| `GET/POST /api/admin/content` | admin | Paged list (filter `status`, `section`) / create a draft |
| `GET/PUT/DELETE /api/admin/content/{id}` | admin | Read, replace, delete |
| `PUT /api/admin/content/{id}/status` | admin | Move between `draft`, `in_review`, `published` |

Nutrition copies the existing **capnutrition-bff** contract exactly (`/api/consultations`), so the Spring Boot BFF can
replace the mock without client changes:

| Endpoint | Who | Notes |
| --- | --- | --- |
| `GET/POST /api/consultations` | everyone | BFF list (plain array) / create (`weight`, `height`, `age`, `reason`) |
| `GET/PUT/DELETE /api/consultations/{id}` | everyone | BFF read, update, delete; responses include `bmi` and `bmiCategory` |
| `GET /api/consultations/search/{age,weight,bmi,reason}` | everyone | BFF search endpoints |
| `GET /api/nutrition/me` | employee | New: my consultation and appointment |
| `GET /api/nutrition/meal-plan` | employee | New: daily targets and meals, in the request language |
| `POST /api/nutrition/appointments`, `DELETE .../{id}` | employee | New: book or cancel a nutritionist session |
| `GET /api/nutrition/appointments` | admin | New: nutritionist view, appointments with their consultation |

Endpoints marked "New" do not exist in the BFF yet: they are the backend backlog for nutrition.

The client sends `Accept-Language` and `X-Demo-Role` on every request. Users get `403` on admin endpoints.
New resources follow the same pattern with `crudHandlers()` in `packages/mocks/src/crud.ts`.

### Switching to a real backend later

Copy `apps/shell/.env.example` to `apps/shell/.env.local` and set:

```
VITE_USE_MOCKS=false
VITE_API_BASE_URL=https://your-bff.example.com
```

Screens and hooks do not change. The Zod schemas in `packages/contracts` are the contract for the backend team.

## Theme

Colors come from the company website's own design tokens (2025 theme): navy `#1D365A` for actions, logo blue
`#0070AD` for links, turquoise `#01D1D0` as accent, and one accent per area. They live only in
`packages/ui/src/tokens.css`; use the Tailwind classes (`bg-action`, `text-ink`, `bg-brand-navy`, ...), never hex values.
