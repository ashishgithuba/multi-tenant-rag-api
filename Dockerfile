# Lightweight Dockerfile - uses pre-built dist/ folder
FROM node:20-alpine

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install only production dependencies (no devDependencies needed)
RUN npm install --only=production

# Copy pre-built JavaScript from local dist/
COPY dist/ ./dist/

# Create uploads directory
RUN mkdir -p uploads

# Expose port
EXPOSE 3000

# Start app
CMD ["node", "dist/index.js"]
