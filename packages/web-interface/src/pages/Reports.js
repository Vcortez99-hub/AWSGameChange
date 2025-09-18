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
exports.Reports = void 0;
const react_1 = __importStar(require("react"));
const material_1 = require("@mui/material");
const icons_material_1 = require("@mui/icons-material");
const recharts_1 = require("recharts");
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
    { id: 'security', name: 'Security Assessment', icon: <icons_material_1.Security />, color: '#f44336' },
    { id: 'cost', name: 'Cost Optimization', icon: <icons_material_1.AttachMoney />, color: '#ff9800' },
    { id: 'performance', name: 'Performance Analysis', icon: <icons_material_1.Speed />, color: '#2196f3' },
    { id: 'compliance', name: 'Compliance Audit', icon: <icons_material_1.Verified />, color: '#4caf50' },
];
const COLORS = ['#f44336', '#ff9800', '#2196f3', '#4caf50'];
const TabPanel = ({ children, value, index }) => {
    return (<div hidden={value !== index}>
      {value === index && <material_1.Box sx={{ p: 3 }}>{children}</material_1.Box>}
    </div>);
};
const Reports = () => {
    const [tabValue, setTabValue] = (0, react_1.useState)(0);
    const [reports, setReports] = (0, react_1.useState)(mockReports);
    const [createDialogOpen, setCreateDialogOpen] = (0, react_1.useState)(false);
    const [selectedReport, setSelectedReport] = (0, react_1.useState)(null);
    const [previewOpen, setPreviewOpen] = (0, react_1.useState)(false);
    // Create Report Form State
    const [newReport, setNewReport] = (0, react_1.useState)({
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
    const handleTabChange = (event, newValue) => {
        setTabValue(newValue);
    };
    const getStatusColor = (status) => {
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
    const getTypeIcon = (type) => {
        const reportType = reportTypes.find(t => t.id === type);
        return reportType?.icon || <icons_material_1.Assessment />;
    };
    const getTypeColor = (type) => {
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
    const handleDownloadReport = (reportId) => {
        console.log('Downloading report:', reportId);
        // Implement download logic
    };
    const handlePreviewReport = (report) => {
        setSelectedReport(report);
        setPreviewOpen(true);
    };
    const handleDeleteReport = (reportId) => {
        setReports(reports.filter(report => report.id !== reportId));
    };
    const renderReportsTable = () => (<material_1.TableContainer component={material_1.Paper}>
      <material_1.Table>
        <material_1.TableHead>
          <material_1.TableRow>
            <material_1.TableCell>Report Name</material_1.TableCell>
            <material_1.TableCell>Type</material_1.TableCell>
            <material_1.TableCell>Format</material_1.TableCell>
            <material_1.TableCell>Status</material_1.TableCell>
            <material_1.TableCell>Accounts</material_1.TableCell>
            <material_1.TableCell>Created</material_1.TableCell>
            <material_1.TableCell>Size</material_1.TableCell>
            <material_1.TableCell>Schedule</material_1.TableCell>
            <material_1.TableCell>Actions</material_1.TableCell>
          </material_1.TableRow>
        </material_1.TableHead>
        <material_1.TableBody>
          {reports.map((report) => (<material_1.TableRow key={report.id}>
              <material_1.TableCell>
                <material_1.Typography variant="body1" fontWeight="500">
                  {report.name}
                </material_1.Typography>
              </material_1.TableCell>
              <material_1.TableCell>
                <material_1.Chip icon={getTypeIcon(report.type)} label={reportTypes.find(t => t.id === report.type)?.name} size="small" sx={{
                backgroundColor: getTypeColor(report.type) + '20',
                color: getTypeColor(report.type),
            }}/>
              </material_1.TableCell>
              <material_1.TableCell>
                <material_1.Chip label={report.format.toUpperCase()} size="small" variant="outlined"/>
              </material_1.TableCell>
              <material_1.TableCell>
                <material_1.Box>
                  <material_1.Chip label={report.status} color={getStatusColor(report.status)} size="small"/>
                  {report.status === 'generating' && report.progress && (<material_1.LinearProgress variant="determinate" value={report.progress} sx={{ mt: 1, width: 80, height: 4, borderRadius: 2 }}/>)}
                  {report.error && (<material_1.Tooltip title={report.error}>
                      <material_1.Typography variant="caption" color="error" display="block">
                        Error occurred
                      </material_1.Typography>
                    </material_1.Tooltip>)}
                </material_1.Box>
              </material_1.TableCell>
              <material_1.TableCell>
                <material_1.Typography variant="body2">
                  {report.accounts.length} account{report.accounts.length !== 1 ? 's' : ''}
                </material_1.Typography>
              </material_1.TableCell>
              <material_1.TableCell>
                <material_1.Typography variant="body2">
                  {new Date(report.createdAt).toLocaleDateString()}
                </material_1.Typography>
              </material_1.TableCell>
              <material_1.TableCell>
                <material_1.Typography variant="body2">
                  {report.size || '-'}
                </material_1.Typography>
              </material_1.TableCell>
              <material_1.TableCell>
                <material_1.Box>
                  <material_1.Chip label={report.schedule} size="small" variant="outlined"/>
                  {report.nextRun && (<material_1.Typography variant="caption" color="text.secondary" display="block">
                      Next: {new Date(report.nextRun).toLocaleDateString()}
                    </material_1.Typography>)}
                </material_1.Box>
              </material_1.TableCell>
              <material_1.TableCell>
                <material_1.Box display="flex" gap={0.5}>
                  {report.status === 'completed' && (<>
                      <material_1.Tooltip title="Preview">
                        <material_1.IconButton size="small" onClick={() => handlePreviewReport(report)}>
                          <icons_material_1.Visibility />
                        </material_1.IconButton>
                      </material_1.Tooltip>
                      <material_1.Tooltip title="Download">
                        <material_1.IconButton size="small" onClick={() => handleDownloadReport(report.id)}>
                          <icons_material_1.Download />
                        </material_1.IconButton>
                      </material_1.Tooltip>
                    </>)}
                  <material_1.Tooltip title="Share">
                    <material_1.IconButton size="small">
                      <icons_material_1.Share />
                    </material_1.IconButton>
                  </material_1.Tooltip>
                </material_1.Box>
              </material_1.TableCell>
            </material_1.TableRow>))}
        </material_1.TableBody>
      </material_1.Table>
    </material_1.TableContainer>);
    const renderAnalytics = () => (<material_1.Grid container spacing={3}>
      {/* Trends Chart */}
      <material_1.Grid item xs={12} lg={8}>
        <material_1.Card>
          <material_1.CardContent>
            <material_1.Typography variant="h6" gutterBottom fontWeight="600">
              Assessment Scores Trend
            </material_1.Typography>
            <recharts_1.ResponsiveContainer width="100%" height={300}>
              <recharts_1.LineChart data={mockAnalytics.trendsData}>
                <recharts_1.CartesianGrid strokeDasharray="3 3"/>
                <recharts_1.XAxis dataKey="month"/>
                <recharts_1.YAxis domain={[0, 100]}/>
                <recharts_1.Tooltip />
                <recharts_1.Legend />
                <recharts_1.Line type="monotone" dataKey="security" stroke="#f44336" strokeWidth={2} name="Security"/>
                <recharts_1.Line type="monotone" dataKey="cost" stroke="#ff9800" strokeWidth={2} name="Cost"/>
                <recharts_1.Line type="monotone" dataKey="performance" stroke="#2196f3" strokeWidth={2} name="Performance"/>
                <recharts_1.Line type="monotone" dataKey="compliance" stroke="#4caf50" strokeWidth={2} name="Compliance"/>
              </recharts_1.LineChart>
            </recharts_1.ResponsiveContainer>
          </material_1.CardContent>
        </material_1.Card>
      </material_1.Grid>

      {/* Compliance Radar */}
      <material_1.Grid item xs={12} lg={4}>
        <material_1.Card>
          <material_1.CardContent>
            <material_1.Typography variant="h6" gutterBottom fontWeight="600">
              Compliance Scores
            </material_1.Typography>
            <recharts_1.ResponsiveContainer width="100%" height={300}>
              <recharts_1.RadarChart data={mockAnalytics.complianceScores}>
                <recharts_1.PolarGrid />
                <recharts_1.PolarAngleAxis dataKey="framework"/>
                <recharts_1.PolarRadiusAxis domain={[0, 100]}/>
                <recharts_1.Radar name="Score" dataKey="score" stroke="#4caf50" fill="#4caf50" fillOpacity={0.3}/>
              </recharts_1.RadarChart>
            </recharts_1.ResponsiveContainer>
          </material_1.CardContent>
        </material_1.Card>
      </material_1.Grid>

      {/* Findings Trend */}
      <material_1.Grid item xs={12} lg={6}>
        <material_1.Card>
          <material_1.CardContent>
            <material_1.Typography variant="h6" gutterBottom fontWeight="600">
              Findings Trend by Severity
            </material_1.Typography>
            <recharts_1.ResponsiveContainer width="100%" height={300}>
              <recharts_1.AreaChart data={mockAnalytics.findingsTrend}>
                <recharts_1.CartesianGrid strokeDasharray="3 3"/>
                <recharts_1.XAxis dataKey="month"/>
                <recharts_1.YAxis />
                <recharts_1.Tooltip />
                <recharts_1.Legend />
                <recharts_1.Area type="monotone" dataKey="critical" stackId="1" stroke="#f44336" fill="#f44336" name="Critical"/>
                <recharts_1.Area type="monotone" dataKey="high" stackId="1" stroke="#ff9800" fill="#ff9800" name="High"/>
                <recharts_1.Area type="monotone" dataKey="medium" stackId="1" stroke="#2196f3" fill="#2196f3" name="Medium"/>
                <recharts_1.Area type="monotone" dataKey="low" stackId="1" stroke="#4caf50" fill="#4caf50" name="Low"/>
              </recharts_1.AreaChart>
            </recharts_1.ResponsiveContainer>
          </material_1.CardContent>
        </material_1.Card>
      </material_1.Grid>

      {/* Cost Savings */}
      <material_1.Grid item xs={12} lg={6}>
        <material_1.Card>
          <material_1.CardContent>
            <material_1.Typography variant="h6" gutterBottom fontWeight="600">
              Cost Optimization Opportunities
            </material_1.Typography>
            <recharts_1.ResponsiveContainer width="100%" height={300}>
              <recharts_1.BarChart data={mockAnalytics.costSavings}>
                <recharts_1.CartesianGrid strokeDasharray="3 3"/>
                <recharts_1.XAxis dataKey="category"/>
                <recharts_1.YAxis />
                <recharts_1.Tooltip formatter={(value) => [`$${value.toLocaleString()}`, 'Savings']}/>
                <recharts_1.Bar dataKey="savings" fill="#ff9800"/>
              </recharts_1.BarChart>
            </recharts_1.ResponsiveContainer>
          </material_1.CardContent>
        </material_1.Card>
      </material_1.Grid>
    </material_1.Grid>);
    const renderCreateReportDialog = () => (<material_1.Dialog open={createDialogOpen} onClose={() => setCreateDialogOpen(false)} maxWidth="md" fullWidth>
      <material_1.DialogTitle>Create New Report</material_1.DialogTitle>
      <material_1.DialogContent>
        <material_1.Box display="flex" flexDirection="column" gap={3} pt={1}>
          <material_1.TextField label="Report Name" value={newReport.name} onChange={(e) => setNewReport({ ...newReport, name: e.target.value })} fullWidth required/>

          <material_1.FormControl fullWidth required>
            <material_1.InputLabel>Report Type</material_1.InputLabel>
            <material_1.Select value={newReport.type} onChange={(e) => setNewReport({ ...newReport, type: e.target.value })}>
              {reportTypes.map((type) => (<material_1.MenuItem key={type.id} value={type.id}>
                  <material_1.Box display="flex" alignItems="center" gap={1}>
                    {react_1.default.cloneElement(type.icon, {
                sx: { color: type.color, fontSize: 16 }
            })}
                    {type.name}
                  </material_1.Box>
                </material_1.MenuItem>))}
            </material_1.Select>
          </material_1.FormControl>

          <material_1.FormControl fullWidth>
            <material_1.InputLabel>Format</material_1.InputLabel>
            <material_1.Select value={newReport.format} onChange={(e) => setNewReport({ ...newReport, format: e.target.value })}>
              <material_1.MenuItem value="pdf">PDF</material_1.MenuItem>
              <material_1.MenuItem value="excel">Excel</material_1.MenuItem>
              <material_1.MenuItem value="csv">CSV</material_1.MenuItem>
              <material_1.MenuItem value="json">JSON</material_1.MenuItem>
            </material_1.Select>
          </material_1.FormControl>

          <material_1.FormControl fullWidth>
            <material_1.InputLabel>Schedule</material_1.InputLabel>
            <material_1.Select value={newReport.schedule} onChange={(e) => setNewReport({ ...newReport, schedule: e.target.value })}>
              <material_1.MenuItem value="once">Generate Once</material_1.MenuItem>
              <material_1.MenuItem value="daily">Daily</material_1.MenuItem>
              <material_1.MenuItem value="weekly">Weekly</material_1.MenuItem>
              <material_1.MenuItem value="monthly">Monthly</material_1.MenuItem>
              <material_1.MenuItem value="quarterly">Quarterly</material_1.MenuItem>
            </material_1.Select>
          </material_1.FormControl>

          {newReport.schedule !== 'once' && (<material_1.TextField label="First Run Date & Time" type="datetime-local" value={newReport.scheduledDate} onChange={(e) => setNewReport({ ...newReport, scheduledDate: e.target.value })} fullWidth InputLabelProps={{ shrink: true }}/>)}

          <material_1.TextField label="Email Recipients (comma-separated)" value={newReport.emailRecipients} onChange={(e) => setNewReport({ ...newReport, emailRecipients: e.target.value })} fullWidth placeholder="user1@company.com, user2@company.com"/>

          <material_1.Accordion>
            <material_1.AccordionSummary expandIcon={<icons_material_1.ExpandMore />}>
              <material_1.Typography>Advanced Options</material_1.Typography>
            </material_1.AccordionSummary>
            <material_1.AccordionDetails>
              <material_1.Box display="flex" flexDirection="column" gap={2}>
                <material_1.Typography variant="body2" color="text.secondary">
                  Customize report content and formatting options.
                </material_1.Typography>
                {/* Add more advanced options here */}
              </material_1.Box>
            </material_1.AccordionDetails>
          </material_1.Accordion>
        </material_1.Box>
      </material_1.DialogContent>
      <material_1.DialogActions>
        <material_1.Button onClick={() => setCreateDialogOpen(false)}>
          Cancel
        </material_1.Button>
        <material_1.Button onClick={handleCreateReport} variant="contained" disabled={!newReport.name || !newReport.type}>
          Create Report
        </material_1.Button>
      </material_1.DialogActions>
    </material_1.Dialog>);
    return (<material_1.Box>
      {/* Header */}
      <material_1.Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <material_1.Typography variant="h4" fontWeight="bold">
          Reports & Analytics
        </material_1.Typography>
        <material_1.Box display="flex" gap={2}>
          <material_1.Button startIcon={<icons_material_1.Schedule />} variant="outlined">
            Scheduled Reports
          </material_1.Button>
          <material_1.Button startIcon={<icons_material_1.Add />} variant="contained" onClick={() => setCreateDialogOpen(true)}>
            New Report
          </material_1.Button>
        </material_1.Box>
      </material_1.Box>

      {/* Summary Cards */}
      <material_1.Grid container spacing={3} mb={4}>
        <material_1.Grid item xs={12} sm={6} md={3}>
          <material_1.Card>
            <material_1.CardContent>
              <material_1.Typography color="text.secondary" gutterBottom>
                Total Reports
              </material_1.Typography>
              <material_1.Typography variant="h4" fontWeight="bold">
                {reports.length}
              </material_1.Typography>
            </material_1.CardContent>
          </material_1.Card>
        </material_1.Grid>
        <material_1.Grid item xs={12} sm={6} md={3}>
          <material_1.Card>
            <material_1.CardContent>
              <material_1.Typography color="text.secondary" gutterBottom>
                Scheduled Reports
              </material_1.Typography>
              <material_1.Typography variant="h4" fontWeight="bold" color="info.main">
                {reports.filter(r => r.schedule !== 'once').length}
              </material_1.Typography>
            </material_1.CardContent>
          </material_1.Card>
        </material_1.Grid>
        <material_1.Grid item xs={12} sm={6} md={3}>
          <material_1.Card>
            <material_1.CardContent>
              <material_1.Typography color="text.secondary" gutterBottom>
                Generated This Month
              </material_1.Typography>
              <material_1.Typography variant="h4" fontWeight="bold" color="success.main">
                {reports.filter(r => r.status === 'completed').length}
              </material_1.Typography>
            </material_1.CardContent>
          </material_1.Card>
        </material_1.Grid>
        <material_1.Grid item xs={12} sm={6} md={3}>
          <material_1.Card>
            <material_1.CardContent>
              <material_1.Typography color="text.secondary" gutterBottom>
                Total Size
              </material_1.Typography>
              <material_1.Typography variant="h4" fontWeight="bold">
                12.6 MB
              </material_1.Typography>
            </material_1.CardContent>
          </material_1.Card>
        </material_1.Grid>
      </material_1.Grid>

      {/* Tabs */}
      <material_1.Card>
        <material_1.Tabs value={tabValue} onChange={handleTabChange}>
          <material_1.Tab label="All Reports"/>
          <material_1.Tab label="Analytics"/>
          <material_1.Tab label="Scheduled"/>
          <material_1.Tab label="Templates"/>
        </material_1.Tabs>
        
        <TabPanel value={tabValue} index={0}>
          {renderReportsTable()}
        </TabPanel>
        
        <TabPanel value={tabValue} index={1}>
          {renderAnalytics()}
        </TabPanel>
        
        <TabPanel value={tabValue} index={2}>
          <material_1.Box p={2}>
            <material_1.Alert severity="info" sx={{ mb: 2 }}>
              <material_1.AlertTitle>Scheduled Reports</material_1.AlertTitle>
              Manage your automated report generation schedules.
            </material_1.Alert>
            {renderReportsTable()}
          </material_1.Box>
        </TabPanel>
        
        <TabPanel value={tabValue} index={3}>
          <material_1.Box p={2}>
            <material_1.Alert severity="info" sx={{ mb: 2 }}>
              <material_1.AlertTitle>Report Templates</material_1.AlertTitle>
              Create and manage reusable report templates for consistent reporting.
            </material_1.Alert>
            <material_1.Typography variant="body1" color="text.secondary">
              Report templates feature coming soon...
            </material_1.Typography>
          </material_1.Box>
        </TabPanel>
      </material_1.Card>

      {/* Create Report Dialog */}
      {renderCreateReportDialog()}

      {/* Report Preview Dialog */}
      <material_1.Dialog open={previewOpen} onClose={() => setPreviewOpen(false)} maxWidth="lg" fullWidth>
        <material_1.DialogTitle>
          Report Preview: {selectedReport?.name}
        </material_1.DialogTitle>
        <material_1.DialogContent>
          <material_1.Box display="flex" justifyContent="center" alignItems="center" height={400}>
            <material_1.Typography variant="h6" color="text.secondary">
              Report preview will be displayed here
            </material_1.Typography>
          </material_1.Box>
        </material_1.DialogContent>
        <material_1.DialogActions>
          <material_1.Button onClick={() => setPreviewOpen(false)}>
            Close
          </material_1.Button>
          <material_1.Button variant="contained" startIcon={<icons_material_1.Download />}>
            Download
          </material_1.Button>
        </material_1.DialogActions>
      </material_1.Dialog>
    </material_1.Box>);
};
exports.Reports = Reports;
//# sourceMappingURL=Reports.js.map