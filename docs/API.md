# API Documentation

Complete API documentation for the AWS GameChange Security Assessment Platform.

## 📋 Table of Contents

- [Overview](#overview)
- [Authentication](#authentication)
- [Base URL and Versioning](#base-url-and-versioning)
- [Request/Response Format](#requestresponse-format)
- [Error Handling](#error-handling)
- [Rate Limiting](#rate-limiting)
- [Endpoints](#endpoints)
- [WebSocket API](#websocket-api)
- [SDK and Client Libraries](#sdk-and-client-libraries)
- [Examples](#examples)

## 🌟 Overview

The AWS GameChange API is a RESTful API that provides programmatic access to security assessment functionality. The API supports JSON request/response format and uses JWT tokens for authentication.

### Key Features

- **RESTful Design**: Standard HTTP methods and status codes
- **JSON API**: Consistent JSON request/response format
- **JWT Authentication**: Secure token-based authentication
- **Rate Limiting**: Built-in rate limiting and throttling
- **Real-time Updates**: WebSocket support for live updates
- **Comprehensive**: Full CRUD operations for all resources
- **Documented**: OpenAPI 3.0 specification with interactive docs

## 🔐 Authentication

### JWT Token Authentication

All API endpoints require authentication using JWT (JSON Web Tokens). Include the token in the `Authorization` header:

```http
Authorization: Bearer <your-jwt-token>
```

### Login Endpoint

**POST** `/auth/login`

Authenticate user and receive JWT token.

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "your-password"
}
```

**Response:**
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "refresh_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "token_type": "bearer",
  "expires_in": 3600,
  "user": {
    "id": "123e4567-e89b-12d3-a456-426614174000",
    "email": "user@example.com",
    "name": "John Doe",
    "role": "admin"
  }
}
```

### Token Refresh

**POST** `/auth/refresh`

Refresh an expired access token using a refresh token.

**Request Body:**
```json
{
  "refresh_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**Response:**
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "token_type": "bearer",
  "expires_in": 3600
}
```

### Logout

**POST** `/auth/logout`

Invalidate the current JWT token.

**Headers:**
```http
Authorization: Bearer <your-jwt-token>
```

**Response:**
```json
{
  "message": "Successfully logged out"
}
```

## 🌐 Base URL and Versioning

### Base URLs

- **Development**: `http://localhost:8000`
- **Staging**: `https://api-staging.aws-gamechange.com`
- **Production**: `https://api.aws-gamechange.com`

### API Versioning

The API uses URL path versioning:

```
https://api.aws-gamechange.com/v1/
```

Current version: **v1**

## 📝 Request/Response Format

### Request Format

- **Content-Type**: `application/json`
- **Accept**: `application/json`
- **Authorization**: `Bearer <jwt-token>`

### Response Format

All responses follow a consistent JSON structure:

**Success Response:**
```json
{
  "success": true,
  "data": {
    // Response data
  },
  "meta": {
    "timestamp": "2024-01-15T10:30:00Z",
    "request_id": "req_123456789"
  }
}
```

**Error Response:**
```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Invalid input data",
    "details": {
      "field": "email",
      "issue": "Invalid email format"
    }
  },
  "meta": {
    "timestamp": "2024-01-15T10:30:00Z",
    "request_id": "req_123456789"
  }
}
```

### Pagination

List endpoints support pagination:

**Request:**
```http
GET /api/v1/assessments?page=1&limit=20&sort=created_at&order=desc
```

**Response:**
```json
{
  "success": true,
  "data": [
    // Array of items
  ],
  "meta": {
    "pagination": {
      "page": 1,
      "limit": 20,
      "total": 150,
      "pages": 8,
      "has_next": true,
      "has_prev": false
    }
  }
}
```

## ❌ Error Handling

### HTTP Status Codes

| Code | Description |
|------|-------------|
| 200 | OK - Request successful |
| 201 | Created - Resource created successfully |
| 204 | No Content - Request successful, no content returned |
| 400 | Bad Request - Invalid request data |
| 401 | Unauthorized - Authentication required |
| 403 | Forbidden - Insufficient permissions |
| 404 | Not Found - Resource not found |
| 409 | Conflict - Resource already exists |
| 422 | Unprocessable Entity - Validation error |
| 429 | Too Many Requests - Rate limit exceeded |
| 500 | Internal Server Error - Server error |

### Error Codes

| Code | Description |
|------|-------------|
| `VALIDATION_ERROR` | Request validation failed |
| `AUTHENTICATION_ERROR` | Authentication failed |
| `AUTHORIZATION_ERROR` | Insufficient permissions |
| `RESOURCE_NOT_FOUND` | Requested resource not found |
| `RESOURCE_CONFLICT` | Resource already exists |
| `RATE_LIMIT_EXCEEDED` | Too many requests |
| `INTERNAL_ERROR` | Internal server error |
| `AWS_ERROR` | AWS service error |
| `DATABASE_ERROR` | Database operation error |

## 🚦 Rate Limiting

### Rate Limits

- **Authenticated users**: 1000 requests per hour
- **Premium users**: 5000 requests per hour
- **Unauthenticated**: 100 requests per hour

### Rate Limit Headers

```http
X-RateLimit-Limit: 1000
X-RateLimit-Remaining: 999
X-RateLimit-Reset: 1642248000
X-RateLimit-Window: 3600
```

### Rate Limit Exceeded Response

```json
{
  "success": false,
  "error": {
    "code": "RATE_LIMIT_EXCEEDED",
    "message": "Rate limit exceeded. Try again in 3600 seconds.",
    "details": {
      "limit": 1000,
      "window": 3600,
      "reset_at": "2024-01-15T11:00:00Z"
    }
  }
}
```

## 🔗 Endpoints

### Health Check

**GET** `/health`

Check API health status.

**Response:**
```json
{
  "status": "healthy",
  "timestamp": "2024-01-15T10:30:00Z",
  "version": "1.0.0",
  "services": {
    "database": "healthy",
    "redis": "healthy",
    "rabbitmq": "healthy"
  }
}
```

### User Management

#### Get Current User

**GET** `/api/v1/users/me`

Get current authenticated user information.

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "123e4567-e89b-12d3-a456-426614174000",
    "email": "user@example.com",
    "name": "John Doe",
    "role": "admin",
    "created_at": "2024-01-01T00:00:00Z",
    "last_login": "2024-01-15T10:00:00Z",
    "preferences": {
      "theme": "dark",
      "notifications": true
    }
  }
}
```

#### Update User Profile

**PUT** `/api/v1/users/me`

Update current user profile.

**Request Body:**
```json
{
  "name": "John Smith",
  "preferences": {
    "theme": "light",
    "notifications": false
  }
}
```

#### List Users (Admin Only)

**GET** `/api/v1/users`

List all users (admin only).

**Query Parameters:**
- `page` (int): Page number (default: 1)
- `limit` (int): Items per page (default: 20, max: 100)
- `search` (string): Search by name or email
- `role` (string): Filter by role
- `sort` (string): Sort field (default: created_at)
- `order` (string): Sort order (asc/desc, default: desc)

### AWS Account Management

#### List AWS Accounts

**GET** `/api/v1/aws-accounts`

List configured AWS accounts.

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": "acc_123456789",
      "name": "Production Account",
      "account_id": "123456789012",
      "region": "us-east-1",
      "status": "active",
      "last_scan": "2024-01-15T09:00:00Z",
      "created_at": "2024-01-01T00:00:00Z"
    }
  ]
}
```

#### Add AWS Account

**POST** `/api/v1/aws-accounts`

Add a new AWS account for scanning.

**Request Body:**
```json
{
  "name": "Development Account",
  "account_id": "123456789013",
  "region": "us-west-2",
  "access_key_id": "AKIAIOSFODNN7EXAMPLE",
  "secret_access_key": "wJalrXUtnFEMI/K7MDENG/bPxRfiCYEXAMPLEKEY",
  "role_arn": "arn:aws:iam::123456789013:role/GameChangeRole"
}
```

#### Update AWS Account

**PUT** `/api/v1/aws-accounts/{account_id}`

Update AWS account configuration.

#### Delete AWS Account

**DELETE** `/api/v1/aws-accounts/{account_id}`

Remove AWS account from scanning.

### Security Assessments

#### List Assessments

**GET** `/api/v1/assessments`

List security assessments.

**Query Parameters:**
- `page` (int): Page number
- `limit` (int): Items per page
- `status` (string): Filter by status (pending, running, completed, failed)
- `account_id` (string): Filter by AWS account
- `assessment_type` (string): Filter by assessment type
- `date_from` (string): Filter by date range (ISO 8601)
- `date_to` (string): Filter by date range (ISO 8601)

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": "assess_123456789",
      "name": "Production Security Assessment",
      "description": "Comprehensive security assessment for production environment",
      "status": "completed",
      "assessment_type": "comprehensive",
      "aws_account_id": "acc_123456789",
      "progress": 100,
      "findings_count": {
        "critical": 2,
        "high": 5,
        "medium": 12,
        "low": 8,
        "info": 15
      },
      "started_at": "2024-01-15T08:00:00Z",
      "completed_at": "2024-01-15T09:30:00Z",
      "created_at": "2024-01-15T07:55:00Z"
    }
  ]
}
```

#### Create Assessment

**POST** `/api/v1/assessments`

Create a new security assessment.

**Request Body:**
```json
{
  "name": "Q1 Security Assessment",
  "description": "Quarterly security assessment for all environments",
  "assessment_type": "comprehensive",
  "aws_account_id": "acc_123456789",
  "scope": {
    "services": ["ec2", "s3", "iam", "vpc"],
    "regions": ["us-east-1", "us-west-2"],
    "tags": {
      "Environment": "production"
    }
  },
  "schedule": {
    "run_immediately": true
  }
}
```

#### Get Assessment Details

**GET** `/api/v1/assessments/{assessment_id}`

Get detailed assessment information.

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "assess_123456789",
    "name": "Production Security Assessment",
    "description": "Comprehensive security assessment",
    "status": "completed",
    "assessment_type": "comprehensive",
    "aws_account": {
      "id": "acc_123456789",
      "name": "Production Account",
      "account_id": "123456789012"
    },
    "scope": {
      "services": ["ec2", "s3", "iam", "vpc"],
      "regions": ["us-east-1", "us-west-2"],
      "resources_scanned": 1247
    },
    "findings_summary": {
      "total": 42,
      "by_severity": {
        "critical": 2,
        "high": 5,
        "medium": 12,
        "low": 8,
        "info": 15
      },
      "by_category": {
        "security": 25,
        "compliance": 10,
        "cost": 7
      }
    },
    "execution": {
      "started_at": "2024-01-15T08:00:00Z",
      "completed_at": "2024-01-15T09:30:00Z",
      "duration": 5400,
      "progress": 100
    },
    "created_at": "2024-01-15T07:55:00Z",
    "updated_at": "2024-01-15T09:30:00Z"
  }
}
```

#### Start Assessment

**POST** `/api/v1/assessments/{assessment_id}/start`

Start a pending assessment.

#### Stop Assessment

**POST** `/api/v1/assessments/{assessment_id}/stop`

Stop a running assessment.

#### Delete Assessment

**DELETE** `/api/v1/assessments/{assessment_id}`

Delete an assessment and its findings.

### Security Findings

#### List Findings

**GET** `/api/v1/findings`

List security findings.

**Query Parameters:**
- `page` (int): Page number
- `limit` (int): Items per page
- `assessment_id` (string): Filter by assessment
- `severity` (string): Filter by severity (critical, high, medium, low, info)
- `status` (string): Filter by status (open, resolved, suppressed)
- `category` (string): Filter by category
- `service` (string): Filter by AWS service
- `region` (string): Filter by AWS region
- `search` (string): Search in title and description

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": "finding_123456789",
      "title": "S3 Bucket with Public Read Access",
      "description": "S3 bucket allows public read access which may expose sensitive data",
      "severity": "high",
      "status": "open",
      "category": "security",
      "aws_service": "s3",
      "region": "us-east-1",
      "resource_id": "my-public-bucket",
      "resource_arn": "arn:aws:s3:::my-public-bucket",
      "assessment_id": "assess_123456789",
      "rule_id": "S3_BUCKET_PUBLIC_READ",
      "compliance_frameworks": ["SOC2", "PCI-DSS"],
      "risk_score": 8.5,
      "first_seen": "2024-01-15T09:15:00Z",
      "last_seen": "2024-01-15T09:15:00Z",
      "created_at": "2024-01-15T09:15:00Z"
    }
  ]
}
```

#### Get Finding Details

**GET** `/api/v1/findings/{finding_id}`

Get detailed finding information.

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "finding_123456789",
    "title": "S3 Bucket with Public Read Access",
    "description": "S3 bucket allows public read access which may expose sensitive data",
    "severity": "high",
    "status": "open",
    "category": "security",
    "aws_service": "s3",
    "region": "us-east-1",
    "resource": {
      "id": "my-public-bucket",
      "arn": "arn:aws:s3:::my-public-bucket",
      "type": "AWS::S3::Bucket",
      "tags": {
        "Environment": "production",
        "Owner": "data-team"
      }
    },
    "assessment": {
      "id": "assess_123456789",
      "name": "Production Security Assessment"
    },
    "rule": {
      "id": "S3_BUCKET_PUBLIC_READ",
      "name": "S3 Bucket Public Read Access",
      "description": "Checks for S3 buckets with public read access"
    },
    "evidence": {
      "bucket_policy": {
        "Version": "2012-10-17",
        "Statement": [
          {
            "Effect": "Allow",
            "Principal": "*",
            "Action": "s3:GetObject",
            "Resource": "arn:aws:s3:::my-public-bucket/*"
          }
        ]
      }
    },
    "remediation": {
      "description": "Remove public read access from the S3 bucket",
      "steps": [
        "Navigate to S3 console",
        "Select the bucket",
        "Go to Permissions tab",
        "Edit bucket policy to remove public access"
      ],
      "automation": {
        "available": true,
        "script": "aws s3api delete-bucket-policy --bucket my-public-bucket"
      }
    },
    "compliance_frameworks": ["SOC2", "PCI-DSS"],
    "risk_score": 8.5,
    "impact": "High - Potential data exposure",
    "likelihood": "Medium - Common misconfiguration",
    "first_seen": "2024-01-15T09:15:00Z",
    "last_seen": "2024-01-15T09:15:00Z",
    "created_at": "2024-01-15T09:15:00Z",
    "updated_at": "2024-01-15T09:15:00Z"
  }
}
```

#### Update Finding Status

**PUT** `/api/v1/findings/{finding_id}/status`

Update finding status (resolve, suppress, reopen).

**Request Body:**
```json
{
  "status": "resolved",
  "reason": "Fixed by removing public access policy",
  "notes": "Bucket policy updated to remove public read access"
}
```

#### Bulk Update Findings

**PUT** `/api/v1/findings/bulk`

Update multiple findings at once.

**Request Body:**
```json
{
  "finding_ids": ["finding_123", "finding_456", "finding_789"],
  "action": "suppress",
  "reason": "False positive - internal testing buckets",
  "notes": "These buckets are used for internal testing only"
}
```

### Reports

#### List Reports

**GET** `/api/v1/reports`

List generated reports.

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": "report_123456789",
      "name": "Q1 2024 Security Report",
      "type": "executive_summary",
      "format": "pdf",
      "status": "completed",
      "assessment_id": "assess_123456789",
      "file_size": 2048576,
      "download_url": "/api/v1/reports/report_123456789/download",
      "created_at": "2024-01-15T10:00:00Z",
      "expires_at": "2024-02-15T10:00:00Z"
    }
  ]
}
```

#### Generate Report

**POST** `/api/v1/reports`

Generate a new report.

**Request Body:**
```json
{
  "name": "Monthly Security Report",
  "type": "detailed",
  "format": "pdf",
  "assessment_id": "assess_123456789",
  "filters": {
    "severity": ["critical", "high"],
    "status": ["open"],
    "categories": ["security", "compliance"]
  },
  "template": "standard",
  "include_remediation": true
}
```

#### Download Report

**GET** `/api/v1/reports/{report_id}/download`

Download generated report file.

### Analytics

#### Dashboard Metrics

**GET** `/api/v1/analytics/dashboard`

Get dashboard metrics and KPIs.

**Response:**
```json
{
  "success": true,
  "data": {
    "summary": {
      "total_assessments": 25,
      "active_findings": 156,
      "resolved_findings": 89,
      "aws_accounts": 5,
      "last_scan": "2024-01-15T09:30:00Z"
    },
    "findings_by_severity": {
      "critical": 8,
      "high": 23,
      "medium": 67,
      "low": 45,
      "info": 13
    },
    "findings_by_service": {
      "s3": 45,
      "ec2": 38,
      "iam": 32,
      "vpc": 25,
      "rds": 16
    },
    "trends": {
      "findings_over_time": [
        {"date": "2024-01-01", "count": 120},
        {"date": "2024-01-08", "count": 135},
        {"date": "2024-01-15", "count": 156}
      ],
      "resolution_rate": 0.36
    },
    "compliance": {
      "soc2": {"compliant": 78, "non_compliant": 22},
      "pci_dss": {"compliant": 85, "non_compliant": 15},
      "hipaa": {"compliant": 92, "non_compliant": 8}
    }
  }
}
```

#### Trend Analysis

**GET** `/api/v1/analytics/trends`

Get trend analysis data.

**Query Parameters:**
- `metric` (string): Metric to analyze (findings, assessments, resolution_rate)
- `period` (string): Time period (7d, 30d, 90d, 1y)
- `group_by` (string): Group by (day, week, month)

### Compliance

#### Compliance Frameworks

**GET** `/api/v1/compliance/frameworks`

List supported compliance frameworks.

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": "soc2",
      "name": "SOC 2",
      "description": "Service Organization Control 2",
      "version": "2017",
      "controls": 64,
      "categories": ["Security", "Availability", "Processing Integrity", "Confidentiality", "Privacy"]
    },
    {
      "id": "pci_dss",
      "name": "PCI DSS",
      "description": "Payment Card Industry Data Security Standard",
      "version": "4.0",
      "controls": 12,
      "categories": ["Network Security", "Data Protection", "Access Control", "Monitoring"]
    }
  ]
}
```

#### Compliance Report

**GET** `/api/v1/compliance/{framework_id}/report`

Get compliance report for a specific framework.

## 🔌 WebSocket API

### Connection

Connect to WebSocket endpoint for real-time updates:

```javascript
const ws = new WebSocket('wss://api.aws-gamechange.com/ws');

// Authentication
ws.send(JSON.stringify({
  type: 'auth',
  token: 'your-jwt-token'
}));
```

### Message Types

#### Assessment Updates

```json
{
  "type": "assessment_update",
  "data": {
    "assessment_id": "assess_123456789",
    "status": "running",
    "progress": 45,
    "current_service": "s3",
    "findings_count": 12
  }
}
```

#### New Finding

```json
{
  "type": "new_finding",
  "data": {
    "finding_id": "finding_123456789",
    "assessment_id": "assess_123456789",
    "severity": "high",
    "title": "S3 Bucket with Public Access",
    "service": "s3"
  }
}
```

#### System Notification

```json
{
  "type": "notification",
  "data": {
    "id": "notif_123456789",
    "title": "Assessment Completed",
    "message": "Production security assessment has completed with 42 findings",
    "severity": "info",
    "timestamp": "2024-01-15T10:30:00Z"
  }
}
```

## 📚 SDK and Client Libraries

### Python SDK

```python
from aws_gamechange import GameChangeClient

# Initialize client
client = GameChangeClient(
    base_url="https://api.aws-gamechange.com",
    api_key="your-api-key"
)

# Authenticate
client.login("user@example.com", "password")

# List assessments
assessments = client.assessments.list()

# Create assessment
assessment = client.assessments.create({
    "name": "Security Assessment",
    "aws_account_id": "acc_123456789",
    "assessment_type": "comprehensive"
})

# Get findings
findings = client.findings.list(assessment_id=assessment.id)
```

### JavaScript SDK

```javascript
import { GameChangeClient } from '@aws-gamechange/sdk';

// Initialize client
const client = new GameChangeClient({
  baseUrl: 'https://api.aws-gamechange.com',
  apiKey: 'your-api-key'
});

// Authenticate
await client.auth.login('user@example.com', 'password');

// List assessments
const assessments = await client.assessments.list();

// Create assessment
const assessment = await client.assessments.create({
  name: 'Security Assessment',
  aws_account_id: 'acc_123456789',
  assessment_type: 'comprehensive'
});

// Get findings
const findings = await client.findings.list({ assessment_id: assessment.id });
```

## 💡 Examples

### Complete Assessment Workflow

```bash
# 1. Login and get token
curl -X POST https://api.aws-gamechange.com/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email": "user@example.com", "password": "password"}'

# Response: {"access_token": "eyJ...", ...}

# 2. Create assessment
curl -X POST https://api.aws-gamechange.com/api/v1/assessments \
  -H "Authorization: Bearer eyJ..." \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Production Assessment",
    "aws_account_id": "acc_123456789",
    "assessment_type": "comprehensive",
    "scope": {
      "services": ["s3", "ec2", "iam"],
      "regions": ["us-east-1"]
    }
  }'

# Response: {"success": true, "data": {"id": "assess_123", ...}}

# 3. Start assessment
curl -X POST https://api.aws-gamechange.com/api/v1/assessments/assess_123/start \
  -H "Authorization: Bearer eyJ..."

# 4. Monitor progress
curl -X GET https://api.aws-gamechange.com/api/v1/assessments/assess_123 \
  -H "Authorization: Bearer eyJ..."

# 5. Get findings when complete
curl -X GET https://api.aws-gamechange.com/api/v1/findings?assessment_id=assess_123 \
  -H "Authorization: Bearer eyJ..."

# 6. Generate report
curl -X POST https://api.aws-gamechange.com/api/v1/reports \
  -H "Authorization: Bearer eyJ..." \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Production Security Report",
    "type": "detailed",
    "format": "pdf",
    "assessment_id": "assess_123"
  }'
```

### Bulk Finding Management

```bash
# Get all critical findings
curl -X GET "https://api.aws-gamechange.com/api/v1/findings?severity=critical&status=open" \
  -H "Authorization: Bearer eyJ..."

# Bulk suppress false positives
curl -X PUT https://api.aws-gamechange.com/api/v1/findings/bulk \
  -H "Authorization: Bearer eyJ..." \
  -H "Content-Type: application/json" \
  -d '{
    "finding_ids": ["finding_123", "finding_456"],
    "action": "suppress",
    "reason": "False positive - test environment",
    "notes": "These resources are in test environment"
  }'
```

### Analytics and Reporting

```bash
# Get dashboard metrics
curl -X GET https://api.aws-gamechange.com/api/v1/analytics/dashboard \
  -H "Authorization: Bearer eyJ..."

# Get trend data
curl -X GET "https://api.aws-gamechange.com/api/v1/analytics/trends?metric=findings&period=30d" \
  -H "Authorization: Bearer eyJ..."

# Generate compliance report
curl -X GET https://api.aws-gamechange.com/api/v1/compliance/soc2/report \
  -H "Authorization: Bearer eyJ..."
```

## 🔍 Interactive API Documentation

Visit the interactive API documentation at:

- **Development**: http://localhost:8000/docs
- **Staging**: https://api-staging.aws-gamechange.com/docs
- **Production**: https://api.aws-gamechange.com/docs

The interactive docs provide:
- Complete endpoint documentation
- Request/response examples
- Try-it-out functionality
- Schema definitions
- Authentication testing

## 📞 Support

For API support:

1. Check the interactive documentation
2. Review the examples in this guide
3. Check the [GitHub Issues](https://github.com/your-org/aws-gamechange/issues)
4. Contact API support: api-support@aws-gamechange.com

---

**API Version**: v1  
**Last Updated**: December 2024  
**OpenAPI Specification**: Available at `/openapi.json`