FROM node:20-alpine3.22 AS base
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .

FROM base AS builder
RUN npm run build

FROM base AS migrator
CMD ["npm", "run", "migration:run"]

FROM node:20-alpine3.22 AS production
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY --from=builder /app/dist ./dist
EXPOSE 7002
CMD ["node", "dist/main"]
