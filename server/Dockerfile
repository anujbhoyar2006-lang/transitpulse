FROM node:22-slim AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM node:22-slim
ENV NODE_ENV=production
WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev && npm i --no-save tsx
COPY --from=build /app/dist ./dist
COPY migrations ./migrations
COPY scripts ./scripts
COPY seeds ./seeds
COPY src ./src
EXPOSE 4000
# run migrations, then start. Seed reference data once manually: npm run seed
CMD ["sh", "-c", "npx tsx scripts/migrate.ts && node dist/server.js"]
