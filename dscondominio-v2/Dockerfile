FROM node:22-alpine

WORKDIR /app

# Install dependencies first (for faster rebuilds)
COPY package*.json ./
RUN npm install

# Copy application source code
COPY . .

# Expose Vite's default dev port
EXPOSE 5173

# Start development server
CMD ["npm", "run", "dev", "--", "--host"]
