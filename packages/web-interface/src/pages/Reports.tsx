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
  Divider,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Alert,
  AlertTitle,
  LinearProgress,
  Accordion,
  AccordionSummary,
  AccordionDetails,
} from '@mui/material';
import {
  Download,
  Visibility,
  Schedule,
  Email,
  Share,
  PictureAsPdf,
  TableChart,
  Assessment,
  TrendingUp,
  TrendingDown,
  Security,
  AttachMoney,
  Speed,
  Verified,
  ExpandMore,
  CalendarToday,
  FilterList,
  Refresh,
  Add,
} from '@mui/icons-material';
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  Legend,
  ResponsiveContainer,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
} from 'recharts';

// Mock reports data
const mockReports = [
  {
    id: '1',
    name: 'Monthly Security Assessment',
    type: 'security',
    format: 'pdf',
    status: 'completed',
    createdAt: '2024-01-15T10:00:00Z',
    completedAt: '2024-01-15T10:30:00Z',
    size: '2.4 MB',
    accounts: ['Production Account', 'Staging Account'],
    findings: 45,
    criticalFindings: 8,
    schedule: 'monthly',
    nextRun: '2024-02-15T10:00:00Z',
  },
  {
    id: '2',
    name: 'Cost Optimization Report',
    type: 'cost',
    format: 'excel',
    status: 'generating',
    createdAt: '2024-01-15T14:00:00Z',
    completedAt: null,
    size: null,
    accounts: ['Production Account'],
    findings: null,
    criticalFindings: null,
    schedule: 'weekly',
    nextRun: '2024-01-22T14:00:00Z',
    progress: 65,
  },
  {
    id: '3',
    name: 'Compliance Audit - SOC2',
    type: 'compliance',
    format: 'pdf',
    status: 'completed',
    createdAt: '2024-01-10T09:00:00Z',
    completedAt: '2024-01-10T11:45:00Z',
    size: '5.8 MB',
    accounts: ['Production Account', 'Development Account'],
    findings: 23,
    criticalFindings: 3,
    schedule: 'quarterly',
    nextRun: '2024-04-10T09:00:00Z',
  },
  {
    id: '4',
    name: 'Performance Analysis',
    type: 'performance',
    format: 'pdf',
    status: 'failed',
    createdAt: '2024-01-12T16:00:00Z',
    completedAt: '2024-01-12T16:15:00Z',
    size: null,
    accounts: ['Production Account'],
    findings: null,
    criticalFindings: null,
    schedule: 'weekly',
    nextRun: '2024-01-19T16:00:00Z',
    error: 'CloudWatch metrics access denied',
  },
];

// Mock analytics data
const mockAnalytics = {
  trendsData: [
    { month: 'Jul', security: 72, cost: 78, performance: 85, compliance: 82, findings: 52 },
    { month: 'Aug', security: 75, cost: 81, performance: 87, compliance: 84, findings: 48 },
    { month: 'Sep', security: 73, cost: 83, performance: 89, compliance: 86, findings: 45 },
    { month: 'Oct', security: 76, cost: 85, performance: 91, compliance: 87, findings: 42 },
    { month: 'Nov', security: 78, cost: 85, performance: 92, compliance: 88, findings: 38 },
    { month: 'Dec', security: 80, cost: 87, performance: 94, compliance: 90, findings: 35 },
  ],
  findingsTrend: [
    { month: 'Jul', critical: 12, high: 18, medium: 15, low: 7 },
    { month: 'Aug', critical: 10, high: 16, medium: 14, low: 8 },
    { month: 'Sep', critical: 8, high: 15, medium: 13, low: 9 },
    { month: 'Oct', critical: 6, high: 14, medium: 12, low: 10 },
    { month: 'Nov', critical: 5, high: 12, medium: 11, low: 10 },
    { month: 'Dec', critical: 3, high: 10, medium: 12, low: 10 },
  ],
  costSavings: [
    { category: 'Unused Resources', savings: 15420, percentage: 35 },
    { category: 'Right-sizing', savings: 12300, percentage: 28 },
    { category: 'Reserved Instances', savings: 9800, percentage: 22 },
    { category: 'Storage Optimization', savings: 6500, percentage: 15 },
  ],
  complianceScores: [
    { framework: 'SOC2', score: 88, maxScore: 100 },
    { framework: 'HIPAA', score: 92, maxScore: 100 },
    { framework: 'PCI-DSS', score: 85, maxScore: 100 },
    { framework: 'ISO 27001', score: 90, maxScore: 100 },
    { framework: 'GDPR', score: 87, maxScore: 100 },
  ],
};

const reportTypes = [
  { id: 'security', name: 'Security Assessment', icon: <Security />, color: '#f44336' },
  { id: 'cost', name: 'Cost Optimization', icon: <AttachMoney />, color: '#ff9800' },
  { id: 'performance', name: 'Performance Analysis', icon: <Speed />, color: '#2196f3' },
  { id: 'compliance', name: 'Compliance Audit', icon: <Verified />, color: '#4caf50' },
];

const COLORS = ['#f44336', '#ff9800', '#2196f3', '#4caf50'];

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

export const Reports: React.FC = () => {
  const [tabValue, setTabValue] = useState(0);
  const [reports, setReports] = useState(mockReports);
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [selectedReport, setSelectedReport] = useState<any>(null);
  const [previewOpen, setPreviewOpen] = useState(false);
  
  // Create Report Form State
  const [newReport, setNewReport] = useState({
    name: '',
    type: '',
    format: 'pdf',
    accounts: [] as string[],
    schedule: 'once',
    scheduledDate: '',
    includeRecommendations: true,
    includeCharts: true,
    emailRecipients: '',
  });

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'success';
      case 'generating':
        return 'info';
      case 'failed':
        return 'error';
      case 'scheduled':
        return 'warning';
      default:
        return 'default';
    }
  };

  const getTypeIcon = (type: string) => {
    const reportType = reportTypes.find(t => t.id === type);
    return reportType?.icon || <Assessment />;
  };

  const getTypeColor = (type: string) => {
    const reportType = reportTypes.find(t => t.id === type);
    return reportType?.color || '#757575';
  };

  const handleCreateReport = () => {
    if (!newReport.name || !newReport.type) {
      return;
    }

    const report = {
      id: Date.now().toString(),
      name: newReport.name,
      type: newReport.type,
      format: newReport.format,
      status: newReport.schedule === 'once' ? 'generating' : 'scheduled',
      createdAt: new Date().toISOString(),
      completedAt: null,
      size: null,
      accounts: newReport.accounts,
      findings: null,
      criticalFindings: null,
      schedule: newReport.schedule,
      nextRun: newReport.scheduledDate || null,
      progress: 0,
    };

    setReports([report, ...reports]);
    setCreateDialogOpen(false);
    
    // Reset form
    setNewReport({
      name: '',
      type: '',
      format: 'pdf',
      accounts: [],
      schedule: 'once',
      scheduledDate: '',
      includeRecommendations: true,
      includeCharts: true,
      emailRecipients: '',
    });
  };

  const handleDownloadReport = (reportId: string) => {
    console.log('Downloading report:', reportId);
    // Implement download logic
  };

  const handlePreviewReport = (report: any) => {
    setSelectedReport(report);
    setPreviewOpen(true);
  };

  const handleDeleteReport = (reportId: string) => {
    setReports(reports.filter(report => report.id !== reportId));
  };

  const renderReportsTable = () => (
    <TableContainer component={Paper}>
      <Table>
        <TableHead>
          <TableRow>
            <TableCell>Report Name</TableCell>
            <TableCell>Type</TableCell>
            <TableCell>Format</TableCell>
            <TableCell>Status</TableCell>
            <TableCell>Accounts</TableCell>
            <TableCell>Created</TableCell>
            <TableCell>Size</TableCell>
            <TableCell>Schedule</TableCell>
            <TableCell>Actions</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {reports.map((report) => (
            <TableRow key={report.id}>
              <TableCell>
                <Typography variant="body1" fontWeight="500">
                  {report.name}
                </Typography>
              </TableCell>
              <TableCell>
                <Chip
                  icon={getTypeIcon(report.type)}
                  label={reportTypes.find(t => t.id === report.type)?.name}
                  size="small"
                  sx={{
                    backgroundColor: getTypeColor(report.type) + '20',
                    color: getTypeColor(report.type),
                  }}
                />
              </TableCell>
              <TableCell>
                <Chip
                  label={report.format.toUpperCase()}
                  size="small"
                  variant="outlined"
                />
              </TableCell>
              <TableCell>
                <Box>
                  <Chip
                    label={report.status}
                    color={getStatusColor(report.status) as any}
                    size="small"
                  />
                  {report.status === 'generating' && report.progress && (
                    <LinearProgress
                      variant="determinate"
                      value={report.progress}
                      sx={{ mt: 1, width: 80, height: 4, borderRadius: 2 }}
                    />
                  )}
                  {report.error && (
                    <Tooltip title={report.error}>
                      <Typography variant="caption" color="error" display="block">
                        Error occurred
                      </Typography>
                    </Tooltip>
                  )}
                </Box>
              </TableCell>
              <TableCell>
                <Typography variant="body2">
                  {report.accounts.length} account{report.accounts.length !== 1 ? 's' : ''}
                </Typography>
              </TableCell>
              <TableCell>
                <Typography variant="body2">
                  {new Date(report.createdAt).toLocaleDateString()}
                </Typography>
              </TableCell>
              <TableCell>
                <Typography variant="body2">
                  {report.size || '-'}
                </Typography>
              </TableCell>
              <TableCell>
                <Box>
                  <Chip
                    label={report.schedule}
                    size="small"
                    variant="outlined"
                  />
                  {report.nextRun && (
                    <Typography variant="caption" color="text.secondary" display="block">
                      Next: {new Date(report.nextRun).toLocaleDateString()}
                    </Typography>
                  )}
                </Box>
              </TableCell>
              <TableCell>
                <Box display="flex" gap={0.5}>
                  {report.status === 'completed' && (
                    <>
                      <Tooltip title="Preview">
                        <IconButton 
                          size="small"
                          onClick={() => handlePreviewReport(report)}
                        >
                          <Visibility />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Download">
                        <IconButton 
                          size="small"
                          onClick={() => handleDownloadReport(report.id)}
                        >
                          <Download />
                        </IconButton>
                      </Tooltip>
                    </>
                  )}
                  <Tooltip title="Share">
                    <IconButton size="small">
                      <Share />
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

  const renderAnalytics = () => (
    <Grid container spacing={3}>
      {/* Trends Chart */}
      <Grid item xs={12} lg={8}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom fontWeight="600">
              Assessment Scores Trend
            </Typography>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={mockAnalytics.trendsData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis domain={[0, 100]} />
                <RechartsTooltip />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="security"
                  stroke="#f44336"
                  strokeWidth={2}
                  name="Security"
                />
                <Line
                  type="monotone"
                  dataKey="cost"
                  stroke="#ff9800"
                  strokeWidth={2}
                  name="Cost"
                />
                <Line
                  type="monotone"
                  dataKey="performance"
                  stroke="#2196f3"
                  strokeWidth={2}
                  name="Performance"
                />
                <Line
                  type="monotone"
                  dataKey="compliance"
                  stroke="#4caf50"
                  strokeWidth={2}
                  name="Compliance"
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </Grid>

      {/* Compliance Radar */}
      <Grid item xs={12} lg={4}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom fontWeight="600">
              Compliance Scores
            </Typography>
            <ResponsiveContainer width="100%" height={300}>
              <RadarChart data={mockAnalytics.complianceScores}>
                <PolarGrid />
                <PolarAngleAxis dataKey="framework" />
                <PolarRadiusAxis domain={[0, 100]} />
                <Radar
                  name="Score"
                  dataKey="score"
                  stroke="#4caf50"
                  fill="#4caf50"
                  fillOpacity={0.3}
                />
              </RadarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </Grid>

      {/* Findings Trend */}
      <Grid item xs={12} lg={6}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom fontWeight="600">
              Findings Trend by Severity
            </Typography>
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={mockAnalytics.findingsTrend}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <RechartsTooltip />
                <Legend />
                <Area
                  type="monotone"
                  dataKey="critical"
                  stackId="1"
                  stroke="#f44336"
                  fill="#f44336"
                  name="Critical"
                />
                <Area
                  type="monotone"
                  dataKey="high"
                  stackId="1"
                  stroke="#ff9800"
                  fill="#ff9800"
                  name="High"
                />
                <Area
                  type="monotone"
                  dataKey="medium"
                  stackId="1"
                  stroke="#2196f3"
                  fill="#2196f3"
                  name="Medium"
                />
                <Area
                  type="monotone"
                  dataKey="low"
                  stackId="1"
                  stroke="#4caf50"
                  fill="#4caf50"
                  name="Low"
                />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </Grid>

      {/* Cost Savings */}
      <Grid item xs={12} lg={6}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom fontWeight="600">
              Cost Optimization Opportunities
            </Typography>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={mockAnalytics.costSavings}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="category" />
                <YAxis />
                <RechartsTooltip formatter={(value) => [`$${value.toLocaleString()}`, 'Savings']} />
                <Bar dataKey="savings" fill="#ff9800" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </Grid>
    </Grid>
  );

  const renderCreateReportDialog = () => (
    <Dialog 
      open={createDialogOpen} 
      onClose={() => setCreateDialogOpen(false)}
      maxWidth="md"
      fullWidth
    >
      <DialogTitle>Create New Report</DialogTitle>
      <DialogContent>
        <Box display="flex" flexDirection="column" gap={3} pt={1}>
          <TextField
            label="Report Name"
            value={newReport.name}
            onChange={(e) => setNewReport({ ...newReport, name: e.target.value })}
            fullWidth
            required
          />

          <FormControl fullWidth required>
            <InputLabel>Report Type</InputLabel>
            <Select
              value={newReport.type}
              onChange={(e) => setNewReport({ ...newReport, type: e.target.value })}
            >
              {reportTypes.map((type) => (
                <MenuItem key={type.id} value={type.id}>
                  <Box display="flex" alignItems="center" gap={1}>
                    {React.cloneElement(type.icon, { 
                      sx: { color: type.color, fontSize: 16 } 
                    })}
                    {type.name}
                  </Box>
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          <FormControl fullWidth>
            <InputLabel>Format</InputLabel>
            <Select
              value={newReport.format}
              onChange={(e) => setNewReport({ ...newReport, format: e.target.value })}
            >
              <MenuItem value="pdf">PDF</MenuItem>
              <MenuItem value="excel">Excel</MenuItem>
              <MenuItem value="csv">CSV</MenuItem>
              <MenuItem value="json">JSON</MenuItem>
            </Select>
          </FormControl>

          <FormControl fullWidth>
            <InputLabel>Schedule</InputLabel>
            <Select
              value={newReport.schedule}
              onChange={(e) => setNewReport({ ...newReport, schedule: e.target.value })}
            >
              <MenuItem value="once">Generate Once</MenuItem>
              <MenuItem value="daily">Daily</MenuItem>
              <MenuItem value="weekly">Weekly</MenuItem>
              <MenuItem value="monthly">Monthly</MenuItem>
              <MenuItem value="quarterly">Quarterly</MenuItem>
            </Select>
          </FormControl>

          {newReport.schedule !== 'once' && (
            <TextField
              label="First Run Date & Time"
              type="datetime-local"
              value={newReport.scheduledDate}
              onChange={(e) => setNewReport({ ...newReport, scheduledDate: e.target.value })}
              fullWidth
              InputLabelProps={{ shrink: true }}
            />
          )}

          <TextField
            label="Email Recipients (comma-separated)"
            value={newReport.emailRecipients}
            onChange={(e) => setNewReport({ ...newReport, emailRecipients: e.target.value })}
            fullWidth
            placeholder="user1@company.com, user2@company.com"
          />

          <Accordion>
            <AccordionSummary expandIcon={<ExpandMore />}>
              <Typography>Advanced Options</Typography>
            </AccordionSummary>
            <AccordionDetails>
              <Box display="flex" flexDirection="column" gap={2}>
                <Typography variant="body2" color="text.secondary">
                  Customize report content and formatting options.
                </Typography>
                {/* Add more advanced options here */}
              </Box>
            </AccordionDetails>
          </Accordion>
        </Box>
      </DialogContent>
      <DialogActions>
        <Button onClick={() => setCreateDialogOpen(false)}>
          Cancel
        </Button>
        <Button 
          onClick={handleCreateReport}
          variant="contained"
          disabled={!newReport.name || !newReport.type}
        >
          Create Report
        </Button>
      </DialogActions>
    </Dialog>
  );

  return (
    <Box>
      {/* Header */}
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h4" fontWeight="bold">
          Reports & Analytics
        </Typography>
        <Box display="flex" gap={2}>
          <Button startIcon={<Schedule />} variant="outlined">
            Scheduled Reports
          </Button>
          <Button 
            startIcon={<Add />} 
            variant="contained"
            onClick={() => setCreateDialogOpen(true)}
          >
            New Report
          </Button>
        </Box>
      </Box>

      {/* Summary Cards */}
      <Grid container spacing={3} mb={4}>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography color="text.secondary" gutterBottom>
                Total Reports
              </Typography>
              <Typography variant="h4" fontWeight="bold">
                {reports.length}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography color="text.secondary" gutterBottom>
                Scheduled Reports
              </Typography>
              <Typography variant="h4" fontWeight="bold" color="info.main">
                {reports.filter(r => r.schedule !== 'once').length}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography color="text.secondary" gutterBottom>
                Generated This Month
              </Typography>
              <Typography variant="h4" fontWeight="bold" color="success.main">
                {reports.filter(r => r.status === 'completed').length}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography color="text.secondary" gutterBottom>
                Total Size
              </Typography>
              <Typography variant="h4" fontWeight="bold">
                12.6 MB
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Tabs */}
      <Card>
        <Tabs value={tabValue} onChange={handleTabChange}>
          <Tab label="All Reports" />
          <Tab label="Analytics" />
          <Tab label="Scheduled" />
          <Tab label="Templates" />
        </Tabs>
        
        <TabPanel value={tabValue} index={0}>
          {renderReportsTable()}
        </TabPanel>
        
        <TabPanel value={tabValue} index={1}>
          {renderAnalytics()}
        </TabPanel>
        
        <TabPanel value={tabValue} index={2}>
          <Box p={2}>
            <Alert severity="info" sx={{ mb: 2 }}>
              <AlertTitle>Scheduled Reports</AlertTitle>
              Manage your automated report generation schedules.
            </Alert>
            {renderReportsTable()}
          </Box>
        </TabPanel>
        
        <TabPanel value={tabValue} index={3}>
          <Box p={2}>
            <Alert severity="info" sx={{ mb: 2 }}>
              <AlertTitle>Report Templates</AlertTitle>
              Create and manage reusable report templates for consistent reporting.
            </Alert>
            <Typography variant="body1" color="text.secondary">
              Report templates feature coming soon...
            </Typography>
          </Box>
        </TabPanel>
      </Card>

      {/* Create Report Dialog */}
      {renderCreateReportDialog()}

      {/* Report Preview Dialog */}
      <Dialog
        open={previewOpen}
        onClose={() => setPreviewOpen(false)}
        maxWidth="lg"
        fullWidth
      >
        <DialogTitle>
          Report Preview: {selectedReport?.name}
        </DialogTitle>
        <DialogContent>
          <Box display="flex" justifyContent="center" alignItems="center" height={400}>
            <Typography variant="h6" color="text.secondary">
              Report preview will be displayed here
            </Typography>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setPreviewOpen(false)}>
            Close
          </Button>
          <Button variant="contained" startIcon={<Download />}>
            Download
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};