# Multi-stage Dockerfile for DukaanSaathi
# Stage 1: Build dependencies and Next.js bundle
FROM node:22-alpine AS builder

WORKDIR /app

# Install dependencies needed for build
COPY package.json package-lock.json ./
RUN npm ci

# Copy source files
COPY app ./app
COPY components ./components
COPY lib ./lib
COPY public ./public
COPY styles ./styles
COPY next.config.ts tsconfig.json postcss.config.mjs ./

# Disable Next.js telemetry during build
ENV NEXT_TELEMETRY_DISABLED=1
ENV NODE_ENV=production

# Build Next.js application
RUN npm run build

# Stage 2: Production runtime image
FROM node:22-alpine AS runner

WORKDIR /app

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV PORT=3000
ENV HOSTNAME=0.0.0.0

# Install only production dependencies
COPY package.json package-lock.json ./
RUN npm ci --omit=dev && npm cache clean --force

# Copy built application assets from builder
COPY --from=builder /app/.next ./.next
COPY --from=builder /app/public ./public
COPY next.config.ts ./

# Create data directory with seeded data and set ownership for non-root node user
RUN mkdir -p /app/data && chown -R node:node /app
COPY --chown=node:node data/dukaansaathi.json /app/data/dukaansaathi.json

# Switch to standard non-root node user
USER node

EXPOSE 3000

# Start production server
CMD ["npm", "start"]
