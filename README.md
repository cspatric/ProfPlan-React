# React-ProfPlan

Front-end application built with React, Vite, TypeScript and Tailwind CSS.

## Stack

- React 19
- Vite
- TypeScript
- Tailwind CSS v4 (via `@tailwindcss/vite`)
- Oxlint

## Requirements

- Node.js 20+
- npm

## Installation

```bash
npm install
```

## Scripts

```bash
npm run dev        # development environment
npm run build      # production build (dist/)
npm run preview    # preview the build
npm run lint       # static analysis
npm run lint:fix   # fix what's auto-fixable
npm run typecheck  # type checking
```

## Environment variables

Copy `.env.example` to `.env`:

```bash
cp .env.example .env
```

Only variables with the `VITE_` prefix are exposed to the client — and they
get embedded in the public bundle, so **never** put secrets in them. Vite
resolves these variables at build time, not at runtime: that's why the
Dockerfile receives them via `--build-arg`, and changing a value requires
rebuilding the image.

## Folder structure

```
src/
├── components/          # shared components
│   └── ui/               # primitives (Button, Input)
├── features/             # code organized by domain
│   └── auth/              # context, API adapters, token, types
├── layouts/              # AuthLayout (public) and AppLayout (logged in)
├── lib/                  # domain-free utilities (HTTP client)
├── pages/                # one folder/file per screen
│   └── auth/              # LoginPage, RegisterPage
└── routes/               # route definitions and guards
```

Imports use the `@/` alias for `src/` (e.g.: `import { useAuth } from '@/features/auth/useAuth'`).

## Routes

| Route       | Access     | Description                     |
| ----------- | ---------- | -------------------------------- |
| `/login`    | guest      | Authentication                  |
| `/register` | guest      | Account creation                |
| `/`         | protected  | Dashboard                        |
| `/profile`  | protected  | User data                        |
| `*`         | public     | 404                               |

`ProtectedRoute` requires a valid session and keeps the origin route, so
login returns the user to the destination they tried to access. `GuestRoute`
keeps an authenticated user from seeing login/register. While the session is
being restored, both show a loader instead of redirecting — without that, a
reload on a protected route would kick the user out before the token is
validated.

## Authentication

The context (`AuthProvider`) keeps the token in `localStorage` and rehydrates
the session on boot by calling `GET /auth/me`.

The backend needs to expose:

| Method | Route             | Response         |
| ------ | ----------------- | ----------------- |
| `POST` | `/auth/login`     | `{ user, token }` |
| `POST` | `/auth/register`  | `{ user, token }` |
| `GET`  | `/auth/me`        | `user`            |

While the API doesn't exist, use `VITE_AUTH_MOCK=true` in `.env`: authentication
switches to an in-memory adapter (persisted in `localStorage`), letting you
develop the frontend without a backend. **Never enable this in production.**

## Production (Docker)

Development stays `npm run dev`. For production, the image builds with Node
and serves the static files with Nginx.

```bash
# via docker compose (reads VITE_API_URL from .env)
docker compose up --build -d

# or directly
docker build --build-arg VITE_API_URL=https://api.example.com -t react-profplan .
docker run -p 8080:80 react-profplan
```

The application runs at `http://localhost:8080`. The `GET /healthz` endpoint
responds `200 ok` and is used by the container's healthcheck.

Nginx is configured with an SPA fallback (any route falls through to
`index.html`), long-lived caching for `/assets/*` (names are hashed), and
`no-cache` on `index.html`.

## Code quality

Husky hooks run automatically on every commit:

- `pre-commit`: lint on staged files + type checking
- `commit-msg`: validates the commit message pattern

In CI (GitHub Actions), `ci.yml` runs lint, typecheck, build and the Docker
image build; `standards.yml` validates branch name, commit messages and Pull
Request title.

After cloning the repository, `npm install` already installs the hooks (the
`prepare` script).

## Conventions

Branches, commits and Pull Requests follow the Grupo Central pattern:

- Branch: `<type>-<task-description>` (kebab-case, lowercase)
- Commit: `<type>/<description-of-the-change>` (imperative, no trailing period)
- Pull Request: `<Type>: <description> - #<task-code>`

Types: `docs`, `feat`, `fix`, `perf`, `refactor`, `style`, `test`.
