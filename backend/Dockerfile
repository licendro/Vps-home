# Image de l'API du VPS (ancienne tablette + Orion IRS).
# Contexte de build = RACINE du dépôt (voir deploy/docker-compose.yml) :
#   docker build -f backend/Dockerfile .
# Fichiers exclus du contexte : backend/Dockerfile.dockerignore (BuildKit).

# ---- 1. Construction d'Orion (cœur + interface web/dist) ---------------------------------------
FROM node:20-bookworm-slim AS orion
WORKDIR /src/orion
COPY orion/package.json orion/package-lock.json* ./
RUN if [ -f package-lock.json ]; then npm ci --no-audit --no-fund; else npm install --no-audit --no-fund; fi
COPY orion/ ./
RUN npm run build && test -s fivem/orion_irs/web/dist/index.html && test -s fivem/orion_irs/web/dist/app.js

# ---- 2. Image finale ----------------------------------------------------------------------------
FROM node:20-bookworm-slim
RUN apt-get update && apt-get install -y --no-install-recommends \
      libreoffice-writer-nogui fonts-dejavu fonts-liberation fonts-crosextra-carlito \
    && rm -rf /var/lib/apt/lists/*
WORKDIR /app
COPY backend/package.json .
RUN npm install --omit=dev --no-audit --no-fund
COPY backend/src src
COPY backend/web web
# Orion : seules les sources nécessaires au VPS (le cœur résout mysql2 depuis /app/node_modules).
COPY --from=orion /src/orion/package.json orion/package.json
COPY --from=orion /src/orion/core orion/core
COPY --from=orion /src/orion/adapters/node orion/adapters/node
COPY --from=orion /src/orion/fivem/orion_irs/web orion/fivem/orion_irs/web
ENV ORION_DIR=/app/orion NODE_ENV=production
RUN mkdir -p /tmp/lo && chown node:node /tmp/lo
USER node
ENV HOME=/tmp/lo
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=5s --start-period=60s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:3000/api/health').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"
CMD ["node","src/server.js"]
