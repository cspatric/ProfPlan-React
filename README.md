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
