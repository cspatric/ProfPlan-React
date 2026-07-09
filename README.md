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
npm run dev      # ambiente de desenvolvimento
npm run build    # build de produção (dist/)
npm run preview  # pré-visualiza o build
npm run lint     # análise estática
```

## Variáveis de ambiente

Arquivos `.env` não são versionados. Variáveis expostas ao client devem
usar o prefixo `VITE_`.

## Convenções

Branches, commits e Pull Requests seguem o padrão do Grupo Central:

- Branch: `<tipo>-<descricao-da-tarefa>` (kebab-case, minúsculas)
- Commit: `<tipo>/<descricao-da-mudanca>` (imperativo, sem ponto final)
- Pull Request: `<Tipo>: <descrição> - #<codigo-task>`

Tipos: `docs`, `feat`, `fix`, `perf`, `refactor`, `style`, `test`.
