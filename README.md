# AWS GameChange Security Assessment Platform

![AWS GameChange Logo](https://via.placeholder.com/400x100/0066cc/ffffff?text=AWS+GameChange)

[![Build Status](https://img.shields.io/badge/build-passing-brightgreen)](https://github.com/your-org/aws-gamechange)
[![License](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Version](https://img.shields.io/badge/version-1.0.0-blue.svg)](package.json)
[![Docker](https://img.shields.io/badge/docker-ready-blue.svg)](docker-compose.yml)
[![Kubernetes](https://img.shields.io/badge/kubernetes-ready-blue.svg)](k8s/)

## 🚀 Overview

AWS GameChange is a comprehensive security assessment platform designed to help organizations evaluate, monitor, and improve their AWS cloud security posture. The platform provides automated security assessments, compliance monitoring, vulnerability management, and detailed reporting capabilities.

### Key Features

- **🔍 Automated Security Assessments**: Comprehensive security scans across AWS services
- **📊 Real-time Dashboard**: Interactive dashboards with security metrics and insights
- **🛡️ Compliance Monitoring**: Support for multiple compliance frameworks (SOC 2, PCI DSS, HIPAA, etc.)
- **📋 Finding Management**: Detailed vulnerability tracking and remediation workflows
- **📈 Advanced Analytics**: Trend analysis and security posture scoring
- **📄 Custom Reports**: Automated report generation with customizable templates
- **🔐 Multi-tenant Architecture**: Support for multiple AWS accounts and organizations
- **🌐 Modern Web Interface**: Responsive React-based frontend with dark/light themes

## 🏗️ Architecture

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Web Frontend  │    │   API Gateway   │    │   Backend API   │
│     (React)     │◄──►│     (Nginx)     │◄──►│   (FastAPI)     │
└─────────────────┘    └─────────────────┘    └─────────────────┘
                                                        │
                       ┌─────────────────┐             │
                       │   Message Queue │◄────────────┤
                       │   (RabbitMQ)    │             │
                       └─────────────────┘             │
                                                        │
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Monitoring    │    │    Database     │    │  Assessment     │
│ (Prometheus +   │    │  (PostgreSQL)   │◄──►│    Engine       │
│   Grafana)      │    └─────────────────┘    │   (Python)      │
└─────────────────┘                           └─────────────────┘
                       ┌─────────────────┐             │
                       │      Cache      │◄────────────┘
                       │     (Redis)     │
                       └─────────────────┘
```

## 📦 Project Structure

```
aws-gamechange/
├── packages/
│   ├── web-interface/          # React frontend application
│   │   ├── src/
│   │   │   ├── components/     # Reusable UI components
│   │   │   ├── pages/          # Application pages
│   │   │   ├── store/          # Redux store and slices
│   │   │   ├── services/       # API services
│   │   │   └── styles/         # Global styles and themes
│   │   ├── Dockerfile          # Production Docker image
│   │   └── Dockerfile.dev      # Development Docker image
│   ├── backend/                # FastAPI backend application
│   │   ├── src/
│   │   │   ├── api/            # API endpoints
│   │   │   ├── models/         # Database models
│   │   │   ├── services/       # Business logic
│   │   │   └── utils/          # Utility functions
│   │   └── Dockerfile          # Backend Docker image
│   ├── assessment-engine/      # Security assessment engine
│   │   └── src/
│   │       ├── scanners/       # AWS service scanners
│   │       ├── rules/          # Security rules and policies
│   │       └── processors/     # Result processors
│   ├── aws-integration/        # AWS SDK integration
│   │   └── src/
│   │       ├── clients/        # AWS service clients
│   │       ├── collectors/     # Data collectors
│   │       └── authenticators/ # Authentication handlers
│   └── mcp-core/              # Core MCP functionality
│       └── src/
│           ├── server/         # MCP server implementation
│           ├── tools/          # MCP tools
│           └── types/          # Type definitions
├── k8s/                       # Kubernetes manifests
│   ├── namespace.yaml         # Namespace configuration
│   ├── configmap.yaml         # Configuration maps
│   ├── secrets.yaml           # Secrets management
│   ├── deployments.yaml       # Application deployments
│   ├── services.yaml          # Service definitions
│   └── persistent-volumes.yaml # Storage configuration
├── scripts/                   # Deployment and utility scripts
│   ├── deploy.sh             # Production deployment script
│   ├── setup-dev.sh          # Development environment setup
│   └── build.ps1             # Windows build script
├── docker-compose.yml         # Production Docker Compose
├── docker-compose.dev.yml     # Development Docker Compose
└── README.md                  # This file
```

## 🚀 Quick Start

### Prerequisites

- **Node.js** 18+ and npm
- **Docker** and Docker Compose
- **Kubernetes** cluster (for production deployment)
- **AWS CLI** configured with appropriate permissions

### Development Setup

1. **Clone the repository**
   ```bash
   git clone https://github.com/your-org/aws-gamechange.git
   cd aws-gamechange
   ```

2. **Run the development setup script**
   ```bash
   # On Linux/macOS
   chmod +x scripts/setup-dev.sh
   ./scripts/setup-dev.sh
   
   # On Windows
   .\scripts\setup-dev.ps1
   ```

3. **Start development services**
   ```bash
   npm run dev
   ```

4. **Access the application**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:8000
   - API Documentation: http://localhost:8000/docs

### Production Deployment

#### Using Docker Compose

```bash
# Build and start all services
docker-compose up -d

# View logs
docker-compose logs -f

# Stop services
docker-compose down
```

#### Using Kubernetes

```bash
# Deploy to Kubernetes
chmod +x scripts/deploy.sh
./scripts/deploy.sh v1.0.0 production

# Check deployment status
kubectl get pods -n aws-gamechange

# Access the application
kubectl get service nginx-service -n aws-gamechange
```

## 🔧 Configuration

### Environment Variables

#### Frontend (.env.local)
```env
NODE_ENV=development
REACT_APP_API_URL=http://localhost:8000
REACT_APP_WS_URL=ws://localhost:8000
REACT_APP_VERSION=1.0.0
REACT_APP_DEBUG=true
```

#### Backend (.env)
```env
DATABASE_URL=postgresql://user:pass@localhost:5432/aws_gamechange
REDIS_URL=redis://localhost:6379
JWT_SECRET_KEY=your-super-secret-key
AWS_ACCESS_KEY_ID=your-aws-access-key
AWS_SECRET_ACCESS_KEY=your-aws-secret-key
AWS_DEFAULT_REGION=us-east-1
```

### AWS Permissions

The platform requires the following AWS permissions:

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": [
        "ec2:Describe*",
        "s3:GetBucket*",
        "s3:ListBucket*",
        "iam:Get*",
        "iam:List*",
        "cloudtrail:Describe*",
        "cloudtrail:Get*",
        "config:Describe*",
        "config:Get*",
        "guardduty:Get*",
        "guardduty:List*",
        "securityhub:Get*",
        "securityhub:List*"
      ],
      "Resource": "*"
    }
  ]
}
```

## 📚 API Documentation

### Authentication

All API endpoints require authentication using JWT tokens:

```bash
# Login to get token
curl -X POST http://localhost:8000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email": "user@example.com", "password": "password"}'

# Use token in subsequent requests
curl -X GET http://localhost:8000/api/assessments \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### Key Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/auth/login` | User authentication |
| GET | `/api/assessments` | List security assessments |
| POST | `/api/assessments` | Create new assessment |
| GET | `/api/findings` | List security findings |
| GET | `/api/reports` | List generated reports |
| POST | `/api/reports/generate` | Generate new report |
| GET | `/api/analytics/dashboard` | Dashboard metrics |

For complete API documentation, visit: http://localhost:8000/docs

## 🧪 Testing

### Running Tests

```bash
# Run all tests
npm test

# Run frontend tests
npm run test:frontend

# Run backend tests
npm run test:backend

# Run tests with coverage
npm run test:coverage
```

### Test Structure

```
tests/
├── frontend/
│   ├── components/     # Component tests
│   ├── pages/          # Page tests
│   ├── services/       # Service tests
│   └── utils/          # Utility tests
├── backend/
│   ├── api/            # API endpoint tests
│   ├── models/         # Model tests
│   ├── services/       # Service tests
│   └── integration/    # Integration tests
└── e2e/                # End-to-end tests
```

## 📊 Monitoring and Observability

### Metrics and Monitoring

The platform includes comprehensive monitoring with:

- **Prometheus**: Metrics collection
- **Grafana**: Visualization dashboards
- **ELK Stack**: Log aggregation and analysis
- **Health Checks**: Application health monitoring

Access monitoring dashboards:
- Grafana: http://localhost:3001 (admin/admin)
- Prometheus: http://localhost:9090
- Kibana: http://localhost:5601

### Key Metrics

- API response times and error rates
- Database connection pool status
- Assessment execution metrics
- User activity and engagement
- System resource utilization

## 🔒 Security

### Security Features

- **JWT Authentication**: Secure token-based authentication
- **Role-based Access Control**: Granular permission system
- **Data Encryption**: Encryption at rest and in transit
- **Input Validation**: Comprehensive input sanitization
- **Rate Limiting**: API rate limiting and DDoS protection
- **Security Headers**: OWASP security headers implementation

### Security Best Practices

1. **Secrets Management**: Use environment variables for sensitive data
2. **Regular Updates**: Keep dependencies updated
3. **Access Control**: Implement least privilege principle
4. **Audit Logging**: Enable comprehensive audit trails
5. **Network Security**: Use HTTPS and secure network configurations

## 🤝 Contributing

We welcome contributions! Please see our [Contributing Guide](CONTRIBUTING.md) for details.

### Development Workflow

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/amazing-feature`
3. Make your changes and add tests
4. Run the test suite: `npm test`
5. Commit your changes: `git commit -m 'Add amazing feature'`
6. Push to the branch: `git push origin feature/amazing-feature`
7. Open a Pull Request

### Code Style

- **Frontend**: ESLint + Prettier configuration
- **Backend**: Black + flake8 for Python
- **Commits**: Conventional Commits format
- **Documentation**: JSDoc for JavaScript, docstrings for Python

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

### Getting Help

- **Documentation**: Check our [Wiki](https://github.com/your-org/aws-gamechange/wiki)
- **Issues**: Report bugs on [GitHub Issues](https://github.com/your-org/aws-gamechange/issues)
- **Discussions**: Join our [GitHub Discussions](https://github.com/your-org/aws-gamechange/discussions)
- **Email**: Contact us at support@aws-gamechange.com

### Troubleshooting

#### Common Issues

1. **Docker build fails**
   ```bash
   # Clear Docker cache
   docker system prune -a
   docker-compose build --no-cache
   ```

2. **Database connection errors**
   ```bash
   # Check database status
   docker-compose logs postgres-dev
   
   # Reset database
   npm run db:reset
   ```

3. **Frontend not loading**
   ```bash
   # Clear npm cache
   npm cache clean --force
   
   # Reinstall dependencies
   rm -rf node_modules package-lock.json
   npm install
   ```

## 🗺️ Roadmap

### Version 1.1.0 (Q2 2024)
- [ ] Multi-cloud support (Azure, GCP)
- [ ] Advanced ML-based threat detection
- [ ] Custom rule engine
- [ ] Mobile application

### Version 1.2.0 (Q3 2024)
- [ ] Integration with SIEM platforms
- [ ] Automated remediation workflows
- [ ] Advanced compliance reporting
- [ ] API rate limiting improvements

### Version 2.0.0 (Q4 2024)
- [ ] Microservices architecture
- [ ] Real-time collaboration features
- [ ] Advanced analytics and ML
- [ ] Enterprise SSO integration

## 📈 Performance

### Benchmarks

- **API Response Time**: < 200ms (95th percentile)
- **Dashboard Load Time**: < 2 seconds
- **Assessment Execution**: 1000+ resources/minute
- **Concurrent Users**: 500+ simultaneous users
- **Database Queries**: < 50ms average response time

### Optimization Tips

1. **Database**: Use connection pooling and query optimization
2. **Caching**: Implement Redis caching for frequently accessed data
3. **CDN**: Use CDN for static assets in production
4. **Monitoring**: Set up performance monitoring and alerting

---

**Made with ❤️ by the AWS GameChange Team**

For more information, visit our [website](https://aws-gamechange.com) or follow us on [Twitter](https://twitter.com/awsgamechange).