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
exports.Assessments = void 0;
const react_1 = __importStar(require("react"));
const material_1 = require("@mui/material");
const icons_material_1 = require("@mui/icons-material");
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
    { id: 'security', name: 'Security', icon: <icons_material_1.Security />, color: '#f44336' },
    { id: 'cost', name: 'Cost Optimization', icon: <icons_material_1.AttachMoney />, color: '#ff9800' },
    { id: 'performance', name: 'Performance', icon: <icons_material_1.Speed />, color: '#2196f3' },
    { id: 'compliance', name: 'Compliance', icon: <icons_material_1.Verified />, color: '#4caf50' },
];
const awsRegions = [
    'us-east-1', 'us-east-2', 'us-west-1', 'us-west-2',
    'eu-west-1', 'eu-west-2', 'eu-central-1',
    'ap-southeast-1', 'ap-southeast-2', 'ap-northeast-1',
];
const TabPanel = ({ children, value, index }) => {
    return (<div hidden={value !== index}>
      {value === index && <material_1.Box sx={{ p: 3 }}>{children}</material_1.Box>}
    </div>);
};
const Assessments = () => {
    const [tabValue, setTabValue] = (0, react_1.useState)(0);
    const [assessments, setAssessments] = (0, react_1.useState)(mockAssessments);
    const [createDialogOpen, setCreateDialogOpen] = (0, react_1.useState)(false);
    const [selectedAssessment, setSelectedAssessment] = (0, react_1.useState)(null);
    // Create Assessment Form State
    const [newAssessment, setNewAssessment] = (0, react_1.useState)({
        name: '',
        description: '',
        accountId: '',
        categories: [],
        regions: [],
        schedule: 'immediate',
        scheduledDate: '',
    });
    const handleTabChange = (event, newValue) => {
        setTabValue(newValue);
    };
    const getStatusColor = (status) => {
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
    const getStatusIcon = (status) => {
        switch (status) {
            case 'completed':
                return <icons_material_1.CheckCircle />;
            case 'running':
                return <icons_material_1.PlayArrow />;
            case 'failed':
                return <icons_material_1.Error />;
            case 'scheduled':
                return <icons_material_1.Schedule />;
            default:
                return <icons_material_1.CheckCircle />;
        }
    };
    const getSeverityColor = (severity) => {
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
    const handleCategoryToggle = (categoryId) => {
        const updatedCategories = newAssessment.categories.includes(categoryId)
            ? newAssessment.categories.filter(id => id !== categoryId)
            : [...newAssessment.categories, categoryId];
        setNewAssessment({ ...newAssessment, categories: updatedCategories });
    };
    const handleRegionToggle = (region) => {
        const updatedRegions = newAssessment.regions.includes(region)
            ? newAssessment.regions.filter(r => r !== region)
            : [...newAssessment.regions, region];
        setNewAssessment({ ...newAssessment, regions: updatedRegions });
    };
    const handleStopAssessment = (assessmentId) => {
        setAssessments(assessments.map(assessment => assessment.id === assessmentId
            ? { ...assessment, status: 'stopped' }
            : assessment));
    };
    const handleDeleteAssessment = (assessmentId) => {
        setAssessments(assessments.filter(assessment => assessment.id !== assessmentId));
    };
    const renderAssessmentsList = () => (<material_1.TableContainer component={material_1.Paper}>
      <material_1.Table>
        <material_1.TableHead>
          <material_1.TableRow>
            <material_1.TableCell>Assessment Name</material_1.TableCell>
            <material_1.TableCell>Account</material_1.TableCell>
            <material_1.TableCell>Status</material_1.TableCell>
            <material_1.TableCell>Progress</material_1.TableCell>
            <material_1.TableCell>Categories</material_1.TableCell>
            <material_1.TableCell>Created</material_1.TableCell>
            <material_1.TableCell>Score</material_1.TableCell>
            <material_1.TableCell>Findings</material_1.TableCell>
            <material_1.TableCell>Actions</material_1.TableCell>
          </material_1.TableRow>
        </material_1.TableHead>
        <material_1.TableBody>
          {assessments.map((assessment) => (<material_1.TableRow key={assessment.id}>
              <material_1.TableCell>
                <material_1.Typography variant="body1" fontWeight="500">
                  {assessment.name}
                </material_1.Typography>
              </material_1.TableCell>
              <material_1.TableCell>
                <material_1.Typography variant="body2">
                  {assessment.account}
                </material_1.Typography>
              </material_1.TableCell>
              <material_1.TableCell>
                <material_1.Chip icon={getStatusIcon(assessment.status)} label={assessment.status} color={getStatusColor(assessment.status)} size="small"/>
                {assessment.error && (<material_1.Tooltip title={assessment.error}>
                    <icons_material_1.Warning sx={{ color: '#f44336', ml: 1, fontSize: 16 }}/>
                  </material_1.Tooltip>)}
              </material_1.TableCell>
              <material_1.TableCell>
                <material_1.Box display="flex" alignItems="center" gap={1}>
                  <material_1.LinearProgress variant="determinate" value={assessment.progress} sx={{ width: 60, height: 6, borderRadius: 3 }}/>
                  <material_1.Typography variant="body2">
                    {assessment.progress}%
                  </material_1.Typography>
                </material_1.Box>
              </material_1.TableCell>
              <material_1.TableCell>
                <material_1.Box display="flex" gap={0.5} flexWrap="wrap">
                  {assessment.categories.map((category) => {
                const categoryInfo = assessmentCategories.find(c => c.id === category);
                return (<material_1.Chip key={category} label={categoryInfo?.name} size="small" sx={{
                        backgroundColor: categoryInfo?.color + '20',
                        color: categoryInfo?.color,
                    }}/>);
            })}
                </material_1.Box>
              </material_1.TableCell>
              <material_1.TableCell>
                <material_1.Typography variant="body2">
                  {new Date(assessment.createdAt).toLocaleDateString()}
                </material_1.Typography>
              </material_1.TableCell>
              <material_1.TableCell>
                {assessment.score ? (<material_1.Chip label={assessment.score} color={assessment.score >= 80 ? 'success' : 'warning'} size="small"/>) : (<material_1.Typography variant="body2" color="text.secondary">
                    -
                  </material_1.Typography>)}
              </material_1.TableCell>
              <material_1.TableCell>
                {assessment.findings ? (<material_1.Box display="flex" gap={0.5}>
                    {Object.entries(assessment.findings).map(([severity, count]) => (count > 0 && (<material_1.Chip key={severity} label={`${count}`} size="small" sx={{
                        backgroundColor: getSeverityColor(severity) + '20',
                        color: getSeverityColor(severity),
                        minWidth: 24,
                    }}/>)))}
                  </material_1.Box>) : (<material_1.Typography variant="body2" color="text.secondary">
                    -
                  </material_1.Typography>)}
              </material_1.TableCell>
              <material_1.TableCell>
                <material_1.Box display="flex" gap={0.5}>
                  <material_1.Tooltip title="View Details">
                    <material_1.IconButton size="small">
                      <icons_material_1.Visibility />
                    </material_1.IconButton>
                  </material_1.Tooltip>
                  {assessment.status === 'running' && (<material_1.Tooltip title="Stop Assessment">
                      <material_1.IconButton size="small" onClick={() => handleStopAssessment(assessment.id)}>
                        <icons_material_1.Stop />
                      </material_1.IconButton>
                    </material_1.Tooltip>)}
                  {assessment.status === 'completed' && (<material_1.Tooltip title="Download Report">
                      <material_1.IconButton size="small">
                        <icons_material_1.Download />
                      </material_1.IconButton>
                    </material_1.Tooltip>)}
                  <material_1.Tooltip title="Delete">
                    <material_1.IconButton size="small" onClick={() => handleDeleteAssessment(assessment.id)}>
                      <icons_material_1.Delete />
                    </material_1.IconButton>
                  </material_1.Tooltip>
                </material_1.Box>
              </material_1.TableCell>
            </material_1.TableRow>))}
        </material_1.TableBody>
      </material_1.Table>
    </material_1.TableContainer>);
    const renderCreateAssessmentDialog = () => (<material_1.Dialog open={createDialogOpen} onClose={() => setCreateDialogOpen(false)} maxWidth="md" fullWidth>
      <material_1.DialogTitle>Create New Assessment</material_1.DialogTitle>
      <material_1.DialogContent>
        <material_1.Box display="flex" flexDirection="column" gap={3} pt={1}>
          {/* Basic Information */}
          <material_1.TextField label="Assessment Name" value={newAssessment.name} onChange={(e) => setNewAssessment({ ...newAssessment, name: e.target.value })} fullWidth required/>
          
          <material_1.TextField label="Description" value={newAssessment.description} onChange={(e) => setNewAssessment({ ...newAssessment, description: e.target.value })} fullWidth multiline rows={3}/>

          {/* Account Selection */}
          <material_1.FormControl fullWidth required>
            <material_1.InputLabel>AWS Account</material_1.InputLabel>
            <material_1.Select value={newAssessment.accountId} onChange={(e) => setNewAssessment({ ...newAssessment, accountId: e.target.value })}>
              {mockAccounts.map((account) => (<material_1.MenuItem key={account.id} value={account.id}>
                  {account.name} ({account.id})
                </material_1.MenuItem>))}
            </material_1.Select>
          </material_1.FormControl>

          {/* Assessment Categories */}
          <material_1.Box>
            <material_1.Typography variant="subtitle1" gutterBottom>
              Assessment Categories *
            </material_1.Typography>
            <material_1.FormGroup row>
              {assessmentCategories.map((category) => (<material_1.FormControlLabel key={category.id} control={<material_1.Checkbox checked={newAssessment.categories.includes(category.id)} onChange={() => handleCategoryToggle(category.id)}/>} label={<material_1.Box display="flex" alignItems="center" gap={1}>
                      {react_1.default.cloneElement(category.icon, {
                    sx: { color: category.color, fontSize: 16 }
                })}
                      {category.name}
                    </material_1.Box>}/>))}
            </material_1.FormGroup>
          </material_1.Box>

          {/* Regions */}
          <material_1.Accordion>
            <material_1.AccordionSummary expandIcon={<icons_material_1.ExpandMore />}>
              <material_1.Typography>
                AWS Regions ({newAssessment.regions.length} selected)
              </material_1.Typography>
            </material_1.AccordionSummary>
            <material_1.AccordionDetails>
              <material_1.FormGroup>
                <material_1.Grid container>
                  {awsRegions.map((region) => (<material_1.Grid item xs={6} sm={4} key={region}>
                      <material_1.FormControlLabel control={<material_1.Checkbox checked={newAssessment.regions.includes(region)} onChange={() => handleRegionToggle(region)}/>} label={region}/>
                    </material_1.Grid>))}
                </material_1.Grid>
              </material_1.FormGroup>
            </material_1.AccordionDetails>
          </material_1.Accordion>

          {/* Schedule */}
          <material_1.FormControl fullWidth>
            <material_1.InputLabel>Schedule</material_1.InputLabel>
            <material_1.Select value={newAssessment.schedule} onChange={(e) => setNewAssessment({ ...newAssessment, schedule: e.target.value })}>
              <material_1.MenuItem value="immediate">Run Immediately</material_1.MenuItem>
              <material_1.MenuItem value="scheduled">Schedule for Later</material_1.MenuItem>
            </material_1.Select>
          </material_1.FormControl>

          {newAssessment.schedule === 'scheduled' && (<material_1.TextField label="Scheduled Date & Time" type="datetime-local" value={newAssessment.scheduledDate} onChange={(e) => setNewAssessment({ ...newAssessment, scheduledDate: e.target.value })} fullWidth InputLabelProps={{ shrink: true }}/>)}
        </material_1.Box>
      </material_1.DialogContent>
      <material_1.DialogActions>
        <material_1.Button onClick={() => setCreateDialogOpen(false)}>
          Cancel
        </material_1.Button>
        <material_1.Button onClick={handleCreateAssessment} variant="contained" disabled={!newAssessment.name || !newAssessment.accountId || newAssessment.categories.length === 0}>
          Create Assessment
        </material_1.Button>
      </material_1.DialogActions>
    </material_1.Dialog>);
    return (<material_1.Box>
      {/* Header */}
      <material_1.Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <material_1.Typography variant="h4" fontWeight="bold">
          AWS Assessments
        </material_1.Typography>
        <material_1.Button variant="contained" startIcon={<icons_material_1.Add />} onClick={() => setCreateDialogOpen(true)}>
          New Assessment
        </material_1.Button>
      </material_1.Box>

      {/* Summary Cards */}
      <material_1.Grid container spacing={3} mb={4}>
        <material_1.Grid item xs={12} sm={6} md={3}>
          <material_1.Card>
            <material_1.CardContent>
              <material_1.Typography color="text.secondary" gutterBottom>
                Total Assessments
              </material_1.Typography>
              <material_1.Typography variant="h4" fontWeight="bold">
                {assessments.length}
              </material_1.Typography>
            </material_1.CardContent>
          </material_1.Card>
        </material_1.Grid>
        <material_1.Grid item xs={12} sm={6} md={3}>
          <material_1.Card>
            <material_1.CardContent>
              <material_1.Typography color="text.secondary" gutterBottom>
                Running
              </material_1.Typography>
              <material_1.Typography variant="h4" fontWeight="bold" color="info.main">
                {assessments.filter(a => a.status === 'running').length}
              </material_1.Typography>
            </material_1.CardContent>
          </material_1.Card>
        </material_1.Grid>
        <material_1.Grid item xs={12} sm={6} md={3}>
          <material_1.Card>
            <material_1.CardContent>
              <material_1.Typography color="text.secondary" gutterBottom>
                Completed
              </material_1.Typography>
              <material_1.Typography variant="h4" fontWeight="bold" color="success.main">
                {assessments.filter(a => a.status === 'completed').length}
              </material_1.Typography>
            </material_1.CardContent>
          </material_1.Card>
        </material_1.Grid>
        <material_1.Grid item xs={12} sm={6} md={3}>
          <material_1.Card>
            <material_1.CardContent>
              <material_1.Typography color="text.secondary" gutterBottom>
                Failed
              </material_1.Typography>
              <material_1.Typography variant="h4" fontWeight="bold" color="error.main">
                {assessments.filter(a => a.status === 'failed').length}
              </material_1.Typography>
            </material_1.CardContent>
          </material_1.Card>
        </material_1.Grid>
      </material_1.Grid>

      {/* Tabs */}
      <material_1.Card>
        <material_1.Tabs value={tabValue} onChange={handleTabChange}>
          <material_1.Tab label="All Assessments"/>
          <material_1.Tab label="Running"/>
          <material_1.Tab label="Completed"/>
          <material_1.Tab label="Scheduled"/>
        </material_1.Tabs>
        
        <TabPanel value={tabValue} index={0}>
          {renderAssessmentsList()}
        </TabPanel>
        
        <TabPanel value={tabValue} index={1}>
          <material_1.TableContainer component={material_1.Paper}>
            <material_1.Table>
              <material_1.TableHead>
                <material_1.TableRow>
                  <material_1.TableCell>Assessment Name</material_1.TableCell>
                  <material_1.TableCell>Account</material_1.TableCell>
                  <material_1.TableCell>Progress</material_1.TableCell>
                  <material_1.TableCell>Started</material_1.TableCell>
                  <material_1.TableCell>Actions</material_1.TableCell>
                </material_1.TableRow>
              </material_1.TableHead>
              <material_1.TableBody>
                {assessments.filter(a => a.status === 'running').map((assessment) => (<material_1.TableRow key={assessment.id}>
                    <material_1.TableCell>{assessment.name}</material_1.TableCell>
                    <material_1.TableCell>{assessment.account}</material_1.TableCell>
                    <material_1.TableCell>
                      <material_1.Box display="flex" alignItems="center" gap={1}>
                        <material_1.LinearProgress variant="determinate" value={assessment.progress} sx={{ width: 100, height: 6, borderRadius: 3 }}/>
                        <material_1.Typography variant="body2">
                          {assessment.progress}%
                        </material_1.Typography>
                      </material_1.Box>
                    </material_1.TableCell>
                    <material_1.TableCell>
                      {new Date(assessment.createdAt).toLocaleString()}
                    </material_1.TableCell>
                    <material_1.TableCell>
                      <material_1.IconButton size="small" onClick={() => handleStopAssessment(assessment.id)}>
                        <icons_material_1.Stop />
                      </material_1.IconButton>
                    </material_1.TableCell>
                  </material_1.TableRow>))}
              </material_1.TableBody>
            </material_1.Table>
          </material_1.TableContainer>
        </TabPanel>
        
        <TabPanel value={tabValue} index={2}>
          {/* Completed assessments table */}
          {renderAssessmentsList()}
        </TabPanel>
        
        <TabPanel value={tabValue} index={3}>
          {/* Scheduled assessments table */}
          {renderAssessmentsList()}
        </TabPanel>
      </material_1.Card>

      {/* Create Assessment Dialog */}
      {renderCreateAssessmentDialog()}
    </material_1.Box>);
};
exports.Assessments = Assessments;
//# sourceMappingURL=Assessments.js.map