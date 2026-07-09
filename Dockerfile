# syntax=docker/dockerfile:1

# ---------- Stage 1: build ----------
FROM node:22-alpine AS build

WORKDIR /app

# Instala dependencias primeiro para aproveitar o cache de camadas:
# so reinstala quando package.json/package-lock.json mudam.
COPY package.json package-lock.json ./
RUN npm ci

COPY . .

# O Vite injeta as variaveis VITE_* no bundle em tempo de BUILD,
# por isso elas precisam existir aqui e nao apenas no runtime.
ARG VITE_API_URL
ENV VITE_API_URL=$VITE_API_URL

RUN npm run build

# ---------- Stage 2: runtime ----------
FROM nginx:1.27-alpine AS runtime

COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html

EXPOSE 80

HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD wget -qO- http://localhost/healthz || exit 1

CMD ["nginx", "-g", "daemon off;"]
