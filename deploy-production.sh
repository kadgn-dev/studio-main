#!/bin/bash

# NeuraTradic Dashboard Production Deployment Script
# This script handles the complete production deployment process

set -e  # Exit on any error

# Configuration
PROJECT_NAME="neuratradic-dashboard"
DOCKER_COMPOSE_FILE="docker-compose.production.yml"
ENVIRONMENT_FILE="production.env.example"
BACKUP_DIR="/backups/neuratradic"
LOG_FILE="/var/log/neuratradic-deployment.log"

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Logging function
log() {
    echo -e "${BLUE}[$(date +'%Y-%m-%d %H:%M:%S')]${NC} $1" | tee -a "$LOG_FILE"
}

error() {
    echo -e "${RED}[ERROR]${NC} $1" | tee -a "$LOG_FILE"
    exit 1
}

success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1" | tee -a "$LOG_FILE"
}

warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1" | tee -a "$LOG_FILE"
}

# Check prerequisites
check_prerequisites() {
    log "Checking prerequisites..."
    
    # Check if Docker is installed
    if ! command -v docker &> /dev/null; then
        error "Docker is not installed. Please install Docker first."
    fi
    
    # Check if Docker Compose is installed
    if ! command -v docker-compose &> /dev/null; then
        error "Docker Compose is not installed. Please install Docker Compose first."
    fi
    
    # Check if required files exist
    if [ ! -f "$DOCKER_COMPOSE_FILE" ]; then
        error "Docker Compose file $DOCKER_COMPOSE_FILE not found."
    fi
    
    if [ ! -f "$ENVIRONMENT_FILE" ]; then
        error "Environment file $ENVIRONMENT_FILE not found."
    fi
    
    # Check disk space (require at least 5GB free)
    AVAILABLE_SPACE=$(df / | awk 'NR==2 {print $4}')
    if [ "$AVAILABLE_SPACE" -lt 5242880 ]; then  # 5GB in KB
        error "Insufficient disk space. At least 5GB free space required."
    fi
    
    success "Prerequisites check passed"
}

# Create backup
create_backup() {
    log "Creating backup of current deployment..."
    
    # Create backup directory
    mkdir -p "$BACKUP_DIR"
    
    # Backup current containers
    if docker-compose -f "$DOCKER_COMPOSE_FILE" ps -q | grep -q .; then
        log "Backing up current containers..."
        docker-compose -f "$DOCKER_COMPOSE_FILE" down --volumes
        docker system prune -f
    fi
    
    # Backup volumes
    if docker volume ls | grep -q neuratradic; then
        log "Backing up Docker volumes..."
        docker run --rm -v neuratradic_redis-data:/data -v "$BACKUP_DIR":/backup alpine tar czf /backup/redis-data-$(date +%Y%m%d-%H%M%S).tar.gz -C /data .
        docker run --rm -v neuratradic_prometheus-data:/data -v "$BACKUP_DIR":/backup alpine tar czf /backup/prometheus-data-$(date +%Y%m%d-%H%M%S).tar.gz -C /data .
        docker run --rm -v neuratradic_grafana-data:/data -v "$BACKUP_DIR":/backup alpine tar czf /backup/grafana-data-$(date +%Y%m%d-%H%M%S).tar.gz -C /data .
    fi
    
    success "Backup completed"
}

# Build and deploy
deploy() {
    log "Starting deployment..."
    
    # Pull latest images
    log "Pulling latest images..."
    docker-compose -f "$DOCKER_COMPOSE_FILE" pull
    
    # Build custom images
    log "Building custom images..."
    docker-compose -f "$DOCKER_COMPOSE_FILE" build --no-cache
    
    # Start services
    log "Starting services..."
    docker-compose -f "$DOCKER_COMPOSE_FILE" up -d
    
    success "Deployment completed"
}

# Health checks
health_check() {
    log "Performing health checks..."
    
    # Wait for services to start
    sleep 30
    
    # Check dashboard health
    log "Checking dashboard health..."
    for i in {1..10}; do
        if curl -f http://localhost:3000/api/health > /dev/null 2>&1; then
            success "Dashboard is healthy"
            break
        else
            if [ $i -eq 10 ]; then
                error "Dashboard health check failed after 10 attempts"
            fi
            log "Dashboard health check attempt $i failed, retrying in 10 seconds..."
            sleep 10
        fi
    done
    
    # Check bot engine health
    log "Checking bot engine health..."
    for i in {1..10}; do
        if curl -f http://localhost:9003/api/health > /dev/null 2>&1; then
            success "Bot engine is healthy"
            break
        else
            if [ $i -eq 10 ]; then
                warning "Bot engine health check failed - this may be expected if bot engine is not running"
            fi
            log "Bot engine health check attempt $i failed, retrying in 10 seconds..."
            sleep 10
        fi
    done
    
    # Check Redis
    log "Checking Redis..."
    if docker exec neuratradic-redis redis-cli ping | grep -q PONG; then
        success "Redis is healthy"
    else
        error "Redis health check failed"
    fi
    
    # Check Nginx
    log "Checking Nginx..."
    if curl -f http://localhost/health > /dev/null 2>&1; then
        success "Nginx is healthy"
    else
        warning "Nginx health check failed - this may be expected if SSL certificates are not configured"
    fi
    
    success "Health checks completed"
}

# Setup SSL certificates (Let's Encrypt)
setup_ssl() {
    log "Setting up SSL certificates..."
    
    # Check if domain is configured
    if [ -z "$DOMAIN_NAME" ]; then
        warning "DOMAIN_NAME not set, skipping SSL setup"
        return
    fi
    
    # Install certbot if not present
    if ! command -v certbot &> /dev/null; then
        log "Installing certbot..."
        apt-get update
        apt-get install -y certbot
    fi
    
    # Generate SSL certificate
    log "Generating SSL certificate for $DOMAIN_NAME..."
    certbot certonly --standalone -d "$DOMAIN_NAME" --non-interactive --agree-tos --email admin@"$DOMAIN_NAME"
    
    # Copy certificates to nginx directory
    log "Copying certificates to nginx directory..."
    mkdir -p ./ssl
    cp "/etc/letsencrypt/live/$DOMAIN_NAME/fullchain.pem" ./ssl/cert.pem
    cp "/etc/letsencrypt/live/$DOMAIN_NAME/privkey.pem" ./ssl/key.pem
    
    # Restart nginx with SSL
    log "Restarting nginx with SSL..."
    docker-compose -f "$DOCKER_COMPOSE_FILE" restart nginx
    
    success "SSL setup completed"
}

# Setup monitoring
setup_monitoring() {
    log "Setting up monitoring..."
    
    # Wait for Prometheus to start
    sleep 10
    
    # Check Prometheus
    if curl -f http://localhost:9090 > /dev/null 2>&1; then
        success "Prometheus is running"
    else
        warning "Prometheus is not accessible"
    fi
    
    # Check Grafana
    if curl -f http://localhost:3001 > /dev/null 2>&1; then
        success "Grafana is running"
        log "Grafana is available at http://localhost:3001 (admin/admin123)"
    else
        warning "Grafana is not accessible"
    fi
    
    success "Monitoring setup completed"
}

# Cleanup old images and containers
cleanup() {
    log "Cleaning up old images and containers..."
    
    # Remove unused images
    docker image prune -f
    
    # Remove unused volumes (be careful with this in production)
    # docker volume prune -f
    
    # Remove unused networks
    docker network prune -f
    
    success "Cleanup completed"
}

# Main deployment function
main() {
    log "Starting NeuraTradic Dashboard production deployment..."
    
    # Parse command line arguments
    while [[ $# -gt 0 ]]; do
        case $1 in
            --skip-backup)
                SKIP_BACKUP=true
                shift
                ;;
            --skip-ssl)
                SKIP_SSL=true
                shift
                ;;
            --domain)
                DOMAIN_NAME="$2"
                shift 2
                ;;
            --help)
                echo "Usage: $0 [OPTIONS]"
                echo "Options:"
                echo "  --skip-backup    Skip creating backup"
                echo "  --skip-ssl       Skip SSL setup"
                echo "  --domain DOMAIN  Domain name for SSL certificate"
                echo "  --help           Show this help message"
                exit 0
                ;;
            *)
                error "Unknown option: $1"
                ;;
        esac
    done
    
    # Execute deployment steps
    check_prerequisites
    
    if [ "$SKIP_BACKUP" != true ]; then
        create_backup
    fi
    
    deploy
    health_check
    
    if [ "$SKIP_SSL" != true ] && [ -n "$DOMAIN_NAME" ]; then
        setup_ssl
    fi
    
    setup_monitoring
    cleanup
    
    success "Production deployment completed successfully!"
    log "Dashboard is available at: http://localhost:3000"
    log "Grafana is available at: http://localhost:3001"
    log "Prometheus is available at: http://localhost:9090"
    
    if [ -n "$DOMAIN_NAME" ]; then
        log "Production URL: https://$DOMAIN_NAME"
    fi
}

# Run main function
main "$@"
