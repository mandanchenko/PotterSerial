# Stage 1: Build frontend assets with Vite
FROM node:22-alpine AS builder
WORKDIR /app

COPY package.json package-lock.json* ./
RUN if [ -f package-lock.json ]; then \
      npm ci --include=dev --no-audit --no-fund; \
    else \
      npm install --include=dev --no-audit --no-fund --legacy-peer-deps; \
    fi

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
RUN if [ -f package-lock.json ]; then \
      npm ci --omit=dev --no-audit --no-fund; \
    else \
      npm install --omit=dev --no-audit --no-fund --legacy-peer-deps; \
    fi

COPY --from=builder /app/dist ./dist
COPY server.ts ./server.ts
COPY src/types.ts ./src/types.ts
COPY src/data ./src/data
COPY src/server ./src/server

RUN mkdir -p /app/data/uploads

EXPOSE 3000

CMD ["node", "server.ts"]
