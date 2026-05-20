FROM node:20-alpine3.22 AS base
WORKDIR /app
RUN apk add --no-cache ffmpeg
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
RUN apk add --no-cache ffmpeg
RUN npm ci --only=production
COPY --from=builder /app/dist ./dist
RUN mkdir -p tmp/uploads tmp/dash
EXPOSE 7004
CMD ["node", "dist/main"]
