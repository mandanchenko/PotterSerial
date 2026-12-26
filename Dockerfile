# Stage 1: Build frontend assets with Vite
FROM node:22-alpine AS builder
WORKDIR /app

COPY package.json package-lock.json* ./
RUN npm ci --include=dev || npm install

COPY index.html tsconfig.json vite.config.ts ./
COPY public ./public
COPY src ./src

RUN npm run build

# Stage 2: Production runtime using Node 22 native TypeScript stripping + node:sqlite
FROM node:22-alpine AS runner
WORKDIR /app

ENV NODE_ENV=production
ENV PORT=3000
ENV DATA_DIR=/app/data

COPY package.json package-lock.json* ./
RUN npm ci --omit=dev || npm install --omit=dev

COPY --from=builder /app/dist ./dist
COPY server.ts ./server.ts
COPY src/types.ts ./src/types.ts
COPY src/data ./src/data
COPY src/server ./src/server

RUN mkdir -p /app/data/uploads

EXPOSE 3000

CMD ["node", "server.ts"]
