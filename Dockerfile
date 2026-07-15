FROM node:22-alpine AS build
WORKDIR /app

ARG BUILD_REVISION=working-tree

COPY frontend/package.json frontend/package-lock.json ./
RUN npm ci
COPY frontend/ ./
RUN npm run build

FROM nginx:alpine
ARG BUILD_REVISION=working-tree
ENV NODE_ENV=production
LABEL org.opencontainers.image.title="Gestion Commerciale frontend" \
      org.opencontainers.image.revision="$BUILD_REVISION"
COPY --from=build /app/dist/frontend/browser /usr/share/nginx/html
COPY frontend/nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
