# AWS GameChange Build Script for Windows
# This script builds the AWS GameChange platform on Windows

param(
    [string]$Version = "latest",
    [string]$Environment = "production",
    [switch]$SkipTests = $false,
    [switch]$SkipLinting = $false,
    [switch]$Help = $false
)

# Colors for output
$Red = "Red"
$Green = "Green"
$Yellow = "Yellow"
$Blue = "Cyan"

function Write-Info {
    param([string]$Message)
    Write-Host "[INFO] $Message" -ForegroundColor $Blue
}

function Write-Success {
    param([string]$Message)
    Write-Host "[SUCCESS] $Message" -ForegroundColor $Green
}

function Write-Warning {
    param([string]$Message)
    Write-Host "[WARNING] $Message" -ForegroundColor $Yellow
}

function Write-Error {
    param([string]$Message)
    Write-Host "[ERROR] $Message" -ForegroundColor $Red
}

function Show-Help {
    Write-Host "AWS GameChange Build Script"
    Write-Host ""
    Write-Host "Usage: .\build.ps1 [OPTIONS]"
    Write-Host ""
    Write-Host "Parameters:"
    Write-Host "  -Version      Docker image version (default: latest)"
    Write-Host "  -Environment  Build environment (default: production)"
    Write-Host "  -SkipTests    Skip running tests"
    Write-Host "  -SkipLinting  Skip linting checks"
    Write-Host "  -Help         Show this help message"
    Write-Host ""
    Write-Host "Examples:"
    Write-Host "  .\build.ps1                           # Build latest version for production"
    Write-Host "  .\build.ps1 -Version v1.2.3          # Build specific version"
    Write-Host "  .\build.ps1 -Environment development  # Build for development"
    Write-Host "  .\build.ps1 -SkipTests               # Build without running tests"
    Write-Host ""
}

function Test-Prerequisites {
    Write-Info "Checking prerequisites..."
    
    # Check if Node.js is installed
    try {
        $nodeVersion = node --version
        Write-Info "Node.js version: $nodeVersion"
    }
    catch {
        Write-Error "Node.js is not installed. Please install Node.js 18+ first."
        exit 1
    }
    
    # Check if npm is installed
    try {
        $npmVersion = npm --version
        Write-Info "npm version: $npmVersion"
    }
    catch {
        Write-Error "npm is not installed. Please install npm first."
        exit 1
    }
    
    # Check if Docker is installed
    try {
        $dockerVersion = docker --version
        Write-Info "Docker version: $dockerVersion"
    }
    catch {
        Write-Error "Docker is not installed. Please install Docker first."
        exit 1
    }
    
    Write-Success "Prerequisites check passed"
}

function Install-Dependencies {
    Write-Info "Installing dependencies..."
    
    # Install root dependencies
    Write-Info "Installing root dependencies..."
    npm install
    if ($LASTEXITCODE -ne 0) {
        Write-Error "Failed to install root dependencies"
        exit 1
    }
    
    # Install frontend dependencies
    Write-Info "Installing frontend dependencies..."
    Set-Location "packages\web-interface"
    npm install
    if ($LASTEXITCODE -ne 0) {
        Write-Error "Failed to install frontend dependencies"
        exit 1
    }
    Set-Location "..\..\"
    
    Write-Success "Dependencies installed successfully"
}

function Run-Linting {
    if ($SkipLinting) {
        Write-Warning "Skipping linting checks"
        return
    }
    
    Write-Info "Running linting checks..."
    
    # Frontend linting
    Write-Info "Linting frontend code..."
    Set-Location "packages\web-interface"
    npm run lint
    if ($LASTEXITCODE -ne 0) {
        Write-Error "Frontend linting failed"
        exit 1
    }
    
    # Type checking
    Write-Info "Running TypeScript type checking..."
    npm run type-check
    if ($LASTEXITCODE -ne 0) {
        Write-Error "TypeScript type checking failed"
        exit 1
    }
    
    Set-Location "..\..\"
    
    Write-Success "Linting checks passed"
}

function Run-Tests {
    if ($SkipTests) {
        Write-Warning "Skipping tests"
        return
    }
    
    Write-Info "Running tests..."
    
    # Frontend tests
    Write-Info "Running frontend tests..."
    Set-Location "packages\web-interface"
    npm run test -- --run --coverage
    if ($LASTEXITCODE -ne 0) {
        Write-Error "Frontend tests failed"
        exit 1
    }
    Set-Location "..\..\"
    
    Write-Success "All tests passed"
}

function Build-Frontend {
    Write-Info "Building frontend application..."
    
    Set-Location "packages\web-interface"
    
    # Set environment variables for build
    $env:NODE_ENV = $Environment
    $env:REACT_APP_VERSION = $Version
    
    if ($Environment -eq "production") {
        $env:REACT_APP_API_URL = "https://api.aws-gamechange.com"
        $env:REACT_APP_WS_URL = "wss://api.aws-gamechange.com"
    } else {
        $env:REACT_APP_API_URL = "http://localhost:8000"
        $env:REACT_APP_WS_URL = "ws://localhost:8000"
    }
    
    npm run build
    if ($LASTEXITCODE -ne 0) {
        Write-Error "Frontend build failed"
        exit 1
    }
    
    Set-Location "..\..\"
    
    Write-Success "Frontend built successfully"
}

function Build-DockerImages {
    Write-Info "Building Docker images..."
    
    # Build frontend Docker image
    Write-Info "Building frontend Docker image..."
    docker build -t "aws-gamechange/frontend:$Version" -f "packages\web-interface\Dockerfile" "packages\web-interface\"
    if ($LASTEXITCODE -ne 0) {
        Write-Error "Failed to build frontend Docker image"
        exit 1
    }
    
    # Build backend Docker image (if Dockerfile exists)
    if (Test-Path "packages\backend\Dockerfile") {
        Write-Info "Building backend Docker image..."
        docker build -t "aws-gamechange/backend:$Version" -f "packages\backend\Dockerfile" "packages\backend\"
        if ($LASTEXITCODE -ne 0) {
            Write-Error "Failed to build backend Docker image"
            exit 1
        }
    }
    
    Write-Success "Docker images built successfully"
}

function Generate-BuildInfo {
    Write-Info "Generating build information..."
    
    $buildInfo = @{
        version = $Version
        environment = $Environment
        buildDate = Get-Date -Format "yyyy-MM-ddTHH:mm:ssZ"
        gitCommit = ""
        gitBranch = ""
        nodeVersion = node --version
        npmVersion = npm --version
    }
    
    # Get Git information if available
    try {
        $buildInfo.gitCommit = git rev-parse HEAD
        $buildInfo.gitBranch = git rev-parse --abbrev-ref HEAD
    }
    catch {
        Write-Warning "Git information not available"
    }
    
    # Save build info to JSON file
    $buildInfo | ConvertTo-Json | Out-File -FilePath "build-info.json" -Encoding UTF8
    
    Write-Success "Build information generated"
}

function Show-BuildSummary {
    Write-Success "Build completed successfully!"
    Write-Host ""
    Write-Host "Build Summary:" -ForegroundColor $Blue
    Write-Host "==============" -ForegroundColor $Blue
    Write-Host "Version: $Version"
    Write-Host "Environment: $Environment"
    Write-Host "Build Date: $(Get-Date -Format 'yyyy-MM-dd HH:mm:ss')"
    Write-Host ""
    Write-Host "Docker Images:" -ForegroundColor $Blue
    Write-Host "- aws-gamechange/frontend:$Version"
    if (Test-Path "packages\backend\Dockerfile") {
        Write-Host "- aws-gamechange/backend:$Version"
    }
    Write-Host ""
    Write-Host "Next Steps:" -ForegroundColor $Blue
    Write-Host "- Run tests: npm run test"
    Write-Host "- Start development: npm run dev"
    Write-Host "- Deploy: .\scripts\deploy.ps1 -Version $Version"
    Write-Host ""
}

function Main {
    if ($Help) {
        Show-Help
        return
    }
    
    Write-Info "Starting AWS GameChange build (Version: $Version, Environment: $Environment)"
    
    try {
        Test-Prerequisites
        Install-Dependencies
        Run-Linting
        Run-Tests
        Build-Frontend
        Build-DockerImages
        Generate-BuildInfo
        Show-BuildSummary
    }
    catch {
        Write-Error "Build failed: $_"
        exit 1
    }
}

# Run main function
Main