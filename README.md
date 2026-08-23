# React-ProfPlan

The web client for ProfPlan: a teacher describes a subject and a period, and the
backend's AI writes a teaching plan — modules, activities, exams — grounded in
the documents the teacher uploaded. This repository is the interface to that.

The API lives in a separate repository. Everything here is a client of it, and
the seam between the two is documented under [API contract](#api-contract).

## Stack

| Concern       | Choice                                                 |
| ------------- | ------------------------------------------------------ |
| Framework     | React 19 + TypeScript, built by Vite                   |
| Styling       | Tailwind CSS v4, via `@tailwindcss/vite`               |
| Routing       | React Router                                           |
| Language      | i18next + react-i18next (English, Portuguese, Spanish) |
| Rich text     | react-markdown + remark-gfm + KaTeX                    |
| Unit tests    | Vitest + Testing Library (jsdom)                       |
| Browser tests | Playwright, against the built app                      |
| Lint          | Oxlint                                                 |

## Getting started

Requires Node.js 20+ and npm.

```bash
npm install          # also installs the Husky hooks (prepare script)
cp .env.example .env
npm run dev
```

Without a backend, set `VITE_AUTH_MOCK=true` in `.env`. Every feature ships a
mock adapter, so the whole app runs — forms, routing, guards and all — with only
the network boundary replaced. See [Adapters](#adapters-one-contract-two-implementations).

## Scripts

```bash
npm run dev          # dev server, with the API proxy
npm run build        # typecheck + production build into dist/
npm run preview      # serve the build locally
npm run test         # unit tests (Vitest)
npm run test:watch   # the same, watching
npm run test:e2e     # browser tests (Playwright) against the built app
npm run test:e2e:ui  # the same, with Playwright's UI
npm run lint         # Oxlint
npm run lint:fix     # fix what is auto-fixable
npm run typecheck    # tsc, no emit
```

## Environment

Only `VITE_`-prefixed variables reach the client, and they are **inlined into
the public bundle** — never put a secret in one. Vite resolves them at build
time, which is why the Dockerfile takes them as `--build-arg` and why changing
one means rebuilding the image.

| Variable         | Default                | What it does                                         |
| ---------------- | ---------------------- | ---------------------------------------------------- |
| `VITE_API_URL`   | `/api/v1`              | API base path. Keep it **relative** — see below.     |
| `DEV_API_TARGET` | `http://api.localhost` | Where the dev proxy forwards `/api`.                 |
| `VITE_AUTH_MOCK` | `false`                | Run against in-memory adapters. Never in production. |

### Why the API path is relative

The session is an **HttpOnly cookie** with `SameSite=Lax`, so it only comes back
when the frontend and the API are the same site. In production they share an
origin behind the reverse proxy. In development they would not — the app is on
`localhost:5173` and the API on `api.localhost` — so `vite.config.ts` proxies
`/api` and `/static` to `DEV_API_TARGET`, with `cookieDomainRewrite` pinning the
cookie to the dev host.

An absolute `VITE_API_URL` breaks this: the browser goes straight to the API,
the request is cross-site, the cookie stays behind and every page boots signed
out.

## Structure

```
src/
├── components/          # shared, domain-free
│   ├── ui/               # primitives: Button, Input, Select, Modal, Popover…
│   ├── Nav.tsx           # the authenticated shell (menu, bell, theme, language)
│   ├── ThemeToggle.tsx
│   └── LanguageMenu.tsx
├── features/            # one folder per domain, each a vertical slice
│   └── subjects/
│       ├── api.ts        # picks the adapter (mock or http)
│       ├── api.http.ts   # the real one
│       ├── api.mock.ts   # the in-memory one
│       ├── types.ts      # the contract both implement
│       ├── useSubject.ts # hooks that own the loading/error state
│       └── components/   # components only this domain uses
├── i18n/                # setup + locales/{en,pt,es}.json
├── layouts/             # AuthLayout (split panel) and AppLayout (shell)
├── lib/                 # framework-free utilities and generic hooks
├── pages/               # one file per screen, composed from features
├── providers/           # app-wide context composition
└── routes/              # route table, ProtectedRoute, GuestRoute
```

Imports use the `@/` alias for `src/`.

The rule that keeps this honest: **a page composes, a feature owns.** A page
holds layout and no fetching; a feature owns its API calls, its state and the
components only it uses. Anything two domains need moves to `components/` or
`lib/`, and `lib/` is allowed to know nothing about the domain at all.

### Adapters: one contract, two implementations

Every feature declares its API as a type (`types.ts`), implements it twice
(`api.http.ts`, `api.mock.ts`) and picks one at load (`api.ts`). Components and
hooks depend on the type, never on either implementation.

That is what makes `VITE_AUTH_MOCK=true` a complete app rather than a demo, and
it is what the Playwright suite drives — the real components, the real router,
the real forms, with only the network replaced. The trade is stated rather than
hidden: these tests cannot catch a backend contract that moved. The backend's own
integration suite covers that, and the typed contract is the seam between them.

## API contract

The backend is the authority on everything. Two of its decisions shape this
codebase more than the rest.

**The session is a cookie, not a token** — here. The API also accepts
`Authorization: Bearer` for clients that have no cookie jar worth the name (a
mobile app, a script), but a browser is not one of them: there is no token in
JavaScript and nothing in `localStorage`, which is what an XSS payload would go
looking for. Instead the backend sets an HttpOnly `access_token`, a 30-day
HttpOnly `refresh_token`, and a readable `csrf_token`. Every request goes
out with `credentials: 'include'`; every unsafe one mirrors the CSRF cookie into
an `X-CSRF-Token` header. `lib/http.ts` does both, and refreshes once — never
several times in parallel — when a 401 says the access token expired.

**Errors answer with a code.** A failure carries a stable `code` alongside its
English `detail`, and the interface translates the code (`errors.<code>` in the
locale files) so the reader sees their own language. `detail` is the fallback for
a code this build predates. A sentence is not an API contract; a code is.

## Language

Three languages, and they are not chosen here: the backend already declares them
in `PlanLanguage`, because generated material has to be written in one of them.
This list is that list, and the codes match so the two never need mapping.

The division of labour is deliberate:

- **Content** the AI wrote is data, stored per plan, and translated where it is
  produced. A plan written in Portuguese stays Portuguese for a reader whose
  interface is Spanish — that is a document, not a label.
- **Everything around it** is presentation and is translated here, including
  validation messages and backend errors.

Which is why a rule in `lib/validation.ts` returns a `Violation` — a key and its
parameters — and never a sentence. `lib/useViolationText.ts` is the single seam
that turns one into words, used by `useForm` and by the forms that keep their own
field state. Adding a language is one locale file, not a pass over every rule.

## Theme

Light and dark, remembered per person, applied before the first paint in
`main.tsx` so a dark-mode visitor never sees a white frame.

The dark theme is a **redefinition of the token ramp** in `index.css`, not
`dark:` variants on the markup. There are 260 `neutral-*` utilities across 49
files; a theme built the other way is a theme with light patches in it forever,
because every new component starts light and someone has to remember. Two
consequences look like mistakes and are documented at the definition: the neutral
ramp inverts (`text-neutral-900` means "most prominent", which is the _lightest_
on a dark surface), and the brand and status ramps invert above 500 (a hover
lightens on a dark ground).

`e2e/theme.spec.ts` measures the real WCAG contrast of every visible piece of
text against the background actually behind it, in both themes. It is the test
that keeps a token from landing 3.9:1 on the surface it sits on.

## Notifications

Generation and indexing both finish long after the click that started them, so
the bell in the nav is how a person finds out. `features/notifications` polls
the list endpoint once a minute, and that endpoint answers with the page and
the unread count together — one request feeds both the badge and the panel.

Each row knows the entity it is about, so the panel links straight to the plan
or the document instead of leaving the reader to go looking. Opening a row marks
it read; the panel also marks everything at once. Both update the badge
optimistically and deliberately do not roll back on failure: the next poll is
the source of truth, and a badge that flickers back up a second later reads as a
bug even when nothing was lost.

## Limits live in one file

`lib/validation.ts` holds `LIMITS`, and the forms read it — the plan form caps
each kind of item at 15 there, not in the JSX. The backend enforces the same
number, and that is the point: the form exists so the reader learns the limit
while typing rather than from a 422, and one constant is what keeps the two
answers from drifting.

A violation is a `{ key, params }` object, never a sentence. `useViolationText`
is the single place that turns one into words, which is how the same validation
speaks three languages without any rule knowing that translation exists.

## Testing

| Layer                | Where               | What it is for                              |
| -------------------- | ------------------- | ------------------------------------------- |
| Pure functions       | `src/**/*.test.ts`  | Rules, formatting, parsing, contrast, cache |
| Hooks and components | `src/**/*.test.tsx` | Form timing, rendering decisions            |
| Browser              | `e2e/*.spec.ts`     | Flows, layout, theme, language, mobile      |

Some of these earn their place by naming the bug they exist to prevent:

- `useForm.test.ts` initialises i18n with the **real** `en.json`, so it also
  proves every validation key exists.
- `e2e/mobile.spec.ts` walks 11 routes at 390px and 360px and fails on any
  horizontal overflow or any element wider than the screen.
- `e2e/theme.spec.ts` is the contrast measurement described above.
- `e2e/interface.spec.ts` pins computed style the framework can change under
  you — every button really shows a pointer, no page pushes the window sideways.

## Production (Docker)

Node builds, Nginx serves.

```bash
docker compose up --build -d          # reads VITE_API_URL from .env
# or
docker build --build-arg VITE_API_URL=/api/v1 -t react-profplan .
docker run -p 8080:80 react-profplan
```

Served on `http://localhost:8080`. `GET /healthz` answers `200 ok` for the
container healthcheck. Nginx does the SPA fallback, caches `/assets/*` long
(the names are hashed) and sends `no-cache` for `index.html`.

## Code quality

Husky runs on every commit: `pre-commit` lints staged files and typechecks,
`commit-msg` validates the message. In CI, `ci.yml` runs lint, typecheck, build
and the Docker image build; `standards.yml` validates the branch name, the commit
messages and the Pull Request title.

Branches, commits and Pull Requests follow the Grupo Central pattern:

- Branch: `<type>-<task-description>` (kebab-case, lowercase)
- Commit: `<type>/<description-of-the-change>` (imperative, no trailing period)
- Pull Request: `<Type>: <description> - #<task-code>`

Types: `docs`, `feat`, `fix`, `perf`, `refactor`, `style`, `test`.

All code, comments and commit messages are in English. The only Portuguese and
Spanish in the repository is translation content, in `src/i18n/locales/`.
