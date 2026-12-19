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

## Online demo (GitHub Pages)

Every push to `main` runs `.github/workflows/deploy-pages.yml`: it type-checks, tests, builds with the repository
name as base path, and publishes `apps/shell/dist` to GitHub Pages. The mock API runs in the visitor's browser, so
the online demo behaves exactly like the local one. One-time setup: **Settings → Pages → Build and deployment →
Source: GitHub Actions**.

Note: a GitHub Pages site is public to anyone with the link, even when the repository is private (unless the
repository belongs to a GitHub Enterprise Cloud organization that restricts Pages access).

## Demo walkthrough

1. **Landing page** (`/`, or `/welcome` any time): what the program offers, the five areas, how it works.
2. **Sign in** with *Sign in with your corporate account*. In the demo this opens a simulated identity provider page:
   pick **Ana Torres** (Employee) or **Luis Ramírez** (Admin). *Show what is sent to the app* displays the SAML
   attributes and how the directory group becomes the app role. Opening any page while signed out asks you to sign in
   and then brings you back to that page.
3. **Avatar menu** (top right): who is signed in, the role, and **Sign out**. To switch roles, sign out and sign in
   with the other account. Admins also see **Content review**.

## Demo controls (header and footer)

- **EN / ES:** language switch. English is the default; the choice is remembered.
- **Moon / sun:** light and dark mode.
- **Physical exercise:** weekly goal (editable), last-7-days chart, current plan with the next session, a plan
  catalog by level, and a workout log you can add to, edit and delete from.
- **Meditation:** guided sessions by goal, a player with a breathing circle and guidance, and your streak.
  The player's *Demo: 10× speed* box finishes a session quickly during a presentation.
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
| `GET /api/me` | signed in | The signed-in user; `401` without a session |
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

Physical exercise and Meditation (all for the signed-in employee, personal data only):

| Endpoint | Notes |
| --- | --- |
| `GET /api/exercise/me` | Weekly goal and minutes, workouts and streak, last 7 days, current plan progress |
| `PUT /api/exercise/goal` | Change the weekly goal (`goalMinutes`, 30 to 1500) |
| `GET /api/exercise/plans` | Plan catalog, in the request language |
| `POST /api/exercise/enrollment`, `DELETE /api/exercise/enrollment` | Start or switch plan / leave the plan |
| `GET/POST /api/exercise/workouts`, `PUT/DELETE .../{id}` | Workout log CRUD (5 to 300 minutes, no future dates) |
| `GET /api/meditation/sessions?category=`, `GET .../{id}` | Session catalog / one session with its breathing rhythm |
| `GET /api/meditation/me` | Streak, total minutes, last 7 days, recent sessions |
| `POST /api/meditation/completions` | Record a finished session (`sessionId`, `minutes`) |

Endpoints marked "New" do not exist in the BFF yet: they are the backend backlog for nutrition.

The client sends `Accept-Language` on every request, and `X-Demo-Role` while signed in (read only by the mocks). Users get `403` on admin endpoints.
New resources follow the same pattern with `crudHandlers()` in `packages/mocks/src/crud.ts`.

### Sign-in: corporate single sign-on (SAML 2.0)

The app has no username or password form. The intended production flow:

1. *Sign in with your corporate account* sends the browser to the Spring Boot BFF:
   `GET {VITE_API_BASE_URL}/saml2/authenticate/corporate` (Spring Security SAML2; the registration id is
   `VITE_SAML_REGISTRATION_ID`, default `corporate`). The page the user wanted travels as `RelayState`.
2. The BFF redirects to the company's identity provider (for example Microsoft Entra ID or ADFS), where the employee
   signs in with their Windows credentials, often without typing anything if already signed in at work.
3. The identity provider posts a signed assertion to the BFF (`/login/saml2/sso/corporate`). The BFF maps its
   attributes (NameID/email, display name, department, title, groups) to a profile, maps the group
   `WBH-ContentAdmins` to the admin role and `WBH-Employees` to the user role, starts a session in an HTTP-only
   cookie, and redirects back to the app.
4. The app reads the user from `GET /api/me` (the client sends cookies with `credentials: 'include'`). Sign out
   calls the BFF's `/logout`, which also ends the identity provider session (single logout).

In mock mode, steps 1 to 3 are replaced by `/login/sso`, a neutral page that lists fictional accounts, and
`POST /api/auth/saml/acs`. The code is in `apps/shell/src/auth/sso.ts` and `apps/shell/src/session/`.
The group-to-role mapping is `ROLE_GROUPS` in `packages/contracts/src/session.ts`.

| Mock endpoint | Stands in for |
| --- | --- |
| `GET /api/auth/demo-idp/accounts` | The identity provider's directory (demo accounts and their SAML attributes) |
| `POST /api/auth/saml/acs` | The BFF assertion consumer service; returns the session profile |
| `POST /api/auth/logout` | The BFF logout and single logout |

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
