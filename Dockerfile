# Production Dockerfile for NeuraTradic Dashboard
# Stage 1: Base image with common setup
FROM node:20-alpine AS base

# Stage 2: Install production dependencies
FROM base AS deps
WORKDIR /app

# Install system dependencies
RUN apk add --no-cache libc6-compat curl

# Install production dependencies
COPY package.json package-lock.json* ./
RUN \
  if [ -f package-lock.json ]; then npm ci --only=production; \
  else echo "Lockfile not found." && exit 1; fi \
  && npm cache clean --force

# Stage 3: Build the application
FROM base AS builder
WORKDIR /app

# Install build dependencies
COPY --from=deps /app/node_modules ./node_modules
COPY . .

# Build the application
ENV NEXT_TELEMETRY_DISABLED=1 \
    NODE_ENV=production \
    NODE_OPTIONS=--max_old_space_size=4096

RUN npm run build

# Stage 4: Production image
FROM base AS runner
WORKDIR /app

# Install runtime dependencies
RUN apk add --no-cache curl tzdata

# Create non-root user
RUN addgroup --system --gid 1001 nodejs && \
    adduser --system --uid 1001 nextjs

# Copy built application
COPY --from=builder --chown=nextjs:nodejs /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

# Copy production environment template
COPY --chown=nextjs:nodejs production.env.example .env.production

# Set environment variables
ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    PORT=3000 \
    HOSTNAME=0.0.0.0 \
    NODE_OPTIONS="--max-http-header-size=16384"

# Set proper permissions
RUN chown -R nextjs:nodejs /app
USER nextjs

EXPOSE 3000

# Health check with multiple endpoints
HEALTHCHECK --interval=30s --timeout=10s --start-period=5s --retries=3 \
  CMD curl -f http://localhost:3000/api/health || exit 1

# Add labels for better container management
LABEL maintainer="NeuraTradic Team"
LABEL version="1.0.0"
LABEL description="NeuraTradic Trading Dashboard"

# Use exec form for better signal handling
CMD ["node", "server.js"]
