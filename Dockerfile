FROM node:20-alpine AS build

WORKDIR /app
COPY frontend/package.json frontend/package-lock.json ./
RUN npm ci
COPY frontend/ ./
RUN npm run build

FROM node:20-alpine

WORKDIR /app
ENV NODE_ENV=production
ENV PORT=10000
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/out ./out

EXPOSE 10000
CMD ["sh", "-c", "./node_modules/.bin/serve out -l tcp://0.0.0.0:${PORT}"]
