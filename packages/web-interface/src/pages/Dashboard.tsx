import React, { useState, useEffect } from 'react';
import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  Button,
  Chip,
  LinearProgress,
  IconButton,
  Tooltip,
  Alert,
  AlertTitle,
} from '@mui/material';
import {
  Security,
  AttachMoney,
  Speed,
  Verified,
  TrendingUp,
  TrendingDown,
  Warning,
  Error,
  CheckCircle,
  Refresh,
  PlayArrow,
  Visibility,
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
} from 'recharts';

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

interface MetricCardProps {
  title: string;
  value: string | number;
  icon: React.ReactElement;
  trend?: 'up' | 'down' | 'stable';
  trendValue?: string;
  color: string;
  onClick?: () => void;
}

const MetricCard: React.FC<MetricCardProps> = ({
  title,
  value,
  icon,
  trend,
  trendValue,
  color,
  onClick,
}) => {
  const getTrendIcon = () => {
    switch (trend) {
      case 'up':
        return <TrendingUp sx={{ color: '#4caf50', fontSize: 16 }} />;
      case 'down':
        return <TrendingDown sx={{ color: '#f44336', fontSize: 16 }} />;
      default:
        return null;
    }
  };

  return (
    <Card 
      sx={{ 
        cursor: onClick ? 'pointer' : 'default',
        '&:hover': onClick ? { boxShadow: 4 } : {},
      }}
      onClick={onClick}
    >
      <CardContent>
        <Box display="flex" justifyContent="space-between" alignItems="flex-start">
          <Box>
            <Typography color="text.secondary" gutterBottom variant="body2">
              {title}
            </Typography>
            <Typography variant="h4" component="div" fontWeight="bold">
              {value}
            </Typography>
            {trend && trendValue && (
              <Box display="flex" alignItems="center" gap={0.5} mt={1}>
                {getTrendIcon()}
                <Typography variant="body2" color="text.secondary">
                  {trendValue}
                </Typography>
              </Box>
            )}
          </Box>
          <Box
            sx={{
              backgroundColor: color + '20',
              borderRadius: 2,
              p: 1,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            {React.cloneElement(icon, { sx: { color, fontSize: 24 } })}
          </Box>
        </Box>
      </CardContent>
    </Card>
  );
};

interface ScoreCardProps {
  title: string;
  score: number;
  icon: React.ReactElement;
  color: string;
}

const ScoreCard: React.FC<ScoreCardProps> = ({ title, score, icon, color }) => {
  const getScoreColor = (score: number) => {
    if (score >= 90) return '#4caf50';
    if (score >= 70) return '#ff9800';
    return '#f44336';
  };

  return (
    <Card>
      <CardContent>
        <Box display="flex" alignItems="center" gap={2} mb={2}>
          <Box
            sx={{
              backgroundColor: color + '20',
              borderRadius: 2,
              p: 1,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            {React.cloneElement(icon, { sx: { color, fontSize: 20 } })}
          </Box>
          <Typography variant="h6" fontWeight="600">
            {title}
          </Typography>
        </Box>
        
        <Box display="flex" alignItems="center" gap={2}>
          <Typography variant="h3" fontWeight="bold" color={getScoreColor(score)}>
            {score}
          </Typography>
          <Box flexGrow={1}>
            <LinearProgress
              variant="determinate"
              value={score}
              sx={{
                height: 8,
                borderRadius: 4,
                backgroundColor: '#e0e0e0',
                '& .MuiLinearProgress-bar': {
                  backgroundColor: getScoreColor(score),
                  borderRadius: 4,
                },
              }}
            />
          </Box>
        </Box>
      </CardContent>
    </Card>
  );
};

export const Dashboard: React.FC = () => {
  const [refreshing, setRefreshing] = useState(false);
  const [lastUpdated, setLastUpdated] = useState(new Date());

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

  const getSeverityIcon = (severity: string) => {
    switch (severity) {
      case 'critical':
        return <Error />;
      case 'high':
        return <Warning />;
      case 'medium':
        return <Warning />;
      case 'low':
        return <CheckCircle />;
      default:
        return <CheckCircle />;
    }
  };

  return (
    <Box>
      {/* Header */}
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Box>
          <Typography variant="h4" fontWeight="bold" gutterBottom>
            AWS Assessment Dashboard
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Last updated: {lastUpdated.toLocaleString()}
          </Typography>
        </Box>
        <Box display="flex" gap={2}>
          <Tooltip title="Refresh Data">
            <IconButton onClick={handleRefresh} disabled={refreshing}>
              <Refresh sx={{ animation: refreshing ? 'spin 1s linear infinite' : 'none' }} />
            </IconButton>
          </Tooltip>
          <Button
            variant="contained"
            startIcon={<PlayArrow />}
            onClick={handleStartAssessment}
          >
            Start Assessment
          </Button>
        </Box>
      </Box>

      {/* Critical Alerts */}
      {mockDashboardData.overview.criticalFindings > 0 && (
        <Alert severity="error" sx={{ mb: 3 }}>
          <AlertTitle>Critical Security Issues Detected</AlertTitle>
          {mockDashboardData.overview.criticalFindings} critical findings require immediate attention.
          <Button size="small" sx={{ ml: 2 }}>
            View Details
          </Button>
        </Alert>
      )}

      {/* Overview Metrics */}
      <Grid container spacing={3} mb={4}>
        <Grid item xs={12} sm={6} md={3}>
          <MetricCard
            title="Total Accounts"
            value={mockDashboardData.overview.totalAccounts}
            icon={<Security />}
            color="#1976d2"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <MetricCard
            title="Active Assessments"
            value={mockDashboardData.overview.activeAssessments}
            icon={<Speed />}
            trend="up"
            trendValue="+2 from last week"
            color="#2e7d32"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <MetricCard
            title="Critical Findings"
            value={mockDashboardData.overview.criticalFindings}
            icon={<Warning />}
            trend="down"
            trendValue="-3 from yesterday"
            color="#d32f2f"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <MetricCard
            title="Potential Savings"
            value={`$${mockDashboardData.overview.potentialSavings.toLocaleString()}`}
            icon={<AttachMoney />}
            trend="up"
            trendValue="+$2.1K this month"
            color="#ed6c02"
          />
        </Grid>
      </Grid>

      {/* Score Cards */}
      <Grid container spacing={3} mb={4}>
        <Grid item xs={12} sm={6} md={3}>
          <ScoreCard
            title="Security Score"
            score={mockDashboardData.scores.security}
            icon={<Security />}
            color="#f44336"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <ScoreCard
            title="Cost Optimization"
            score={mockDashboardData.scores.cost}
            icon={<AttachMoney />}
            color="#ff9800"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <ScoreCard
            title="Performance"
            score={mockDashboardData.scores.performance}
            icon={<Speed />}
            color="#2196f3"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <ScoreCard
            title="Compliance"
            score={mockDashboardData.scores.compliance}
            icon={<Verified />}
            color="#4caf50"
          />
        </Grid>
      </Grid>

      {/* Charts and Data */}
      <Grid container spacing={3} mb={4}>
        {/* Trends Chart */}
        <Grid item xs={12} lg={8}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom fontWeight="600">
                Assessment Trends
              </Typography>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={mockDashboardData.trendsData}>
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

        {/* Findings Distribution */}
        <Grid item xs={12} lg={4}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom fontWeight="600">
                Findings by Category
              </Typography>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={mockDashboardData.findingsByCategory}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percentage }) => `${name} ${percentage}%`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {mockDashboardData.findingsByCategory.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <RechartsTooltip />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Recent Activity and Critical Findings */}
      <Grid container spacing={3}>
        {/* Recent Assessments */}
        <Grid item xs={12} lg={6}>
          <Card>
            <CardContent>
              <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                <Typography variant="h6" fontWeight="600">
                  Recent Assessments
                </Typography>
                <Button size="small" endIcon={<Visibility />}>
                  View All
                </Button>
              </Box>
              
              {mockDashboardData.recentAssessments.map((assessment) => (
                <Box
                  key={assessment.id}
                  display="flex"
                  justifyContent="space-between"
                  alignItems="center"
                  py={2}
                  borderBottom="1px solid #e0e0e0"
                >
                  <Box>
                    <Typography variant="body1" fontWeight="500">
                      {assessment.accountName}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {assessment.completedAt 
                        ? new Date(assessment.completedAt).toLocaleDateString()
                        : 'In progress...'
                      }
                    </Typography>
                  </Box>
                  <Box display="flex" alignItems="center" gap={2}>
                    {assessment.status === 'completed' ? (
                      <>
                        <Chip
                          label={`Score: ${assessment.score}`}
                          color={assessment.score! >= 80 ? 'success' : 'warning'}
                          size="small"
                        />
                        <Chip
                          label={`${assessment.findings} findings`}
                          variant="outlined"
                          size="small"
                        />
                      </>
                    ) : (
                      <Chip
                        label="Running"
                        color="info"
                        size="small"
                      />
                    )}
                  </Box>
                </Box>
              ))}
            </CardContent>
          </Card>
        </Grid>

        {/* Critical Findings */}
        <Grid item xs={12} lg={6}>
          <Card>
            <CardContent>
              <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                <Typography variant="h6" fontWeight="600">
                  Critical Findings
                </Typography>
                <Button size="small" endIcon={<Visibility />}>
                  View All
                </Button>
              </Box>
              
              {mockDashboardData.criticalFindings.map((finding) => (
                <Box
                  key={finding.id}
                  display="flex"
                  alignItems="flex-start"
                  gap={2}
                  py={2}
                  borderBottom="1px solid #e0e0e0"
                >
                  <Box
                    sx={{
                      color: getSeverityColor(finding.severity),
                      mt: 0.5,
                    }}
                  >
                    {getSeverityIcon(finding.severity)}
                  </Box>
                  <Box flexGrow={1}>
                    <Typography variant="body1" fontWeight="500">
                      {finding.title}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {finding.account} • {finding.resource}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {new Date(finding.createdAt).toLocaleString()}
                    </Typography>
                  </Box>
                  <Chip
                    label={finding.severity}
                    size="small"
                    sx={{
                      backgroundColor: getSeverityColor(finding.severity) + '20',
                      color: getSeverityColor(finding.severity),
                      fontWeight: 600,
                    }}
                  />
                </Box>
              ))}
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};