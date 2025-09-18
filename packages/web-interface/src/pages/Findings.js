"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.Findings = void 0;
const react_1 = __importStar(require("react"));
const material_1 = require("@mui/material");
const icons_material_1 = require("@mui/icons-material");
// Mock findings data
const mockFindings = [
    {
        id: '1',
        title: 'S3 Bucket Publicly Accessible',
        description: 'S3 bucket "my-app-logs-bucket" has public read access enabled, potentially exposing sensitive data.',
        severity: 'critical',
        category: 'security',
        account: 'Production Account',
        accountId: '123456789012',
        region: 'us-east-1',
        resource: 'my-app-logs-bucket',
        resourceType: 'S3 Bucket',
        service: 'S3',
        status: 'open',
        createdAt: '2024-01-15T09:15:00Z',
        updatedAt: '2024-01-15T09:15:00Z',
        assignedTo: null,
        estimatedCost: null,
        potentialSavings: null,
        recommendation: {
            title: 'Remove Public Access',
            description: 'Disable public read access and implement proper IAM policies for controlled access.',
            priority: 'immediate',
            effort: 'low',
            steps: [
                'Navigate to S3 console',
                'Select the bucket "my-app-logs-bucket"',
                'Go to Permissions tab',
                'Edit Block public access settings',
                'Enable "Block all public access"',
                'Review and implement proper IAM policies for legitimate access'
            ]
        },
        compliance: ['SOC2', 'HIPAA'],
        tags: ['data-exposure', 'public-access'],
    },
    {
        id: '2',
        title: 'Underutilized EC2 Instance',
        description: 'EC2 instance "i-0123456789abcdef0" has consistently low CPU utilization (< 5%) over the past 30 days.',
        severity: 'medium',
        category: 'cost',
        account: 'Production Account',
        accountId: '123456789012',
        region: 'us-east-1',
        resource: 'i-0123456789abcdef0',
        resourceType: 'EC2 Instance',
        service: 'EC2',
        status: 'open',
        createdAt: '2024-01-14T14:30:00Z',
        updatedAt: '2024-01-14T14:30:00Z',
        assignedTo: 'john.doe@company.com',
        estimatedCost: 876.50,
        potentialSavings: 525.90,
        recommendation: {
            title: 'Right-size or Terminate Instance',
            description: 'Consider downsizing to a smaller instance type or terminating if not needed.',
            priority: 'medium',
            effort: 'medium',
            steps: [
                'Analyze application requirements',
                'Test with smaller instance type (t3.small)',
                'Monitor performance after downsizing',
                'Update auto-scaling policies if applicable'
            ]
        },
        compliance: [],
        tags: ['cost-optimization', 'underutilized'],
    },
    {
        id: '3',
        title: 'RDS Instance Without Encryption',
        description: 'RDS instance "main-database" does not have encryption at rest enabled.',
        severity: 'high',
        category: 'security',
        account: 'Production Account',
        accountId: '123456789012',
        region: 'us-east-1',
        resource: 'main-database',
        resourceType: 'RDS Instance',
        service: 'RDS',
        status: 'in_progress',
        createdAt: '2024-01-15T08:30:00Z',
        updatedAt: '2024-01-15T10:00:00Z',
        assignedTo: 'security-team@company.com',
        estimatedCost: null,
        potentialSavings: null,
        recommendation: {
            title: 'Enable Encryption at Rest',
            description: 'Create encrypted snapshot and restore to new encrypted instance.',
            priority: 'high',
            effort: 'high',
            steps: [
                'Create snapshot of current RDS instance',
                'Copy snapshot with encryption enabled',
                'Restore from encrypted snapshot',
                'Update application connection strings',
                'Test application connectivity',
                'Delete old unencrypted instance'
            ]
        },
        compliance: ['SOC2', 'HIPAA', 'PCI-DSS'],
        tags: ['encryption', 'data-protection'],
    },
    {
        id: '4',
        title: 'Lambda Function Cold Start Performance',
        description: 'Lambda function "user-authentication" has high cold start latency affecting user experience.',
        severity: 'medium',
        category: 'performance',
        account: 'Production Account',
        accountId: '123456789012',
        region: 'us-east-1',
        resource: 'user-authentication',
        resourceType: 'Lambda Function',
        service: 'Lambda',
        status: 'resolved',
        createdAt: '2024-01-10T11:20:00Z',
        updatedAt: '2024-01-12T16:45:00Z',
        assignedTo: 'dev-team@company.com',
        estimatedCost: null,
        potentialSavings: null,
        recommendation: {
            title: 'Optimize Cold Start Performance',
            description: 'Implement provisioned concurrency and optimize function initialization.',
            priority: 'medium',
            effort: 'medium',
            steps: [
                'Enable provisioned concurrency',
                'Optimize function initialization code',
                'Reduce package size',
                'Consider connection pooling',
                'Monitor performance metrics'
            ]
        },
        compliance: [],
        tags: ['performance', 'cold-start'],
    },
];
const severityColors = {
    critical: '#f44336',
    high: '#ff9800',
    medium: '#2196f3',
    low: '#4caf50',
};
const categoryColors = {
    security: '#f44336',
    cost: '#ff9800',
    performance: '#2196f3',
    compliance: '#4caf50',
};
const statusColors = {
    open: '#f44336',
    in_progress: '#ff9800',
    resolved: '#4caf50',
    dismissed: '#757575',
};
const TabPanel = ({ children, value, index }) => {
    return (<div hidden={value !== index}>
      {value === index && <material_1.Box>{children}</material_1.Box>}
    </div>);
};
const Findings = () => {
    const [tabValue, setTabValue] = (0, react_1.useState)(0);
    const [findings, setFindings] = (0, react_1.useState)(mockFindings);
    const [selectedFinding, setSelectedFinding] = (0, react_1.useState)(null);
    const [detailsOpen, setDetailsOpen] = (0, react_1.useState)(false);
    const [filters, setFilters] = (0, react_1.useState)({
        severity: '',
        category: '',
        status: '',
        account: '',
        service: '',
    });
    const [page, setPage] = (0, react_1.useState)(1);
    const [rowsPerPage] = (0, react_1.useState)(10);
    const handleTabChange = (event, newValue) => {
        setTabValue(newValue);
    };
    const getSeverityIcon = (severity) => {
        switch (severity) {
            case 'critical':
                return <icons_material_1.Error />;
            case 'high':
                return <icons_material_1.Warning />;
            case 'medium':
                return <icons_material_1.Info />;
            case 'low':
                return <icons_material_1.CheckCircle />;
            default:
                return <icons_material_1.Info />;
        }
    };
    const getCategoryIcon = (category) => {
        switch (category) {
            case 'security':
                return <icons_material_1.Security />;
            case 'cost':
                return <icons_material_1.AttachMoney />;
            case 'performance':
                return <icons_material_1.Speed />;
            case 'compliance':
                return <icons_material_1.Verified />;
            default:
                return <icons_material_1.Info />;
        }
    };
    const getServiceIcon = (service) => {
        switch (service) {
            case 'EC2':
                return <icons_material_1.Computer />;
            case 'S3':
                return <icons_material_1.Storage />;
            case 'RDS':
                return <icons_material_1.Storage />;
            case 'Lambda':
                return <icons_material_1.CloudQueue />;
            default:
                return <icons_material_1.CloudQueue />;
        }
    };
    const handleViewDetails = (finding) => {
        setSelectedFinding(finding);
        setDetailsOpen(true);
    };
    const handleUpdateStatus = (findingId, newStatus) => {
        setFindings(findings.map(finding => finding.id === findingId
            ? { ...finding, status: newStatus, updatedAt: new Date().toISOString() }
            : finding));
    };
    const handleAssignFinding = (findingId, assignee) => {
        setFindings(findings.map(finding => finding.id === findingId
            ? { ...finding, assignedTo: assignee, updatedAt: new Date().toISOString() }
            : finding));
    };
    const filteredFindings = findings.filter(finding => {
        return ((!filters.severity || finding.severity === filters.severity) &&
            (!filters.category || finding.category === filters.category) &&
            (!filters.status || finding.status === filters.status) &&
            (!filters.account || finding.account.includes(filters.account)) &&
            (!filters.service || finding.service === filters.service));
    });
    const paginatedFindings = filteredFindings.slice((page - 1) * rowsPerPage, page * rowsPerPage);
    const findingsByCategory = findings.reduce((acc, finding) => {
        acc[finding.category] = (acc[finding.category] || 0) + 1;
        return acc;
    }, {});
    const findingsBySeverity = findings.reduce((acc, finding) => {
        acc[finding.severity] = (acc[finding.severity] || 0) + 1;
        return acc;
    }, {});
    const totalPotentialSavings = findings
        .filter(f => f.potentialSavings)
        .reduce((sum, f) => sum + (f.potentialSavings || 0), 0);
    const renderFindingsTable = () => (<material_1.TableContainer component={material_1.Paper}>
      <material_1.Table>
        <material_1.TableHead>
          <material_1.TableRow>
            <material_1.TableCell>Finding</material_1.TableCell>
            <material_1.TableCell>Severity</material_1.TableCell>
            <material_1.TableCell>Category</material_1.TableCell>
            <material_1.TableCell>Resource</material_1.TableCell>
            <material_1.TableCell>Account</material_1.TableCell>
            <material_1.TableCell>Status</material_1.TableCell>
            <material_1.TableCell>Assigned To</material_1.TableCell>
            <material_1.TableCell>Potential Savings</material_1.TableCell>
            <material_1.TableCell>Actions</material_1.TableCell>
          </material_1.TableRow>
        </material_1.TableHead>
        <material_1.TableBody>
          {paginatedFindings.map((finding) => (<material_1.TableRow key={finding.id}>
              <material_1.TableCell>
                <material_1.Box>
                  <material_1.Typography variant="body1" fontWeight="500">
                    {finding.title}
                  </material_1.Typography>
                  <material_1.Typography variant="body2" color="text.secondary" noWrap>
                    {finding.description.substring(0, 80)}...
                  </material_1.Typography>
                </material_1.Box>
              </material_1.TableCell>
              <material_1.TableCell>
                <material_1.Chip icon={getSeverityIcon(finding.severity)} label={finding.severity} size="small" sx={{
                backgroundColor: severityColors[finding.severity] + '20',
                color: severityColors[finding.severity],
                fontWeight: 600,
            }}/>
              </material_1.TableCell>
              <material_1.TableCell>
                <material_1.Chip icon={getCategoryIcon(finding.category)} label={finding.category} size="small" sx={{
                backgroundColor: categoryColors[finding.category] + '20',
                color: categoryColors[finding.category],
            }}/>
              </material_1.TableCell>
              <material_1.TableCell>
                <material_1.Box display="flex" alignItems="center" gap={1}>
                  {getServiceIcon(finding.service)}
                  <material_1.Box>
                    <material_1.Typography variant="body2" fontWeight="500">
                      {finding.resource}
                    </material_1.Typography>
                    <material_1.Typography variant="caption" color="text.secondary">
                      {finding.service} • {finding.region}
                    </material_1.Typography>
                  </material_1.Box>
                </material_1.Box>
              </material_1.TableCell>
              <material_1.TableCell>
                <material_1.Typography variant="body2">
                  {finding.account}
                </material_1.Typography>
              </material_1.TableCell>
              <material_1.TableCell>
                <material_1.Chip label={finding.status.replace('_', ' ')} size="small" sx={{
                backgroundColor: statusColors[finding.status] + '20',
                color: statusColors[finding.status],
            }}/>
              </material_1.TableCell>
              <material_1.TableCell>
                <material_1.Typography variant="body2">
                  {finding.assignedTo || 'Unassigned'}
                </material_1.Typography>
              </material_1.TableCell>
              <material_1.TableCell>
                {finding.potentialSavings ? (<material_1.Typography variant="body2" color="success.main" fontWeight="600">
                    ${finding.potentialSavings.toLocaleString()}
                  </material_1.Typography>) : (<material_1.Typography variant="body2" color="text.secondary">
                    -
                  </material_1.Typography>)}
              </material_1.TableCell>
              <material_1.TableCell>
                <material_1.Box display="flex" gap={0.5}>
                  <material_1.Tooltip title="View Details">
                    <material_1.IconButton size="small" onClick={() => handleViewDetails(finding)}>
                      <icons_material_1.Visibility />
                    </material_1.IconButton>
                  </material_1.Tooltip>
                  <material_1.Tooltip title="Assign">
                    <material_1.IconButton size="small">
                      <icons_material_1.Assignment />
                    </material_1.IconButton>
                  </material_1.Tooltip>
                </material_1.Box>
              </material_1.TableCell>
            </material_1.TableRow>))}
        </material_1.TableBody>
      </material_1.Table>
      
      <material_1.Box display="flex" justifyContent="center" p={2}>
        <material_1.Pagination count={Math.ceil(filteredFindings.length / rowsPerPage)} page={page} onChange={(event, newPage) => setPage(newPage)}/>
      </material_1.Box>
    </material_1.TableContainer>);
    const renderFindingDetails = () => (<material_1.Dialog open={detailsOpen} onClose={() => setDetailsOpen(false)} maxWidth="md" fullWidth>
      {selectedFinding && (<>
          <material_1.DialogTitle>
            <material_1.Box display="flex" justifyContent="space-between" alignItems="center">
              <material_1.Typography variant="h6">
                {selectedFinding.title}
              </material_1.Typography>
              <material_1.IconButton onClick={() => setDetailsOpen(false)}>
                <icons_material_1.Close />
              </material_1.IconButton>
            </material_1.Box>
          </material_1.DialogTitle>
          <material_1.DialogContent>
            <material_1.Box display="flex" flexDirection="column" gap={3}>
              {/* Status and Metadata */}
              <material_1.Box display="flex" gap={2} flexWrap="wrap">
                <material_1.Chip icon={getSeverityIcon(selectedFinding.severity)} label={selectedFinding.severity} sx={{
                backgroundColor: severityColors[selectedFinding.severity] + '20',
                color: severityColors[selectedFinding.severity],
            }}/>
                <material_1.Chip icon={getCategoryIcon(selectedFinding.category)} label={selectedFinding.category} sx={{
                backgroundColor: categoryColors[selectedFinding.category] + '20',
                color: categoryColors[selectedFinding.category],
            }}/>
                <material_1.Chip label={selectedFinding.status.replace('_', ' ')} sx={{
                backgroundColor: statusColors[selectedFinding.status] + '20',
                color: statusColors[selectedFinding.status],
            }}/>
              </material_1.Box>

              {/* Description */}
              <material_1.Box>
                <material_1.Typography variant="h6" gutterBottom>
                  Description
                </material_1.Typography>
                <material_1.Typography variant="body1">
                  {selectedFinding.description}
                </material_1.Typography>
              </material_1.Box>

              {/* Resource Information */}
              <material_1.Box>
                <material_1.Typography variant="h6" gutterBottom>
                  Resource Information
                </material_1.Typography>
                <material_1.Grid container spacing={2}>
                  <material_1.Grid item xs={6}>
                    <material_1.Typography variant="body2" color="text.secondary">
                      Resource ID
                    </material_1.Typography>
                    <material_1.Typography variant="body1">
                      {selectedFinding.resource}
                    </material_1.Typography>
                  </material_1.Grid>
                  <material_1.Grid item xs={6}>
                    <material_1.Typography variant="body2" color="text.secondary">
                      Service
                    </material_1.Typography>
                    <material_1.Typography variant="body1">
                      {selectedFinding.service}
                    </material_1.Typography>
                  </material_1.Grid>
                  <material_1.Grid item xs={6}>
                    <material_1.Typography variant="body2" color="text.secondary">
                      Account
                    </material_1.Typography>
                    <material_1.Typography variant="body1">
                      {selectedFinding.account}
                    </material_1.Typography>
                  </material_1.Grid>
                  <material_1.Grid item xs={6}>
                    <material_1.Typography variant="body2" color="text.secondary">
                      Region
                    </material_1.Typography>
                    <material_1.Typography variant="body1">
                      {selectedFinding.region}
                    </material_1.Typography>
                  </material_1.Grid>
                </material_1.Grid>
              </material_1.Box>

              {/* Cost Information */}
              {(selectedFinding.estimatedCost || selectedFinding.potentialSavings) && (<material_1.Box>
                  <material_1.Typography variant="h6" gutterBottom>
                    Cost Impact
                  </material_1.Typography>
                  <material_1.Grid container spacing={2}>
                    {selectedFinding.estimatedCost && (<material_1.Grid item xs={6}>
                        <material_1.Typography variant="body2" color="text.secondary">
                          Current Monthly Cost
                        </material_1.Typography>
                        <material_1.Typography variant="body1" color="error.main">
                          ${selectedFinding.estimatedCost.toLocaleString()}
                        </material_1.Typography>
                      </material_1.Grid>)}
                    {selectedFinding.potentialSavings && (<material_1.Grid item xs={6}>
                        <material_1.Typography variant="body2" color="text.secondary">
                          Potential Monthly Savings
                        </material_1.Typography>
                        <material_1.Typography variant="body1" color="success.main">
                          ${selectedFinding.potentialSavings.toLocaleString()}
                        </material_1.Typography>
                      </material_1.Grid>)}
                  </material_1.Grid>
                </material_1.Box>)}

              {/* Recommendation */}
              <material_1.Box>
                <material_1.Typography variant="h6" gutterBottom>
                  Recommendation
                </material_1.Typography>
                <material_1.Alert severity="info" sx={{ mb: 2 }}>
                  <material_1.AlertTitle>{selectedFinding.recommendation.title}</material_1.AlertTitle>
                  {selectedFinding.recommendation.description}
                </material_1.Alert>
                
                <material_1.Typography variant="subtitle1" gutterBottom>
                  Remediation Steps:
                </material_1.Typography>
                <material_1.List dense>
                  {selectedFinding.recommendation.steps.map((step, index) => (<material_1.ListItem key={index}>
                      <material_1.ListItemIcon>
                        <material_1.Typography variant="body2" color="primary">
                          {index + 1}.
                        </material_1.Typography>
                      </material_1.ListItemIcon>
                      <material_1.ListItemText primary={step}/>
                    </material_1.ListItem>))}
                </material_1.List>
              </material_1.Box>

              {/* Compliance Frameworks */}
              {selectedFinding.compliance.length > 0 && (<material_1.Box>
                  <material_1.Typography variant="h6" gutterBottom>
                    Compliance Frameworks
                  </material_1.Typography>
                  <material_1.Box display="flex" gap={1} flexWrap="wrap">
                    {selectedFinding.compliance.map((framework) => (<material_1.Chip key={framework} label={framework} variant="outlined" size="small"/>))}
                  </material_1.Box>
                </material_1.Box>)}

              {/* Tags */}
              {selectedFinding.tags.length > 0 && (<material_1.Box>
                  <material_1.Typography variant="h6" gutterBottom>
                    Tags
                  </material_1.Typography>
                  <material_1.Box display="flex" gap={1} flexWrap="wrap">
                    {selectedFinding.tags.map((tag) => (<material_1.Chip key={tag} label={tag} variant="outlined" size="small"/>))}
                  </material_1.Box>
                </material_1.Box>)}
            </material_1.Box>
          </material_1.DialogContent>
          <material_1.DialogActions>
            <material_1.Button onClick={() => setDetailsOpen(false)}>
              Close
            </material_1.Button>
            <material_1.Button variant="contained">
              Update Status
            </material_1.Button>
          </material_1.DialogActions>
        </>)}
    </material_1.Dialog>);
    return (<material_1.Box>
      {/* Header */}
      <material_1.Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <material_1.Typography variant="h4" fontWeight="bold">
          Security & Compliance Findings
        </material_1.Typography>
        <material_1.Box display="flex" gap={2}>
          <material_1.Button startIcon={<icons_material_1.FilterList />} variant="outlined">
            Filters
          </material_1.Button>
          <material_1.Button startIcon={<icons_material_1.Download />} variant="outlined">
            Export
          </material_1.Button>
          <material_1.Button startIcon={<icons_material_1.Refresh />} variant="contained">
            Refresh
          </material_1.Button>
        </material_1.Box>
      </material_1.Box>

      {/* Summary Cards */}
      <material_1.Grid container spacing={3} mb={4}>
        <material_1.Grid item xs={12} sm={6} md={3}>
          <material_1.Card>
            <material_1.CardContent>
              <material_1.Typography color="text.secondary" gutterBottom>
                Total Findings
              </material_1.Typography>
              <material_1.Typography variant="h4" fontWeight="bold">
                {findings.length}
              </material_1.Typography>
              <material_1.Box display="flex" alignItems="center" gap={0.5} mt={1}>
                <icons_material_1.TrendingUp sx={{ color: '#f44336', fontSize: 16 }}/>
                <material_1.Typography variant="body2" color="text.secondary">
                  +3 from last week
                </material_1.Typography>
              </material_1.Box>
            </material_1.CardContent>
          </material_1.Card>
        </material_1.Grid>
        <material_1.Grid item xs={12} sm={6} md={3}>
          <material_1.Card>
            <material_1.CardContent>
              <material_1.Typography color="text.secondary" gutterBottom>
                Critical & High
              </material_1.Typography>
              <material_1.Typography variant="h4" fontWeight="bold" color="error.main">
                {(findingsBySeverity.critical || 0) + (findingsBySeverity.high || 0)}
              </material_1.Typography>
              <material_1.Box display="flex" alignItems="center" gap={0.5} mt={1}>
                <icons_material_1.TrendingDown sx={{ color: '#4caf50', fontSize: 16 }}/>
                <material_1.Typography variant="body2" color="text.secondary">
                  -2 from yesterday
                </material_1.Typography>
              </material_1.Box>
            </material_1.CardContent>
          </material_1.Card>
        </material_1.Grid>
        <material_1.Grid item xs={12} sm={6} md={3}>
          <material_1.Card>
            <material_1.CardContent>
              <material_1.Typography color="text.secondary" gutterBottom>
                Open Findings
              </material_1.Typography>
              <material_1.Typography variant="h4" fontWeight="bold" color="warning.main">
                {findings.filter(f => f.status === 'open').length}
              </material_1.Typography>
            </material_1.CardContent>
          </material_1.Card>
        </material_1.Grid>
        <material_1.Grid item xs={12} sm={6} md={3}>
          <material_1.Card>
            <material_1.CardContent>
              <material_1.Typography color="text.secondary" gutterBottom>
                Potential Savings
              </material_1.Typography>
              <material_1.Typography variant="h4" fontWeight="bold" color="success.main">
                ${totalPotentialSavings.toLocaleString()}
              </material_1.Typography>
            </material_1.CardContent>
          </material_1.Card>
        </material_1.Grid>
      </material_1.Grid>

      {/* Filters */}
      <material_1.Card sx={{ mb: 3 }}>
        <material_1.CardContent>
          <material_1.Grid container spacing={2}>
            <material_1.Grid item xs={12} sm={6} md={2}>
              <material_1.FormControl fullWidth size="small">
                <material_1.InputLabel>Severity</material_1.InputLabel>
                <material_1.Select value={filters.severity} onChange={(e) => setFilters({ ...filters, severity: e.target.value })}>
                  <material_1.MenuItem value="">All</material_1.MenuItem>
                  <material_1.MenuItem value="critical">Critical</material_1.MenuItem>
                  <material_1.MenuItem value="high">High</material_1.MenuItem>
                  <material_1.MenuItem value="medium">Medium</material_1.MenuItem>
                  <material_1.MenuItem value="low">Low</material_1.MenuItem>
                </material_1.Select>
              </material_1.FormControl>
            </material_1.Grid>
            <material_1.Grid item xs={12} sm={6} md={2}>
              <material_1.FormControl fullWidth size="small">
                <material_1.InputLabel>Category</material_1.InputLabel>
                <material_1.Select value={filters.category} onChange={(e) => setFilters({ ...filters, category: e.target.value })}>
                  <material_1.MenuItem value="">All</material_1.MenuItem>
                  <material_1.MenuItem value="security">Security</material_1.MenuItem>
                  <material_1.MenuItem value="cost">Cost</material_1.MenuItem>
                  <material_1.MenuItem value="performance">Performance</material_1.MenuItem>
                  <material_1.MenuItem value="compliance">Compliance</material_1.MenuItem>
                </material_1.Select>
              </material_1.FormControl>
            </material_1.Grid>
            <material_1.Grid item xs={12} sm={6} md={2}>
              <material_1.FormControl fullWidth size="small">
                <material_1.InputLabel>Status</material_1.InputLabel>
                <material_1.Select value={filters.status} onChange={(e) => setFilters({ ...filters, status: e.target.value })}>
                  <material_1.MenuItem value="">All</material_1.MenuItem>
                  <material_1.MenuItem value="open">Open</material_1.MenuItem>
                  <material_1.MenuItem value="in_progress">In Progress</material_1.MenuItem>
                  <material_1.MenuItem value="resolved">Resolved</material_1.MenuItem>
                  <material_1.MenuItem value="dismissed">Dismissed</material_1.MenuItem>
                </material_1.Select>
              </material_1.FormControl>
            </material_1.Grid>
            <material_1.Grid item xs={12} sm={6} md={2}>
              <material_1.FormControl fullWidth size="small">
                <material_1.InputLabel>Service</material_1.InputLabel>
                <material_1.Select value={filters.service} onChange={(e) => setFilters({ ...filters, service: e.target.value })}>
                  <material_1.MenuItem value="">All</material_1.MenuItem>
                  <material_1.MenuItem value="EC2">EC2</material_1.MenuItem>
                  <material_1.MenuItem value="S3">S3</material_1.MenuItem>
                  <material_1.MenuItem value="RDS">RDS</material_1.MenuItem>
                  <material_1.MenuItem value="Lambda">Lambda</material_1.MenuItem>
                </material_1.Select>
              </material_1.FormControl>
            </material_1.Grid>
            <material_1.Grid item xs={12} sm={6} md={4}>
              <material_1.TextField fullWidth size="small" label="Search findings..." value={filters.account} onChange={(e) => setFilters({ ...filters, account: e.target.value })}/>
            </material_1.Grid>
          </material_1.Grid>
        </material_1.CardContent>
      </material_1.Card>

      {/* Tabs */}
      <material_1.Card>
        <material_1.Tabs value={tabValue} onChange={handleTabChange}>
          <material_1.Tab label={`All Findings (${filteredFindings.length})`}/>
          <material_1.Tab label={`Security (${findings.filter(f => f.category === 'security').length})`}/>
          <material_1.Tab label={`Cost (${findings.filter(f => f.category === 'cost').length})`}/>
          <material_1.Tab label={`Performance (${findings.filter(f => f.category === 'performance').length})`}/>
          <material_1.Tab label={`Compliance (${findings.filter(f => f.category === 'compliance').length})`}/>
        </material_1.Tabs>
        
        <TabPanel value={tabValue} index={0}>
          {renderFindingsTable()}
        </TabPanel>
        
        <TabPanel value={tabValue} index={1}>
          {renderFindingsTable()}
        </TabPanel>
        
        <TabPanel value={tabValue} index={2}>
          {renderFindingsTable()}
        </TabPanel>
        
        <TabPanel value={tabValue} index={3}>
          {renderFindingsTable()}
        </TabPanel>
        
        <TabPanel value={tabValue} index={4}>
          {renderFindingsTable()}
        </TabPanel>
      </material_1.Card>

      {/* Finding Details Dialog */}
      {renderFindingDetails()}
    </material_1.Box>);
};
exports.Findings = Findings;
//# sourceMappingURL=Findings.js.map