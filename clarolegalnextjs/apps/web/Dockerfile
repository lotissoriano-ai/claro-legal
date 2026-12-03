FROM node:22-alpine AS deps
RUN apk add --no-cache libc6-compat
WORKDIR /repo/apps/web
COPY apps/web/package.json apps/web/package-lock.json ./
RUN npm ci

FROM node:22-alpine AS builder
RUN apk add --no-cache libc6-compat
WORKDIR /repo
COPY --from=deps /repo/apps/web/node_modules ./apps/web/node_modules
COPY apps/web ./apps/web
# Keep the shared compiler options inside the app directory. Turbopack will not
# follow an extends path that leaves the project root during the image build.
COPY tsconfig.json ./apps/web/tsconfig.base.json
RUN node -e "const fs=require('fs'); const p='apps/web/tsconfig.json'; const j=JSON.parse(fs.readFileSync(p,'utf8')); j.extends='./tsconfig.base.json'; fs.writeFileSync(p, JSON.stringify(j,null,2));"
WORKDIR /repo/apps/web
ENV NEXT_TELEMETRY_DISABLED=1
ARG NEXT_PUBLIC_AUTH_URL
ARG NEXT_PUBLIC_APP_URL
ARG NEXT_PUBLIC_WOO_SHOP_URL
ARG NEXT_PUBLIC_WOO_CHECKOUT_URL
ARG ACCESS_API_URL
ARG CASE_API_URL
ENV NEXT_PUBLIC_AUTH_URL=$NEXT_PUBLIC_AUTH_URL \
    NEXT_PUBLIC_APP_URL=$NEXT_PUBLIC_APP_URL \
    NEXT_PUBLIC_WOO_SHOP_URL=$NEXT_PUBLIC_WOO_SHOP_URL \
    NEXT_PUBLIC_WOO_CHECKOUT_URL=$NEXT_PUBLIC_WOO_CHECKOUT_URL \
    ACCESS_API_URL=$ACCESS_API_URL \
    CASE_API_URL=$CASE_API_URL
RUN npm run build

FROM node:22-alpine AS runner
# Patched OS packages; the server only needs node, so package managers are removed.
RUN apk upgrade --no-cache \
    && apk add --no-cache libc6-compat \
    && rm -rf /usr/local/lib/node_modules/npm /usr/local/lib/node_modules/corepack \
       /usr/local/bin/npm /usr/local/bin/npx /usr/local/bin/corepack \
       /usr/local/bin/yarn /usr/local/bin/yarnpkg /opt/yarn-*
WORKDIR /app
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV PORT=3000
ENV HOSTNAME=0.0.0.0
ARG NEXT_PUBLIC_AUTH_URL
ARG NEXT_PUBLIC_APP_URL
ARG NEXT_PUBLIC_WOO_SHOP_URL
ARG NEXT_PUBLIC_WOO_CHECKOUT_URL
ENV NEXT_PUBLIC_AUTH_URL=$NEXT_PUBLIC_AUTH_URL \
    NEXT_PUBLIC_APP_URL=$NEXT_PUBLIC_APP_URL \
    NEXT_PUBLIC_WOO_SHOP_URL=$NEXT_PUBLIC_WOO_SHOP_URL \
    NEXT_PUBLIC_WOO_CHECKOUT_URL=$NEXT_PUBLIC_WOO_CHECKOUT_URL
RUN addgroup -g 1001 -S nodejs && adduser -S -u 1001 -G nodejs nextjs
COPY --from=builder /repo/apps/web/public ./public
COPY --from=builder --chown=nextjs:nodejs /repo/apps/web/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /repo/apps/web/.next/static ./.next/static
USER nextjs
EXPOSE 3000
CMD ["node", "server.js"]
