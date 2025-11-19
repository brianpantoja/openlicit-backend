# syntax=docker/dockerfile:1.7

# ---- deps (con dev deps para compilar) ----
FROM node:20-alpine AS deps
WORKDIR /app

COPY package*.json ./
COPY nest-cli.json ./
COPY tsconfig*.json ./
# ← CAMBIO: Copiar todo, no solo a ./apps
COPY . .

RUN npm install --no-audit --no-fund

# ---- build ----
FROM deps AS builder
ARG APP_NAME=secop-api
# Construir desde la raíz, no desde apps/
RUN ./node_modules/.bin/nest build

# ---- prune: deja solo deps de producción ----
FROM deps AS prune
RUN npm prune --omit=dev --omit=optional && npm cache clean --force

# ---- runtime ----
FROM node:20-alpine AS runner
RUN addgroup -g 1001 -S nodejs && adduser -S nest -u 1001
WORKDIR /app

ARG APP_NAME=secop-api
ARG PORT=3001
ENV NODE_ENV=production \
    APP_NAME=${APP_NAME} \
    PORT=${PORT} \
    HOST=0.0.0.0

# Solo lo necesario para ejecutar
COPY --from=builder /app/dist ./dist
COPY --from=prune   /app/node_modules ./node_modules
COPY package*.json ./

RUN mkdir -p /app/uploads && chown -R 1001:1001 /app

USER 1001
EXPOSE ${PORT}
# Ajustar el path del main (probablemente dist/main.js)
CMD ["sh","-c","node dist/main.js"]