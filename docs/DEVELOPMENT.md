# Development Guide

Complete development guide for the AWS GameChange Security Assessment Platform.

## 📋 Table of Contents

- [Getting Started](#getting-started)
- [Development Environment](#development-environment)
- [Project Structure](#project-structure)
- [Development Workflow](#development-workflow)
- [Coding Standards](#coding-standards)
- [Testing](#testing)
- [Database Development](#database-development)
- [API Development](#api-development)
- [Frontend Development](#frontend-development)
- [Security Considerations](#security-considerations)
- [Performance Guidelines](#performance-guidelines)
- [Debugging](#debugging)
- [Contributing](#contributing)

## 🚀 Getting Started

### Prerequisites

Ensure you have the following installed:

- **Node.js** 18+ and npm 8+
- **Python** 3.11+
- **Docker** 20.10+ and Docker Compose 2.0+
- **Git** 2.30+
- **VS Code** (recommended) with extensions:
  - Python
  - ES7+ React/Redux/React-Native snippets
  - Prettier - Code formatter
  - ESLint
  - Docker
  - GitLens

### Initial Setup

1. **Clone the repository**
   ```bash
   git clone https://github.com/your-org/aws-gamechange.git
   cd aws-gamechange
   ```

2. **Run development setup**
   ```bash
   # Make setup script executable
   chmod +x scripts/setup-dev.sh
   
   # Run setup (installs dependencies, creates env files, sets up git hooks)
   ./scripts/setup-dev.sh
   ```

3. **Start development environment**
   ```bash
   # Start all services with hot reload
   npm run dev
   
   # Or start individual services
   npm run dev:frontend    # Frontend only
   npm run dev:backend     # Backend only
   npm run dev:services    # Database, Redis, RabbitMQ only
   ```

4. **Verify setup**
   ```bash
   # Check all services are running
   docker-compose -f docker-compose.dev.yml ps
   
   # Test API
   curl http://localhost:8000/health
   
   # Open frontend
   open http://localhost:3000
   ```

## 🏗️ Development Environment

### Environment Configuration

Development environment uses the following services:

| Service | Port | URL | Credentials |
|---------|------|-----|-------------|
| Frontend (React) | 3000 | http://localhost:3000 | - |
| Backend (FastAPI) | 8000 | http://localhost:8000 | - |
| PostgreSQL | 5432 | localhost:5432 | gamechange/dev_password |
| Redis | 6379 | localhost:6379 | - |
| RabbitMQ | 5672, 15672 | http://localhost:15672 | guest/guest |
| pgAdmin | 5050 | http://localhost:5050 | admin@admin.com/admin |
| Redis Commander | 8081 | http://localhost:8081 | - |

### VS Code Configuration

Create `.vscode/settings.json`:

```json
{
  "python.defaultInterpreterPath": "./packages/backend/.venv/bin/python",
  "python.linting.enabled": true,
  "python.linting.pylintEnabled": false,
  "python.linting.flake8Enabled": true,
  "python.formatting.provider": "black",
  "python.formatting.blackArgs": ["--line-length", "88"],
  "editor.formatOnSave": true,
  "editor.codeActionsOnSave": {
    "source.organizeImports": true
  },
  "typescript.preferences.importModuleSpecifier": "relative",
  "eslint.workingDirectories": ["packages/web-interface"],
  "prettier.configPath": "packages/web-interface/.prettierrc"
}
```

Create `.vscode/launch.json` for debugging:

```json
{
  "version": "0.2.0",
  "configurations": [
    {
      "name": "Debug Backend",
      "type": "python",
      "request": "launch",
      "program": "${workspaceFolder}/packages/backend/src/main.py",
      "console": "integratedTerminal",
      "env": {
        "PYTHONPATH": "${workspaceFolder}/packages/backend/src"
      }
    },
    {
      "name": "Debug Frontend",
      "type": "node",
      "request": "launch",
      "program": "${workspaceFolder}/packages/web-interface/node_modules/.bin/react-scripts",
      "args": ["start"],
      "cwd": "${workspaceFolder}/packages/web-interface"
    }
  ]
}
```

### Git Hooks

Pre-commit hooks are automatically installed by the setup script:

```bash
# .git/hooks/pre-commit
#!/bin/sh
# Run linting and formatting
npm run lint:fix
npm run format
npm run test:quick

# Check for secrets
git diff --cached --name-only | xargs grep -l "password\|secret\|key" && echo "Potential secrets detected!" && exit 1
```

## 📁 Project Structure

```
aws-gamechange/
├── packages/
│   ├── web-interface/              # React frontend
│   │   ├── public/                 # Static assets
│   │   ├── src/
│   │   │   ├── components/         # Reusable UI components
│   │   │   │   ├── common/         # Generic components
│   │   │   │   ├── forms/          # Form components
│   │   │   │   ├── charts/         # Chart components
│   │   │   │   └── layout/         # Layout components
│   │   │   ├── pages/              # Page components
│   │   │   │   ├── auth/           # Authentication pages
│   │   │   │   ├── dashboard/      # Dashboard pages
│   │   │   │   ├── assessments/    # Assessment pages
│   │   │   │   ├── findings/       # Findings pages
│   │   │   │   └── reports/        # Reports pages
│   │   │   ├── store/              # Redux store
│   │   │   │   ├── slices/         # Redux slices
│   │   │   │   ├── middleware/     # Custom middleware
│   │   │   │   └── selectors/      # Reselect selectors
│   │   │   ├── services/           # API services
│   │   │   ├── hooks/              # Custom React hooks
│   │   │   ├── utils/              # Utility functions
│   │   │   ├── types/              # TypeScript types
│   │   │   ├── styles/             # Global styles
│   │   │   └── __tests__/          # Test files
│   │   ├── package.json
│   │   ├── tsconfig.json
│   │   └── tailwind.config.js
│   ├── backend/                    # FastAPI backend
│   │   ├── src/
│   │   │   ├── api/                # API endpoints
│   │   │   │   ├── v1/             # API version 1
│   │   │   │   │   ├── auth/       # Authentication endpoints
│   │   │   │   │   ├── assessments/ # Assessment endpoints
│   │   │   │   │   ├── findings/   # Findings endpoints
│   │   │   │   │   └── reports/    # Reports endpoints
│   │   │   │   └── dependencies.py # FastAPI dependencies
│   │   │   ├── models/             # SQLAlchemy models
│   │   │   ├── schemas/            # Pydantic schemas
│   │   │   ├── services/           # Business logic
│   │   │   ├── utils/              # Utility functions
│   │   │   ├── core/               # Core configuration
│   │   │   ├── db/                 # Database utilities
│   │   │   ├── security/           # Security utilities
│   │   │   └── tests/              # Test files
│   │   ├── alembic/                # Database migrations
│   │   ├── requirements.txt
│   │   └── pyproject.toml
│   ├── assessment-engine/          # Security assessment engine
│   │   └── src/
│   │       ├── scanners/           # AWS service scanners
│   │       ├── rules/              # Security rules
│   │       ├── processors/         # Result processors
│   │       └── utils/              # Utility functions
│   ├── aws-integration/            # AWS SDK integration
│   │   └── src/
│   │       ├── clients/            # AWS service clients
│   │       ├── collectors/         # Data collectors
│   │       └── authenticators/     # Authentication handlers
│   └── mcp-core/                   # MCP functionality
│       └── src/
│           ├── server/             # MCP server
│           ├── tools/              # MCP tools
│           └── types/              # Type definitions
├── docs/                           # Documentation
├── scripts/                        # Build and deployment scripts
├── k8s/                           # Kubernetes manifests
├── .github/                       # GitHub workflows
└── tests/                         # Integration tests
```

## 🔄 Development Workflow

### Feature Development

1. **Create feature branch**
   ```bash
   git checkout -b feature/assessment-scheduling
   ```

2. **Develop feature**
   - Write code following coding standards
   - Add tests for new functionality
   - Update documentation if needed

3. **Test locally**
   ```bash
   npm run test
   npm run lint
   npm run type-check
   ```

4. **Commit changes**
   ```bash
   git add .
   git commit -m "feat: add assessment scheduling functionality"
   ```

5. **Push and create PR**
   ```bash
   git push origin feature/assessment-scheduling
   # Create pull request on GitHub
   ```

### Commit Message Convention

Follow [Conventional Commits](https://www.conventionalcommits.org/):

```
<type>[optional scope]: <description>

[optional body]

[optional footer(s)]
```

Types:
- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation changes
- `style`: Code style changes
- `refactor`: Code refactoring
- `test`: Adding or updating tests
- `chore`: Maintenance tasks

Examples:
```bash
feat(auth): add JWT token refresh functionality
fix(api): resolve database connection timeout issue
docs(readme): update installation instructions
test(findings): add unit tests for finding service
```

### Branch Strategy

- `main`: Production-ready code
- `develop`: Integration branch for features
- `feature/*`: Feature development branches
- `hotfix/*`: Critical bug fixes
- `release/*`: Release preparation branches

## 📝 Coding Standards

### Python (Backend)

#### Code Style

Use **Black** for formatting and **flake8** for linting:

```bash
# Format code
black packages/backend/src

# Check linting
flake8 packages/backend/src

# Type checking
mypy packages/backend/src
```

#### Configuration

`pyproject.toml`:
```toml
[tool.black]
line-length = 88
target-version = ['py311']
include = '\.pyi?$'

[tool.isort]
profile = "black"
multi_line_output = 3

[tool.mypy]
python_version = "3.11"
warn_return_any = true
warn_unused_configs = true
disallow_untyped_defs = true
```

#### Best Practices

```python
# Good: Type hints and docstrings
from typing import List, Optional
from pydantic import BaseModel

class AssessmentService:
    """Service for managing security assessments."""
    
    def create_assessment(
        self, 
        name: str, 
        aws_account_id: str,
        assessment_type: str = "comprehensive"
    ) -> Assessment:
        """Create a new security assessment.
        
        Args:
            name: Assessment name
            aws_account_id: AWS account identifier
            assessment_type: Type of assessment to run
            
        Returns:
            Created assessment instance
            
        Raises:
            ValidationError: If input data is invalid
        """
        # Implementation here
        pass

# Good: Use Pydantic for data validation
class AssessmentCreate(BaseModel):
    name: str
    description: Optional[str] = None
    aws_account_id: str
    assessment_type: str = "comprehensive"
    
    class Config:
        schema_extra = {
            "example": {
                "name": "Production Security Assessment",
                "description": "Quarterly security review",
                "aws_account_id": "acc_123456789",
                "assessment_type": "comprehensive"
            }
        }

# Good: Error handling
from fastapi import HTTPException, status

async def get_assessment(assessment_id: str) -> Assessment:
    assessment = await assessment_service.get_by_id(assessment_id)
    if not assessment:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Assessment {assessment_id} not found"
        )
    return assessment
```

### TypeScript/React (Frontend)

#### Code Style

Use **Prettier** for formatting and **ESLint** for linting:

```bash
# Format code
npm run format

# Check linting
npm run lint

# Type checking
npm run type-check
```

#### Configuration

`.eslintrc.js`:
```javascript
module.exports = {
  extends: [
    'react-app',
    'react-app/jest',
    '@typescript-eslint/recommended',
    'prettier'
  ],
  rules: {
    '@typescript-eslint/no-unused-vars': 'error',
    '@typescript-eslint/explicit-function-return-type': 'warn',
    'react-hooks/exhaustive-deps': 'warn',
    'prefer-const': 'error'
  }
};
```

#### Best Practices

```typescript
// Good: Proper TypeScript interfaces
interface Assessment {
  id: string;
  name: string;
  status: 'pending' | 'running' | 'completed' | 'failed';
  createdAt: string;
  findings?: Finding[];
}

// Good: Functional components with proper typing
interface AssessmentCardProps {
  assessment: Assessment;
  onStart: (id: string) => void;
  onDelete: (id: string) => void;
}

const AssessmentCard: React.FC<AssessmentCardProps> = ({
  assessment,
  onStart,
  onDelete
}) => {
  const handleStart = useCallback(() => {
    onStart(assessment.id);
  }, [assessment.id, onStart]);

  return (
    <div className="assessment-card">
      <h3>{assessment.name}</h3>
      <p>Status: {assessment.status}</p>
      <button onClick={handleStart}>Start</button>
    </div>
  );
};

// Good: Custom hooks
const useAssessments = () => {
  const [assessments, setAssessments] = useState<Assessment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchAssessments = async () => {
      try {
        setLoading(true);
        const data = await assessmentService.getAll();
        setAssessments(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unknown error');
      } finally {
        setLoading(false);
      }
    };

    fetchAssessments();
  }, []);

  return { assessments, loading, error };
};

// Good: Redux slice
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';

export const fetchAssessments = createAsyncThunk(
  'assessments/fetchAll',
  async (_, { rejectWithValue }) => {
    try {
      return await assessmentService.getAll();
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

const assessmentsSlice = createSlice({
  name: 'assessments',
  initialState: {
    items: [] as Assessment[],
    loading: false,
    error: null as string | null
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchAssessments.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchAssessments.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload;
      })
      .addCase(fetchAssessments.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
  }
});
```

## 🧪 Testing

### Testing Strategy

- **Unit Tests**: Test individual functions and components
- **Integration Tests**: Test API endpoints and database operations
- **E2E Tests**: Test complete user workflows
- **Performance Tests**: Test API response times and load handling

### Backend Testing

```python
# tests/test_assessment_service.py
import pytest
from unittest.mock import Mock, patch
from src.services.assessment_service import AssessmentService
from src.models.assessment import Assessment

class TestAssessmentService:
    @pytest.fixture
    def assessment_service(self):
        return AssessmentService()
    
    @pytest.fixture
    def mock_db_session(self):
        return Mock()
    
    async def test_create_assessment_success(self, assessment_service, mock_db_session):
        # Arrange
        assessment_data = {
            "name": "Test Assessment",
            "aws_account_id": "acc_123",
            "assessment_type": "comprehensive"
        }
        
        # Act
        with patch.object(assessment_service, 'db', mock_db_session):
            result = await assessment_service.create_assessment(**assessment_data)
        
        # Assert
        assert result.name == "Test Assessment"
        assert result.status == "pending"
        mock_db_session.add.assert_called_once()
        mock_db_session.commit.assert_called_once()
    
    async def test_create_assessment_invalid_account(self, assessment_service):
        # Arrange
        assessment_data = {
            "name": "Test Assessment",
            "aws_account_id": "invalid_account",
            "assessment_type": "comprehensive"
        }
        
        # Act & Assert
        with pytest.raises(ValueError, match="Invalid AWS account"):
            await assessment_service.create_assessment(**assessment_data)

# Run tests
pytest packages/backend/tests/ -v --cov=src
```

### Frontend Testing

```typescript
// src/components/__tests__/AssessmentCard.test.tsx
import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { AssessmentCard } from '../AssessmentCard';
import { Assessment } from '../../types';

const mockAssessment: Assessment = {
  id: 'assess_123',
  name: 'Test Assessment',
  status: 'pending',
  createdAt: '2024-01-15T10:00:00Z'
};

describe('AssessmentCard', () => {
  const mockOnStart = jest.fn();
  const mockOnDelete = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders assessment information correctly', () => {
    render(
      <AssessmentCard
        assessment={mockAssessment}
        onStart={mockOnStart}
        onDelete={mockOnDelete}
      />
    );

    expect(screen.getByText('Test Assessment')).toBeInTheDocument();
    expect(screen.getByText('Status: pending')).toBeInTheDocument();
  });

  it('calls onStart when start button is clicked', () => {
    render(
      <AssessmentCard
        assessment={mockAssessment}
        onStart={mockOnStart}
        onDelete={mockOnDelete}
      />
    );

    fireEvent.click(screen.getByText('Start'));
    expect(mockOnStart).toHaveBeenCalledWith('assess_123');
  });

  it('disables start button when assessment is running', () => {
    const runningAssessment = { ...mockAssessment, status: 'running' as const };
    
    render(
      <AssessmentCard
        assessment={runningAssessment}
        onStart={mockOnStart}
        onDelete={mockOnDelete}
      />
    );

    const startButton = screen.getByText('Start');
    expect(startButton).toBeDisabled();
  });
});

// Run tests
npm test -- --coverage --watchAll=false
```

### E2E Testing

```typescript
// tests/e2e/assessment-workflow.spec.ts
import { test, expect } from '@playwright/test';

test.describe('Assessment Workflow', () => {
  test.beforeEach(async ({ page }) => {
    // Login
    await page.goto('/login');
    await page.fill('[data-testid=email]', 'test@example.com');
    await page.fill('[data-testid=password]', 'password');
    await page.click('[data-testid=login-button]');
    await expect(page).toHaveURL('/dashboard');
  });

  test('should create and run assessment', async ({ page }) => {
    // Navigate to assessments
    await page.click('[data-testid=nav-assessments]');
    await expect(page).toHaveURL('/assessments');

    // Create new assessment
    await page.click('[data-testid=create-assessment]');
    await page.fill('[data-testid=assessment-name]', 'E2E Test Assessment');
    await page.selectOption('[data-testid=aws-account]', 'acc_123');
    await page.click('[data-testid=submit-assessment]');

    // Verify assessment created
    await expect(page.locator('[data-testid=assessment-card]')).toContainText('E2E Test Assessment');

    // Start assessment
    await page.click('[data-testid=start-assessment]');
    await expect(page.locator('[data-testid=assessment-status]')).toContainText('running');
  });
});

// Run E2E tests
npx playwright test
```

## 🗄️ Database Development

### Database Migrations

Use Alembic for database migrations:

```bash
# Create new migration
cd packages/backend
alembic revision --autogenerate -m "Add assessment scheduling"

# Apply migrations
alembic upgrade head

# Rollback migration
alembic downgrade -1

# Check migration status
alembic current
alembic history
```

### Model Development

```python
# src/models/assessment.py
from sqlalchemy import Column, String, DateTime, Enum, Text, Integer, ForeignKey
from sqlalchemy.dialects.postgresql import UUID, JSONB
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
import uuid
import enum

from .base import Base

class AssessmentStatus(enum.Enum):
    PENDING = "pending"
    RUNNING = "running"
    COMPLETED = "completed"
    FAILED = "failed"
    CANCELLED = "cancelled"

class Assessment(Base):
    __tablename__ = "assessments"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    name = Column(String(255), nullable=False)
    description = Column(Text)
    status = Column(Enum(AssessmentStatus), default=AssessmentStatus.PENDING)
    assessment_type = Column(String(50), nullable=False)
    aws_account_id = Column(UUID(as_uuid=True), ForeignKey("aws_accounts.id"))
    
    # Configuration
    scope = Column(JSONB)  # Services, regions, tags to scan
    schedule = Column(JSONB)  # Scheduling configuration
    
    # Execution tracking
    started_at = Column(DateTime(timezone=True))
    completed_at = Column(DateTime(timezone=True))
    progress = Column(Integer, default=0)
    
    # Metadata
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    created_by = Column(UUID(as_uuid=True), ForeignKey("users.id"))
    
    # Relationships
    aws_account = relationship("AwsAccount", back_populates="assessments")
    findings = relationship("Finding", back_populates="assessment", cascade="all, delete-orphan")
    reports = relationship("Report", back_populates="assessment")
    creator = relationship("User", back_populates="assessments")

    def __repr__(self):
        return f"<Assessment(id={self.id}, name='{self.name}', status='{self.status}')>"
```

### Database Queries

```python
# src/services/assessment_service.py
from sqlalchemy.orm import Session, selectinload
from sqlalchemy import and_, or_, desc
from typing import List, Optional

class AssessmentService:
    def __init__(self, db: Session):
        self.db = db
    
    async def get_assessments(
        self,
        user_id: str,
        status: Optional[str] = None,
        aws_account_id: Optional[str] = None,
        limit: int = 20,
        offset: int = 0
    ) -> List[Assessment]:
        """Get assessments with filtering and pagination."""
        query = self.db.query(Assessment).options(
            selectinload(Assessment.aws_account),
            selectinload(Assessment.findings)
        )
        
        # Apply filters
        filters = [Assessment.created_by == user_id]
        
        if status:
            filters.append(Assessment.status == status)
        
        if aws_account_id:
            filters.append(Assessment.aws_account_id == aws_account_id)
        
        query = query.filter(and_(*filters))
        
        # Apply ordering and pagination
        query = query.order_by(desc(Assessment.created_at))
        query = query.offset(offset).limit(limit)
        
        return query.all()
    
    async def get_assessment_with_findings(self, assessment_id: str) -> Optional[Assessment]:
        """Get assessment with all related findings."""
        return self.db.query(Assessment).options(
            selectinload(Assessment.findings),
            selectinload(Assessment.aws_account)
        ).filter(Assessment.id == assessment_id).first()
```

## 🔌 API Development

### FastAPI Best Practices

```python
# src/api/v1/assessments.py
from fastapi import APIRouter, Depends, HTTPException, status, Query
from fastapi.security import HTTPBearer
from typing import List, Optional
from uuid import UUID

from ...dependencies import get_current_user, get_db
from ...schemas.assessment import AssessmentCreate, AssessmentResponse, AssessmentUpdate
from ...services.assessment_service import AssessmentService
from ...models.user import User

router = APIRouter(prefix="/assessments", tags=["assessments"])
security = HTTPBearer()

@router.get("/", response_model=List[AssessmentResponse])
async def list_assessments(
    status: Optional[str] = Query(None, description="Filter by status"),
    aws_account_id: Optional[str] = Query(None, description="Filter by AWS account"),
    limit: int = Query(20, ge=1, le=100, description="Number of items to return"),
    offset: int = Query(0, ge=0, description="Number of items to skip"),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """List user's assessments with optional filtering."""
    service = AssessmentService(db)
    assessments = await service.get_assessments(
        user_id=current_user.id,
        status=status,
        aws_account_id=aws_account_id,
        limit=limit,
        offset=offset
    )
    return assessments

@router.post("/", response_model=AssessmentResponse, status_code=status.HTTP_201_CREATED)
async def create_assessment(
    assessment_data: AssessmentCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Create a new security assessment."""
    service = AssessmentService(db)
    
    try:
        assessment = await service.create_assessment(
            **assessment_data.dict(),
            created_by=current_user.id
        )
        return assessment
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e)
        )

@router.get("/{assessment_id}", response_model=AssessmentResponse)
async def get_assessment(
    assessment_id: UUID,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get assessment details."""
    service = AssessmentService(db)
    assessment = await service.get_by_id(assessment_id)
    
    if not assessment:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Assessment not found"
        )
    
    # Check ownership
    if assessment.created_by != current_user.id and not current_user.is_admin:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not authorized to access this assessment"
        )
    
    return assessment

@router.post("/{assessment_id}/start")
async def start_assessment(
    assessment_id: UUID,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Start a pending assessment."""
    service = AssessmentService(db)
    
    try:
        await service.start_assessment(assessment_id, current_user.id)
        return {"message": "Assessment started successfully"}
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e)
        )
```

### Pydantic Schemas

```python
# src/schemas/assessment.py
from pydantic import BaseModel, Field, validator
from typing import Optional, Dict, Any, List
from datetime import datetime
from enum import Enum

class AssessmentType(str, Enum):
    QUICK = "quick"
    COMPREHENSIVE = "comprehensive"
    COMPLIANCE = "compliance"
    CUSTOM = "custom"

class AssessmentStatus(str, Enum):
    PENDING = "pending"
    RUNNING = "running"
    COMPLETED = "completed"
    FAILED = "failed"
    CANCELLED = "cancelled"

class AssessmentScope(BaseModel):
    services: List[str] = Field(..., description="AWS services to scan")
    regions: List[str] = Field(..., description="AWS regions to scan")
    tags: Optional[Dict[str, str]] = Field(None, description="Resource tags to filter")
    
    @validator('services')
    def validate_services(cls, v):
        valid_services = ['ec2', 's3', 'iam', 'vpc', 'rds', 'lambda', 'cloudtrail']
        invalid = set(v) - set(valid_services)
        if invalid:
            raise ValueError(f"Invalid services: {invalid}")
        return v

class AssessmentCreate(BaseModel):
    name: str = Field(..., min_length=1, max_length=255)
    description: Optional[str] = Field(None, max_length=1000)
    assessment_type: AssessmentType
    aws_account_id: str
    scope: AssessmentScope
    
    class Config:
        schema_extra = {
            "example": {
                "name": "Production Security Assessment",
                "description": "Quarterly security review",
                "assessment_type": "comprehensive",
                "aws_account_id": "acc_123456789",
                "scope": {
                    "services": ["s3", "ec2", "iam"],
                    "regions": ["us-east-1", "us-west-2"],
                    "tags": {"Environment": "production"}
                }
            }
        }

class AssessmentResponse(BaseModel):
    id: str
    name: str
    description: Optional[str]
    status: AssessmentStatus
    assessment_type: AssessmentType
    aws_account_id: str
    progress: int
    findings_count: Optional[Dict[str, int]]
    started_at: Optional[datetime]
    completed_at: Optional[datetime]
    created_at: datetime
    
    class Config:
        orm_mode = True
```

## 🎨 Frontend Development

### Component Structure

```typescript
// src/components/assessments/AssessmentCard.tsx
import React, { useState, useCallback } from 'react';
import { Card, Button, Badge, Progress, Tooltip } from '../common';
import { Assessment, AssessmentStatus } from '../../types';
import { formatDate, formatDuration } from '../../utils';
import { useAssessmentActions } from '../../hooks';

interface AssessmentCardProps {
  assessment: Assessment;
  onView?: (id: string) => void;
  onEdit?: (id: string) => void;
  onDelete?: (id: string) => void;
}

export const AssessmentCard: React.FC<AssessmentCardProps> = ({
  assessment,
  onView,
  onEdit,
  onDelete
}) => {
  const [isLoading, setIsLoading] = useState(false);
  const { startAssessment, stopAssessment } = useAssessmentActions();

  const handleStart = useCallback(async () => {
    setIsLoading(true);
    try {
      await startAssessment(assessment.id);
    } finally {
      setIsLoading(false);
    }
  }, [assessment.id, startAssessment]);

  const handleStop = useCallback(async () => {
    setIsLoading(true);
    try {
      await stopAssessment(assessment.id);
    } finally {
      setIsLoading(false);
    }
  }, [assessment.id, stopAssessment]);

  const getStatusColor = (status: AssessmentStatus): string => {
    const colors = {
      pending: 'gray',
      running: 'blue',
      completed: 'green',
      failed: 'red',
      cancelled: 'orange'
    };
    return colors[status] || 'gray';
  };

  const canStart = assessment.status === 'pending';
  const canStop = assessment.status === 'running';
  const isRunning = assessment.status === 'running';

  return (
    <Card className="assessment-card" data-testid="assessment-card">
      <div className="flex justify-between items-start mb-4">
        <div>
          <h3 className="text-lg font-semibold text-gray-900">
            {assessment.name}
          </h3>
          {assessment.description && (
            <p className="text-sm text-gray-600 mt-1">
              {assessment.description}
            </p>
          )}
        </div>
        <Badge color={getStatusColor(assessment.status)} data-testid="assessment-status">
          {assessment.status}
        </Badge>
      </div>

      {isRunning && (
        <div className="mb-4">
          <div className="flex justify-between text-sm text-gray-600 mb-1">
            <span>Progress</span>
            <span>{assessment.progress}%</span>
          </div>
          <Progress value={assessment.progress} />
        </div>
      )}

      <div className="grid grid-cols-2 gap-4 mb-4 text-sm">
        <div>
          <span className="text-gray-500">Type:</span>
          <span className="ml-2 font-medium">{assessment.assessmentType}</span>
        </div>
        <div>
          <span className="text-gray-500">Created:</span>
          <span className="ml-2">{formatDate(assessment.createdAt)}</span>
        </div>
        {assessment.startedAt && (
          <div>
            <span className="text-gray-500">Started:</span>
            <span className="ml-2">{formatDate(assessment.startedAt)}</span>
          </div>
        )}
        {assessment.completedAt && (
          <div>
            <span className="text-gray-500">Duration:</span>
            <span className="ml-2">
              {formatDuration(assessment.startedAt!, assessment.completedAt)}
            </span>
          </div>
        )}
      </div>

      {assessment.findingsCount && (
        <div className="mb-4">
          <div className="text-sm text-gray-500 mb-2">Findings:</div>
          <div className="flex space-x-4 text-sm">
            <span className="text-red-600">
              Critical: {assessment.findingsCount.critical || 0}
            </span>
            <span className="text-orange-600">
              High: {assessment.findingsCount.high || 0}
            </span>
            <span className="text-yellow-600">
              Medium: {assessment.findingsCount.medium || 0}
            </span>
            <span className="text-blue-600">
              Low: {assessment.findingsCount.low || 0}
            </span>
          </div>
        </div>
      )}

      <div className="flex space-x-2">
        {onView && (
          <Button
            variant="outline"
            size="sm"
            onClick={() => onView(assessment.id)}
          >
            View
          </Button>
        )}
        
        {canStart && (
          <Button
            variant="primary"
            size="sm"
            onClick={handleStart}
            loading={isLoading}
            data-testid="start-assessment"
          >
            Start
          </Button>
        )}
        
        {canStop && (
          <Button
            variant="secondary"
            size="sm"
            onClick={handleStop}
            loading={isLoading}
          >
            Stop
          </Button>
        )}
        
        {onEdit && assessment.status === 'pending' && (
          <Button
            variant="outline"
            size="sm"
            onClick={() => onEdit(assessment.id)}
          >
            Edit
          </Button>
        )}
        
        {onDelete && (
          <Tooltip content="Delete assessment">
            <Button
              variant="danger"
              size="sm"
              onClick={() => onDelete(assessment.id)}
            >
              Delete
            </Button>
          </Tooltip>
        )}
      </div>
    </Card>
  );
};
```

### Custom Hooks

```typescript
// src/hooks/useAssessmentActions.ts
import { useCallback } from 'react';
import { useDispatch } from 'react-redux';
import { toast } from 'react-hot-toast';
import { assessmentService } from '../services';
import { 
  startAssessmentAction, 
  stopAssessmentAction,
  deleteAssessmentAction 
} from '../store/slices/assessmentsSlice';

export const useAssessmentActions = () => {
  const dispatch = useDispatch();

  const startAssessment = useCallback(async (assessmentId: string) => {
    try {
      await assessmentService.start(assessmentId);
      dispatch(startAssessmentAction(assessmentId));
      toast.success('Assessment started successfully');
    } catch (error) {
      toast.error('Failed to start assessment');
      throw error;
    }
  }, [dispatch]);

  const stopAssessment = useCallback(async (assessmentId: string) => {
    try {
      await assessmentService.stop(assessmentId);
      dispatch(stopAssessmentAction(assessmentId));
      toast.success('Assessment stopped');
    } catch (error) {
      toast.error('Failed to stop assessment');
      throw error;
    }
  }, [dispatch]);

  const deleteAssessment = useCallback(async (assessmentId: string) => {
    if (!window.confirm('Are you sure you want to delete this assessment?')) {
      return;
    }

    try {
      await assessmentService.delete(assessmentId);
      dispatch(deleteAssessmentAction(assessmentId));
      toast.success('Assessment deleted');
    } catch (error) {
      toast.error('Failed to delete assessment');
      throw error;
    }
  }, [dispatch]);

  return {
    startAssessment,
    stopAssessment,
    deleteAssessment
  };
};
```

### State Management

```typescript
// src/store/slices/assessmentsSlice.ts
import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { Assessment } from '../../types';
import { assessmentService } from '../../services';

interface AssessmentsState {
  items: Assessment[];
  loading: boolean;
  error: string | null;
  selectedAssessment: Assessment | null;
}

const initialState: AssessmentsState = {
  items: [],
  loading: false,
  error: null,
  selectedAssessment: null
};

// Async thunks
export const fetchAssessments = createAsyncThunk(
  'assessments/fetchAll',
  async (params: { status?: string; limit?: number; offset?: number } = {}) => {
    return await assessmentService.getAll(params);
  }
);

export const createAssessment = createAsyncThunk(
  'assessments/create',
  async (assessmentData: CreateAssessmentData) => {
    return await assessmentService.create(assessmentData);
  }
);

export const fetchAssessmentById = createAsyncThunk(
  'assessments/fetchById',
  async (assessmentId: string) => {
    return await assessmentService.getById(assessmentId);
  }
);

// Slice
const assessmentsSlice = createSlice({
  name: 'assessments',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    setSelectedAssessment: (state, action: PayloadAction<Assessment | null>) => {
      state.selectedAssessment = action.payload;
    },
    startAssessmentAction: (state, action: PayloadAction<string>) => {
      const assessment = state.items.find(item => item.id === action.payload);
      if (assessment) {
        assessment.status = 'running';
        assessment.startedAt = new Date().toISOString();
      }
    },
    stopAssessmentAction: (state, action: PayloadAction<string>) => {
      const assessment = state.items.find(item => item.id === action.payload);
      if (assessment) {
        assessment.status = 'cancelled';
      }
    },
    updateAssessmentProgress: (state, action: PayloadAction<{id: string; progress: number}>) => {
      const assessment = state.items.find(item => item.id === action.payload.id);
      if (assessment) {
        assessment.progress = action.payload.progress;
      }
    },
    deleteAssessmentAction: (state, action: PayloadAction<string>) => {
      state.items = state.items.filter(item => item.id !== action.payload);
    }
  },
  extraReducers: (builder) => {
    builder
      // Fetch assessments
      .addCase(fetchAssessments.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchAssessments.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload;
      })
      .addCase(fetchAssessments.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Failed to fetch assessments';
      })
      // Create assessment
      .addCase(createAssessment.fulfilled, (state, action) => {
        state.items.unshift(action.payload);
      })
      // Fetch assessment by ID
      .addCase(fetchAssessmentById.fulfilled, (state, action) => {
        state.selectedAssessment = action.payload;
      });
  }
});

export const {
  clearError,
  setSelectedAssessment,
  startAssessmentAction,
  stopAssessmentAction,
  updateAssessmentProgress,
  deleteAssessmentAction
} = assessmentsSlice.actions;

export default assessmentsSlice.reducer;

// Selectors
export const selectAssessments = (state: RootState) => state.assessments.items;
export const selectAssessmentsLoading = (state: RootState) => state.assessments.loading;
export const selectAssessmentsError = (state: RootState) => state.assessments.error;
export const selectSelectedAssessment = (state: RootState) => state.assessments.selectedAssessment;
```

## 🔒 Security Considerations

### Authentication & Authorization

```python
# src/security/auth.py
from datetime import datetime, timedelta
from typing import Optional
from jose import JWTError, jwt
from passlib.context import CryptContext
from fastapi import HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials

from ..core.config import settings
from ..models.user import User

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
security = HTTPBearer()

def verify_password(plain_password: str, hashed_password: str) -> bool:
    """Verify a password against its hash."""
    return pwd_context.verify(plain_password, hashed_password)

def get_password_hash(password: str) -> str:
    """Hash a password."""
    return pwd_context.hash(password)

def create_access_token(data: dict, expires_delta: Optional[timedelta] = None):
    """Create a JWT access token."""
    to_encode = data.copy()
    if expires_delta:
        expire = datetime.utcnow() + expires_delta
    else:
        expire = datetime.utcnow() + timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, settings.SECRET_KEY, algorithm=settings.ALGORITHM)
    return encoded_jwt

def verify_token(credentials: HTTPAuthorizationCredentials) -> dict:
    """Verify and decode a JWT token."""
    try:
        payload = jwt.decode(
            credentials.credentials, 
            settings.SECRET_KEY, 
            algorithms=[settings.ALGORITHM]
        )
        user_id: str = payload.get("sub")
        if user_id is None:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid authentication credentials",
                headers={"WWW-Authenticate": "Bearer"},
            )
        return payload
    except JWTError:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid authentication credentials",
            headers={"WWW-Authenticate": "Bearer"},
        )
```

### Input Validation

```python
# src/schemas/base.py
from pydantic import BaseModel, validator
import re

class BaseSchema(BaseModel):
    @validator('*', pre=True)
    def strip_strings(cls, v):
        """Strip whitespace from string fields."""
        if isinstance(v, str):
            return v.strip()
        return v

class SecureStringField(str):
    """String field with security validations."""
    
    @classmethod
    def __get_validators__(cls):
        yield cls.validate
    
    @classmethod
    def validate(cls, v):
        if not isinstance(v, str):
            raise TypeError('string required')
        
        # Check for potential XSS
        if re.search(r'<script|javascript:|on\w+\s*=', v, re.IGNORECASE):
            raise ValueError('Potentially malicious content detected')
        
        # Check for SQL injection patterns
        if re.search(r'(\b(SELECT|INSERT|UPDATE|DELETE|DROP|CREATE|ALTER)\b)', v, re.IGNORECASE):
            raise ValueError('SQL keywords not allowed')
        
        return v
```

### Rate Limiting

```python
# src/middleware/rate_limit.py
from fastapi import Request, HTTPException, status
from fastapi.responses import JSONResponse
import time
import redis
from typing import Dict, Any

class RateLimiter:
    def __init__(self, redis_client: redis.Redis):
        self.redis = redis_client
    
    async def check_rate_limit(
        self, 
        request: Request, 
        key: str, 
        limit: int, 
        window: int
    ) -> bool:
        """Check if request is within rate limit."""
        current_time = int(time.time())
        window_start = current_time - window
        
        # Clean old entries
        self.redis.zremrangebyscore(key, 0, window_start)
        
        # Count current requests
        current_requests = self.redis.zcard(key)
        
        if current_requests >= limit:
            return False
        
        # Add current request
        self.redis.zadd(key, {str(current_time): current_time})
        self.redis.expire(key, window)
        
        return True

# Usage in FastAPI
from fastapi import Depends

async def rate_limit_dependency(request: Request):
    """Rate limiting dependency."""
    rate_limiter = RateLimiter(redis_client)
    
    # Use IP address as key
    client_ip = request.client.host
    key = f"rate_limit:{client_ip}"
    
    if not await rate_limiter.check_rate_limit(request, key, limit=100, window=3600):
        raise HTTPException(
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            detail="Rate limit exceeded"
        )
```

## ⚡ Performance Guidelines

### Database Optimization

```python
# Efficient queries with proper indexing
from sqlalchemy import Index

class Assessment(Base):
    __tablename__ = "assessments"
    
    # ... columns ...
    
    # Add indexes for common queries
    __table_args__ = (
        Index('ix_assessments_status_created_at', 'status', 'created_at'),
        Index('ix_assessments_aws_account_status', 'aws_account_id', 'status'),
        Index('ix_assessments_created_by_created_at', 'created_by', 'created_at'),
    )

# Use select loading to avoid N+1 queries
from sqlalchemy.orm import selectinload

def get_assessments_with_findings():
    return session.query(Assessment).options(
        selectinload(Assessment.findings),
        selectinload(Assessment.aws_account)
    ).all()

# Use pagination for large datasets
def get_assessments_paginated(page: int = 1, per_page: int = 20):
    offset = (page - 1) * per_page
    return session.query(Assessment).offset(offset).limit(per_page).all()
```

### Caching

```python
# src/utils/cache.py
import redis
import json
from functools import wraps
from typing import Any, Optional

redis_client = redis.Redis(host='localhost', port=6379, db=0)

def cache_result(expiration: int = 3600):
    """Decorator to cache function results."""
    def decorator(func):
        @wraps(func)
        async def wrapper(*args, **kwargs):
            # Create cache key
            cache_key = f"{func.__name__}:{hash(str(args) + str(kwargs))}"
            
            # Try to get from cache
            cached_result = redis_client.get(cache_key)
            if cached_result:
                return json.loads(cached_result)
            
            # Execute function and cache result
            result = await func(*args, **kwargs)
            redis_client.setex(
                cache_key, 
                expiration, 
                json.dumps(result, default=str)
            )
            
            return result
        return wrapper
    return decorator

# Usage
@cache_result(expiration=1800)  # Cache for 30 minutes
async def get_dashboard_metrics(user_id: str):
    # Expensive database queries here
    pass
```

### Frontend Performance

```typescript
// Use React.memo for expensive components
import React, { memo } from 'react';

interface ExpensiveComponentProps {
  data: ComplexData[];
  onUpdate: (id: string) => void;
}

export const ExpensiveComponent = memo<ExpensiveComponentProps>(({ data, onUpdate }) => {
  // Expensive rendering logic
  return (
    <div>
      {data.map(item => (
        <ComplexItem key={item.id} item={item} onUpdate={onUpdate} />
      ))}
    </div>
  );
}, (prevProps, nextProps) => {
  // Custom comparison function
  return prevProps.data.length === nextProps.data.length &&
         prevProps.data.every((item, index) => item.id === nextProps.data[index].id);
});

// Use useMemo for expensive calculations
const ExpensiveCalculation: React.FC<{data: number[]}> = ({ data }) => {
  const expensiveValue = useMemo(() => {
    return data.reduce((acc, val) => acc + Math.pow(val, 2), 0);
  }, [data]);

  return <div>Result: {expensiveValue}</div>;
};

// Use useCallback for event handlers
const ComponentWithCallbacks: React.FC = () => {
  const [items, setItems] = useState<Item[]>([]);

  const handleItemUpdate = useCallback((id: string, updates: Partial<Item>) => {
    setItems(prev => prev.map(item => 
      item.id === id ? { ...item, ...updates } : item
    ));
  }, []);

  return (
    <div>
      {items.map(item => (
        <ItemComponent 
          key={item.id} 
          item={item} 
          onUpdate={handleItemUpdate} 
        />
      ))}
    </div>
  );
};
```

## 🐛 Debugging

### Backend Debugging

```python
# src/utils/logger.py
import logging
import sys
from datetime import datetime

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s',
    handlers=[
        logging.FileHandler('app.log'),
        logging.StreamHandler(sys.stdout)
    ]
)

logger = logging.getLogger(__name__)

# Usage in services
class AssessmentService:
    def __init__(self, db: Session):
        self.db = db
        self.logger = logging.getLogger(f"{__name__}.{self.__class__.__name__}")
    
    async def create_assessment(self, **kwargs):
        self.logger.info(f"Creating assessment with data: {kwargs}")
        
        try:
            # Business logic here
            assessment = Assessment(**kwargs)
            self.db.add(assessment)
            self.db.commit()
            
            self.logger.info(f"Assessment created successfully: {assessment.id}")
            return assessment
            
        except Exception as e:
            self.logger.error(f"Failed to create assessment: {str(e)}", exc_info=True)
            self.db.rollback()
            raise

# Debug middleware
from fastapi import Request
import time

@app.middleware("http")
async def debug_middleware(request: Request, call_next):
    start_time = time.time()
    
    logger.info(f"Request: {request.method} {request.url}")
    
    response = await call_next(request)
    
    process_time = time.time() - start_time
    logger.info(f"Response: {response.status_code} - {process_time:.4f}s")
    
    return response
```

### Frontend Debugging

```typescript
// src/utils/debug.ts
export const debug = {
  log: (message: string, data?: any) => {
    if (process.env.NODE_ENV === 'development') {
      console.log(`[DEBUG] ${message}`, data);
    }
  },
  
  error: (message: string, error?: any) => {
    console.error(`[ERROR] ${message}`, error);
  },
  
  performance: (label: string, fn: () => any) => {
    if (process.env.NODE_ENV === 'development') {
      console.time(label);
      const result = fn();
      console.timeEnd(label);
      return result;
    }
    return fn();
  }
};

// Redux debugging
import { configureStore } from '@reduxjs/toolkit';

export const store = configureStore({
  reducer: rootReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: ['persist/PERSIST']
      }
    }).concat(
      // Add redux-logger in development
      process.env.NODE_ENV === 'development' ? [logger] : []
    ),
  devTools: process.env.NODE_ENV === 'development'
});

// Error boundary
import React, { Component, ErrorInfo, ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error?: Error;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Uncaught error:', error, errorInfo);
    
    // Send to error reporting service
    if (process.env.NODE_ENV === 'production') {
      // Sentry.captureException(error);
    }
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="error-boundary">
          <h2>Something went wrong.</h2>
          {process.env.NODE_ENV === 'development' && (
            <details>
              <summary>Error details</summary>
              <pre>{this.state.error?.stack}</pre>
            </details>
          )}
        </div>
      );
    }

    return this.props.children;
  }
}
```

## 🤝 Contributing

### Pull Request Process

1. **Fork and clone** the repository
2. **Create a feature branch** from `develop`
3. **Make your changes** following coding standards
4. **Add tests** for new functionality
5. **Update documentation** if needed
6. **Run the test suite** and ensure all tests pass
7. **Submit a pull request** with a clear description

### Code Review Guidelines

- **Code Quality**: Follow established coding standards
- **Testing**: Ensure adequate test coverage
- **Documentation**: Update relevant documentation
- **Performance**: Consider performance implications
- **Security**: Review for security vulnerabilities
- **Backwards Compatibility**: Avoid breaking changes

### Development Scripts

```bash
# Install dependencies
npm install

# Start development environment
npm run dev

# Run tests
npm test
npm run test:watch
npm run test:coverage

# Linting and formatting
npm run lint
npm run lint:fix
npm run format

# Type checking
npm run type-check

# Build for production
npm run build

# Database operations
npm run db:migrate
npm run db:seed
npm run db:reset

# Docker operations
npm run docker:build
npm run docker:up
npm run docker:down
```

---

**Happy Coding!** 🚀

For questions or support, please check the [GitHub Issues](https://github.com/your-org/aws-gamechange/issues) or contact the development team.

**Last Updated**: December 2024  
**Version**: 1.0.0