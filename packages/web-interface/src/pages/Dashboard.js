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
exports.Dashboard = void 0;
const react_1 = __importStar(require("react"));
const material_1 = require("@mui/material");
const icons_material_1 = require("@mui/icons-material");
const recharts_1 = require("recharts");
// Mock data - in real implementation, this would come from API
const mockDashboardData = {
    overview: {
        totalAccounts: 12,
        activeAssessments: 3,
        criticalFindings: 8,
        potentialSavings: 15420,
    },
    scores: {
        security: 78,
        cost: 85,
        performance: 92,
        compliance: 88,
    },
    recentAssessments: [
        {
            id: '1',
            accountName: 'Production Account',
            status: 'completed',
            score: 82,
            completedAt: '2024-01-15T10:30:00Z',
            findings: 12,
        },
        {
            id: '2',
            accountName: 'Development Account',
            status: 'running',
            score: null,
            completedAt: null,
            findings: null,
        },
        {
            id: '3',
            accountName: 'Staging Account',
            status: 'completed',
            score: 91,
            completedAt: '2024-01-14T15:45:00Z',
            findings: 3,
        },
    ],
    criticalFindings: [
        {
            id: '1',
            title: 'S3 Bucket Publicly Accessible',
            severity: 'critical',
            account: 'Production Account',
            resource: 'my-app-logs-bucket',
            createdAt: '2024-01-15T09:15:00Z',
        },
        {
            id: '2',
            title: 'RDS Instance Without Encryption',
            severity: 'high',
            account: 'Production Account',
            resource: 'main-database',
            createdAt: '2024-01-15T08:30:00Z',
        },
        {
            id: '3',
            title: 'EC2 Instance with Default Security Group',
            severity: 'medium',
            account: 'Development Account',
            resource: 'web-server-01',
            createdAt: '2024-01-14T16:20:00Z',
        },
    ],
    trendsData: [
        { month: 'Jul', security: 72, cost: 78, performance: 85, compliance: 82 },
        { month: 'Aug', security: 75, cost: 81, performance: 87, compliance: 84 },
        { month: 'Sep', security: 73, cost: 83, performance: 89, compliance: 86 },
        { month: 'Oct', security: 76, cost: 85, performance: 91, compliance: 87 },
        { month: 'Nov', security: 78, cost: 85, performance: 92, compliance: 88 },
    ],
    costSavingsData: [
        { category: 'Unused Resources', amount: 5420, percentage: 35 },
        { category: 'Right-sizing', amount: 4200, percentage: 27 },
        { category: 'Reserved Instances', amount: 3800, percentage: 25 },
        { category: 'Storage Optimization', amount: 2000, percentage: 13 },
    ],
    findingsByCategory: [
        { name: 'Security', value: 45, color: '#f44336' },
        { name: 'Cost', value: 28, color: '#ff9800' },
        { name: 'Performance', value: 18, color: '#2196f3' },
        { name: 'Compliance', value: 9, color: '#4caf50' },
    ],
};
const COLORS = ['#f44336', '#ff9800', '#2196f3', '#4caf50'];
const MetricCard = ({ title, value, icon, trend, trendValue, color, onClick, }) => {
    const getTrendIcon = () => {
        switch (trend) {
            case 'up':
                return <icons_material_1.TrendingUp sx={{ color: '#4caf50', fontSize: 16 }}/>;
            case 'down':
                return <icons_material_1.TrendingDown sx={{ color: '#f44336', fontSize: 16 }}/>;
            default:
                return null;
        }
    };
    return (<material_1.Card sx={{
            cursor: onClick ? 'pointer' : 'default',
            '&:hover': onClick ? { boxShadow: 4 } : {},
        }} onClick={onClick}>
      <material_1.CardContent>
        <material_1.Box display="flex" justifyContent="space-between" alignItems="flex-start">
          <material_1.Box>
            <material_1.Typography color="text.secondary" gutterBottom variant="body2">
              {title}
            </material_1.Typography>
            <material_1.Typography variant="h4" component="div" fontWeight="bold">
              {value}
            </material_1.Typography>
            {trend && trendValue && (<material_1.Box display="flex" alignItems="center" gap={0.5} mt={1}>
                {getTrendIcon()}
                <material_1.Typography variant="body2" color="text.secondary">
                  {trendValue}
                </material_1.Typography>
              </material_1.Box>)}
          </material_1.Box>
          <material_1.Box sx={{
            backgroundColor: color + '20',
            borderRadius: 2,
            p: 1,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
        }}>
            {react_1.default.cloneElement(icon, { sx: { color, fontSize: 24 } })}
          </material_1.Box>
        </material_1.Box>
      </material_1.CardContent>
    </material_1.Card>);
};
const ScoreCard = ({ title, score, icon, color }) => {
    const getScoreColor = (score) => {
        if (score >= 90)
            return '#4caf50';
        if (score >= 70)
            return '#ff9800';
        return '#f44336';
    };
    return (<material_1.Card>
      <material_1.CardContent>
        <material_1.Box display="flex" alignItems="center" gap={2} mb={2}>
          <material_1.Box sx={{
            backgroundColor: color + '20',
            borderRadius: 2,
            p: 1,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
        }}>
            {react_1.default.cloneElement(icon, { sx: { color, fontSize: 20 } })}
          </material_1.Box>
          <material_1.Typography variant="h6" fontWeight="600">
            {title}
          </material_1.Typography>
        </material_1.Box>
        
        <material_1.Box display="flex" alignItems="center" gap={2}>
          <material_1.Typography variant="h3" fontWeight="bold" color={getScoreColor(score)}>
            {score}
          </material_1.Typography>
          <material_1.Box flexGrow={1}>
            <material_1.LinearProgress variant="determinate" value={score} sx={{
            height: 8,
            borderRadius: 4,
            backgroundColor: '#e0e0e0',
            '& .MuiLinearProgress-bar': {
                backgroundColor: getScoreColor(score),
                borderRadius: 4,
            },
        }}/>
          </material_1.Box>
        </material_1.Box>
      </material_1.CardContent>
    </material_1.Card>);
};
const Dashboard = () => {
    const [refreshing, setRefreshing] = (0, react_1.useState)(false);
    const [lastUpdated, setLastUpdated] = (0, react_1.useState)(new Date());
    const handleRefresh = async () => {
        setRefreshing(true);
        // Simulate API call
        await new Promise(resolve => setTimeout(resolve, 2000));
        setRefreshing(false);
        setLastUpdated(new Date());
    };
    const handleStartAssessment = () => {
        // Navigate to assessment creation
        console.log('Starting new assessment...');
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
    const getSeverityIcon = (severity) => {
        switch (severity) {
            case 'critical':
                return <icons_material_1.Error />;
            case 'high':
                return <icons_material_1.Warning />;
            case 'medium':
                return <icons_material_1.Warning />;
            case 'low':
                return <icons_material_1.CheckCircle />;
            default:
                return <icons_material_1.CheckCircle />;
        }
    };
    return (<material_1.Box>
      {/* Header */}
      <material_1.Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <material_1.Box>
          <material_1.Typography variant="h4" fontWeight="bold" gutterBottom>
            AWS Assessment Dashboard
          </material_1.Typography>
          <material_1.Typography variant="body1" color="text.secondary">
            Last updated: {lastUpdated.toLocaleString()}
          </material_1.Typography>
        </material_1.Box>
        <material_1.Box display="flex" gap={2}>
          <material_1.Tooltip title="Refresh Data">
            <material_1.IconButton onClick={handleRefresh} disabled={refreshing}>
              <icons_material_1.Refresh sx={{ animation: refreshing ? 'spin 1s linear infinite' : 'none' }}/>
            </material_1.IconButton>
          </material_1.Tooltip>
          <material_1.Button variant="contained" startIcon={<icons_material_1.PlayArrow />} onClick={handleStartAssessment}>
            Start Assessment
          </material_1.Button>
        </material_1.Box>
      </material_1.Box>

      {/* Critical Alerts */}
      {mockDashboardData.overview.criticalFindings > 0 && (<material_1.Alert severity="error" sx={{ mb: 3 }}>
          <material_1.AlertTitle>Critical Security Issues Detected</material_1.AlertTitle>
          {mockDashboardData.overview.criticalFindings} critical findings require immediate attention.
          <material_1.Button size="small" sx={{ ml: 2 }}>
            View Details
          </material_1.Button>
        </material_1.Alert>)}

      {/* Overview Metrics */}
      <material_1.Grid container spacing={3} mb={4}>
        <material_1.Grid item xs={12} sm={6} md={3}>
          <MetricCard title="Total Accounts" value={mockDashboardData.overview.totalAccounts} icon={<icons_material_1.Security />} color="#1976d2"/>
        </material_1.Grid>
        <material_1.Grid item xs={12} sm={6} md={3}>
          <MetricCard title="Active Assessments" value={mockDashboardData.overview.activeAssessments} icon={<icons_material_1.Speed />} trend="up" trendValue="+2 from last week" color="#2e7d32"/>
        </material_1.Grid>
        <material_1.Grid item xs={12} sm={6} md={3}>
          <MetricCard title="Critical Findings" value={mockDashboardData.overview.criticalFindings} icon={<icons_material_1.Warning />} trend="down" trendValue="-3 from yesterday" color="#d32f2f"/>
        </material_1.Grid>
        <material_1.Grid item xs={12} sm={6} md={3}>
          <MetricCard title="Potential Savings" value={`$${mockDashboardData.overview.potentialSavings.toLocaleString()}`} icon={<icons_material_1.AttachMoney />} trend="up" trendValue="+$2.1K this month" color="#ed6c02"/>
        </material_1.Grid>
      </material_1.Grid>

      {/* Score Cards */}
      <material_1.Grid container spacing={3} mb={4}>
        <material_1.Grid item xs={12} sm={6} md={3}>
          <ScoreCard title="Security Score" score={mockDashboardData.scores.security} icon={<icons_material_1.Security />} color="#f44336"/>
        </material_1.Grid>
        <material_1.Grid item xs={12} sm={6} md={3}>
          <ScoreCard title="Cost Optimization" score={mockDashboardData.scores.cost} icon={<icons_material_1.AttachMoney />} color="#ff9800"/>
        </material_1.Grid>
        <material_1.Grid item xs={12} sm={6} md={3}>
          <ScoreCard title="Performance" score={mockDashboardData.scores.performance} icon={<icons_material_1.Speed />} color="#2196f3"/>
        </material_1.Grid>
        <material_1.Grid item xs={12} sm={6} md={3}>
          <ScoreCard title="Compliance" score={mockDashboardData.scores.compliance} icon={<icons_material_1.Verified />} color="#4caf50"/>
        </material_1.Grid>
      </material_1.Grid>

      {/* Charts and Data */}
      <material_1.Grid container spacing={3} mb={4}>
        {/* Trends Chart */}
        <material_1.Grid item xs={12} lg={8}>
          <material_1.Card>
            <material_1.CardContent>
              <material_1.Typography variant="h6" gutterBottom fontWeight="600">
                Assessment Trends
              </material_1.Typography>
              <recharts_1.ResponsiveContainer width="100%" height={300}>
                <recharts_1.LineChart data={mockDashboardData.trendsData}>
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

        {/* Findings Distribution */}
        <material_1.Grid item xs={12} lg={4}>
          <material_1.Card>
            <material_1.CardContent>
              <material_1.Typography variant="h6" gutterBottom fontWeight="600">
                Findings by Category
              </material_1.Typography>
              <recharts_1.ResponsiveContainer width="100%" height={300}>
                <recharts_1.PieChart>
                  <recharts_1.Pie data={mockDashboardData.findingsByCategory} cx="50%" cy="50%" labelLine={false} label={({ name, percentage }) => `${name} ${percentage}%`} outerRadius={80} fill="#8884d8" dataKey="value">
                    {mockDashboardData.findingsByCategory.map((entry, index) => (<recharts_1.Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]}/>))}
                  </recharts_1.Pie>
                  <recharts_1.Tooltip />
                </recharts_1.PieChart>
              </recharts_1.ResponsiveContainer>
            </material_1.CardContent>
          </material_1.Card>
        </material_1.Grid>
      </material_1.Grid>

      {/* Recent Activity and Critical Findings */}
      <material_1.Grid container spacing={3}>
        {/* Recent Assessments */}
        <material_1.Grid item xs={12} lg={6}>
          <material_1.Card>
            <material_1.CardContent>
              <material_1.Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                <material_1.Typography variant="h6" fontWeight="600">
                  Recent Assessments
                </material_1.Typography>
                <material_1.Button size="small" endIcon={<icons_material_1.Visibility />}>
                  View All
                </material_1.Button>
              </material_1.Box>
              
              {mockDashboardData.recentAssessments.map((assessment) => (<material_1.Box key={assessment.id} display="flex" justifyContent="space-between" alignItems="center" py={2} borderBottom="1px solid #e0e0e0">
                  <material_1.Box>
                    <material_1.Typography variant="body1" fontWeight="500">
                      {assessment.accountName}
                    </material_1.Typography>
                    <material_1.Typography variant="body2" color="text.secondary">
                      {assessment.completedAt
                ? new Date(assessment.completedAt).toLocaleDateString()
                : 'In progress...'}
                    </material_1.Typography>
                  </material_1.Box>
                  <material_1.Box display="flex" alignItems="center" gap={2}>
                    {assessment.status === 'completed' ? (<>
                        <material_1.Chip label={`Score: ${assessment.score}`} color={assessment.score >= 80 ? 'success' : 'warning'} size="small"/>
                        <material_1.Chip label={`${assessment.findings} findings`} variant="outlined" size="small"/>
                      </>) : (<material_1.Chip label="Running" color="info" size="small"/>)}
                  </material_1.Box>
                </material_1.Box>))}
            </material_1.CardContent>
          </material_1.Card>
        </material_1.Grid>

        {/* Critical Findings */}
        <material_1.Grid item xs={12} lg={6}>
          <material_1.Card>
            <material_1.CardContent>
              <material_1.Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                <material_1.Typography variant="h6" fontWeight="600">
                  Critical Findings
                </material_1.Typography>
                <material_1.Button size="small" endIcon={<icons_material_1.Visibility />}>
                  View All
                </material_1.Button>
              </material_1.Box>
              
              {mockDashboardData.criticalFindings.map((finding) => (<material_1.Box key={finding.id} display="flex" alignItems="flex-start" gap={2} py={2} borderBottom="1px solid #e0e0e0">
                  <material_1.Box sx={{
                color: getSeverityColor(finding.severity),
                mt: 0.5,
            }}>
                    {getSeverityIcon(finding.severity)}
                  </material_1.Box>
                  <material_1.Box flexGrow={1}>
                    <material_1.Typography variant="body1" fontWeight="500">
                      {finding.title}
                    </material_1.Typography>
                    <material_1.Typography variant="body2" color="text.secondary">
                      {finding.account} • {finding.resource}
                    </material_1.Typography>
                    <material_1.Typography variant="caption" color="text.secondary">
                      {new Date(finding.createdAt).toLocaleString()}
                    </material_1.Typography>
                  </material_1.Box>
                  <material_1.Chip label={finding.severity} size="small" sx={{
                backgroundColor: getSeverityColor(finding.severity) + '20',
                color: getSeverityColor(finding.severity),
                fontWeight: 600,
            }}/>
                </material_1.Box>))}
            </material_1.CardContent>
          </material_1.Card>
        </material_1.Grid>
      </material_1.Grid>
    </material_1.Box>);
};
exports.Dashboard = Dashboard;
//# sourceMappingURL=Dashboard.js.map