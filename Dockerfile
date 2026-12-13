# ---------- dependencies ----------
FROM node:24-alpine AS deps
WORKDIR /app
RUN apk add --no-cache libc6-compat openssl
COPY package.json package-lock.json prisma.config.ts ./
COPY prisma ./prisma
RUN npm ci

# ---------- build ----------
FROM node:24-alpine AS builder
WORKDIR /app
RUN apk add --no-cache openssl
COPY --from=deps /app/node_modules ./node_modules
COPY . .
ENV NEXT_TELEMETRY_DISABLED=1
# The database is not needed at build time: catalog reads happen per request.
RUN npx prisma generate && npm run build

# ---------- migrations / seeding (uses full node_modules) ----------
FROM builder AS migrate
CMD ["npx", "prisma", "migrate", "deploy"]

# ---------- runtime ----------
FROM node:24-alpine AS runner
WORKDIR /app
RUN apk add --no-cache openssl && addgroup -S nodejs -g 1001 && adduser -S nextjs -u 1001 -G nodejs
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1 PORT=3000 HOSTNAME=0.0.0.0 UPLOAD_DIR=/app/uploads
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static
COPY --from=builder --chown=nextjs:nodejs /app/public ./public
RUN mkdir -p /app/uploads && chown nextjs:nodejs /app/uploads
USER nextjs
EXPOSE 3000
CMD ["node", "server.js"]
