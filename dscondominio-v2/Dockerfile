# Dockerfile for Node.js React App (Development mode)
FROM node:20-alpine

# Set working directory
WORKDIR /app

# Install dependencies first (for faster rebuilds)
COPY package.json package-lock.json ./
RUN npm install

# Copy application source code
COPY . .

# Expose Vite's default dev port
EXPOSE 5173

# Start development server
CMD ["npm", "run", "dev", "--", "--host"]
