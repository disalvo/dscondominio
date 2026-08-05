#!/bin/bash
# DSCondominio - Deploy Script for Oracle Cloud
# Run this on the Oracle Cloud server to deploy/update the application

set -e

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

# Configuration
PROJECT_DIR="/opt/dscondominio"
COMPOSE_FILE="docker-compose.prod.yml"
ENV_FILE=".env.prod"

log() { echo -e "${BLUE}[INFO]${NC} $1"; }
success() { echo -e "${GREEN}[SUCCESS]${NC} $1"; }
warn() { echo -e "${YELLOW}[WARN]${NC} $1"; }
error() { echo -e "${RED}[ERROR]${NC} $1"; }

echo -e "${BLUE}════════════════════════════════════════════${NC}"
echo -e "${BLUE}  DSCONDOMINIO DEPLOYMENT${NC}"
echo -e "${BLUE}════════════════════════════════════════════${NC}"
echo ""

# Check if running in correct directory
if [ ! -f "$COMPOSE_FILE" ]; then
    error "docker-compose.prod.yml not found. Are you in $PROJECT_DIR?"
    exit 1
fi

if [ ! -f "$ENV_FILE" ]; then
    error ".env.prod not found. Copy from .env.example and configure."
    exit 1
fi

# Pull latest code
log "Fetching latest code from GitHub..."
git fetch origin
git checkout main
git pull origin main

# Login to GHCR
log "Logging into GitHub Container Registry..."
echo "$GH_TOKEN" | docker login ghcr.io -u "$GH_USERNAME" --password-stdin

# Pull latest images
log "Pulling latest Docker images..."
docker compose -f "$COMPOSE_FILE" pull

# Run database migrations
log "Running database migrations..."
docker compose -f "$COMPOSE_FILE" run --rm backend php artisan migrate --force

# Clear and rebuild cache
log "Optimizing Laravel..."
docker compose -f "$COMPOSE_FILE" run --rm backend php artisan config:cache
docker compose -f "$COMPOSE_FILE" run --rm backend php artisan route:cache
docker compose -f "$COMPOSE_FILE" run --rm backend php artisan view:cache

# Restart services
log "Restarting services..."
docker compose -f "$COMPOSE_FILE" up -d --remove-orphans

# Wait for services
log "Waiting for services to stabilize..."
sleep 10

# Health checks
log "Running health checks..."
HEALTHY=true

if docker compose -f "$COMPOSE_FILE" exec -T mysql mysqladmin ping -h localhost -u root -p"$MYSQL_ROOT_PASSWORD" > /dev/null 2>&1; then
    success "Database: Healthy"
else
    error "Database: Unhealthy"
    HEALTHY=false
fi

if docker compose -f "$COMPOSE_FILE" exec -T redis redis-cli ping > /dev/null 2>&1; then
    success "Redis: Healthy"
else
    error "Redis: Unhealthy"
    HEALTHY=false
fi

if curl -f -s http://127.0.0.1:8081/health > /dev/null 2>&1; then
    success "Nginx Gateway: Healthy"
else
    warn "Nginx gateway health check failed (containers may still be starting)"
fi

# Cleanup old images
log "Cleaning up old Docker images..."
docker image prune -f

# Show status
log "Current container status:"
docker compose -f "$COMPOSE_FILE" ps

if [ "$HEALTHY" = true ]; then
    success "Deployment completed successfully! $(date)"
else
    warn "Deployment completed but some services may not be healthy."
    warn "Check logs: docker compose -f $COMPOSE_FILE logs --tail=50"
    exit 1
fi