#!/bin/bash

# AWS GameChange Deployment Script
# This script automates the deployment process for the AWS GameChange platform

set -e  # Exit on any error

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Configuration
NAMESPACE="aws-gamechange"
DOCKER_REGISTRY="your-registry.com"
VERSION=${1:-"latest"}
ENVIRONMENT=${2:-"production"}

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
    
    # Check if kubectl is installed
    if ! command -v kubectl &> /dev/null; then
        log_error "kubectl is not installed. Please install kubectl first."
        exit 1
    fi
    
    # Check if docker is installed
    if ! command -v docker &> /dev/null; then
        log_error "Docker is not installed. Please install Docker first."
        exit 1
    fi
    
    # Check if cluster is accessible
    if ! kubectl cluster-info &> /dev/null; then
        log_error "Cannot connect to Kubernetes cluster. Please check your kubeconfig."
        exit 1
    fi
    
    log_success "Prerequisites check passed"
}

build_images() {
    log_info "Building Docker images..."
    
    # Build frontend image
    log_info "Building frontend image..."
    docker build -t ${DOCKER_REGISTRY}/aws-gamechange-frontend:${VERSION} ./packages/web-interface/
    
    # Build backend image
    log_info "Building backend image..."
    docker build -t ${DOCKER_REGISTRY}/aws-gamechange-backend:${VERSION} ./packages/backend/
    
    log_success "Docker images built successfully"
}

push_images() {
    log_info "Pushing Docker images to registry..."
    
    # Push frontend image
    docker push ${DOCKER_REGISTRY}/aws-gamechange-frontend:${VERSION}
    
    # Push backend image
    docker push ${DOCKER_REGISTRY}/aws-gamechange-backend:${VERSION}
    
    log_success "Docker images pushed successfully"
}

create_namespace() {
    log_info "Creating namespace..."
    
    if kubectl get namespace ${NAMESPACE} &> /dev/null; then
        log_warning "Namespace ${NAMESPACE} already exists"
    else
        kubectl apply -f k8s/namespace.yaml
        log_success "Namespace created successfully"
    fi
}

deploy_secrets() {
    log_info "Deploying secrets..."
    
    # Check if secrets file exists
    if [ ! -f "k8s/secrets.yaml" ]; then
        log_error "Secrets file not found. Please create k8s/secrets.yaml"
        exit 1
    fi
    
    kubectl apply -f k8s/secrets.yaml
    log_success "Secrets deployed successfully"
}

deploy_configmaps() {
    log_info "Deploying ConfigMaps..."
    
    kubectl apply -f k8s/configmap.yaml
    log_success "ConfigMaps deployed successfully"
}

deploy_storage() {
    log_info "Deploying storage resources..."
    
    kubectl apply -f k8s/persistent-volumes.yaml
    log_success "Storage resources deployed successfully"
}

deploy_applications() {
    log_info "Deploying applications..."
    
    # Update image tags in deployment files
    sed -i "s|image: aws-gamechange/frontend:latest|image: ${DOCKER_REGISTRY}/aws-gamechange-frontend:${VERSION}|g" k8s/deployments.yaml
    sed -i "s|image: aws-gamechange/backend:latest|image: ${DOCKER_REGISTRY}/aws-gamechange-backend:${VERSION}|g" k8s/deployments.yaml
    
    kubectl apply -f k8s/deployments.yaml
    kubectl apply -f k8s/services.yaml
    
    log_success "Applications deployed successfully"
}

wait_for_rollout() {
    log_info "Waiting for deployments to be ready..."
    
    kubectl rollout status deployment/frontend-deployment -n ${NAMESPACE} --timeout=300s
    kubectl rollout status deployment/backend-deployment -n ${NAMESPACE} --timeout=300s
    kubectl rollout status deployment/postgres-deployment -n ${NAMESPACE} --timeout=300s
    kubectl rollout status deployment/redis-deployment -n ${NAMESPACE} --timeout=300s
    kubectl rollout status deployment/nginx-deployment -n ${NAMESPACE} --timeout=300s
    
    log_success "All deployments are ready"
}

run_health_checks() {
    log_info "Running health checks..."
    
    # Wait for pods to be ready
    sleep 30
    
    # Check if all pods are running
    FAILED_PODS=$(kubectl get pods -n ${NAMESPACE} --field-selector=status.phase!=Running --no-headers | wc -l)
    
    if [ ${FAILED_PODS} -gt 0 ]; then
        log_error "Some pods are not running:"
        kubectl get pods -n ${NAMESPACE} --field-selector=status.phase!=Running
        exit 1
    fi
    
    log_success "All pods are running successfully"
}

show_access_info() {
    log_info "Deployment completed successfully!"
    echo ""
    echo "Access Information:"
    echo "=================="
    
    # Get LoadBalancer IP
    EXTERNAL_IP=$(kubectl get service nginx-service -n ${NAMESPACE} -o jsonpath='{.status.loadBalancer.ingress[0].ip}')
    
    if [ -z "${EXTERNAL_IP}" ]; then
        # If LoadBalancer IP is not available, show NodePort info
        NODE_IP=$(kubectl get nodes -o jsonpath='{.items[0].status.addresses[?(@.type=="ExternalIP")].address}')
        if [ -z "${NODE_IP}" ]; then
            NODE_IP=$(kubectl get nodes -o jsonpath='{.items[0].status.addresses[?(@.type=="InternalIP")].address}')
        fi
        
        echo "Application URL: http://${NODE_IP}:30080"
        echo "HTTPS URL: https://${NODE_IP}:30443"
    else
        echo "Application URL: http://${EXTERNAL_IP}"
        echo "HTTPS URL: https://${EXTERNAL_IP}"
    fi
    
    echo ""
    echo "Monitoring:"
    echo "==========="
    echo "Grafana: http://${EXTERNAL_IP}:3001 (admin/admin)"
    echo "Prometheus: http://${EXTERNAL_IP}:9090"
    echo ""
    echo "To check pod status: kubectl get pods -n ${NAMESPACE}"
    echo "To check logs: kubectl logs -f deployment/backend-deployment -n ${NAMESPACE}"
}

cleanup() {
    log_info "Cleaning up temporary files..."
    # Restore original deployment files
    git checkout k8s/deployments.yaml 2>/dev/null || true
}

# Main deployment process
main() {
    log_info "Starting AWS GameChange deployment (Version: ${VERSION}, Environment: ${ENVIRONMENT})"
    
    # Set trap for cleanup
    trap cleanup EXIT
    
    check_prerequisites
    build_images
    push_images
    create_namespace
    deploy_secrets
    deploy_configmaps
    deploy_storage
    deploy_applications
    wait_for_rollout
    run_health_checks
    show_access_info
    
    log_success "Deployment completed successfully!"
}

# Help function
show_help() {
    echo "Usage: $0 [VERSION] [ENVIRONMENT]"
    echo ""
    echo "Arguments:"
    echo "  VERSION      Docker image version (default: latest)"
    echo "  ENVIRONMENT  Deployment environment (default: production)"
    echo ""
    echo "Examples:"
    echo "  $0                    # Deploy latest version to production"
    echo "  $0 v1.2.3            # Deploy specific version to production"
    echo "  $0 latest staging     # Deploy latest version to staging"
    echo ""
    echo "Environment Variables:"
    echo "  DOCKER_REGISTRY      Docker registry URL (default: your-registry.com)"
    echo ""
}

# Check for help flag
if [[ "$1" == "-h" || "$1" == "--help" ]]; then
    show_help
    exit 0
fi

# Run main function
main