FROM node:24-bookworm-slim AS frontend-build
WORKDIR /app/frontend
COPY frontend/package.json frontend/package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY frontend/ ./
RUN VITE_API_URL=/api npm run build

FROM node:24-bookworm-slim
ENV NODE_ENV=production
WORKDIR /app
COPY backend/package.json backend/package-lock.json ./backend/
RUN npm ci --prefix backend --omit=dev --no-audit --no-fund && npm cache clean --force
COPY backend/src/ ./backend/src/
COPY --from=frontend-build /app/frontend/dist/ ./frontend/dist/
USER node
CMD ["node", "backend/src/server.js"]
