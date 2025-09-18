# Examples and Use Cases

Practical examples and real-world use cases for the AWS GameChange Security Assessment Platform.

## 📋 Table of Contents

- [Quick Start Examples](#quick-start-examples)
- [Assessment Scenarios](#assessment-scenarios)
- [API Usage Examples](#api-usage-examples)
- [Frontend Integration Examples](#frontend-integration-examples)
- [Security Rules Examples](#security-rules-examples)
- [Automation Examples](#automation-examples)
- [Reporting Examples](#reporting-examples)
- [Integration Examples](#integration-examples)
- [Troubleshooting Examples](#troubleshooting-examples)

## 🚀 Quick Start Examples

### Basic Assessment Creation

```bash
# 1. Start the development environment
npm run dev

# 2. Create a new assessment via API
curl -X POST http://localhost:8000/api/v1/assessments \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{
    "name": "Production Security Review",
    "description": "Monthly security assessment for production environment",
    "assessment_type": "comprehensive",
    "aws_account_id": "acc_123456789",
    "scope": {
      "services": ["s3", "ec2", "iam", "vpc", "rds"],
      "regions": ["us-east-1", "us-west-2"],
      "tags": {
        "Environment": "production",
        "Team": "security"
      }
    }
  }'

# 3. Start the assessment
curl -X POST http://localhost:8000/api/v1/assessments/{assessment_id}/start \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### Frontend Component Usage

```typescript
// Basic assessment creation form
import React, { useState } from 'react';
import { useCreateAssessment } from '../hooks/useAssessments';

const CreateAssessmentForm: React.FC = () => {
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    assessmentType: 'comprehensive',
    awsAccountId: '',
    scope: {
      services: ['s3', 'ec2', 'iam'],
      regions: ['us-east-1'],
      tags: {}
    }
  });

  const { createAssessment, loading } = useCreateAssessment();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const assessment = await createAssessment(formData);
      console.log('Assessment created:', assessment);
    } catch (error) {
      console.error('Failed to create assessment:', error);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <input
        type="text"
        placeholder="Assessment Name"
        value={formData.name}
        onChange={(e) => setFormData({...formData, name: e.target.value})}
        required
      />
      <button type="submit" disabled={loading}>
        {loading ? 'Creating...' : 'Create Assessment'}
      </button>
    </form>
  );
};
```

## 🎯 Assessment Scenarios

### Scenario 1: Compliance Assessment (SOC 2)

```python
# Backend: Custom compliance assessment
from src.services.assessment_service import AssessmentService
from src.models.compliance import ComplianceFramework

async def create_soc2_assessment(aws_account_id: str):
    """Create a SOC 2 compliance assessment."""
    
    assessment_config = {
        "name": "SOC 2 Type II Assessment",
        "description": "Security and availability controls assessment",
        "assessment_type": "compliance",
        "aws_account_id": aws_account_id,
        "scope": {
            "services": [
                "iam", "cloudtrail", "config", "guardduty", 
                "securityhub", "cloudwatch", "kms", "s3"
            ],
            "regions": ["us-east-1", "us-west-2", "eu-west-1"],
            "compliance_framework": "SOC2",
            "controls": [
                "CC6.1",  # Logical access controls
                "CC6.2",  # Authentication
                "CC6.3",  # Authorization
                "CC7.1",  # System monitoring
                "CC7.2",  # Change management
                "A1.1",   # Availability monitoring
                "A1.2"    # Capacity management
            ]
        }
    }
    
    service = AssessmentService()
    assessment = await service.create_assessment(**assessment_config)
    
    # Add compliance-specific rules
    await service.add_compliance_rules(assessment.id, "SOC2")
    
    return assessment

# Usage
assessment = await create_soc2_assessment("acc_123456789")
print(f"SOC 2 assessment created: {assessment.id}")
```

```typescript
// Frontend: SOC 2 assessment dashboard
import React, { useEffect, useState } from 'react';
import { ComplianceMetrics, ControlStatus } from '../components';

const SOC2Dashboard: React.FC<{assessmentId: string}> = ({ assessmentId }) => {
  const [complianceData, setComplianceData] = useState(null);

  useEffect(() => {
    const fetchComplianceData = async () => {
      const response = await fetch(`/api/v1/assessments/${assessmentId}/compliance`);
      const data = await response.json();
      setComplianceData(data);
    };

    fetchComplianceData();
  }, [assessmentId]);

  if (!complianceData) return <div>Loading...</div>;

  return (
    <div className="soc2-dashboard">
      <h2>SOC 2 Compliance Assessment</h2>
      
      <ComplianceMetrics 
        overallScore={complianceData.overallScore}
        controlsTotal={complianceData.controlsTotal}
        controlsPassed={complianceData.controlsPassed}
        controlsFailed={complianceData.controlsFailed}
      />

      <div className="controls-grid">
        {complianceData.controls.map(control => (
          <ControlStatus
            key={control.id}
            control={control}
            findings={control.findings}
          />
        ))}
      </div>
    </div>
  );
};
```

### Scenario 2: Multi-Account Security Assessment

```python
# Backend: Multi-account assessment orchestration
from typing import List
from src.services.aws_service import AWSService
from src.models.assessment import Assessment

class MultiAccountAssessmentService:
    def __init__(self):
        self.aws_service = AWSService()
        self.assessment_service = AssessmentService()
    
    async def create_organization_assessment(
        self, 
        organization_id: str,
        assessment_name: str = "Organization Security Assessment"
    ) -> List[Assessment]:
        """Create assessments for all accounts in an AWS Organization."""
        
        # Get all accounts in the organization
        accounts = await self.aws_service.get_organization_accounts(organization_id)
        
        assessments = []
        for account in accounts:
            # Skip management account for certain checks
            assessment_type = "management" if account.is_management else "member"
            
            assessment_config = {
                "name": f"{assessment_name} - {account.name}",
                "description": f"Security assessment for AWS account {account.id}",
                "assessment_type": assessment_type,
                "aws_account_id": account.id,
                "scope": {
                    "services": self._get_services_for_account_type(assessment_type),
                    "regions": account.enabled_regions,
                    "organization_context": {
                        "organization_id": organization_id,
                        "account_role": account.role,
                        "parent_ou": account.organizational_unit
                    }
                }
            }
            
            assessment = await self.assessment_service.create_assessment(**assessment_config)
            assessments.append(assessment)
        
        # Create cross-account analysis
        await self._schedule_cross_account_analysis(assessments)
        
        return assessments
    
    def _get_services_for_account_type(self, account_type: str) -> List[str]:
        """Get services to assess based on account type."""
        base_services = ["iam", "cloudtrail", "config", "guardduty"]
        
        if account_type == "management":
            return base_services + ["organizations", "sso", "controltower"]
        else:
            return base_services + ["s3", "ec2", "rds", "lambda"]
    
    async def _schedule_cross_account_analysis(self, assessments: List[Assessment]):
        """Schedule cross-account security analysis."""
        # Implementation for cross-account findings correlation
        pass

# Usage
service = MultiAccountAssessmentService()
assessments = await service.create_organization_assessment("org-123456789")
print(f"Created {len(assessments)} assessments for organization")
```

### Scenario 3: Incident Response Assessment

```python
# Backend: Post-incident security assessment
from datetime import datetime, timedelta
from src.services.incident_service import IncidentService

async def create_incident_response_assessment(
    incident_id: str,
    aws_account_id: str,
    incident_timeframe: dict
):
    """Create assessment focused on incident response and forensics."""
    
    incident_service = IncidentService()
    incident_details = await incident_service.get_incident(incident_id)
    
    # Determine scope based on incident
    affected_resources = incident_details.affected_resources
    incident_regions = list(set([r.region for r in affected_resources]))
    
    assessment_config = {
        "name": f"Post-Incident Assessment - {incident_id}",
        "description": f"Security assessment following incident {incident_id}",
        "assessment_type": "incident_response",
        "aws_account_id": aws_account_id,
        "scope": {
            "services": ["cloudtrail", "guardduty", "securityhub", "config"],
            "regions": incident_regions,
            "timeframe": incident_timeframe,
            "incident_context": {
                "incident_id": incident_id,
                "incident_type": incident_details.type,
                "affected_resources": [r.arn for r in affected_resources],
                "attack_vectors": incident_details.attack_vectors
            }
        }
    }
    
    assessment = await AssessmentService().create_assessment(**assessment_config)
    
    # Add incident-specific rules
    await _add_incident_response_rules(assessment.id, incident_details)
    
    return assessment

async def _add_incident_response_rules(assessment_id: str, incident_details):
    """Add rules specific to incident response assessment."""
    rules = [
        "check_cloudtrail_integrity",
        "analyze_suspicious_api_calls",
        "check_privilege_escalation",
        "verify_data_exfiltration_indicators",
        "check_persistence_mechanisms",
        "analyze_lateral_movement"
    ]
    
    for rule in rules:
        await AssessmentService().add_custom_rule(assessment_id, rule, {
            "incident_context": incident_details.dict()
        })

# Usage
assessment = await create_incident_response_assessment(
    incident_id="INC-2024-001",
    aws_account_id="acc_123456789",
    incident_timeframe={
        "start": "2024-01-15T08:00:00Z",
        "end": "2024-01-15T18:00:00Z"
    }
)
```

## 🔌 API Usage Examples

### Authentication and Token Management

```python
# Python client example
import requests
import json
from datetime import datetime, timedelta

class GameChangeClient:
    def __init__(self, base_url: str, email: str, password: str):
        self.base_url = base_url
        self.token = None
        self.token_expires = None
        self._authenticate(email, password)
    
    def _authenticate(self, email: str, password: str):
        """Authenticate and get access token."""
        response = requests.post(f"{self.base_url}/auth/login", json={
            "email": email,
            "password": password
        })
        response.raise_for_status()
        
        data = response.json()
        self.token = data["access_token"]
        self.token_expires = datetime.now() + timedelta(seconds=data["expires_in"])
    
    def _get_headers(self):
        """Get headers with authentication token."""
        if datetime.now() >= self.token_expires:
            raise Exception("Token expired, please re-authenticate")
        
        return {
            "Authorization": f"Bearer {self.token}",
            "Content-Type": "application/json"
        }
    
    def create_assessment(self, assessment_data: dict):
        """Create a new assessment."""
        response = requests.post(
            f"{self.base_url}/api/v1/assessments",
            json=assessment_data,
            headers=self._get_headers()
        )
        response.raise_for_status()
        return response.json()
    
    def get_assessment(self, assessment_id: str):
        """Get assessment details."""
        response = requests.get(
            f"{self.base_url}/api/v1/assessments/{assessment_id}",
            headers=self._get_headers()
        )
        response.raise_for_status()
        return response.json()
    
    def start_assessment(self, assessment_id: str):
        """Start an assessment."""
        response = requests.post(
            f"{self.base_url}/api/v1/assessments/{assessment_id}/start",
            headers=self._get_headers()
        )
        response.raise_for_status()
        return response.json()
    
    def get_findings(self, assessment_id: str, severity: str = None):
        """Get findings for an assessment."""
        params = {}
        if severity:
            params["severity"] = severity
        
        response = requests.get(
            f"{self.base_url}/api/v1/assessments/{assessment_id}/findings",
            params=params,
            headers=self._get_headers()
        )
        response.raise_for_status()
        return response.json()

# Usage
client = GameChangeClient("http://localhost:8000", "user@example.com", "password")

# Create assessment
assessment = client.create_assessment({
    "name": "API Test Assessment",
    "assessment_type": "quick",
    "aws_account_id": "acc_123456789",
    "scope": {
        "services": ["s3", "iam"],
        "regions": ["us-east-1"]
    }
})

# Start assessment
client.start_assessment(assessment["id"])

# Get findings
findings = client.get_findings(assessment["id"], severity="high")
print(f"Found {len(findings)} high-severity findings")
```

### JavaScript/Node.js Client

```javascript
// Node.js client example
const axios = require('axios');

class GameChangeClient {
  constructor(baseUrl, email, password) {
    this.baseUrl = baseUrl;
    this.token = null;
    this.tokenExpires = null;
    this.authenticate(email, password);
  }

  async authenticate(email, password) {
    try {
      const response = await axios.post(`${this.baseUrl}/auth/login`, {
        email,
        password
      });

      this.token = response.data.access_token;
      this.tokenExpires = new Date(Date.now() + response.data.expires_in * 1000);
    } catch (error) {
      throw new Error(`Authentication failed: ${error.message}`);
    }
  }

  getHeaders() {
    if (new Date() >= this.tokenExpires) {
      throw new Error('Token expired, please re-authenticate');
    }

    return {
      'Authorization': `Bearer ${this.token}`,
      'Content-Type': 'application/json'
    };
  }

  async createAssessment(assessmentData) {
    const response = await axios.post(
      `${this.baseUrl}/api/v1/assessments`,
      assessmentData,
      { headers: this.getHeaders() }
    );
    return response.data;
  }

  async getAssessmentStatus(assessmentId) {
    const response = await axios.get(
      `${this.baseUrl}/api/v1/assessments/${assessmentId}`,
      { headers: this.getHeaders() }
    );
    return response.data;
  }

  async waitForCompletion(assessmentId, pollInterval = 5000) {
    return new Promise((resolve, reject) => {
      const checkStatus = async () => {
        try {
          const assessment = await this.getAssessmentStatus(assessmentId);
          
          if (assessment.status === 'completed') {
            resolve(assessment);
          } else if (assessment.status === 'failed') {
            reject(new Error('Assessment failed'));
          } else {
            console.log(`Assessment ${assessmentId} status: ${assessment.status} (${assessment.progress}%)`);
            setTimeout(checkStatus, pollInterval);
          }
        } catch (error) {
          reject(error);
        }
      };

      checkStatus();
    });
  }
}

// Usage
async function runAssessment() {
  const client = new GameChangeClient('http://localhost:8000', 'user@example.com', 'password');

  try {
    // Create assessment
    const assessment = await client.createAssessment({
      name: 'Automated Security Scan',
      assessment_type: 'comprehensive',
      aws_account_id: 'acc_123456789',
      scope: {
        services: ['s3', 'ec2', 'iam', 'vpc'],
        regions: ['us-east-1', 'us-west-2']
      }
    });

    console.log(`Assessment created: ${assessment.id}`);

    // Start assessment
    await client.startAssessment(assessment.id);
    console.log('Assessment started');

    // Wait for completion
    const completedAssessment = await client.waitForCompletion(assessment.id);
    console.log('Assessment completed:', completedAssessment);

    // Get findings
    const findings = await client.getFindings(assessment.id);
    console.log(`Found ${findings.length} findings`);

  } catch (error) {
    console.error('Error:', error.message);
  }
}

runAssessment();
```

## 🎨 Frontend Integration Examples

### React Hook for Assessment Management

```typescript
// Custom hook for assessment operations
import { useState, useEffect, useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { assessmentService } from '../services';
import { 
  fetchAssessments, 
  createAssessment as createAssessmentAction,
  updateAssessmentProgress 
} from '../store/slices/assessmentsSlice';

export const useAssessments = () => {
  const dispatch = useDispatch();
  const { items: assessments, loading, error } = useSelector(state => state.assessments);
  const [realTimeUpdates, setRealTimeUpdates] = useState(true);

  // Fetch assessments on mount
  useEffect(() => {
    dispatch(fetchAssessments());
  }, [dispatch]);

  // Set up real-time updates via WebSocket
  useEffect(() => {
    if (!realTimeUpdates) return;

    const ws = new WebSocket('ws://localhost:8000/ws/assessments');
    
    ws.onmessage = (event) => {
      const data = JSON.parse(event.data);
      
      if (data.type === 'assessment_progress') {
        dispatch(updateAssessmentProgress({
          id: data.assessment_id,
          progress: data.progress
        }));
      }
    };

    return () => ws.close();
  }, [dispatch, realTimeUpdates]);

  const createAssessment = useCallback(async (assessmentData) => {
    try {
      const result = await dispatch(createAssessmentAction(assessmentData));
      return result.payload;
    } catch (error) {
      throw error;
    }
  }, [dispatch]);

  const startAssessment = useCallback(async (assessmentId: string) => {
    await assessmentService.start(assessmentId);
  }, []);

  const stopAssessment = useCallback(async (assessmentId: string) => {
    await assessmentService.stop(assessmentId);
  }, []);

  return {
    assessments,
    loading,
    error,
    createAssessment,
    startAssessment,
    stopAssessment,
    setRealTimeUpdates
  };
};

// Usage in component
const AssessmentDashboard: React.FC = () => {
  const { 
    assessments, 
    loading, 
    createAssessment, 
    startAssessment 
  } = useAssessments();

  const handleCreateAssessment = async () => {
    const assessmentData = {
      name: 'New Assessment',
      assessment_type: 'quick',
      aws_account_id: 'acc_123456789',
      scope: {
        services: ['s3', 'iam'],
        regions: ['us-east-1']
      }
    };

    try {
      const assessment = await createAssessment(assessmentData);
      await startAssessment(assessment.id);
    } catch (error) {
      console.error('Failed to create/start assessment:', error);
    }
  };

  if (loading) return <div>Loading assessments...</div>;

  return (
    <div>
      <button onClick={handleCreateAssessment}>
        Create & Start Assessment
      </button>
      
      <div className="assessments-grid">
        {assessments.map(assessment => (
          <AssessmentCard key={assessment.id} assessment={assessment} />
        ))}
      </div>
    </div>
  );
};
```

### Real-time Findings Display

```typescript
// Real-time findings component with filtering and sorting
import React, { useState, useEffect, useMemo } from 'react';
import { FindingCard, FilterPanel, SortControls } from '../components';

interface FindingsViewProps {
  assessmentId: string;
}

export const FindingsView: React.FC<FindingsViewProps> = ({ assessmentId }) => {
  const [findings, setFindings] = useState([]);
  const [filters, setFilters] = useState({
    severity: 'all',
    service: 'all',
    status: 'all'
  });
  const [sortBy, setSortBy] = useState('severity');
  const [sortOrder, setSortOrder] = useState('desc');

  // Fetch initial findings
  useEffect(() => {
    const fetchFindings = async () => {
      const response = await fetch(`/api/v1/assessments/${assessmentId}/findings`);
      const data = await response.json();
      setFindings(data);
    };

    fetchFindings();
  }, [assessmentId]);

  // Set up real-time updates
  useEffect(() => {
    const ws = new WebSocket(`ws://localhost:8000/ws/assessments/${assessmentId}/findings`);
    
    ws.onmessage = (event) => {
      const data = JSON.parse(event.data);
      
      if (data.type === 'new_finding') {
        setFindings(prev => [data.finding, ...prev]);
      } else if (data.type === 'finding_updated') {
        setFindings(prev => prev.map(f => 
          f.id === data.finding.id ? data.finding : f
        ));
      }
    };

    return () => ws.close();
  }, [assessmentId]);

  // Filter and sort findings
  const filteredAndSortedFindings = useMemo(() => {
    let filtered = findings;

    // Apply filters
    if (filters.severity !== 'all') {
      filtered = filtered.filter(f => f.severity === filters.severity);
    }
    if (filters.service !== 'all') {
      filtered = filtered.filter(f => f.service === filters.service);
    }
    if (filters.status !== 'all') {
      filtered = filtered.filter(f => f.status === filters.status);
    }

    // Apply sorting
    filtered.sort((a, b) => {
      let aValue = a[sortBy];
      let bValue = b[sortBy];

      // Special handling for severity
      if (sortBy === 'severity') {
        const severityOrder = { critical: 4, high: 3, medium: 2, low: 1 };
        aValue = severityOrder[aValue];
        bValue = severityOrder[bValue];
      }

      if (sortOrder === 'asc') {
        return aValue > bValue ? 1 : -1;
      } else {
        return aValue < bValue ? 1 : -1;
      }
    });

    return filtered;
  }, [findings, filters, sortBy, sortOrder]);

  const findingsByService = useMemo(() => {
    return filteredAndSortedFindings.reduce((acc, finding) => {
      if (!acc[finding.service]) {
        acc[finding.service] = [];
      }
      acc[finding.service].push(finding);
      return acc;
    }, {});
  }, [filteredAndSortedFindings]);

  return (
    <div className="findings-view">
      <div className="findings-header">
        <h2>Security Findings ({filteredAndSortedFindings.length})</h2>
        
        <div className="controls">
          <FilterPanel filters={filters} onFiltersChange={setFilters} />
          <SortControls 
            sortBy={sortBy} 
            sortOrder={sortOrder}
            onSortChange={setSortBy}
            onOrderChange={setSortOrder}
          />
        </div>
      </div>

      <div className="findings-content">
        {Object.entries(findingsByService).map(([service, serviceFindings]) => (
          <div key={service} className="service-section">
            <h3>{service.toUpperCase()} ({serviceFindings.length})</h3>
            
            <div className="findings-grid">
              {serviceFindings.map(finding => (
                <FindingCard 
                  key={finding.id} 
                  finding={finding}
                  onStatusChange={(id, status) => {
                    // Handle finding status change
                  }}
                />
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
```

## 🛡️ Security Rules Examples

### Custom Security Rule Development

```python
# Backend: Custom security rule for S3 bucket encryption
from src.rules.base import SecurityRule, Finding, Severity
from src.aws.s3_client import S3Client

class S3BucketEncryptionRule(SecurityRule):
    """Check if S3 buckets have encryption enabled."""
    
    rule_id = "S3_BUCKET_ENCRYPTION"
    title = "S3 Bucket Encryption"
    description = "Ensures S3 buckets have server-side encryption enabled"
    severity = Severity.HIGH
    service = "s3"
    
    def __init__(self, s3_client: S3Client):
        self.s3_client = s3_client
    
    async def evaluate(self, resource_arn: str, context: dict) -> List[Finding]:
        """Evaluate S3 bucket encryption configuration."""
        findings = []
        
        try:
            bucket_name = self._extract_bucket_name(resource_arn)
            
            # Check server-side encryption
            encryption_config = await self.s3_client.get_bucket_encryption(bucket_name)
            
            if not encryption_config:
                findings.append(Finding(
                    rule_id=self.rule_id,
                    resource_arn=resource_arn,
                    severity=self.severity,
                    title="S3 Bucket Missing Encryption",
                    description=f"Bucket {bucket_name} does not have server-side encryption enabled",
                    recommendation="Enable server-side encryption using AES-256 or KMS",
                    remediation_steps=[
                        "Navigate to S3 console",
                        f"Select bucket {bucket_name}",
                        "Go to Properties tab",
                        "Enable Default encryption",
                        "Choose encryption type (AES-256 or AWS KMS)"
                    ],
                    compliance_mappings={
                        "SOC2": ["CC6.1"],
                        "PCI-DSS": ["3.4"],
                        "GDPR": ["Article 32"]
                    }
                ))
            else:
                # Check encryption strength
                if encryption_config.get('algorithm') == 'AES256':
                    # AES-256 is acceptable but KMS is preferred
                    findings.append(Finding(
                        rule_id=self.rule_id,
                        resource_arn=resource_arn,
                        severity=Severity.MEDIUM,
                        title="S3 Bucket Using Basic Encryption",
                        description=f"Bucket {bucket_name} uses AES-256 encryption instead of KMS",
                        recommendation="Consider upgrading to KMS encryption for better key management",
                        remediation_steps=[
                            "Navigate to S3 console",
                            f"Select bucket {bucket_name}",
                            "Go to Properties tab",
                            "Edit Default encryption",
                            "Select AWS KMS encryption",
                            "Choose or create a KMS key"
                        ]
                    ))
        
        except Exception as e:
            findings.append(Finding(
                rule_id=self.rule_id,
                resource_arn=resource_arn,
                severity=Severity.LOW,
                title="Unable to Check S3 Encryption",
                description=f"Failed to check encryption for {resource_arn}: {str(e)}",
                recommendation="Verify S3 permissions and bucket accessibility"
            ))
        
        return findings
    
    def _extract_bucket_name(self, resource_arn: str) -> str:
        """Extract bucket name from ARN."""
        # arn:aws:s3:::bucket-name
        return resource_arn.split(':')[-1]

# Register the rule
from src.rules.registry import RuleRegistry

RuleRegistry.register(S3BucketEncryptionRule)
```

### Complex Multi-Service Rule

```python
# Backend: Cross-service security rule for IAM and CloudTrail
from src.rules.base import SecurityRule, Finding, Severity
from src.aws.iam_client import IAMClient
from src.aws.cloudtrail_client import CloudTrailClient

class PrivilegedUserMonitoringRule(SecurityRule):
    """Ensure privileged users have CloudTrail monitoring enabled."""
    
    rule_id = "PRIVILEGED_USER_MONITORING"
    title = "Privileged User Activity Monitoring"
    description = "Ensures privileged IAM users have comprehensive CloudTrail logging"
    severity = Severity.CRITICAL
    service = "iam"
    
    def __init__(self, iam_client: IAMClient, cloudtrail_client: CloudTrailClient):
        self.iam_client = iam_client
        self.cloudtrail_client = cloudtrail_client
    
    async def evaluate(self, resource_arn: str, context: dict) -> List[Finding]:
        """Evaluate privileged user monitoring setup."""
        findings = []
        
        try:
            # Get IAM user details
            username = self._extract_username(resource_arn)
            user_policies = await self.iam_client.get_user_policies(username)
            attached_policies = await self.iam_client.get_attached_user_policies(username)
            
            # Check if user has privileged access
            is_privileged = await self._is_privileged_user(user_policies, attached_policies)
            
            if is_privileged:
                # Check CloudTrail configuration
                trails = await self.cloudtrail_client.describe_trails()
                
                monitoring_issues = []
                
                # Check for data events logging
                data_events_enabled = False
                for trail in trails:
                    if trail.get('IncludeGlobalServiceEvents', False):
                        event_selectors = await self.cloudtrail_client.get_event_selectors(
                            trail['TrailARN']
                        )
                        
                        for selector in event_selectors.get('EventSelectors', []):
                            if selector.get('ReadWriteType') == 'All':
                                data_events_enabled = True
                                break
                
                if not data_events_enabled:
                    monitoring_issues.append("Data events logging not enabled")
                
                # Check for real-time monitoring
                realtime_monitoring = await self._check_realtime_monitoring(username)
                if not realtime_monitoring:
                    monitoring_issues.append("Real-time monitoring not configured")
                
                # Check for log file validation
                log_validation_enabled = any(
                    trail.get('LogFileValidationEnabled', False) for trail in trails
                )
                if not log_validation_enabled:
                    monitoring_issues.append("Log file validation not enabled")
                
                if monitoring_issues:
                    findings.append(Finding(
                        rule_id=self.rule_id,
                        resource_arn=resource_arn,
                        severity=self.severity,
                        title="Insufficient Monitoring for Privileged User",
                        description=f"Privileged user {username} lacks comprehensive monitoring: {', '.join(monitoring_issues)}",
                        recommendation="Enable comprehensive CloudTrail logging and monitoring for privileged users",
                        remediation_steps=[
                            "Enable CloudTrail data events for all S3 buckets and Lambda functions",
                            "Configure CloudWatch alarms for privileged user activities",
                            "Enable log file validation in CloudTrail",
                            "Set up real-time notifications for privileged user actions",
                            "Implement automated response for suspicious activities"
                        ],
                        compliance_mappings={
                            "SOC2": ["CC6.1", "CC7.1"],
                            "PCI-DSS": ["10.2", "10.3"],
                            "NIST": ["AU-2", "AU-3", "AU-6"]
                        },
                        additional_data={
                            "user_policies": len(user_policies),
                            "attached_policies": len(attached_policies),
                            "monitoring_issues": monitoring_issues
                        }
                    ))
        
        except Exception as e:
            findings.append(Finding(
                rule_id=self.rule_id,
                resource_arn=resource_arn,
                severity=Severity.LOW,
                title="Unable to Check Privileged User Monitoring",
                description=f"Failed to evaluate monitoring for {resource_arn}: {str(e)}",
                recommendation="Verify IAM and CloudTrail permissions"
            ))
        
        return findings
    
    async def _is_privileged_user(self, user_policies: list, attached_policies: list) -> bool:
        """Determine if user has privileged access."""
        privileged_actions = [
            "iam:*",
            "*:*",
            "sts:AssumeRole",
            "organizations:*",
            "account:*"
        ]
        
        # Check inline policies
        for policy in user_policies:
            policy_doc = policy.get('PolicyDocument', {})
            if self._has_privileged_actions(policy_doc, privileged_actions):
                return True
        
        # Check attached policies
        for policy in attached_policies:
            policy_doc = await self.iam_client.get_policy_version(
                policy['PolicyArn'], 
                policy['DefaultVersionId']
            )
            if self._has_privileged_actions(policy_doc, privileged_actions):
                return True
        
        return False
    
    def _has_privileged_actions(self, policy_doc: dict, privileged_actions: list) -> bool:
        """Check if policy document contains privileged actions."""
        statements = policy_doc.get('Statement', [])
        if not isinstance(statements, list):
            statements = [statements]
        
        for statement in statements:
            if statement.get('Effect') == 'Allow':
                actions = statement.get('Action', [])
                if isinstance(actions, str):
                    actions = [actions]
                
                for action in actions:
                    if any(priv_action in action for priv_action in privileged_actions):
                        return True
        
        return False
    
    async def _check_realtime_monitoring(self, username: str) -> bool:
        """Check if real-time monitoring is configured for the user."""
        # Implementation would check CloudWatch alarms, SNS topics, etc.
        # This is a simplified version
        return False
    
    def _extract_username(self, resource_arn: str) -> str:
        """Extract username from IAM user ARN."""
        # arn:aws:iam::123456789012:user/username
        return resource_arn.split('/')[-1]
```

## 🤖 Automation Examples

### Scheduled Assessment Automation

```python
# Backend: Automated assessment scheduling
from celery import Celery
from datetime import datetime, timedelta
from src.services.assessment_service import AssessmentService
from src.models.schedule import AssessmentSchedule

app = Celery('gamechange')

@app.task
def run_scheduled_assessment(schedule_id: str):
    """Execute a scheduled assessment."""
    try:
        schedule = AssessmentSchedule.get_by_id(schedule_id)
        if not schedule or not schedule.is_active:
            return {"status": "skipped", "reason": "Schedule inactive"}
        
        # Create assessment from schedule template
        assessment_data = {
            "name": f"{schedule.name} - {datetime.now().strftime('%Y-%m-%d %H:%M')}",
            "description": f"Automated assessment from schedule {schedule.name}",
            "assessment_type": schedule.assessment_type,
            "aws_account_id": schedule.aws_account_id,
            "scope": schedule.scope,
            "schedule_id": schedule_id
        }
        
        service = AssessmentService()
        assessment = await service.create_assessment(**assessment_data)
        
        # Start assessment immediately
        await service.start_assessment(assessment.id)
        
        # Update schedule last run time
        schedule.last_run = datetime.utcnow()
        schedule.next_run = schedule.calculate_next_run()
        schedule.save()
        
        # Schedule next run
        if schedule.next_run:
            run_scheduled_assessment.apply_async(
                args=[schedule_id],
                eta=schedule.next_run
            )
        
        return {
            "status": "success",
            "assessment_id": assessment.id,
            "next_run": schedule.next_run.isoformat() if schedule.next_run else None
        }
        
    except Exception as e:
        return {"status": "error", "error": str(e)}

@app.task
def cleanup_old_assessments():
    """Clean up old assessments based on retention policy."""
    try:
        service = AssessmentService()
        
        # Delete assessments older than 90 days
        cutoff_date = datetime.utcnow() - timedelta(days=90)
        deleted_count = await service.cleanup_old_assessments(cutoff_date)
        
        return {"status": "success", "deleted_count": deleted_count}
        
    except Exception as e:
        return {"status": "error", "error": str(e)}

# Schedule recurring tasks
from celery.schedules import crontab

app.conf.beat_schedule = {
    'cleanup-old-assessments': {
        'task': 'cleanup_old_assessments',
        'schedule': crontab(hour=2, minute=0),  # Daily at 2 AM
    },
}
```

### CI/CD Integration

```yaml
# .github/workflows/security-assessment.yml
name: Automated Security Assessment

on:
  push:
    branches: [main, develop]
  pull_request:
    branches: [main]
  schedule:
    - cron: '0 6 * * 1'  # Weekly on Monday at 6 AM

jobs:
  security-assessment:
    runs-on: ubuntu-latest
    
    steps:
    - name: Checkout code
      uses: actions/checkout@v3
    
    - name: Setup Node.js
      uses: actions/setup-node@v3
      with:
        node-version: '18'
        cache: 'npm'
    
    - name: Install dependencies
      run: npm ci
    
    - name: Run security assessment
      env:
        GAMECHANGE_API_URL: ${{ secrets.GAMECHANGE_API_URL }}
        GAMECHANGE_API_TOKEN: ${{ secrets.GAMECHANGE_API_TOKEN }}
        AWS_ACCOUNT_ID: ${{ secrets.AWS_ACCOUNT_ID }}
      run: |
        node scripts/run-assessment.js
    
    - name: Upload assessment results
      uses: actions/upload-artifact@v3
      with:
        name: security-assessment-results
        path: assessment-results.json
    
    - name: Comment PR with results
      if: github.event_name == 'pull_request'
      uses: actions/github-script@v6
      with:
        script: |
          const fs = require('fs');
          const results = JSON.parse(fs.readFileSync('assessment-results.json', 'utf8'));
          
          const comment = `
          ## 🛡️ Security Assessment Results
          
          **Assessment ID**: ${results.assessment_id}
          **Status**: ${results.status}
          **Findings**: ${results.findings_count.total}
          
          ### Severity Breakdown
          - 🔴 Critical: ${results.findings_count.critical}
          - 🟠 High: ${results.findings_count.high}
          - 🟡 Medium: ${results.findings_count.medium}
          - 🔵 Low: ${results.findings_count.low}
          
          [View Full Report](${results.report_url})
          `;
          
          github.rest.issues.createComment({
            issue_number: context.issue.number,
            owner: context.repo.owner,
            repo: context.repo.repo,
            body: comment
          });
```

```javascript
// scripts/run-assessment.js
const axios = require('axios');
const fs = require('fs');

async function runSecurityAssessment() {
  const apiUrl = process.env.GAMECHANGE_API_URL;
  const apiToken = process.env.GAMECHANGE_API_TOKEN;
  const awsAccountId = process.env.AWS_ACCOUNT_ID;

  const headers = {
    'Authorization': `Bearer ${apiToken}`,
    'Content-Type': 'application/json'
  };

  try {
    // Create assessment
    const assessmentResponse = await axios.post(`${apiUrl}/api/v1/assessments`, {
      name: `CI/CD Security Assessment - ${new Date().toISOString()}`,
      description: 'Automated security assessment from CI/CD pipeline',
      assessment_type: 'quick',
      aws_account_id: awsAccountId,
      scope: {
        services: ['s3', 'iam', 'ec2', 'vpc'],
        regions: ['us-east-1', 'us-west-2']
      }
    }, { headers });

    const assessmentId = assessmentResponse.data.id;
    console.log(`Assessment created: ${assessmentId}`);

    // Start assessment
    await axios.post(`${apiUrl}/api/v1/assessments/${assessmentId}/start`, {}, { headers });
    console.log('Assessment started');

    // Wait for completion
    let assessment;
    do {
      await new Promise(resolve => setTimeout(resolve, 10000)); // Wait 10 seconds
      
      const statusResponse = await axios.get(`${apiUrl}/api/v1/assessments/${assessmentId}`, { headers });
      assessment = statusResponse.data;
      
      console.log(`Assessment status: ${assessment.status} (${assessment.progress}%)`);
    } while (assessment.status === 'running' || assessment.status === 'pending');

    if (assessment.status === 'failed') {
      throw new Error('Assessment failed');
    }

    // Get findings
    const findingsResponse = await axios.get(`${apiUrl}/api/v1/assessments/${assessmentId}/findings`, { headers });
    const findings = findingsResponse.data;

    // Count findings by severity
    const findingsCount = findings.reduce((acc, finding) => {
      acc[finding.severity] = (acc[finding.severity] || 0) + 1;
      acc.total = (acc.total || 0) + 1;
      return acc;
    }, {});

    // Generate results
    const results = {
      assessment_id: assessmentId,
      status: assessment.status,
      findings_count: findingsCount,
      findings: findings,
      report_url: `${apiUrl}/assessments/${assessmentId}/report`
    };

    // Save results
    fs.writeFileSync('assessment-results.json', JSON.stringify(results, null, 2));

    // Exit with error if critical or high findings
    if (findingsCount.critical > 0 || findingsCount.high > 5) {
      console.error(`Security assessment failed: ${findingsCount.critical} critical, ${findingsCount.high} high severity findings`);
      process.exit(1);
    }

    console.log('Security assessment completed successfully');

  } catch (error) {
    console.error('Assessment failed:', error.message);
    process.exit(1);
  }
}

runSecurityAssessment();
```

## 📊 Reporting Examples

### Custom Report Generation

```python
# Backend: Custom report generator
from jinja2 import Template
from weasyprint import HTML, CSS
from datetime import datetime
import json

class SecurityReportGenerator:
    def __init__(self):
        self.templates = {
            'executive': self._load_template('executive_summary.html'),
            'technical': self._load_template('technical_report.html'),
            'compliance': self._load_template('compliance_report.html')
        }
    
    async def generate_executive_report(self, assessment_id: str) -> bytes:
        """Generate executive summary report."""
        assessment = await self._get_assessment_data(assessment_id)
        findings = await self._get_findings_summary(assessment_id)
        
        context = {
            'assessment': assessment,
            'findings_summary': findings,
            'generated_at': datetime.now(),
            'risk_score': self._calculate_risk_score(findings),
            'recommendations': self._get_top_recommendations(findings)
        }
        
        html_content = self.templates['executive'].render(context)
        pdf_bytes = HTML(string=html_content).write_pdf(
            stylesheets=[CSS(filename='static/css/report.css')]
        )
        
        return pdf_bytes
    
    async def generate_compliance_report(self, assessment_id: str, framework: str) -> bytes:
        """Generate compliance-specific report."""
        assessment = await self._get_assessment_data(assessment_id)
        findings = await self._get_compliance_findings(assessment_id, framework)
        controls = await self._get_control_status(assessment_id, framework)
        
        context = {
            'assessment': assessment,
            'framework': framework,
            'findings': findings,
            'controls': controls,
            'compliance_score': self._calculate_compliance_score(controls),
            'generated_at': datetime.now()
        }
        
        html_content = self.templates['compliance'].render(context)
        pdf_bytes = HTML(string=html_content).write_pdf()
        
        return pdf_bytes
    
    def _calculate_risk_score(self, findings: dict) -> dict:
        """Calculate overall risk score based on findings."""
        weights = {'critical': 10, 'high': 7, 'medium': 4, 'low': 1}
        
        total_score = sum(
            findings.get(severity, 0) * weight 
            for severity, weight in weights.items()
        )
        
        max_possible = 100  # Adjust based on your scoring system
        risk_percentage = min((total_score / max_possible) * 100, 100)
        
        if risk_percentage >= 80:
            risk_level = 'Critical'
        elif risk_percentage >= 60:
            risk_level = 'High'
        elif risk_percentage >= 40:
            risk_level = 'Medium'
        else:
            risk_level = 'Low'
        
        return {
            'score': total_score,
            'percentage': risk_percentage,
            'level': risk_level
        }

# Usage
generator = SecurityReportGenerator()

# Generate executive report
pdf_content = await generator.generate_executive_report("assess_123")
with open("executive_report.pdf", "wb") as f:
    f.write(pdf_content)

# Generate compliance report
compliance_pdf = await generator.generate_compliance_report("assess_123", "SOC2")
with open("soc2_compliance_report.pdf", "wb") as f:
    f.write(compliance_pdf)
```

### Interactive Dashboard Report

```typescript
// Frontend: Interactive dashboard with charts
import React, { useState, useEffect } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  PieChart, Pie, Cell, LineChart, Line, ResponsiveContainer
} from 'recharts';

interface DashboardReportProps {
  assessmentId: string;
}

export const DashboardReport: React.FC<DashboardReportProps> = ({ assessmentId }) => {
  const [reportData, setReportData] = useState(null);
  const [timeRange, setTimeRange] = useState('30d');

  useEffect(() => {
    const fetchReportData = async () => {
      const response = await fetch(`/api/v1/assessments/${assessmentId}/dashboard?timeRange=${timeRange}`);
      const data = await response.json();
      setReportData(data);
    };

    fetchReportData();
  }, [assessmentId, timeRange]);

  if (!reportData) return <div>Loading report...</div>;

  const severityColors = {
    critical: '#dc2626',
    high: '#ea580c',
    medium: '#d97706',
    low: '#0891b2'
  };

  const findingsByService = reportData.findings.reduce((acc, finding) => {
    if (!acc[finding.service]) {
      acc[finding.service] = { critical: 0, high: 0, medium: 0, low: 0 };
    }
    acc[finding.service][finding.severity]++;
    return acc;
  }, {});

  const serviceChartData = Object.entries(findingsByService).map(([service, counts]) => ({
    service: service.toUpperCase(),
    ...counts
  }));

  const severityDistribution = Object.entries(reportData.findingsSummary).map(([severity, count]) => ({
    name: severity.charAt(0).toUpperCase() + severity.slice(1),
    value: count,
    color: severityColors[severity]
  }));

  const trendData = reportData.trend.map(point => ({
    date: new Date(point.date).toLocaleDateString(),
    findings: point.total_findings,
    resolved: point.resolved_findings
  }));

  return (
    <div className="dashboard-report">
      <div className="report-header">
        <h1>Security Assessment Dashboard</h1>
        <div className="time-range-selector">
          <select value={timeRange} onChange={(e) => setTimeRange(e.target.value)}>
            <option value="7d">Last 7 days</option>
            <option value="30d">Last 30 days</option>
            <option value="90d">Last 90 days</option>
          </select>
        </div>
      </div>

      <div className="metrics-grid">
        <div className="metric-card">
          <h3>Total Findings</h3>
          <div className="metric-value">{reportData.totalFindings}</div>
        </div>
        <div className="metric-card">
          <h3>Risk Score</h3>
          <div className={`metric-value risk-${reportData.riskScore.level.toLowerCase()}`}>
            {reportData.riskScore.percentage.toFixed(1)}%
          </div>
        </div>
        <div className="metric-card">
          <h3>Compliance Score</h3>
          <div className="metric-value">{reportData.complianceScore}%</div>
        </div>
        <div className="metric-card">
          <h3>Resolved Findings</h3>
          <div className="metric-value">{reportData.resolvedFindings}</div>
        </div>
      </div>

      <div className="charts-grid">
        <div className="chart-container">
          <h3>Findings by Severity</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={severityDistribution}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
              >
                {severityDistribution.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="chart-container">
          <h3>Findings by Service</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={serviceChartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="service" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="critical" stackId="a" fill={severityColors.critical} />
              <Bar dataKey="high" stackId="a" fill={severityColors.high} />
              <Bar dataKey="medium" stackId="a" fill={severityColors.medium} />
              <Bar dataKey="low" stackId="a" fill={severityColors.low} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="chart-container full-width">
          <h3>Findings Trend</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={trendData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="findings" stroke="#8884d8" name="Total Findings" />
              <Line type="monotone" dataKey="resolved" stroke="#82ca9d" name="Resolved Findings" />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="top-findings">
        <h3>Top Critical Findings</h3>
        <div className="findings-list">
          {reportData.topFindings.map(finding => (
            <div key={finding.id} className="finding-item">
              <div className={`severity-badge ${finding.severity}`}>
                {finding.severity.toUpperCase()}
              </div>
              <div className="finding-details">
                <h4>{finding.title}</h4>
                <p>{finding.description}</p>
                <span className="service-tag">{finding.service.toUpperCase()}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
```

## 🔗 Integration Examples

### Slack Integration

```python
# Backend: Slack notification service
import aiohttp
import json
from datetime import datetime

class SlackNotificationService:
    def __init__(self, webhook_url: str):
        self.webhook_url = webhook_url
    
    async def send_assessment_notification(self, assessment: dict, findings_summary: dict):
        """Send assessment completion notification to Slack."""
        
        # Determine color based on findings
        if findings_summary.get('critical', 0) > 0:
            color = '#dc2626'  # Red
            status_emoji = '🚨'
        elif findings_summary.get('high', 0) > 0:
            color = '#ea580c'  # Orange
            status_emoji = '⚠️'
        else:
            color = '#16a34a'  # Green
            status_emoji = '✅'
        
        message = {
            "attachments": [
                {
                    "color": color,
                    "title": f"{status_emoji} Security Assessment Completed",
                    "title_link": f"https://gamechange.example.com/assessments/{assessment['id']}",
                    "fields": [
                        {
                            "title": "Assessment",
                            "value": assessment['name'],
                            "short": True
                        },
                        {
                            "title": "AWS Account",
                            "value": assessment['aws_account_id'],
                            "short": True
                        },
                        {
                            "title": "Total Findings",
                            "value": str(sum(findings_summary.values())),
                            "short": True
                        },
                        {
                            "title": "Critical/High",
                            "value": f"{findings_summary.get('critical', 0)}/{findings_summary.get('high', 0)}",
                            "short": True
                        }
                    ],
                    "footer": "AWS GameChange Security Platform",
                    "ts": int(datetime.now().timestamp())
                }
            ]
        }
        
        async with aiohttp.ClientSession() as session:
            async with session.post(self.webhook_url, json=message) as response:
                if response.status != 200:
                    raise Exception(f"Failed to send Slack notification: {response.status}")

# Usage in assessment completion handler
slack_service = SlackNotificationService(settings.SLACK_WEBHOOK_URL)
await slack_service.send_assessment_notification(assessment, findings_summary)
```

### Jira Integration

```python
# Backend: Jira ticket creation for findings
from jira import JIRA
import json

class JiraIntegrationService:
    def __init__(self, server: str, username: str, api_token: str):
        self.jira = JIRA(server=server, basic_auth=(username, api_token))
        self.project_key = "SEC"  # Security project
    
    async def create_finding_ticket(self, finding: dict, assessment: dict):
        """Create Jira ticket for a security finding."""
        
        # Map severity to priority
        priority_mapping = {
            'critical': 'Highest',
            'high': 'High',
            'medium': 'Medium',
            'low': 'Low'
        }
        
        # Create ticket description
        description = f"""
*Security Finding Details*

*Assessment:* {assessment['name']}
*AWS Account:* {assessment['aws_account_id']}
*Service:* {finding['service'].upper()}
*Resource:* {finding['resource_arn']}

*Description:*
{finding['description']}

*Recommendation:*
{finding['recommendation']}

*Remediation Steps:*
{chr(10).join(f"# {step}" for step in finding.get('remediation_steps', []))}

*Compliance Mappings:*
{json.dumps(finding.get('compliance_mappings', {}), indent=2)}

*Finding ID:* {finding['id']}
*Assessment Link:* https://gamechange.example.com/assessments/{assessment['id']}/findings/{finding['id']}
        """
        
        issue_dict = {
            'project': {'key': self.project_key},
            'summary': f"[{finding['severity'].upper()}] {finding['title']}",
            'description': description,
            'issuetype': {'name': 'Security Finding'},
            'priority': {'name': priority_mapping[finding['severity']]},
            'labels': [
                f"severity-{finding['severity']}",
                f"service-{finding['service']}",
                f"assessment-{assessment['id']}"
            ],
            'customfield_10001': finding['resource_arn'],  # Resource ARN field
            'customfield_10002': assessment['id']  # Assessment ID field
        }
        
        try:
            new_issue = self.jira.create_issue(fields=issue_dict)
            
            # Add finding ID to ticket for tracking
            self.jira.add_comment(
                new_issue.key, 
                f"Finding ID: {finding['id']}\nThis ticket was automatically created by AWS GameChange Security Platform."
            )
            
            return new_issue.key
            
        except Exception as e:
            raise Exception(f"Failed to create Jira ticket: {str(e)}")
    
    async def update_finding_status(self, ticket_key: str, status: str):
        """Update Jira ticket status when finding is resolved."""
        
        status_mapping = {
            'resolved': 'Done',
            'false_positive': 'Won\'t Do',
            'accepted_risk': 'Won\'t Do'
        }
        
        jira_status = status_mapping.get(status, 'In Progress')
        
        try:
            # Get available transitions
            transitions = self.jira.transitions(ticket_key)
            
            # Find the target transition
            target_transition = None
            for transition in transitions:
                if transition['to']['name'] == jira_status:
                    target_transition = transition['id']
                    break
            
            if target_transition:
                self.jira.transition_issue(ticket_key, target_transition)
                
        except Exception as e:
            raise Exception(f"Failed to update Jira ticket status: {str(e)}")

# Usage
jira_service = JiraIntegrationService(
    server="https://company.atlassian.net",
    username="security@company.com",
    api_token="your_api_token"
)

# Create ticket for critical finding
ticket_key = await jira_service.create_finding_ticket(finding, assessment)
print(f"Created Jira ticket: {ticket_key}")
```

### ServiceNow Integration

```python
# Backend: ServiceNow incident creation
import aiohttp
import base64
import json

class ServiceNowIntegrationService:
    def __init__(self, instance_url: str, username: str, password: str):
        self.instance_url = instance_url
        self.auth = base64.b64encode(f"{username}:{password}".encode()).decode()
        self.headers = {
            'Authorization': f'Basic {self.auth}',
            'Content-Type': 'application/json',
            'Accept': 'application/json'
        }
    
    async def create_security_incident(self, finding: dict, assessment: dict):
        """Create ServiceNow incident for security finding."""
        
        # Map severity to ServiceNow impact/urgency
        severity_mapping = {
            'critical': {'impact': '1', 'urgency': '1'},
            'high': {'impact': '2', 'urgency': '2'},
            'medium': {'impact': '3', 'urgency': '3'},
            'low': {'impact': '3', 'urgency': '3'}
        }
        
        mapping = severity_mapping[finding['severity']]
        
        incident_data = {
            'short_description': f"Security Finding: {finding['title']}",
            'description': f"""
Security Assessment Finding

Assessment: {assessment['name']}
AWS Account: {assessment['aws_account_id']}
Service: {finding['service'].upper()}
Resource: {finding['resource_arn']}
Severity: {finding['severity'].upper()}

Description:
{finding['description']}

Recommendation:
{finding['recommendation']}

Finding ID: {finding['id']}
Assessment Link: https://gamechange.example.com/assessments/{assessment['id']}/findings/{finding['id']}
            """,
            'category': 'Security',
            'subcategory': 'AWS Security',
            'impact': mapping['impact'],
            'urgency': mapping['urgency'],
            'assignment_group': 'Security Team',
            'caller_id': 'aws.gamechange@company.com',
            'u_finding_id': finding['id'],
            'u_assessment_id': assessment['id'],
            'u_aws_resource': finding['resource_arn']
        }
        
        async with aiohttp.ClientSession() as session:
            async with session.post(
                f"{self.instance_url}/api/now/table/incident",
                headers=self.headers,
                json=incident_data
            ) as response:
                if response.status == 201:
                    result = await response.json()
                    return result['result']['number']
                else:
                    raise Exception(f"Failed to create ServiceNow incident: {response.status}")

# Usage
servicenow_service = ServiceNowIntegrationService(
    instance_url="https://company.service-now.com",
    username="integration_user",
    password="password"
)

incident_number = await servicenow_service.create_security_incident(finding, assessment)
print(f"Created ServiceNow incident: {incident_number}")
```

## 🐛 Troubleshooting Examples

### Common Issues and Solutions

```python
# Backend: Diagnostic and troubleshooting utilities
import asyncio
import logging
from datetime import datetime, timedelta

class DiagnosticService:
    def __init__(self):
        self.logger = logging.getLogger(__name__)
    
    async def diagnose_assessment_failure(self, assessment_id: str) -> dict:
        """Diagnose why an assessment failed."""
        
        diagnosis = {
            'assessment_id': assessment_id,
            'timestamp': datetime.utcnow(),
            'issues': [],
            'recommendations': []
        }
        
        try:
            # Check assessment status and logs
            assessment = await self._get_assessment(assessment_id)
            logs = await self._get_assessment_logs(assessment_id)
            
            # Common failure patterns
            if 'AccessDenied' in str(logs):
                diagnosis['issues'].append({
                    'type': 'permissions',
                    'description': 'AWS access denied errors detected',
                    'details': 'The assessment service lacks necessary AWS permissions'
                })
                diagnosis['recommendations'].append(
                    'Verify AWS IAM role permissions and trust relationships'
                )
            
            if 'RateLimitExceeded' in str(logs):
                diagnosis['issues'].append({
                    'type': 'rate_limiting',
                    'description': 'AWS API rate limiting detected',
                    'details': 'Assessment exceeded AWS API call limits'
                })
                diagnosis['recommendations'].append(
                    'Reduce assessment scope or implement exponential backoff'
                )
            
            if 'TimeoutError' in str(logs):
                diagnosis['issues'].append({
                    'type': 'timeout',
                    'description': 'Network timeout errors detected',
                    'details': 'Assessment timed out waiting for AWS responses'
                })
                diagnosis['recommendations'].append(
                    'Check network connectivity and increase timeout values'
                )
            
            # Check resource availability
            if assessment.get('status') == 'failed':
                error_count = await self._count_errors_in_logs(logs)
                if error_count > 10:
                    diagnosis['issues'].append({
                        'type': 'multiple_errors',
                        'description': f'Multiple errors detected ({error_count})',
                        'details': 'Assessment encountered numerous errors during execution'
                    })
                    diagnosis['recommendations'].append(
                        'Review detailed logs and consider running assessment with reduced scope'
                    )
        
        except Exception as e:
            diagnosis['issues'].append({
                'type': 'diagnostic_error',
                'description': f'Failed to diagnose assessment: {str(e)}',
                'details': 'Unable to retrieve assessment information for diagnosis'
            })
        
        return diagnosis
    
    async def check_system_health(self) -> dict:
        """Perform comprehensive system health check."""
        
        health_status = {
            'timestamp': datetime.utcnow(),
            'overall_status': 'healthy',
            'components': {}
        }
        
        # Check database connectivity
        try:
            await self._check_database()
            health_status['components']['database'] = {'status': 'healthy'}
        except Exception as e:
            health_status['components']['database'] = {
                'status': 'unhealthy',
                'error': str(e)
            }
            health_status['overall_status'] = 'degraded'
        
        # Check Redis connectivity
        try:
            await self._check_redis()
            health_status['components']['redis'] = {'status': 'healthy'}
        except Exception as e:
            health_status['components']['redis'] = {
                'status': 'unhealthy',
                'error': str(e)
            }
            health_status['overall_status'] = 'degraded'
        
        # Check AWS connectivity
        try:
            await self._check_aws_connectivity()
            health_status['components']['aws'] = {'status': 'healthy'}
        except Exception as e:
            health_status['components']['aws'] = {
                'status': 'unhealthy',
                'error': str(e)
            }
            health_status['overall_status'] = 'degraded'
        
        return health_status
    
    async def _check_database(self):
        """Check database connectivity."""
        # Implementation depends on your database setup
        pass
    
    async def _check_redis(self):
        """Check Redis connectivity."""
        # Implementation depends on your Redis setup
        pass
    
    async def _check_aws_connectivity(self):
        """Check AWS API connectivity."""
        # Implementation to test AWS API calls
        pass

# Usage
diagnostic_service = DiagnosticService()

# Diagnose failed assessment
diagnosis = await diagnostic_service.diagnose_assessment_failure("assess_123")
print(f"Found {len(diagnosis['issues'])} issues")

# Check system health
health = await diagnostic_service.check_system_health()
print(f"System status: {health['overall_status']}")
```

### Performance Optimization Examples

```python
# Backend: Performance monitoring and optimization
import time
import asyncio
from functools import wraps
from typing import Dict, List

class PerformanceMonitor:
    def __init__(self):
        self.metrics = {}
    
    def measure_time(self, operation_name: str):
        """Decorator to measure operation execution time."""
        def decorator(func):
            @wraps(func)
            async def wrapper(*args, **kwargs):
                start_time = time.time()
                try:
                    result = await func(*args, **kwargs)
                    execution_time = time.time() - start_time
                    
                    if operation_name not in self.metrics:
                        self.metrics[operation_name] = []
                    
                    self.metrics[operation_name].append({
                        'execution_time': execution_time,
                        'timestamp': datetime.utcnow(),
                        'success': True
                    })
                    
                    return result
                    
                except Exception as e:
                    execution_time = time.time() - start_time
                    
                    if operation_name not in self.metrics:
                        self.metrics[operation_name] = []
                    
                    self.metrics[operation_name].append({
                        'execution_time': execution_time,
                        'timestamp': datetime.utcnow(),
                        'success': False,
                        'error': str(e)
                    })
                    
                    raise
            
            return wrapper
        return decorator
    
    def get_performance_report(self) -> Dict:
        """Generate performance report."""
        report = {}
        
        for operation, metrics in self.metrics.items():
            if not metrics:
                continue
            
            execution_times = [m['execution_time'] for m in metrics if m['success']]
            success_rate = sum(1 for m in metrics if m['success']) / len(metrics)
            
            if execution_times:
                report[operation] = {
                    'avg_execution_time': sum(execution_times) / len(execution_times),
                    'min_execution_time': min(execution_times),
                    'max_execution_time': max(execution_times),
                    'success_rate': success_rate,
                    'total_calls': len(metrics)
                }
        
        return report

# Usage with assessment service
monitor = PerformanceMonitor()

class OptimizedAssessmentService:
    def __init__(self):
        self.monitor = monitor
    
    @monitor.measure_time('create_assessment')
    async def create_assessment(self, **kwargs):
        """Optimized assessment creation with performance monitoring."""
        # Implementation with performance optimizations
        pass
    
    @monitor.measure_time('run_security_rules')
    async def run_security_rules(self, assessment_id: str):
        """Run security rules with parallel processing."""
        
        # Get all applicable rules
        rules = await self._get_applicable_rules(assessment_id)
        
        # Process rules in batches to avoid overwhelming AWS APIs
        batch_size = 5
        results = []
        
        for i in range(0, len(rules), batch_size):
            batch = rules[i:i + batch_size]
            
            # Run batch in parallel
            batch_tasks = [self._execute_rule(rule, assessment_id) for rule in batch]
            batch_results = await asyncio.gather(*batch_tasks, return_exceptions=True)
            
            results.extend(batch_results)
            
            # Add delay between batches to respect rate limits
            if i + batch_size < len(rules):
                await asyncio.sleep(1)
        
        return results

# Generate performance report
service = OptimizedAssessmentService()
await service.create_assessment(name="Test")
await service.run_security_rules("assess_123")

report = monitor.get_performance_report()
print("Performance Report:")
for operation, stats in report.items():
    print(f"{operation}: {stats['avg_execution_time']:.2f}s avg, {stats['success_rate']:.1%} success rate")
```

This comprehensive examples guide provides practical, real-world use cases for the AWS GameChange Security Assessment Platform. Each example includes both backend and frontend code, demonstrating how to integrate and extend the platform's capabilities.

The examples cover:
- Quick start scenarios for common use cases
- Complex assessment scenarios (compliance, multi-account, incident response)
- API integration patterns for different programming languages
- Frontend components and hooks for React applications
- Custom security rule development
- Automation and CI/CD integration
- Reporting and dashboard creation
- Third-party integrations (Slack, Jira, ServiceNow)
- Troubleshooting and performance optimization

These examples serve as a foundation for users to build upon and customize according to their specific security assessment needs.