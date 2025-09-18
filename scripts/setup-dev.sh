#!/bin/bash

# AWS GameChange Development Environment Setup Script
# This script sets up the development environment for the AWS GameChange platform

set -e  # Exit on any error

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Functions
log_info() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

log_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

log_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

log_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

check_prerequisites() {
    log_info "Checking prerequisites..."
    
    # Check if Node.js is installed
    if ! command -v node &> /dev/null; then
        log_error "Node.js is not installed. Please install Node.js 18+ first."
        exit 1
    fi
    
    # Check Node.js version
    NODE_VERSION=$(node --version | cut -d'v' -f2 | cut -d'.' -f1)
    if [ "$NODE_VERSION" -lt 18 ]; then
        log_error "Node.js version 18+ is required. Current version: $(node --version)"
        exit 1
    fi
    
    # Check if npm is installed
    if ! command -v npm &> /dev/null; then
        log_error "npm is not installed. Please install npm first."
        exit 1
    fi
    
    # Check if Docker is installed
    if ! command -v docker &> /dev/null; then
        log_error "Docker is not installed. Please install Docker first."
        exit 1
    fi
    
    # Check if Docker Compose is installed
    if ! command -v docker-compose &> /dev/null; then
        log_error "Docker Compose is not installed. Please install Docker Compose first."
        exit 1
    fi
    
    log_success "Prerequisites check passed"
}

install_dependencies() {
    log_info "Installing project dependencies..."
    
    # Install root dependencies
    npm install
    
    # Install frontend dependencies
    log_info "Installing frontend dependencies..."
    cd packages/web-interface
    npm install
    cd ../..
    
    # Install backend dependencies (if Python)
    if [ -f "packages/backend/requirements.txt" ]; then
        log_info "Installing backend dependencies..."
        cd packages/backend
        
        # Check if virtual environment exists
        if [ ! -d "venv" ]; then
            log_info "Creating Python virtual environment..."
            python3 -m venv venv
        fi
        
        # Activate virtual environment and install dependencies
        source venv/bin/activate
        pip install -r requirements.txt
        cd ../..
    fi
    
    log_success "Dependencies installed successfully"
}

setup_environment_files() {
    log_info "Setting up environment files..."
    
    # Frontend environment file
    if [ ! -f "packages/web-interface/.env.local" ]; then
        log_info "Creating frontend environment file..."
        cat > packages/web-interface/.env.local << EOF
# Development Environment Configuration
NODE_ENV=development
REACT_APP_API_URL=http://localhost:8000
REACT_APP_WS_URL=ws://localhost:8000
REACT_APP_VERSION=dev
REACT_APP_DEBUG=true

# Feature Flags
REACT_APP_ENABLE_ANALYTICS=true
REACT_APP_ENABLE_NOTIFICATIONS=true
REACT_APP_ENABLE_DARK_MODE=true
EOF
        log_success "Frontend environment file created"
    else
        log_warning "Frontend environment file already exists"
    fi
    
    # Backend environment file
    if [ ! -f "packages/backend/.env" ]; then
        log_info "Creating backend environment file..."
        cat > packages/backend/.env << EOF
# Development Environment Configuration
DATABASE_URL=postgresql://postgres:password@localhost:5433/aws_gamechange_dev
REDIS_URL=redis://localhost:6380
JWT_SECRET_KEY=dev-jwt-secret-key-change-in-production
DEBUG=true
LOG_LEVEL=debug

# AWS Configuration (for development)
AWS_ACCESS_KEY_ID=your-aws-access-key
AWS_SECRET_ACCESS_KEY=your-aws-secret-key
AWS_DEFAULT_REGION=us-east-1

# Email Configuration (for development)
SMTP_HOST=localhost
SMTP_PORT=1025
SMTP_USERNAME=
SMTP_PASSWORD=
SMTP_USE_TLS=false

# External APIs (for development)
EXTERNAL_API_KEY=your-external-api-key
EOF
        log_success "Backend environment file created"
    else
        log_warning "Backend environment file already exists"
    fi
    
    # Docker Compose override file
    if [ ! -f "docker-compose.override.yml" ]; then
        log_info "Creating Docker Compose override file..."
        cat > docker-compose.override.yml << EOF
version: '3.8'

services:
  frontend-dev:
    environment:
      - REACT_APP_DEBUG=true
    volumes:
      - ./packages/web-interface:/app
      - /app/node_modules

  backend-dev:
    environment:
      - DEBUG=true
      - LOG_LEVEL=debug
    volumes:
      - ./packages/backend:/app
EOF
        log_success "Docker Compose override file created"
    else
        log_warning "Docker Compose override file already exists"
    fi
}

setup_git_hooks() {
    log_info "Setting up Git hooks..."
    
    # Create pre-commit hook
    mkdir -p .git/hooks
    
    cat > .git/hooks/pre-commit << 'EOF'
#!/bin/bash

# Run linting and tests before commit
echo "Running pre-commit checks..."

# Frontend checks
cd packages/web-interface
npm run lint
npm run type-check
cd ../..

# Backend checks (if applicable)
if [ -f "packages/backend/requirements.txt" ]; then
    cd packages/backend
    source venv/bin/activate 2>/dev/null || true
    # Add your backend linting/testing commands here
    cd ../..
fi

echo "Pre-commit checks passed!"
EOF
    
    chmod +x .git/hooks/pre-commit
    log_success "Git hooks set up successfully"
}

start_development_services() {
    log_info "Starting development services..."
    
    # Start Docker services
    docker-compose -f docker-compose.dev.yml up -d
    
    # Wait for services to be ready
    log_info "Waiting for services to be ready..."
    sleep 10
    
    # Check if services are running
    if docker-compose -f docker-compose.dev.yml ps | grep -q "Up"; then
        log_success "Development services started successfully"
    else
        log_error "Failed to start development services"
        docker-compose -f docker-compose.dev.yml logs
        exit 1
    fi
}

show_development_info() {
    log_success "Development environment setup completed!"
    echo ""
    echo "Development URLs:"
    echo "================"
    echo "Frontend: http://localhost:3000"
    echo "Backend API: http://localhost:8000"
    echo "API Documentation: http://localhost:8000/docs"
    echo "PostgreSQL: localhost:5433 (postgres/password)"
    echo "Redis: localhost:6380"
    echo "RabbitMQ Management: http://localhost:15673 (admin/password)"
    echo "pgAdmin: http://localhost:5050 (admin@example.com/admin)"
    echo "Redis Commander: http://localhost:8081"
    echo ""
    echo "Useful Commands:"
    echo "==============="
    echo "Start development servers:"
    echo "  npm run dev                    # Start all services"
    echo "  npm run dev:frontend          # Start only frontend"
    echo "  npm run dev:backend           # Start only backend"
    echo ""
    echo "Docker commands:"
    echo "  docker-compose -f docker-compose.dev.yml up -d    # Start services"
    echo "  docker-compose -f docker-compose.dev.yml down     # Stop services"
    echo "  docker-compose -f docker-compose.dev.yml logs -f  # View logs"
    echo ""
    echo "Database commands:"
    echo "  npm run db:migrate            # Run database migrations"
    echo "  npm run db:seed               # Seed database with test data"
    echo "  npm run db:reset              # Reset database"
    echo ""
}

create_development_scripts() {
    log_info "Creating development scripts..."
    
    # Update package.json with development scripts
    if command -v jq &> /dev/null; then
        # Use jq if available
        jq '.scripts += {
            "dev": "concurrently \"npm run dev:backend\" \"npm run dev:frontend\"",
            "dev:frontend": "cd packages/web-interface && npm run dev",
            "dev:backend": "cd packages/backend && python main.py",
            "dev:services": "docker-compose -f docker-compose.dev.yml up -d",
            "dev:stop": "docker-compose -f docker-compose.dev.yml down",
            "dev:logs": "docker-compose -f docker-compose.dev.yml logs -f",
            "db:migrate": "cd packages/backend && python -m alembic upgrade head",
            "db:seed": "cd packages/backend && python scripts/seed_data.py",
            "db:reset": "cd packages/backend && python scripts/reset_db.py",
            "lint": "npm run lint:frontend && npm run lint:backend",
            "lint:frontend": "cd packages/web-interface && npm run lint",
            "lint:backend": "cd packages/backend && flake8 .",
            "test": "npm run test:frontend && npm run test:backend",
            "test:frontend": "cd packages/web-interface && npm run test",
            "test:backend": "cd packages/backend && pytest",
            "build": "npm run build:frontend && npm run build:backend",
            "build:frontend": "cd packages/web-interface && npm run build",
            "build:backend": "cd packages/backend && python -m build"
        }' package.json > package.json.tmp && mv package.json.tmp package.json
    else
        log_warning "jq not found. Please manually add development scripts to package.json"
    fi
    
    log_success "Development scripts created"
}

# Main setup process
main() {
    log_info "Starting AWS GameChange development environment setup..."
    
    check_prerequisites
    install_dependencies
    setup_environment_files
    setup_git_hooks
    create_development_scripts
    start_development_services
    show_development_info
    
    log_success "Development environment setup completed successfully!"
}

# Help function
show_help() {
    echo "Usage: $0 [OPTIONS]"
    echo ""
    echo "Options:"
    echo "  -h, --help     Show this help message"
    echo "  --no-docker    Skip Docker services setup"
    echo "  --no-deps      Skip dependency installation"
    echo ""
    echo "This script sets up the complete development environment for AWS GameChange."
    echo ""
}

# Parse command line arguments
SKIP_DOCKER=false
SKIP_DEPS=false

while [[ $# -gt 0 ]]; do
    case $1 in
        -h|--help)
            show_help
            exit 0
            ;;
        --no-docker)
            SKIP_DOCKER=true
            shift
            ;;
        --no-deps)
            SKIP_DEPS=true
            shift
            ;;
        *)
            log_error "Unknown option: $1"
            show_help
            exit 1
            ;;
    esac
done

# Run main function
main