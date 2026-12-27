FROM node:24-alpine AS build

WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run lint && npm run build

FROM nginx:1.27-alpine
ENV API_UPSTREAM=http://backend:5000
ENV PORT=10000
ENV NGINX_ENVSUBST_FILTER=^(API_UPSTREAM|PORT)$
COPY nginx.conf.template /etc/nginx/templates/default.conf.template
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 10000
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 CMD wget -q -O /dev/null http://127.0.0.1:${PORT}/healthz || exit 1
