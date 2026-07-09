# React-ProfPlan

Aplicação front-end construída com React, Vite, TypeScript e Tailwind CSS.

## Stack

- React 19
- Vite
- TypeScript
- Tailwind CSS v4 (via `@tailwindcss/vite`)
- Oxlint

## Requisitos

- Node.js 20+
- npm

## Instalação

```bash
npm install
```

## Scripts

```bash
npm run dev        # ambiente de desenvolvimento
npm run build      # build de produção (dist/)
npm run preview    # pré-visualiza o build
npm run lint       # análise estática
npm run lint:fix   # corrige o que for auto-corrigível
npm run typecheck  # checagem de tipos
```

## Variáveis de ambiente

Copie `.env.example` para `.env`:

```bash
cp .env.example .env
```

Apenas variáveis com o prefixo `VITE_` são expostas ao client — e elas são
embutidas no bundle público, então **nunca** coloque segredos nelas. O Vite
resolve essas variáveis em tempo de build, não em tempo de execução: por isso
o Dockerfile as recebe via `--build-arg`, e trocar o valor exige rebuild da
imagem.

## Estrutura de pastas

```
src/
├── components/          # componentes compartilhados
│   └── ui/              # primitivos (Button, Input)
├── features/            # código organizado por domínio
│   └── auth/            # contexto, adaptadores de API, token, tipos
├── layouts/             # AuthLayout (público) e AppLayout (logado)
├── lib/                 # utilitários sem domínio (cliente HTTP)
├── pages/               # uma pasta/arquivo por tela
│   └── auth/            # LoginPage, RegisterPage
└── routes/              # definição de rotas e guards
```

Imports usam o alias `@/` para `src/` (ex.: `import { useAuth } from '@/features/auth/useAuth'`).

## Rotas

| Rota        | Acesso     | Descrição                       |
| ----------- | ---------- | ------------------------------- |
| `/login`    | visitante  | Autenticação                    |
| `/register` | visitante  | Criação de conta                |
| `/`         | protegida  | Dashboard                       |
| `/perfil`   | protegida  | Dados do usuário                |
| `*`         | pública    | 404                             |

`ProtectedRoute` exige sessão válida e guarda a rota de origem, para que o
login devolva o usuário ao destino que ele tentou acessar. `GuestRoute` impede
que alguém autenticado veja login/registro. Enquanto a sessão está sendo
restaurada, ambos exibem um loader em vez de redirecionar — sem isso, um
reload em rota protegida expulsaria o usuário antes de o token ser validado.

## Autenticação

O contexto (`AuthProvider`) guarda o token no `localStorage` e reidrata a
sessão no boot chamando `GET /auth/me`.

O backend precisa expor:

| Método | Rota             | Resposta        |
| ------ | ---------------- | --------------- |
| `POST` | `/auth/login`    | `{ user, token }` |
| `POST` | `/auth/register` | `{ user, token }` |
| `GET`  | `/auth/me`       | `user`          |

Enquanto a API não existe, use `VITE_AUTH_MOCK=true` no `.env`: a autenticação
passa a usar um adaptador em memória (persistido no `localStorage`), permitindo
desenvolver o front sem backend. **Nunca ative isso em produção.**

## Produção (Docker)

O desenvolvimento continua sendo `npm run dev`. Para produção, a imagem faz o
build com Node e serve os arquivos estáticos com Nginx.

```bash
# via docker compose (le VITE_API_URL do .env)
docker compose up --build -d

# ou direto
docker build --build-arg VITE_API_URL=https://api.exemplo.com -t react-profplan .
docker run -p 8080:80 react-profplan
```

A aplicação fica em `http://localhost:8080`. O endpoint `GET /healthz`
responde `200 ok` e é usado pelo healthcheck do container.

O Nginx está configurado com fallback de SPA (qualquer rota cai no
`index.html`), cache longo para `/assets/*` (os nomes têm hash) e
`no-cache` no `index.html`.

## Qualidade de código

Os hooks do Husky rodam automaticamente a cada commit:

- `pre-commit`: lint nos arquivos staged + checagem de tipos
- `commit-msg`: valida o padrão de mensagem de commit

No CI (GitHub Actions), `ci.yml` roda lint, typecheck, build e o build da
imagem Docker; `padroes.yml` valida nome de branch, mensagens de commit e
título do Pull Request.

Após clonar o repositório, `npm install` já instala os hooks (script
`prepare`).

## Convenções

Branches, commits e Pull Requests seguem o padrão do Grupo Central:

- Branch: `<tipo>-<descricao-da-tarefa>` (kebab-case, minúsculas)
- Commit: `<tipo>/<descricao-da-mudanca>` (imperativo, sem ponto final)
- Pull Request: `<Tipo>: <descrição> - #<codigo-task>`

Tipos: `docs`, `feat`, `fix`, `perf`, `refactor`, `style`, `test`.
