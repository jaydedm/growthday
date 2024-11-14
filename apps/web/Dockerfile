FROM node:lts-alpine AS base

WORKDIR /app
ENV NODE_ENV=production
RUN addgroup -S docker && adduser -S docker -G docker

COPY --chown=docker:docker .next/standalone ./
COPY --chown=docker:docker .next/static ./.next/static

USER docker

EXPOSE 3000
CMD ["node", "server.js"]
