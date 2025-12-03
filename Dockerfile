# Build stage
FROM node:20-alpine AS builder

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm ci

# Copy source files
COPY . .

# Build args for environment variables (baked into build)
ARG VITE_DESCOPE_PROJECT_ID
ARG VITE_API_URL

# Create .env file for build
RUN echo "VITE_DESCOPE_PROJECT_ID=${VITE_DESCOPE_PROJECT_ID}" > .env && \
    echo "VITE_API_URL=${VITE_API_URL}" >> .env

# Build the application
RUN npm run build

# Production stage
FROM nginx:alpine

# Copy custom nginx config
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Copy built assets from builder stage
COPY --from=builder /app/dist /usr/share/nginx/html

# Expose port 80
EXPOSE 80

# Start nginx
CMD ["nginx", "-g", "daemon off;"]
