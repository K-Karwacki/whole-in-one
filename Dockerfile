FROM node:24-bookworm-slim AS base

WORKDIR /app

ENV NEXT_TELEMETRY_DISABLED=1

RUN apt-get update \
    && apt-get install --yes --no-install-recommends openssl ca-certificates \
    && rm -rf /var/lib/apt/lists

FROM base AS dependencies

COPY package.json package-lock.json ./
COPY prisma ./prisma
COPY prisma.config.ts ./
COPY src/schemas/env.ts ./src/schemas/env.ts

RUN npm ci

FROM dependencies AS development

ENV NODE_ENV=development

COPY --chown=node:node . .

RUN mkdir -p .next src/generated/prisma \
    && chown -R node:node .next src/generated

USER node

EXPOSE 3000

CMD ["sh", "-c", "npm run db:generate && exec npm run dev -- --hostname 0.0.0.0"]

FROM development AS migrate-development

CMD ["npm", "run", "db:migrate"]

FROM dependencies AS builder

ENV NODE_ENV=production

COPY . .

RUN npm run build

FROM dependencies AS migrate

ENV NODE_ENV=production

USER node

CMD ["npm", "run", "db:deploy"]

FROM migrate AS admin-bootstrap

COPY --chown=node:node scripts ./scripts
COPY --chown=node:node src/schemas/admin-bootstrap.ts src/schemas/password.ts ./src/schemas/

CMD ["npm", "run", "admin:bootstrap"]

FROM migrate AS prisma-studio

USER root

RUN apt-get update \
    && apt-get install --yes --no-install-recommends socat \
    && rm -rf /var/lib/apt/lists

COPY --chown=node:node docker/prisma-studio/start.sh ./docker/prisma-studio/start.sh

USER node

EXPOSE 5555

CMD ["bash", "docker/prisma-studio/start.sh"]

FROM base AS production

ENV NODE_ENV=production \
    PORT=3000 \
    HOSTNAME=0.0.0.0 \
    HOSTNAME=0.0.0.0

COPY --from=builder --chown=node:node /app/.next/standalone ./
COPY --from=builder --chown=node:node /app/.next/static ./.next/static
COPY --from=builder --chown=node:node /app/public ./public

USER node

EXPOSE 3000

CMD ["node", "server.js"]
