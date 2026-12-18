FROM node:20-bookworm-slim
RUN apt-get update && apt-get install -y --no-install-recommends \
      libreoffice-writer-nogui fonts-dejavu fonts-liberation fonts-crosextra-carlito \
    && rm -rf /var/lib/apt/lists/*
WORKDIR /app
COPY package.json .
RUN npm install --omit=dev
COPY src src
COPY web web
RUN mkdir -p /tmp/lo && chown node:node /tmp/lo
USER node
ENV HOME=/tmp/lo
CMD ["node","src/server.js"]
