# ---- Build stage ----
FROM node:24-alpine AS build
WORKDIR /app

ARG VITE_GITHUB_URL=""
ARG VITE_EMAIL=""
ENV VITE_GITHUB_URL=$VITE_GITHUB_URL \
    VITE_EMAIL=$VITE_EMAIL

COPY package*.json ./
RUN npm ci

COPY . .
RUN npm run build

# ---- Serve stage ----
FROM nginx:stable-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
