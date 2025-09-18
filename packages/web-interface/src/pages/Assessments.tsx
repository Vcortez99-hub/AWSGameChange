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
  Checkbox,
  FormControlLabel,
  FormGroup,
  LinearProgress,
  Alert,
  Tabs,
  Tab,
  Accordion,
  AccordionSummary,
  AccordionDetails,
} from '@mui/material';
import {
  Add,
  PlayArrow,
  Pause,
  Stop,
  Visibility,
  Download,
  Delete,
  Edit,
  ExpandMore,
  Security,
  AttachMoney,
  Speed,
  Verified,
  Warning,
  Error,
  CheckCircle,
  Schedule,
} from '@mui/icons-material';

// Mock data
const mockAssessments = [
  {
    id: '1',
    name: 'Production Security Audit',
    account: 'Production Account (123456789012)',
    status: 'completed',
    progress: 100,
    createdAt: '2024-01-15T08:00:00Z',
    completedAt: '2024-01-15T10:30:00Z',
    duration: '2h 30m',
    score: 82,
    findings: {
      critical: 2,
      high: 5,
      medium: 8,
      low: 12,
    },
    categories: ['security', 'compliance'],
    regions: ['us-east-1', 'us-west-2'],
  },
  {
    id: '2',
    name: 'Cost Optimization Review',
    account: 'Development Account (987654321098)',
    status: 'running',
    progress: 65,
    createdAt: '2024-01-15T14:00:00Z',
    completedAt: null,
    duration: null,
    score: null,
    findings: null,
    categories: ['cost', 'performance'],
    regions: ['us-east-1'],
  },
  {
    id: '3',
    name: 'Compliance Check - SOC2',
    account: 'Staging Account (456789012345)',
    status: 'failed',
    progress: 45,
    createdAt: '2024-01-14T16:00:00Z',
    completedAt: '2024-01-14T17:15:00Z',
    duration: '1h 15m',
    score: null,
    findings: null,
    categories: ['compliance'],
    regions: ['us-east-1', 'eu-west-1'],
    error: 'Authentication failed for RDS service',
  },
];

const mockAccounts = [
  { id: '123456789012', name: 'Production Account', region: 'us-east-1' },
  { id: '987654321098', name: 'Development Account', region: 'us-east-1' },
  { id: '456789012345', name: 'Staging Account', region: 'us-east-1' },
];

const assessmentCategories = [
  { id: 'security', name: 'Security', icon: <Security />, color: '#f44336' },
  { id: 'cost', name: 'Cost Optimization', icon: <AttachMoney />, color: '#ff9800' },
  { id: 'performance', name: 'Performance', icon: <Speed />, color: '#2196f3' },
  { id: 'compliance', name: 'Compliance', icon: <Verified />, color: '#4caf50' },
];

const awsRegions = [
  'us-east-1', 'us-east-2', 'us-west-1', 'us-west-2',
  'eu-west-1', 'eu-west-2', 'eu-central-1',
  'ap-southeast-1', 'ap-southeast-2', 'ap-northeast-1',
];

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

const TabPanel: React.FC<TabPanelProps> = ({ children, value, index }) => {
  return (
    <div hidden={value !== index}>
      {value === index && <Box sx={{ p: 3 }}>{children}</Box>}
    </div>
  );
};

export const Assessments: React.FC = () => {
  const [tabValue, setTabValue] = useState(0);
  const [assessments, setAssessments] = useState(mockAssessments);
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [selectedAssessment, setSelectedAssessment] = useState<string | null>(null);
  
  // Create Assessment Form State
  const [newAssessment, setNewAssessment] = useState({
    name: '',
    description: '',
    accountId: '',
    categories: [] as string[],
    regions: [] as string[],
    schedule: 'immediate',
    scheduledDate: '',
  });

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'success';
      case 'running':
        return 'info';
      case 'failed':
        return 'error';
      case 'scheduled':
        return 'warning';
      default:
        return 'default';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <CheckCircle />;
      case 'running':
        return <PlayArrow />;
      case 'failed':
        return <Error />;
      case 'scheduled':
        return <Schedule />;
      default:
        return <CheckCircle />;
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical':
        return '#f44336';
      case 'high':
        return '#ff9800';
      case 'medium':
        return '#2196f3';
      case 'low':
        return '#4caf50';
      default:
        return '#757575';
    }
  };

  const handleCreateAssessment = () => {
    // Validate form
    if (!newAssessment.name || !newAssessment.accountId || newAssessment.categories.length === 0) {
      return;
    }

    const assessment = {
      id: Date.now().toString(),
      name: newAssessment.name,
      account: mockAccounts.find(acc => acc.id === newAssessment.accountId)?.name || '',
      status: newAssessment.schedule === 'immediate' ? 'running' : 'scheduled',
      progress: 0,
      createdAt: new Date().toISOString(),
      completedAt: null,
      duration: null,
      score: null,
      findings: null,
      categories: newAssessment.categories,
      regions: newAssessment.regions,
    };

    setAssessments([assessment, ...assessments]);
    setCreateDialogOpen(false);
    
    // Reset form
    setNewAssessment({
      name: '',
      description: '',
      accountId: '',
      categories: [],
      regions: [],
      schedule: 'immediate',
      scheduledDate: '',
    });
  };

  const handleCategoryToggle = (categoryId: string) => {
    const updatedCategories = newAssessment.categories.includes(categoryId)
      ? newAssessment.categories.filter(id => id !== categoryId)
      : [...newAssessment.categories, categoryId];
    
    setNewAssessment({ ...newAssessment, categories: updatedCategories });
  };

  const handleRegionToggle = (region: string) => {
    const updatedRegions = newAssessment.regions.includes(region)
      ? newAssessment.regions.filter(r => r !== region)
      : [...newAssessment.regions, region];
    
    setNewAssessment({ ...newAssessment, regions: updatedRegions });
  };

  const handleStopAssessment = (assessmentId: string) => {
    setAssessments(assessments.map(assessment => 
      assessment.id === assessmentId 
        ? { ...assessment, status: 'stopped' }
        : assessment
    ));
  };

  const handleDeleteAssessment = (assessmentId: string) => {
    setAssessments(assessments.filter(assessment => assessment.id !== assessmentId));
  };

  const renderAssessmentsList = () => (
    <TableContainer component={Paper}>
      <Table>
        <TableHead>
          <TableRow>
            <TableCell>Assessment Name</TableCell>
            <TableCell>Account</TableCell>
            <TableCell>Status</TableCell>
            <TableCell>Progress</TableCell>
            <TableCell>Categories</TableCell>
            <TableCell>Created</TableCell>
            <TableCell>Score</TableCell>
            <TableCell>Findings</TableCell>
            <TableCell>Actions</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {assessments.map((assessment) => (
            <TableRow key={assessment.id}>
              <TableCell>
                <Typography variant="body1" fontWeight="500">
                  {assessment.name}
                </Typography>
              </TableCell>
              <TableCell>
                <Typography variant="body2">
                  {assessment.account}
                </Typography>
              </TableCell>
              <TableCell>
                <Chip
                  icon={getStatusIcon(assessment.status)}
                  label={assessment.status}
                  color={getStatusColor(assessment.status) as any}
                  size="small"
                />
                {assessment.error && (
                  <Tooltip title={assessment.error}>
                    <Warning sx={{ color: '#f44336', ml: 1, fontSize: 16 }} />
                  </Tooltip>
                )}
              </TableCell>
              <TableCell>
                <Box display="flex" alignItems="center" gap={1}>
                  <LinearProgress
                    variant="determinate"
                    value={assessment.progress}
                    sx={{ width: 60, height: 6, borderRadius: 3 }}
                  />
                  <Typography variant="body2">
                    {assessment.progress}%
                  </Typography>
                </Box>
              </TableCell>
              <TableCell>
                <Box display="flex" gap={0.5} flexWrap="wrap">
                  {assessment.categories.map((category) => {
                    const categoryInfo = assessmentCategories.find(c => c.id === category);
                    return (
                      <Chip
                        key={category}
                        label={categoryInfo?.name}
                        size="small"
                        sx={{
                          backgroundColor: categoryInfo?.color + '20',
                          color: categoryInfo?.color,
                        }}
                      />
                    );
                  })}
                </Box>
              </TableCell>
              <TableCell>
                <Typography variant="body2">
                  {new Date(assessment.createdAt).toLocaleDateString()}
                </Typography>
              </TableCell>
              <TableCell>
                {assessment.score ? (
                  <Chip
                    label={assessment.score}
                    color={assessment.score >= 80 ? 'success' : 'warning'}
                    size="small"
                  />
                ) : (
                  <Typography variant="body2" color="text.secondary">
                    -
                  </Typography>
                )}
              </TableCell>
              <TableCell>
                {assessment.findings ? (
                  <Box display="flex" gap={0.5}>
                    {Object.entries(assessment.findings).map(([severity, count]) => (
                      count > 0 && (
                        <Chip
                          key={severity}
                          label={`${count}`}
                          size="small"
                          sx={{
                            backgroundColor: getSeverityColor(severity) + '20',
                            color: getSeverityColor(severity),
                            minWidth: 24,
                          }}
                        />
                      )
                    ))}
                  </Box>
                ) : (
                  <Typography variant="body2" color="text.secondary">
                    -
                  </Typography>
                )}
              </TableCell>
              <TableCell>
                <Box display="flex" gap={0.5}>
                  <Tooltip title="View Details">
                    <IconButton size="small">
                      <Visibility />
                    </IconButton>
                  </Tooltip>
                  {assessment.status === 'running' && (
                    <Tooltip title="Stop Assessment">
                      <IconButton 
                        size="small" 
                        onClick={() => handleStopAssessment(assessment.id)}
                      >
                        <Stop />
                      </IconButton>
                    </Tooltip>
                  )}
                  {assessment.status === 'completed' && (
                    <Tooltip title="Download Report">
                      <IconButton size="small">
                        <Download />
                      </IconButton>
                    </Tooltip>
                  )}
                  <Tooltip title="Delete">
                    <IconButton 
                      size="small" 
                      onClick={() => handleDeleteAssessment(assessment.id)}
                    >
                      <Delete />
                    </IconButton>
                  </Tooltip>
                </Box>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );

  const renderCreateAssessmentDialog = () => (
    <Dialog 
      open={createDialogOpen} 
      onClose={() => setCreateDialogOpen(false)}
      maxWidth="md"
      fullWidth
    >
      <DialogTitle>Create New Assessment</DialogTitle>
      <DialogContent>
        <Box display="flex" flexDirection="column" gap={3} pt={1}>
          {/* Basic Information */}
          <TextField
            label="Assessment Name"
            value={newAssessment.name}
            onChange={(e) => setNewAssessment({ ...newAssessment, name: e.target.value })}
            fullWidth
            required
          />
          
          <TextField
            label="Description"
            value={newAssessment.description}
            onChange={(e) => setNewAssessment({ ...newAssessment, description: e.target.value })}
            fullWidth
            multiline
            rows={3}
          />

          {/* Account Selection */}
          <FormControl fullWidth required>
            <InputLabel>AWS Account</InputLabel>
            <Select
              value={newAssessment.accountId}
              onChange={(e) => setNewAssessment({ ...newAssessment, accountId: e.target.value })}
            >
              {mockAccounts.map((account) => (
                <MenuItem key={account.id} value={account.id}>
                  {account.name} ({account.id})
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          {/* Assessment Categories */}
          <Box>
            <Typography variant="subtitle1" gutterBottom>
              Assessment Categories *
            </Typography>
            <FormGroup row>
              {assessmentCategories.map((category) => (
                <FormControlLabel
                  key={category.id}
                  control={
                    <Checkbox
                      checked={newAssessment.categories.includes(category.id)}
                      onChange={() => handleCategoryToggle(category.id)}
                    />
                  }
                  label={
                    <Box display="flex" alignItems="center" gap={1}>
                      {React.cloneElement(category.icon, { 
                        sx: { color: category.color, fontSize: 16 } 
                      })}
                      {category.name}
                    </Box>
                  }
                />
              ))}
            </FormGroup>
          </Box>

          {/* Regions */}
          <Accordion>
            <AccordionSummary expandIcon={<ExpandMore />}>
              <Typography>
                AWS Regions ({newAssessment.regions.length} selected)
              </Typography>
            </AccordionSummary>
            <AccordionDetails>
              <FormGroup>
                <Grid container>
                  {awsRegions.map((region) => (
                    <Grid item xs={6} sm={4} key={region}>
                      <FormControlLabel
                        control={
                          <Checkbox
                            checked={newAssessment.regions.includes(region)}
                            onChange={() => handleRegionToggle(region)}
                          />
                        }
                        label={region}
                      />
                    </Grid>
                  ))}
                </Grid>
              </FormGroup>
            </AccordionDetails>
          </Accordion>

          {/* Schedule */}
          <FormControl fullWidth>
            <InputLabel>Schedule</InputLabel>
            <Select
              value={newAssessment.schedule}
              onChange={(e) => setNewAssessment({ ...newAssessment, schedule: e.target.value })}
            >
              <MenuItem value="immediate">Run Immediately</MenuItem>
              <MenuItem value="scheduled">Schedule for Later</MenuItem>
            </Select>
          </FormControl>

          {newAssessment.schedule === 'scheduled' && (
            <TextField
              label="Scheduled Date & Time"
              type="datetime-local"
              value={newAssessment.scheduledDate}
              onChange={(e) => setNewAssessment({ ...newAssessment, scheduledDate: e.target.value })}
              fullWidth
              InputLabelProps={{ shrink: true }}
            />
          )}
        </Box>
      </DialogContent>
      <DialogActions>
        <Button onClick={() => setCreateDialogOpen(false)}>
          Cancel
        </Button>
        <Button 
          onClick={handleCreateAssessment}
          variant="contained"
          disabled={!newAssessment.name || !newAssessment.accountId || newAssessment.categories.length === 0}
        >
          Create Assessment
        </Button>
      </DialogActions>
    </Dialog>
  );

  return (
    <Box>
      {/* Header */}
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h4" fontWeight="bold">
          AWS Assessments
        </Typography>
        <Button
          variant="contained"
          startIcon={<Add />}
          onClick={() => setCreateDialogOpen(true)}
        >
          New Assessment
        </Button>
      </Box>

      {/* Summary Cards */}
      <Grid container spacing={3} mb={4}>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography color="text.secondary" gutterBottom>
                Total Assessments
              </Typography>
              <Typography variant="h4" fontWeight="bold">
                {assessments.length}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography color="text.secondary" gutterBottom>
                Running
              </Typography>
              <Typography variant="h4" fontWeight="bold" color="info.main">
                {assessments.filter(a => a.status === 'running').length}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography color="text.secondary" gutterBottom>
                Completed
              </Typography>
              <Typography variant="h4" fontWeight="bold" color="success.main">
                {assessments.filter(a => a.status === 'completed').length}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography color="text.secondary" gutterBottom>
                Failed
              </Typography>
              <Typography variant="h4" fontWeight="bold" color="error.main">
                {assessments.filter(a => a.status === 'failed').length}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Tabs */}
      <Card>
        <Tabs value={tabValue} onChange={handleTabChange}>
          <Tab label="All Assessments" />
          <Tab label="Running" />
          <Tab label="Completed" />
          <Tab label="Scheduled" />
        </Tabs>
        
        <TabPanel value={tabValue} index={0}>
          {renderAssessmentsList()}
        </TabPanel>
        
        <TabPanel value={tabValue} index={1}>
          <TableContainer component={Paper}>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Assessment Name</TableCell>
                  <TableCell>Account</TableCell>
                  <TableCell>Progress</TableCell>
                  <TableCell>Started</TableCell>
                  <TableCell>Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {assessments.filter(a => a.status === 'running').map((assessment) => (
                  <TableRow key={assessment.id}>
                    <TableCell>{assessment.name}</TableCell>
                    <TableCell>{assessment.account}</TableCell>
                    <TableCell>
                      <Box display="flex" alignItems="center" gap={1}>
                        <LinearProgress
                          variant="determinate"
                          value={assessment.progress}
                          sx={{ width: 100, height: 6, borderRadius: 3 }}
                        />
                        <Typography variant="body2">
                          {assessment.progress}%
                        </Typography>
                      </Box>
                    </TableCell>
                    <TableCell>
                      {new Date(assessment.createdAt).toLocaleString()}
                    </TableCell>
                    <TableCell>
                      <IconButton 
                        size="small" 
                        onClick={() => handleStopAssessment(assessment.id)}
                      >
                        <Stop />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </TabPanel>
        
        <TabPanel value={tabValue} index={2}>
          {/* Completed assessments table */}
          {renderAssessmentsList()}
        </TabPanel>
        
        <TabPanel value={tabValue} index={3}>
          {/* Scheduled assessments table */}
          {renderAssessmentsList()}
        </TabPanel>
      </Card>

      {/* Create Assessment Dialog */}
      {renderCreateAssessmentDialog()}
    </Box>
  );
};