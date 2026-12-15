# Stage 1: build the static files. This stage is thrown away, so the final image has no Node in it.
FROM node:24-alpine AS build
WORKDIR /app

# Install dependencies first. This layer is reused until package files change.
COPY package.json package-lock.json ./
RUN npm ci

# The API address is baked into the files at build time
ARG VITE_API_URL=https://api.ragulsurya.site
ENV VITE_API_URL=$VITE_API_URL

COPY index.html vite.config.js ./
COPY src/ src/
RUN npm run build


# Stage 2: a small web server that only serves the built files
FROM nginx:alpine
COPY nginx/default.conf.template /etc/nginx/templates/default.conf.template
COPY --from=build /app/dist /usr/share/nginx/html

# Cloud Run tells the container which port to listen on through PORT
ENV PORT=8080
EXPOSE 8080
