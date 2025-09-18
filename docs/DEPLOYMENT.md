# Deployment Guide

This guide covers deployment strategies for the AWS GameChange platform across different environments.

## 📋 Table of Contents

- [Prerequisites](#prerequisites)
- [Environment Setup](#environment-setup)
- [Development Deployment](#development-deployment)
- [Staging Deployment](#staging-deployment)
- [Production Deployment](#production-deployment)
- [Kubernetes Deployment](#kubernetes-deployment)
- [Monitoring and Health Checks](#monitoring-and-health-checks)
- [Troubleshooting](#troubleshooting)

## 🔧 Prerequisites

### System Requirements

- **Docker**: Version 20.10+
- **Docker Compose**: Version 2.0+
- **Node.js**: Version 18+
- **npm**: Version 8+
- **Kubernetes**: Version 1.24+ (for K8s deployment)
- **kubectl**: Latest version
- **AWS CLI**: Version 2.0+

### AWS Requirements

- AWS Account with appropriate permissions
- IAM user/role with security assessment permissions
- VPC and subnets configured (for EKS deployment)
- ECR repository for container images (optional)

## 🌍 Environment Setup

### Environment Variables

Create environment files for each deployment target:

#### `.env.development`
```env
# Application
NODE_ENV=development
DEBUG=true
LOG_LEVEL=debug

# Database
DATABASE_URL=postgresql://gamechange:dev_password@postgres-dev:5432/aws_gamechange_dev
DATABASE_POOL_SIZE=10

# Redis
REDIS_URL=redis://redis-dev:6379/0
REDIS_TTL=3600

# Authentication
JWT_SECRET_KEY=dev-super-secret-key-change-in-production
JWT_EXPIRATION=24h
REFRESH_TOKEN_EXPIRATION=7d

# AWS Configuration
AWS_REGION=us-east-1
AWS_ACCESS_KEY_ID=your-dev-access-key
AWS_SECRET_ACCESS_KEY=your-dev-secret-key

# API Configuration
API_HOST=0.0.0.0
API_PORT=8000
API_WORKERS=1

# Frontend
REACT_APP_API_URL=http://localhost:8000
REACT_APP_WS_URL=ws://localhost:8000
REACT_APP_VERSION=1.0.0-dev
REACT_APP_DEBUG=true

# Message Queue
RABBITMQ_URL=amqp://guest:guest@rabbitmq-dev:5672/
RABBITMQ_QUEUE_NAME=assessments

# Monitoring
PROMETHEUS_ENABLED=true
GRAFANA_ENABLED=true
```

#### `.env.staging`
```env
# Application
NODE_ENV=staging
DEBUG=false
LOG_LEVEL=info

# Database
DATABASE_URL=postgresql://gamechange:staging_password@postgres-staging:5432/aws_gamechange_staging
DATABASE_POOL_SIZE=20

# Redis
REDIS_URL=redis://redis-staging:6379/0
REDIS_TTL=7200

# Authentication
JWT_SECRET_KEY=staging-secret-key-from-secrets-manager
JWT_EXPIRATION=8h
REFRESH_TOKEN_EXPIRATION=3d

# AWS Configuration
AWS_REGION=us-east-1
AWS_ACCESS_KEY_ID=staging-access-key
AWS_SECRET_ACCESS_KEY=staging-secret-key

# API Configuration
API_HOST=0.0.0.0
API_PORT=8000
API_WORKERS=2

# Frontend
REACT_APP_API_URL=https://api-staging.aws-gamechange.com
REACT_APP_WS_URL=wss://api-staging.aws-gamechange.com
REACT_APP_VERSION=1.0.0-staging

# Message Queue
RABBITMQ_URL=amqp://gamechange:staging_password@rabbitmq-staging:5672/
RABBITMQ_QUEUE_NAME=assessments

# Monitoring
PROMETHEUS_ENABLED=true
GRAFANA_ENABLED=true
```

#### `.env.production`
```env
# Application
NODE_ENV=production
DEBUG=false
LOG_LEVEL=warn

# Database
DATABASE_URL=postgresql://gamechange:${DB_PASSWORD}@postgres-prod:5432/aws_gamechange_prod
DATABASE_POOL_SIZE=50
DATABASE_SSL_MODE=require

# Redis
REDIS_URL=redis://redis-prod:6379/0
REDIS_TTL=14400
REDIS_CLUSTER_ENABLED=true

# Authentication
JWT_SECRET_KEY=${JWT_SECRET_FROM_SECRETS_MANAGER}
JWT_EXPIRATION=4h
REFRESH_TOKEN_EXPIRATION=1d

# AWS Configuration
AWS_REGION=us-east-1
AWS_ACCESS_KEY_ID=${AWS_ACCESS_KEY_FROM_SECRETS_MANAGER}
AWS_SECRET_ACCESS_KEY=${AWS_SECRET_KEY_FROM_SECRETS_MANAGER}

# API Configuration
API_HOST=0.0.0.0
API_PORT=8000
API_WORKERS=4

# Frontend
REACT_APP_API_URL=https://api.aws-gamechange.com
REACT_APP_WS_URL=wss://api.aws-gamechange.com
REACT_APP_VERSION=1.0.0

# Message Queue
RABBITMQ_URL=amqp://gamechange:${RABBITMQ_PASSWORD}@rabbitmq-prod:5672/
RABBITMQ_QUEUE_NAME=assessments

# Monitoring
PROMETHEUS_ENABLED=true
GRAFANA_ENABLED=true
SENTRY_DSN=${SENTRY_DSN}

# Security
CORS_ORIGINS=https://aws-gamechange.com,https://www.aws-gamechange.com
RATE_LIMIT_ENABLED=true
RATE_LIMIT_REQUESTS=100
RATE_LIMIT_WINDOW=60
```

## 🚀 Development Deployment

### Quick Start

1. **Clone and setup**
   ```bash
   git clone https://github.com/your-org/aws-gamechange.git
   cd aws-gamechange
   chmod +x scripts/setup-dev.sh
   ./scripts/setup-dev.sh
   ```

2. **Start development environment**
   ```bash
   docker-compose -f docker-compose.dev.yml up -d
   ```

3. **Verify deployment**
   ```bash
   # Check service status
   docker-compose -f docker-compose.dev.yml ps
   
   # View logs
   docker-compose -f docker-compose.dev.yml logs -f
   
   # Test API
   curl http://localhost:8000/health
   ```

### Development Services

| Service | URL | Credentials |
|---------|-----|-------------|
| Frontend | http://localhost:3000 | - |
| Backend API | http://localhost:8000 | - |
| API Docs | http://localhost:8000/docs | - |
| PostgreSQL | localhost:5432 | gamechange/dev_password |
| Redis | localhost:6379 | - |
| RabbitMQ | http://localhost:15672 | guest/guest |
| pgAdmin | http://localhost:5050 | admin@admin.com/admin |
| Redis Commander | http://localhost:8081 | - |

### Hot Reload

Development environment supports hot reload for both frontend and backend:

- **Frontend**: React hot reload enabled
- **Backend**: FastAPI auto-reload enabled
- **File watching**: Docker volumes mounted for source code

## 🎭 Staging Deployment

### Staging Environment Setup

1. **Prepare staging environment**
   ```bash
   # Create staging environment file
   cp .env.example .env.staging
   # Edit .env.staging with staging values
   
   # Build staging images
   docker-compose -f docker-compose.yml build
   ```

2. **Deploy to staging**
   ```bash
   # Deploy with staging configuration
   docker-compose -f docker-compose.yml --env-file .env.staging up -d
   
   # Run database migrations
   docker-compose exec backend alembic upgrade head
   
   # Create initial admin user
   docker-compose exec backend python scripts/create_admin.py
   ```

3. **Verify staging deployment**
   ```bash
   # Health check
   curl https://api-staging.aws-gamechange.com/health
   
   # Run smoke tests
   npm run test:smoke:staging
   ```

### Staging CI/CD Pipeline

```yaml
# .github/workflows/staging.yml
name: Deploy to Staging

on:
  push:
    branches: [develop]

jobs:
  deploy-staging:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      
      - name: Build and push images
        run: |
          docker build -t aws-gamechange/frontend:staging ./packages/web-interface
          docker build -t aws-gamechange/backend:staging ./packages/backend
          
      - name: Deploy to staging
        run: |
          docker-compose -f docker-compose.yml --env-file .env.staging up -d
          
      - name: Run tests
        run: |
          npm run test:integration:staging
```

## 🏭 Production Deployment

### Production Checklist

- [ ] Environment variables configured
- [ ] SSL certificates installed
- [ ] Database backups configured
- [ ] Monitoring and alerting setup
- [ ] Security scanning completed
- [ ] Load testing performed
- [ ] Disaster recovery plan documented

### Production Deployment Steps

1. **Pre-deployment preparation**
   ```bash
   # Build production images
   docker build -t aws-gamechange/frontend:v1.0.0 ./packages/web-interface
   docker build -t aws-gamechange/backend:v1.0.0 ./packages/backend
   
   # Tag and push to registry
   docker tag aws-gamechange/frontend:v1.0.0 your-registry/aws-gamechange/frontend:v1.0.0
   docker push your-registry/aws-gamechange/frontend:v1.0.0
   ```

2. **Database preparation**
   ```bash
   # Backup current database
   pg_dump -h prod-db-host -U gamechange aws_gamechange_prod > backup_$(date +%Y%m%d_%H%M%S).sql
   
   # Run migrations (if needed)
   docker run --rm -e DATABASE_URL=$PROD_DATABASE_URL aws-gamechange/backend:v1.0.0 alembic upgrade head
   ```

3. **Deploy to production**
   ```bash
   # Deploy using production script
   chmod +x scripts/deploy.sh
   ./scripts/deploy.sh v1.0.0 production
   ```

4. **Post-deployment verification**
   ```bash
   # Health checks
   curl https://api.aws-gamechange.com/health
   
   # Smoke tests
   npm run test:smoke:production
   
   # Monitor logs
   docker-compose logs -f --tail=100
   ```

### Blue-Green Deployment

For zero-downtime deployments:

```bash
# Deploy to green environment
./scripts/deploy.sh v1.0.0 production-green

# Run health checks on green
./scripts/health-check.sh production-green

# Switch traffic to green
./scripts/switch-traffic.sh green

# Monitor and rollback if needed
./scripts/monitor.sh
# If issues: ./scripts/rollback.sh blue
```

## ☸️ Kubernetes Deployment

### Prerequisites

- Kubernetes cluster (EKS, GKE, or on-premises)
- kubectl configured
- Helm 3.x installed (optional)

### Kubernetes Deployment Steps

1. **Prepare Kubernetes manifests**
   ```bash
   # Create namespace
   kubectl apply -f k8s/namespace.yaml
   
   # Apply ConfigMaps and Secrets
   kubectl apply -f k8s/configmap.yaml
   kubectl apply -f k8s/secrets.yaml
   ```

2. **Deploy storage**
   ```bash
   # Create persistent volumes
   kubectl apply -f k8s/persistent-volumes.yaml
   
   # Verify storage
   kubectl get pv,pvc -n aws-gamechange
   ```

3. **Deploy applications**
   ```bash
   # Deploy all services
   kubectl apply -f k8s/deployments.yaml
   kubectl apply -f k8s/services.yaml
   
   # Check deployment status
   kubectl get pods -n aws-gamechange -w
   ```

4. **Configure ingress**
   ```bash
   # Apply ingress configuration
   kubectl apply -f k8s/ingress.yaml
   
   # Get external IP
   kubectl get ingress -n aws-gamechange
   ```

### Kubernetes Monitoring

```bash
# Check pod status
kubectl get pods -n aws-gamechange

# View logs
kubectl logs -f deployment/backend -n aws-gamechange

# Check resource usage
kubectl top pods -n aws-gamechange

# Describe problematic pods
kubectl describe pod <pod-name> -n aws-gamechange
```

### Scaling

```bash
# Scale backend
kubectl scale deployment backend --replicas=5 -n aws-gamechange

# Scale frontend
kubectl scale deployment frontend --replicas=3 -n aws-gamechange

# Auto-scaling (HPA)
kubectl apply -f k8s/hpa.yaml
```

## 📊 Monitoring and Health Checks

### Health Check Endpoints

| Endpoint | Description |
|----------|-------------|
| `/health` | Basic health check |
| `/health/detailed` | Detailed health with dependencies |
| `/metrics` | Prometheus metrics |
| `/ready` | Readiness probe |
| `/live` | Liveness probe |

### Monitoring Stack

1. **Prometheus Configuration**
   ```yaml
   # prometheus.yml
   global:
     scrape_interval: 15s
   
   scrape_configs:
     - job_name: 'aws-gamechange-backend'
       static_configs:
         - targets: ['backend:8000']
     
     - job_name: 'aws-gamechange-frontend'
       static_configs:
         - targets: ['frontend:3000']
   ```

2. **Grafana Dashboards**
   - Application Performance Dashboard
   - Infrastructure Metrics Dashboard
   - Business Metrics Dashboard
   - Error Rate and Latency Dashboard

3. **Alerting Rules**
   ```yaml
   # alerts.yml
   groups:
     - name: aws-gamechange
       rules:
         - alert: HighErrorRate
           expr: rate(http_requests_total{status=~"5.."}[5m]) > 0.1
           for: 5m
           labels:
             severity: critical
           annotations:
             summary: High error rate detected
   ```

### Log Aggregation

```bash
# ELK Stack deployment
docker-compose -f docker-compose.monitoring.yml up -d

# View logs in Kibana
# http://localhost:5601
```

## 🔧 Troubleshooting

### Common Issues

#### 1. Database Connection Issues

```bash
# Check database status
docker-compose ps postgres

# Check database logs
docker-compose logs postgres

# Test connection
docker-compose exec backend python -c "
from sqlalchemy import create_engine
engine = create_engine('$DATABASE_URL')
conn = engine.connect()
print('Database connection successful')
"
```

#### 2. Redis Connection Issues

```bash
# Check Redis status
docker-compose ps redis

# Test Redis connection
docker-compose exec redis redis-cli ping

# Check Redis logs
docker-compose logs redis
```

#### 3. Frontend Build Issues

```bash
# Clear npm cache
npm cache clean --force

# Remove node_modules and reinstall
rm -rf packages/web-interface/node_modules
npm install

# Check for port conflicts
lsof -i :3000
```

#### 4. Backend API Issues

```bash
# Check backend logs
docker-compose logs backend

# Test API directly
curl -v http://localhost:8000/health

# Check Python dependencies
docker-compose exec backend pip list
```

#### 5. Kubernetes Issues

```bash
# Check pod status
kubectl get pods -n aws-gamechange

# Describe failing pod
kubectl describe pod <pod-name> -n aws-gamechange

# Check events
kubectl get events -n aws-gamechange --sort-by='.lastTimestamp'

# Check resource limits
kubectl top pods -n aws-gamechange
```

### Performance Issues

#### 1. Slow API Response

```bash
# Check database query performance
docker-compose exec postgres psql -U gamechange -d aws_gamechange_prod -c "
SELECT query, mean_time, calls 
FROM pg_stat_statements 
ORDER BY mean_time DESC 
LIMIT 10;
"

# Check Redis performance
docker-compose exec redis redis-cli --latency-history

# Monitor API metrics
curl http://localhost:8000/metrics | grep http_request_duration
```

#### 2. High Memory Usage

```bash
# Check container memory usage
docker stats

# Check Kubernetes resource usage
kubectl top pods -n aws-gamechange

# Analyze memory leaks
docker-compose exec backend python -m memory_profiler app.py
```

### Recovery Procedures

#### 1. Database Recovery

```bash
# Restore from backup
pg_restore -h localhost -U gamechange -d aws_gamechange_prod backup_file.sql

# Reset database (development only)
docker-compose down -v
docker-compose up -d postgres
docker-compose exec backend alembic upgrade head
```

#### 2. Service Recovery

```bash
# Restart specific service
docker-compose restart backend

# Restart all services
docker-compose down
docker-compose up -d

# Kubernetes restart
kubectl rollout restart deployment/backend -n aws-gamechange
```

#### 3. Rollback Deployment

```bash
# Docker Compose rollback
docker-compose down
docker-compose -f docker-compose.yml up -d

# Kubernetes rollback
kubectl rollout undo deployment/backend -n aws-gamechange
kubectl rollout status deployment/backend -n aws-gamechange
```

## 📞 Support

For deployment issues:

1. Check the [troubleshooting section](#troubleshooting)
2. Review application logs
3. Check monitoring dashboards
4. Contact the development team
5. Create an issue on GitHub

## 📚 Additional Resources

- [Docker Documentation](https://docs.docker.com/)
- [Kubernetes Documentation](https://kubernetes.io/docs/)
- [FastAPI Deployment](https://fastapi.tiangolo.com/deployment/)
- [React Deployment](https://create-react-app.dev/docs/deployment/)
- [PostgreSQL Administration](https://www.postgresql.org/docs/)
- [Redis Administration](https://redis.io/documentation)

---

**Last Updated**: December 2024  
**Version**: 1.0.0