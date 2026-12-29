# The app on the server, with its service: see docs/deployment.md.
FROM node:24-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
# The server publishes the app under /ilusia/ (see docs/deployment.md); `npm start` keeps `/`.
ARG BASE_HREF=/ilusia/
RUN npx ng build --base-href "$BASE_HREF"

FROM node:24-alpine
WORKDIR /app
ENV NODE_ENV=production
COPY package.json package-lock.json ./
RUN npm ci --omit=dev && npm cache clean --force
# The Infisical project's ID; it holds no secrets.
COPY .infisical.yaml ./
COPY server ./server
COPY --from=build /app/dist ./dist
USER node
CMD ["node", "server/serve.mjs"]
