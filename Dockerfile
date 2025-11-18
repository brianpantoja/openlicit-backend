# syntax=docker/dockerfile:1.7

# ---- deps (con dev deps para compilar) ----
FROM node:20-alpine AS deps
WORKDIR /app

COPY package*.json ./
COPY nest-cli.json ./
COPY tsconfig*.json ./
COPY apps ./apps
COPY libs ./libs

# Usa install normal para evitar el problema del lock (como dijiste)
RUN npm install --no-audit --no-fund

# ---- build ----
FROM deps AS builder
ARG APP_NAME=secop-api
RUN ./node_modules/.bin/nest build "$APP_NAME"

# ---- prune: deja solo deps de producción ----
FROM deps AS prune
# Elimina devDependencies y opcionales del árbol instalado
RUN npm prune --omit=dev --omit=optional && npm cache clean --force

# ---- runtime ----
FROM node:20-alpine AS runner
RUN addgroup -g 1001 -S nodejs && adduser -S nest -u 1001
WORKDIR /app

ARG APP_NAME=secop-api
ARG PORT=4009
ENV NODE_ENV=production \
    APP_NAME=${APP_NAME} \
    PORT=${PORT} \
    HOST=0.0.0.0

# Solo lo necesario para ejecutar
COPY --from=builder /app/dist ./dist
# Copiamos los node_modules ya "podados"
COPY --from=prune   /app/node_modules ./node_modules
COPY package*.json ./

USER 1001
EXPOSE ${PORT}
CMD ["sh","-c","node dist/apps/$APP_NAME/main.js"]
