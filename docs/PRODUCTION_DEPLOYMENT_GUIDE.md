# 🚀 NeuraTradic Dashboard Production Deployment Guide

## Overview

This guide provides comprehensive instructions for deploying the NeuraTradic Dashboard to production with enterprise-grade security, monitoring, and performance optimizations.

## 📋 Prerequisites

### System Requirements
- **OS**: Ubuntu 20.04+ or CentOS 8+
- **RAM**: Minimum 4GB, Recommended 8GB+
- **Storage**: Minimum 20GB free space
- **CPU**: 2+ cores recommended
- **Network**: Stable internet connection

### Software Requirements
- Docker 20.10+
- Docker Compose 2.0+
- Git
- curl
- certbot (for SSL certificates)

## 🔧 Installation Steps

### 1. Clone Repository
```bash
git clone <repository-url>
cd neura_core/studio-main
```

### 2. Configure Environment
```bash
# Copy production environment template
cp production.env.example .env.production

# Edit environment variables
nano .env.production
```

**Required Environment Variables:**
```bash
# Application Settings
NODE_ENV=production
BOT_ENGINE_URL=http://bot-engine:9003
NEXT_PUBLIC_BOT_ENGINE_API_URL=http://bot-engine:9003/api
NEXT_PUBLIC_BOT_WEBSOCKET_URL=ws://bot-engine:9003/ws/stream

# Security
NEXTAUTH_SECRET=your-production-secret-key-here
NEXTAUTH_URL=https://your-domain.com

# Analytics (Optional)
NEXT_PUBLIC_ANALYTICS_ID=your-analytics-id
NEXT_PUBLIC_SENTRY_DSN=your-sentry-dsn
```

### 3. Deploy with Docker Compose
```bash
# Make deployment script executable
chmod +x deploy-production.sh

# Run deployment
./deploy-production.sh --domain your-domain.com
```

### 4. Alternative Manual Deployment
```bash
# Build and start services
docker-compose -f docker-compose.production.yml up -d

# Check service status
docker-compose -f docker-compose.production.yml ps

# View logs
docker-compose -f docker-compose.production.yml logs -f
```

## 🔒 SSL/TLS Configuration

### Automatic SSL with Let's Encrypt
```bash
# Run deployment with domain
./deploy-production.sh --domain dashboard.neuratradic.com
```

### Manual SSL Configuration
```bash
# Install certbot
sudo apt-get install certbot

# Generate certificate
sudo certbot certonly --standalone -d your-domain.com

# Copy certificates
sudo cp /etc/letsencrypt/live/your-domain.com/fullchain.pem ./ssl/cert.pem
sudo cp /etc/letsencrypt/live/your-domain.com/privkey.pem ./ssl/key.pem

# Restart nginx
docker-compose -f docker-compose.production.yml restart nginx
```

## 📊 Monitoring Setup

### Access Monitoring Services
- **Grafana**: http://your-domain.com:3001 (admin/admin123)
- **Prometheus**: http://your-domain.com:9090
- **Loki Logs**: http://your-domain.com:3100

### Configure Grafana Dashboards
1. Access Grafana at http://your-domain.com:3001
2. Login with admin/admin123
3. Add Prometheus data source: http://prometheus:9090
4. Import dashboard templates from `/grafana-dashboards/`

## 🔧 Production Scripts

### Available NPM Scripts
```bash
# Production deployment
npm run production

# Docker deployment
npm run production:docker

# Health checks
npm run health:check

# Monitor logs
npm run monitor:logs

# Monitor status
npm run monitor:status

# Create backup
npm run backup:create

# Restore backup
npm run backup:restore
```

### Docker Compose Commands
```bash
# Start all services
docker-compose -f docker-compose.production.yml up -d

# Stop all services
docker-compose -f docker-compose.production.yml down

# Restart specific service
docker-compose -f docker-compose.production.yml restart dashboard

# View logs
docker-compose -f docker-compose.production.yml logs -f dashboard

# Scale services
docker-compose -f docker-compose.production.yml up -d --scale dashboard=3
```

## 🛡️ Security Configuration

### Firewall Setup
```bash
# Allow necessary ports
sudo ufw allow 22/tcp    # SSH
sudo ufw allow 80/tcp    # HTTP
sudo ufw allow 443/tcp   # HTTPS
sudo ufw allow 3000/tcp  # Dashboard (if direct access needed)
sudo ufw enable
```

### Rate Limiting
The dashboard includes built-in rate limiting:
- **General API**: 100 requests per 15 minutes
- **Bot Status**: 200 requests per minute
- **Market Data**: 500 requests per minute
- **Authentication**: 10 requests per 5 minutes

### Security Headers
The following security headers are automatically configured:
- X-Frame-Options: DENY
- X-Content-Type-Options: nosniff
- X-XSS-Protection: 1; mode=block
- Strict-Transport-Security: max-age=31536000
- Content-Security-Policy: Comprehensive CSP rules

## 📈 Performance Optimization

### Caching Strategy
- **Redis**: Session storage and API response caching
- **Nginx**: Static file caching with 1-year expiration
- **Browser**: Aggressive caching for static assets

### Load Balancing
Nginx is configured for load balancing with:
- Health checks
- Failover support
- SSL termination
- Request routing

### Monitoring Metrics
- **Application**: Response times, error rates, throughput
- **System**: CPU, memory, disk usage
- **Network**: Connection counts, bandwidth usage
- **Database**: Query performance, connection pools

## 🔄 Backup and Recovery

### Automated Backups
```bash
# Create backup
npm run backup:create

# Restore backup
npm run backup:restore
```

### Manual Backup
```bash
# Backup volumes
docker run --rm -v neuratradic_redis-data:/data -v $(pwd):/backup alpine tar czf /backup/redis-backup.tar.gz -C /data .
docker run --rm -v neuratradic_prometheus-data:/data -v $(pwd):/backup alpine tar czf /backup/prometheus-backup.tar.gz -C /data .
docker run --rm -v neuratradic_grafana-data:/data -v $(pwd):/backup alpine tar czf /backup/grafana-backup.tar.gz -C /data .
```

### Recovery Process
```bash
# Stop services
docker-compose -f docker-compose.production.yml down

# Restore volumes
docker run --rm -v neuratradic_redis-data:/data -v $(pwd):/backup alpine tar xzf /backup/redis-backup.tar.gz -C /data
docker run --rm -v neuratradic_prometheus-data:/data -v $(pwd):/backup alpine tar xzf /backup/prometheus-backup.tar.gz -C /data
docker run --rm -v neuratradic_grafana-data:/data -v $(pwd):/backup alpine tar xzf /backup/grafana-backup.tar.gz -C /data

# Start services
docker-compose -f docker-compose.production.yml up -d
```

## 🚨 Troubleshooting

### Common Issues

#### Dashboard Not Accessible
```bash
# Check service status
docker-compose -f docker-compose.production.yml ps

# Check logs
docker-compose -f docker-compose.production.yml logs dashboard

# Check health endpoint
curl -f http://localhost:3000/api/health
```

#### SSL Certificate Issues
```bash
# Check certificate validity
openssl x509 -in ./ssl/cert.pem -text -noout

# Renew certificate
sudo certbot renew

# Restart nginx
docker-compose -f docker-compose.production.yml restart nginx
```

#### Bot Engine Connection Issues
```bash
# Check bot engine status
curl -f http://localhost:9003/api/health

# Check network connectivity
docker exec neuratradic-dashboard ping bot-engine

# Check environment variables
docker exec neuratradic-dashboard env | grep BOT_ENGINE
```

### Log Analysis
```bash
# View all logs
docker-compose -f docker-compose.production.yml logs

# View specific service logs
docker-compose -f docker-compose.production.yml logs dashboard

# Follow logs in real-time
docker-compose -f docker-compose.production.yml logs -f

# Search logs
docker-compose -f docker-compose.production.yml logs | grep ERROR
```

## 📞 Support

### Health Check Endpoints
- **Dashboard**: http://your-domain.com/api/health
- **Bot Engine**: http://your-domain.com:9003/api/health
- **Nginx**: http://your-domain.com/health

### Monitoring URLs
- **Grafana**: http://your-domain.com:3001
- **Prometheus**: http://your-domain.com:9090
- **Loki**: http://your-domain.com:3100

### Contact Information
- **Documentation**: [Dashboard Audit Report](./DASHBOARD_AUDIT_PRODUCTION_READINESS_REPORT.md)
- **Issues**: Create GitHub issue
- **Support**: Contact development team

## 🔄 Updates and Maintenance

### Updating the Dashboard
```bash
# Pull latest changes
git pull origin main

# Rebuild and restart
docker-compose -f docker-compose.production.yml down
docker-compose -f docker-compose.production.yml build --no-cache
docker-compose -f docker-compose.production.yml up -d
```

### Regular Maintenance
- **Daily**: Check health endpoints and logs
- **Weekly**: Review performance metrics and alerts
- **Monthly**: Update dependencies and security patches
- **Quarterly**: Review and update SSL certificates

---

**Last Updated**: January 2025  
**Version**: 1.0  
**Status**: Production Ready ✅
