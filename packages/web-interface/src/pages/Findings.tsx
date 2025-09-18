import React, { useState, useEffect } from 'react';
import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  Button,
  Chip,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  IconButton,
  Tooltip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Tabs,
  Tab,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Alert,
  AlertTitle,
  Collapse,
  Divider,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Pagination,
} from '@mui/material';
import {
  Security,
  AttachMoney,
  Speed,
  Verified,
  Warning,
  Error,
  CheckCircle,
  Info,
  ExpandMore,
  Visibility,
  Assignment,
  Close,
  FilterList,
  Download,
  Refresh,
  TrendingUp,
  TrendingDown,
  Build,
  CloudQueue,
  Storage,
  Computer,
} from '@mui/icons-material';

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

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

const TabPanel: React.FC<TabPanelProps> = ({ children, value, index }) => {
  return (
    <div hidden={value !== index}>
      {value === index && <Box>{children}</Box>}
    </div>
  );
};

export const Findings: React.FC = () => {
  const [tabValue, setTabValue] = useState(0);
  const [findings, setFindings] = useState(mockFindings);
  const [selectedFinding, setSelectedFinding] = useState<any>(null);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [filters, setFilters] = useState({
    severity: '',
    category: '',
    status: '',
    account: '',
    service: '',
  });
  const [page, setPage] = useState(1);
  const [rowsPerPage] = useState(10);

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue);
  };

  const getSeverityIcon = (severity: string) => {
    switch (severity) {
      case 'critical':
        return <Error />;
      case 'high':
        return <Warning />;
      case 'medium':
        return <Info />;
      case 'low':
        return <CheckCircle />;
      default:
        return <Info />;
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'security':
        return <Security />;
      case 'cost':
        return <AttachMoney />;
      case 'performance':
        return <Speed />;
      case 'compliance':
        return <Verified />;
      default:
        return <Info />;
    }
  };

  const getServiceIcon = (service: string) => {
    switch (service) {
      case 'EC2':
        return <Computer />;
      case 'S3':
        return <Storage />;
      case 'RDS':
        return <Storage />;
      case 'Lambda':
        return <CloudQueue />;
      default:
        return <CloudQueue />;
    }
  };

  const handleViewDetails = (finding: any) => {
    setSelectedFinding(finding);
    setDetailsOpen(true);
  };

  const handleUpdateStatus = (findingId: string, newStatus: string) => {
    setFindings(findings.map(finding => 
      finding.id === findingId 
        ? { ...finding, status: newStatus, updatedAt: new Date().toISOString() }
        : finding
    ));
  };

  const handleAssignFinding = (findingId: string, assignee: string) => {
    setFindings(findings.map(finding => 
      finding.id === findingId 
        ? { ...finding, assignedTo: assignee, updatedAt: new Date().toISOString() }
        : finding
    ));
  };

  const filteredFindings = findings.filter(finding => {
    return (
      (!filters.severity || finding.severity === filters.severity) &&
      (!filters.category || finding.category === filters.category) &&
      (!filters.status || finding.status === filters.status) &&
      (!filters.account || finding.account.includes(filters.account)) &&
      (!filters.service || finding.service === filters.service)
    );
  });

  const paginatedFindings = filteredFindings.slice(
    (page - 1) * rowsPerPage,
    page * rowsPerPage
  );

  const findingsByCategory = findings.reduce((acc, finding) => {
    acc[finding.category] = (acc[finding.category] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const findingsBySeverity = findings.reduce((acc, finding) => {
    acc[finding.severity] = (acc[finding.severity] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const totalPotentialSavings = findings
    .filter(f => f.potentialSavings)
    .reduce((sum, f) => sum + (f.potentialSavings || 0), 0);

  const renderFindingsTable = () => (
    <TableContainer component={Paper}>
      <Table>
        <TableHead>
          <TableRow>
            <TableCell>Finding</TableCell>
            <TableCell>Severity</TableCell>
            <TableCell>Category</TableCell>
            <TableCell>Resource</TableCell>
            <TableCell>Account</TableCell>
            <TableCell>Status</TableCell>
            <TableCell>Assigned To</TableCell>
            <TableCell>Potential Savings</TableCell>
            <TableCell>Actions</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {paginatedFindings.map((finding) => (
            <TableRow key={finding.id}>
              <TableCell>
                <Box>
                  <Typography variant="body1" fontWeight="500">
                    {finding.title}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" noWrap>
                    {finding.description.substring(0, 80)}...
                  </Typography>
                </Box>
              </TableCell>
              <TableCell>
                <Chip
                  icon={getSeverityIcon(finding.severity)}
                  label={finding.severity}
                  size="small"
                  sx={{
                    backgroundColor: severityColors[finding.severity as keyof typeof severityColors] + '20',
                    color: severityColors[finding.severity as keyof typeof severityColors],
                    fontWeight: 600,
                  }}
                />
              </TableCell>
              <TableCell>
                <Chip
                  icon={getCategoryIcon(finding.category)}
                  label={finding.category}
                  size="small"
                  sx={{
                    backgroundColor: categoryColors[finding.category as keyof typeof categoryColors] + '20',
                    color: categoryColors[finding.category as keyof typeof categoryColors],
                  }}
                />
              </TableCell>
              <TableCell>
                <Box display="flex" alignItems="center" gap={1}>
                  {getServiceIcon(finding.service)}
                  <Box>
                    <Typography variant="body2" fontWeight="500">
                      {finding.resource}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {finding.service} • {finding.region}
                    </Typography>
                  </Box>
                </Box>
              </TableCell>
              <TableCell>
                <Typography variant="body2">
                  {finding.account}
                </Typography>
              </TableCell>
              <TableCell>
                <Chip
                  label={finding.status.replace('_', ' ')}
                  size="small"
                  sx={{
                    backgroundColor: statusColors[finding.status as keyof typeof statusColors] + '20',
                    color: statusColors[finding.status as keyof typeof statusColors],
                  }}
                />
              </TableCell>
              <TableCell>
                <Typography variant="body2">
                  {finding.assignedTo || 'Unassigned'}
                </Typography>
              </TableCell>
              <TableCell>
                {finding.potentialSavings ? (
                  <Typography variant="body2" color="success.main" fontWeight="600">
                    ${finding.potentialSavings.toLocaleString()}
                  </Typography>
                ) : (
                  <Typography variant="body2" color="text.secondary">
                    -
                  </Typography>
                )}
              </TableCell>
              <TableCell>
                <Box display="flex" gap={0.5}>
                  <Tooltip title="View Details">
                    <IconButton 
                      size="small"
                      onClick={() => handleViewDetails(finding)}
                    >
                      <Visibility />
                    </IconButton>
                  </Tooltip>
                  <Tooltip title="Assign">
                    <IconButton size="small">
                      <Assignment />
                    </IconButton>
                  </Tooltip>
                </Box>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      
      <Box display="flex" justifyContent="center" p={2}>
        <Pagination
          count={Math.ceil(filteredFindings.length / rowsPerPage)}
          page={page}
          onChange={(event, newPage) => setPage(newPage)}
        />
      </Box>
    </TableContainer>
  );

  const renderFindingDetails = () => (
    <Dialog
      open={detailsOpen}
      onClose={() => setDetailsOpen(false)}
      maxWidth="md"
      fullWidth
    >
      {selectedFinding && (
        <>
          <DialogTitle>
            <Box display="flex" justifyContent="space-between" alignItems="center">
              <Typography variant="h6">
                {selectedFinding.title}
              </Typography>
              <IconButton onClick={() => setDetailsOpen(false)}>
                <Close />
              </IconButton>
            </Box>
          </DialogTitle>
          <DialogContent>
            <Box display="flex" flexDirection="column" gap={3}>
              {/* Status and Metadata */}
              <Box display="flex" gap={2} flexWrap="wrap">
                <Chip
                  icon={getSeverityIcon(selectedFinding.severity)}
                  label={selectedFinding.severity}
                  sx={{
                    backgroundColor: severityColors[selectedFinding.severity] + '20',
                    color: severityColors[selectedFinding.severity],
                  }}
                />
                <Chip
                  icon={getCategoryIcon(selectedFinding.category)}
                  label={selectedFinding.category}
                  sx={{
                    backgroundColor: categoryColors[selectedFinding.category] + '20',
                    color: categoryColors[selectedFinding.category],
                  }}
                />
                <Chip
                  label={selectedFinding.status.replace('_', ' ')}
                  sx={{
                    backgroundColor: statusColors[selectedFinding.status] + '20',
                    color: statusColors[selectedFinding.status],
                  }}
                />
              </Box>

              {/* Description */}
              <Box>
                <Typography variant="h6" gutterBottom>
                  Description
                </Typography>
                <Typography variant="body1">
                  {selectedFinding.description}
                </Typography>
              </Box>

              {/* Resource Information */}
              <Box>
                <Typography variant="h6" gutterBottom>
                  Resource Information
                </Typography>
                <Grid container spacing={2}>
                  <Grid item xs={6}>
                    <Typography variant="body2" color="text.secondary">
                      Resource ID
                    </Typography>
                    <Typography variant="body1">
                      {selectedFinding.resource}
                    </Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography variant="body2" color="text.secondary">
                      Service
                    </Typography>
                    <Typography variant="body1">
                      {selectedFinding.service}
                    </Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography variant="body2" color="text.secondary">
                      Account
                    </Typography>
                    <Typography variant="body1">
                      {selectedFinding.account}
                    </Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography variant="body2" color="text.secondary">
                      Region
                    </Typography>
                    <Typography variant="body1">
                      {selectedFinding.region}
                    </Typography>
                  </Grid>
                </Grid>
              </Box>

              {/* Cost Information */}
              {(selectedFinding.estimatedCost || selectedFinding.potentialSavings) && (
                <Box>
                  <Typography variant="h6" gutterBottom>
                    Cost Impact
                  </Typography>
                  <Grid container spacing={2}>
                    {selectedFinding.estimatedCost && (
                      <Grid item xs={6}>
                        <Typography variant="body2" color="text.secondary">
                          Current Monthly Cost
                        </Typography>
                        <Typography variant="body1" color="error.main">
                          ${selectedFinding.estimatedCost.toLocaleString()}
                        </Typography>
                      </Grid>
                    )}
                    {selectedFinding.potentialSavings && (
                      <Grid item xs={6}>
                        <Typography variant="body2" color="text.secondary">
                          Potential Monthly Savings
                        </Typography>
                        <Typography variant="body1" color="success.main">
                          ${selectedFinding.potentialSavings.toLocaleString()}
                        </Typography>
                      </Grid>
                    )}
                  </Grid>
                </Box>
              )}

              {/* Recommendation */}
              <Box>
                <Typography variant="h6" gutterBottom>
                  Recommendation
                </Typography>
                <Alert severity="info" sx={{ mb: 2 }}>
                  <AlertTitle>{selectedFinding.recommendation.title}</AlertTitle>
                  {selectedFinding.recommendation.description}
                </Alert>
                
                <Typography variant="subtitle1" gutterBottom>
                  Remediation Steps:
                </Typography>
                <List dense>
                  {selectedFinding.recommendation.steps.map((step: string, index: number) => (
                    <ListItem key={index}>
                      <ListItemIcon>
                        <Typography variant="body2" color="primary">
                          {index + 1}.
                        </Typography>
                      </ListItemIcon>
                      <ListItemText primary={step} />
                    </ListItem>
                  ))}
                </List>
              </Box>

              {/* Compliance Frameworks */}
              {selectedFinding.compliance.length > 0 && (
                <Box>
                  <Typography variant="h6" gutterBottom>
                    Compliance Frameworks
                  </Typography>
                  <Box display="flex" gap={1} flexWrap="wrap">
                    {selectedFinding.compliance.map((framework: string) => (
                      <Chip
                        key={framework}
                        label={framework}
                        variant="outlined"
                        size="small"
                      />
                    ))}
                  </Box>
                </Box>
              )}

              {/* Tags */}
              {selectedFinding.tags.length > 0 && (
                <Box>
                  <Typography variant="h6" gutterBottom>
                    Tags
                  </Typography>
                  <Box display="flex" gap={1} flexWrap="wrap">
                    {selectedFinding.tags.map((tag: string) => (
                      <Chip
                        key={tag}
                        label={tag}
                        variant="outlined"
                        size="small"
                      />
                    ))}
                  </Box>
                </Box>
              )}
            </Box>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setDetailsOpen(false)}>
              Close
            </Button>
            <Button variant="contained">
              Update Status
            </Button>
          </DialogActions>
        </>
      )}
    </Dialog>
  );

  return (
    <Box>
      {/* Header */}
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h4" fontWeight="bold">
          Security & Compliance Findings
        </Typography>
        <Box display="flex" gap={2}>
          <Button startIcon={<FilterList />} variant="outlined">
            Filters
          </Button>
          <Button startIcon={<Download />} variant="outlined">
            Export
          </Button>
          <Button startIcon={<Refresh />} variant="contained">
            Refresh
          </Button>
        </Box>
      </Box>

      {/* Summary Cards */}
      <Grid container spacing={3} mb={4}>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography color="text.secondary" gutterBottom>
                Total Findings
              </Typography>
              <Typography variant="h4" fontWeight="bold">
                {findings.length}
              </Typography>
              <Box display="flex" alignItems="center" gap={0.5} mt={1}>
                <TrendingUp sx={{ color: '#f44336', fontSize: 16 }} />
                <Typography variant="body2" color="text.secondary">
                  +3 from last week
                </Typography>
              </Box>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography color="text.secondary" gutterBottom>
                Critical & High
              </Typography>
              <Typography variant="h4" fontWeight="bold" color="error.main">
                {(findingsBySeverity.critical || 0) + (findingsBySeverity.high || 0)}
              </Typography>
              <Box display="flex" alignItems="center" gap={0.5} mt={1}>
                <TrendingDown sx={{ color: '#4caf50', fontSize: 16 }} />
                <Typography variant="body2" color="text.secondary">
                  -2 from yesterday
                </Typography>
              </Box>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography color="text.secondary" gutterBottom>
                Open Findings
              </Typography>
              <Typography variant="h4" fontWeight="bold" color="warning.main">
                {findings.filter(f => f.status === 'open').length}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography color="text.secondary" gutterBottom>
                Potential Savings
              </Typography>
              <Typography variant="h4" fontWeight="bold" color="success.main">
                ${totalPotentialSavings.toLocaleString()}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Filters */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6} md={2}>
              <FormControl fullWidth size="small">
                <InputLabel>Severity</InputLabel>
                <Select
                  value={filters.severity}
                  onChange={(e) => setFilters({ ...filters, severity: e.target.value })}
                >
                  <MenuItem value="">All</MenuItem>
                  <MenuItem value="critical">Critical</MenuItem>
                  <MenuItem value="high">High</MenuItem>
                  <MenuItem value="medium">Medium</MenuItem>
                  <MenuItem value="low">Low</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={6} md={2}>
              <FormControl fullWidth size="small">
                <InputLabel>Category</InputLabel>
                <Select
                  value={filters.category}
                  onChange={(e) => setFilters({ ...filters, category: e.target.value })}
                >
                  <MenuItem value="">All</MenuItem>
                  <MenuItem value="security">Security</MenuItem>
                  <MenuItem value="cost">Cost</MenuItem>
                  <MenuItem value="performance">Performance</MenuItem>
                  <MenuItem value="compliance">Compliance</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={6} md={2}>
              <FormControl fullWidth size="small">
                <InputLabel>Status</InputLabel>
                <Select
                  value={filters.status}
                  onChange={(e) => setFilters({ ...filters, status: e.target.value })}
                >
                  <MenuItem value="">All</MenuItem>
                  <MenuItem value="open">Open</MenuItem>
                  <MenuItem value="in_progress">In Progress</MenuItem>
                  <MenuItem value="resolved">Resolved</MenuItem>
                  <MenuItem value="dismissed">Dismissed</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={6} md={2}>
              <FormControl fullWidth size="small">
                <InputLabel>Service</InputLabel>
                <Select
                  value={filters.service}
                  onChange={(e) => setFilters({ ...filters, service: e.target.value })}
                >
                  <MenuItem value="">All</MenuItem>
                  <MenuItem value="EC2">EC2</MenuItem>
                  <MenuItem value="S3">S3</MenuItem>
                  <MenuItem value="RDS">RDS</MenuItem>
                  <MenuItem value="Lambda">Lambda</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={6} md={4}>
              <TextField
                fullWidth
                size="small"
                label="Search findings..."
                value={filters.account}
                onChange={(e) => setFilters({ ...filters, account: e.target.value })}
              />
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {/* Tabs */}
      <Card>
        <Tabs value={tabValue} onChange={handleTabChange}>
          <Tab label={`All Findings (${filteredFindings.length})`} />
          <Tab label={`Security (${findings.filter(f => f.category === 'security').length})`} />
          <Tab label={`Cost (${findings.filter(f => f.category === 'cost').length})`} />
          <Tab label={`Performance (${findings.filter(f => f.category === 'performance').length})`} />
          <Tab label={`Compliance (${findings.filter(f => f.category === 'compliance').length})`} />
        </Tabs>
        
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
      </Card>

      {/* Finding Details Dialog */}
      {renderFindingDetails()}
    </Box>
  );
};