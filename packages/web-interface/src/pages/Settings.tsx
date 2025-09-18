import React, { useState } from 'react';
import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  Button,
  Switch,
  FormControlLabel,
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
  ListItemSecondaryAction,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Alert,
  AlertTitle,
  Chip,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Avatar,
  Badge,
} from '@mui/material';
import {
  AccountCircle,
  Security,
  Notifications,
  Cloud,
  Storage,
  Schedule,
  Email,
  Palette,
  Language,
  VpnKey,
  Add,
  Edit,
  Delete,
  Visibility,
  VisibilityOff,
  Save,
  Refresh,
  Warning,
  CheckCircle,
  Error,
  Info,
  ExpandMore,
  CloudQueue,
  Settings as SettingsIcon,
  Assessment,
  Group,
  AdminPanelSettings,
} from '@mui/icons-material';

// Mock data
const mockAWSAccounts = [
  {
    id: '1',
    name: 'Production Account',
    accountId: '123456789012',
    region: 'us-east-1',
    status: 'connected',
    lastSync: '2024-01-15T10:30:00Z',
    role: 'arn:aws:iam::123456789012:role/GameChangeRole',
  },
  {
    id: '2',
    name: 'Staging Account',
    accountId: '123456789013',
    region: 'us-west-2',
    status: 'connected',
    lastSync: '2024-01-15T10:25:00Z',
    role: 'arn:aws:iam::123456789013:role/GameChangeRole',
  },
  {
    id: '3',
    name: 'Development Account',
    accountId: '123456789014',
    region: 'eu-west-1',
    status: 'error',
    lastSync: '2024-01-14T15:20:00Z',
    role: 'arn:aws:iam::123456789014:role/GameChangeRole',
    error: 'Access denied - check IAM permissions',
  },
];

const mockUsers = [
  {
    id: '1',
    name: 'John Doe',
    email: 'john.doe@company.com',
    role: 'admin',
    status: 'active',
    lastLogin: '2024-01-15T09:30:00Z',
    avatar: null,
  },
  {
    id: '2',
    name: 'Jane Smith',
    email: 'jane.smith@company.com',
    role: 'analyst',
    status: 'active',
    lastLogin: '2024-01-15T08:45:00Z',
    avatar: null,
  },
  {
    id: '3',
    name: 'Bob Wilson',
    email: 'bob.wilson@company.com',
    role: 'viewer',
    status: 'inactive',
    lastLogin: '2024-01-10T14:20:00Z',
    avatar: null,
  },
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

export const Settings: React.FC = () => {
  const [tabValue, setTabValue] = useState(0);
  const [awsAccounts, setAwsAccounts] = useState(mockAWSAccounts);
  const [users, setUsers] = useState(mockUsers);
  const [addAccountOpen, setAddAccountOpen] = useState(false);
  const [addUserOpen, setAddUserOpen] = useState(false);
  const [showApiKey, setShowApiKey] = useState(false);

  // Settings state
  const [settings, setSettings] = useState({
    // General
    theme: 'light',
    language: 'en',
    timezone: 'UTC',
    
    // Notifications
    emailNotifications: true,
    slackNotifications: false,
    criticalAlertsOnly: false,
    dailyDigest: true,
    weeklyReport: true,
    
    // Assessment
    autoAssessment: true,
    assessmentFrequency: 'daily',
    includeRecommendations: true,
    mlPredictions: true,
    
    // Security
    twoFactorAuth: false,
    sessionTimeout: 30,
    apiKeyRotation: 90,
    
    // Data Retention
    retentionPeriod: 365,
    autoCleanup: true,
    exportBeforeCleanup: true,
  });

  // New account form
  const [newAccount, setNewAccount] = useState({
    name: '',
    accountId: '',
    region: 'us-east-1',
    accessKeyId: '',
    secretAccessKey: '',
    roleArn: '',
    externalId: '',
  });

  // New user form
  const [newUser, setNewUser] = useState({
    name: '',
    email: '',
    role: 'viewer',
    sendInvite: true,
  });

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue);
  };

  const handleSettingChange = (key: string, value: any) => {
    setSettings(prev => ({ ...prev, [key]: value }));
  };

  const handleAddAccount = () => {
    if (!newAccount.name || !newAccount.accountId) {
      return;
    }

    const account = {
      id: Date.now().toString(),
      name: newAccount.name,
      accountId: newAccount.accountId,
      region: newAccount.region,
      status: 'connecting' as const,
      lastSync: new Date().toISOString(),
      role: newAccount.roleArn,
    };

    setAwsAccounts([...awsAccounts, account]);
    setAddAccountOpen(false);
    
    // Reset form
    setNewAccount({
      name: '',
      accountId: '',
      region: 'us-east-1',
      accessKeyId: '',
      secretAccessKey: '',
      roleArn: '',
      externalId: '',
    });

    // Simulate connection test
    setTimeout(() => {
      setAwsAccounts(prev => 
        prev.map(acc => 
          acc.id === account.id 
            ? { ...acc, status: 'connected' as const }
            : acc
        )
      );
    }, 2000);
  };

  const handleAddUser = () => {
    if (!newUser.name || !newUser.email) {
      return;
    }

    const user = {
      id: Date.now().toString(),
      name: newUser.name,
      email: newUser.email,
      role: newUser.role,
      status: 'pending' as const,
      lastLogin: null,
      avatar: null,
    };

    setUsers([...users, user]);
    setAddUserOpen(false);
    
    // Reset form
    setNewUser({
      name: '',
      email: '',
      role: 'viewer',
      sendInvite: true,
    });
  };

  const handleDeleteAccount = (accountId: string) => {
    setAwsAccounts(awsAccounts.filter(acc => acc.id !== accountId));
  };

  const handleDeleteUser = (userId: string) => {
    setUsers(users.filter(user => user.id !== userId));
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'connected':
      case 'active':
        return 'success';
      case 'connecting':
      case 'pending':
        return 'warning';
      case 'error':
      case 'inactive':
        return 'error';
      default:
        return 'default';
    }
  };

  const renderGeneralSettings = () => (
    <Grid container spacing={3}>
      <Grid item xs={12} md={6}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom fontWeight="600">
              Appearance
            </Typography>
            <Box display="flex" flexDirection="column" gap={3}>
              <FormControl fullWidth>
                <InputLabel>Theme</InputLabel>
                <Select
                  value={settings.theme}
                  onChange={(e) => handleSettingChange('theme', e.target.value)}
                >
                  <MenuItem value="light">Light</MenuItem>
                  <MenuItem value="dark">Dark</MenuItem>
                  <MenuItem value="auto">Auto</MenuItem>
                </Select>
              </FormControl>

              <FormControl fullWidth>
                <InputLabel>Language</InputLabel>
                <Select
                  value={settings.language}
                  onChange={(e) => handleSettingChange('language', e.target.value)}
                >
                  <MenuItem value="en">English</MenuItem>
                  <MenuItem value="pt">Português</MenuItem>
                  <MenuItem value="es">Español</MenuItem>
                  <MenuItem value="fr">Français</MenuItem>
                </Select>
              </FormControl>

              <FormControl fullWidth>
                <InputLabel>Timezone</InputLabel>
                <Select
                  value={settings.timezone}
                  onChange={(e) => handleSettingChange('timezone', e.target.value)}
                >
                  <MenuItem value="UTC">UTC</MenuItem>
                  <MenuItem value="America/New_York">Eastern Time</MenuItem>
                  <MenuItem value="America/Los_Angeles">Pacific Time</MenuItem>
                  <MenuItem value="Europe/London">London</MenuItem>
                  <MenuItem value="Asia/Tokyo">Tokyo</MenuItem>
                </Select>
              </FormControl>
            </Box>
          </CardContent>
        </Card>
      </Grid>

      <Grid item xs={12} md={6}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom fontWeight="600">
              Assessment Settings
            </Typography>
            <Box display="flex" flexDirection="column" gap={2}>
              <FormControlLabel
                control={
                  <Switch
                    checked={settings.autoAssessment}
                    onChange={(e) => handleSettingChange('autoAssessment', e.target.checked)}
                  />
                }
                label="Enable Auto Assessment"
              />

              <FormControl fullWidth>
                <InputLabel>Assessment Frequency</InputLabel>
                <Select
                  value={settings.assessmentFrequency}
                  onChange={(e) => handleSettingChange('assessmentFrequency', e.target.value)}
                  disabled={!settings.autoAssessment}
                >
                  <MenuItem value="hourly">Hourly</MenuItem>
                  <MenuItem value="daily">Daily</MenuItem>
                  <MenuItem value="weekly">Weekly</MenuItem>
                </Select>
              </FormControl>

              <FormControlLabel
                control={
                  <Switch
                    checked={settings.includeRecommendations}
                    onChange={(e) => handleSettingChange('includeRecommendations', e.target.checked)}
                  />
                }
                label="Include Recommendations"
              />

              <FormControlLabel
                control={
                  <Switch
                    checked={settings.mlPredictions}
                    onChange={(e) => handleSettingChange('mlPredictions', e.target.checked)}
                  />
                }
                label="Enable ML Predictions"
              />
            </Box>
          </CardContent>
        </Card>
      </Grid>
    </Grid>
  );

  const renderNotificationSettings = () => (
    <Grid container spacing={3}>
      <Grid item xs={12} md={6}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom fontWeight="600">
              Email Notifications
            </Typography>
            <Box display="flex" flexDirection="column" gap={2}>
              <FormControlLabel
                control={
                  <Switch
                    checked={settings.emailNotifications}
                    onChange={(e) => handleSettingChange('emailNotifications', e.target.checked)}
                  />
                }
                label="Enable Email Notifications"
              />

              <FormControlLabel
                control={
                  <Switch
                    checked={settings.criticalAlertsOnly}
                    onChange={(e) => handleSettingChange('criticalAlertsOnly', e.target.checked)}
                    disabled={!settings.emailNotifications}
                  />
                }
                label="Critical Alerts Only"
              />

              <FormControlLabel
                control={
                  <Switch
                    checked={settings.dailyDigest}
                    onChange={(e) => handleSettingChange('dailyDigest', e.target.checked)}
                    disabled={!settings.emailNotifications}
                  />
                }
                label="Daily Digest"
              />

              <FormControlLabel
                control={
                  <Switch
                    checked={settings.weeklyReport}
                    onChange={(e) => handleSettingChange('weeklyReport', e.target.checked)}
                    disabled={!settings.emailNotifications}
                  />
                }
                label="Weekly Report"
              />
            </Box>
          </CardContent>
        </Card>
      </Grid>

      <Grid item xs={12} md={6}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom fontWeight="600">
              Integration Settings
            </Typography>
            <Box display="flex" flexDirection="column" gap={2}>
              <FormControlLabel
                control={
                  <Switch
                    checked={settings.slackNotifications}
                    onChange={(e) => handleSettingChange('slackNotifications', e.target.checked)}
                  />
                }
                label="Slack Notifications"
              />

              {settings.slackNotifications && (
                <TextField
                  label="Slack Webhook URL"
                  placeholder="https://hooks.slack.com/services/..."
                  fullWidth
                  size="small"
                />
              )}

              <Alert severity="info">
                <AlertTitle>Webhook Configuration</AlertTitle>
                Configure webhook endpoints to receive real-time notifications about critical findings and assessment results.
              </Alert>
            </Box>
          </CardContent>
        </Card>
      </Grid>
    </Grid>
  );

  const renderAWSAccounts = () => (
    <Box>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h6" fontWeight="600">
          AWS Accounts
        </Typography>
        <Button
          startIcon={<Add />}
          variant="contained"
          onClick={() => setAddAccountOpen(true)}
        >
          Add Account
        </Button>
      </Box>

      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Account Name</TableCell>
              <TableCell>Account ID</TableCell>
              <TableCell>Region</TableCell>
              <TableCell>Status</TableCell>
              <TableCell>Last Sync</TableCell>
              <TableCell>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {awsAccounts.map((account) => (
              <TableRow key={account.id}>
                <TableCell>
                  <Typography variant="body1" fontWeight="500">
                    {account.name}
                  </Typography>
                </TableCell>
                <TableCell>
                  <Typography variant="body2" fontFamily="monospace">
                    {account.accountId}
                  </Typography>
                </TableCell>
                <TableCell>
                  <Chip label={account.region} size="small" variant="outlined" />
                </TableCell>
                <TableCell>
                  <Box>
                    <Chip
                      label={account.status}
                      color={getStatusColor(account.status) as any}
                      size="small"
                    />
                    {account.error && (
                      <Typography variant="caption" color="error" display="block">
                        {account.error}
                      </Typography>
                    )}
                  </Box>
                </TableCell>
                <TableCell>
                  <Typography variant="body2">
                    {account.lastSync ? new Date(account.lastSync).toLocaleString() : '-'}
                  </Typography>
                </TableCell>
                <TableCell>
                  <Box display="flex" gap={1}>
                    <IconButton size="small" color="primary">
                      <Refresh />
                    </IconButton>
                    <IconButton size="small" color="primary">
                      <Edit />
                    </IconButton>
                    <IconButton 
                      size="small" 
                      color="error"
                      onClick={() => handleDeleteAccount(account.id)}
                    >
                      <Delete />
                    </IconButton>
                  </Box>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Add Account Dialog */}
      <Dialog open={addAccountOpen} onClose={() => setAddAccountOpen(false)} maxWidth="md" fullWidth>
        <DialogTitle>Add AWS Account</DialogTitle>
        <DialogContent>
          <Box display="flex" flexDirection="column" gap={3} pt={1}>
            <TextField
              label="Account Name"
              value={newAccount.name}
              onChange={(e) => setNewAccount({ ...newAccount, name: e.target.value })}
              fullWidth
              required
            />

            <TextField
              label="AWS Account ID"
              value={newAccount.accountId}
              onChange={(e) => setNewAccount({ ...newAccount, accountId: e.target.value })}
              fullWidth
              required
              placeholder="123456789012"
            />

            <FormControl fullWidth>
              <InputLabel>Default Region</InputLabel>
              <Select
                value={newAccount.region}
                onChange={(e) => setNewAccount({ ...newAccount, region: e.target.value })}
              >
                <MenuItem value="us-east-1">US East (N. Virginia)</MenuItem>
                <MenuItem value="us-west-2">US West (Oregon)</MenuItem>
                <MenuItem value="eu-west-1">Europe (Ireland)</MenuItem>
                <MenuItem value="ap-southeast-1">Asia Pacific (Singapore)</MenuItem>
              </Select>
            </FormControl>

            <Accordion>
              <AccordionSummary expandIcon={<ExpandMore />}>
                <Typography>Authentication Method</Typography>
              </AccordionSummary>
              <AccordionDetails>
                <Box display="flex" flexDirection="column" gap={2}>
                  <TextField
                    label="IAM Role ARN (Recommended)"
                    value={newAccount.roleArn}
                    onChange={(e) => setNewAccount({ ...newAccount, roleArn: e.target.value })}
                    fullWidth
                    placeholder="arn:aws:iam::123456789012:role/GameChangeRole"
                  />

                  <TextField
                    label="External ID (Optional)"
                    value={newAccount.externalId}
                    onChange={(e) => setNewAccount({ ...newAccount, externalId: e.target.value })}
                    fullWidth
                  />

                  <Divider sx={{ my: 1 }} />

                  <Typography variant="body2" color="text.secondary">
                    Alternative: Access Keys (Less Secure)
                  </Typography>

                  <TextField
                    label="Access Key ID"
                    value={newAccount.accessKeyId}
                    onChange={(e) => setNewAccount({ ...newAccount, accessKeyId: e.target.value })}
                    fullWidth
                  />

                  <TextField
                    label="Secret Access Key"
                    type="password"
                    value={newAccount.secretAccessKey}
                    onChange={(e) => setNewAccount({ ...newAccount, secretAccessKey: e.target.value })}
                    fullWidth
                  />
                </Box>
              </AccordionDetails>
            </Accordion>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setAddAccountOpen(false)}>Cancel</Button>
          <Button 
            onClick={handleAddAccount}
            variant="contained"
            disabled={!newAccount.name || !newAccount.accountId}
          >
            Add Account
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );

  const renderUserManagement = () => (
    <Box>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h6" fontWeight="600">
          User Management
        </Typography>
        <Button
          startIcon={<Add />}
          variant="contained"
          onClick={() => setAddUserOpen(true)}
        >
          Add User
        </Button>
      </Box>

      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>User</TableCell>
              <TableCell>Email</TableCell>
              <TableCell>Role</TableCell>
              <TableCell>Status</TableCell>
              <TableCell>Last Login</TableCell>
              <TableCell>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {users.map((user) => (
              <TableRow key={user.id}>
                <TableCell>
                  <Box display="flex" alignItems="center" gap={2}>
                    <Avatar sx={{ width: 32, height: 32 }}>
                      {user.name.charAt(0)}
                    </Avatar>
                    <Typography variant="body1" fontWeight="500">
                      {user.name}
                    </Typography>
                  </Box>
                </TableCell>
                <TableCell>
                  <Typography variant="body2">
                    {user.email}
                  </Typography>
                </TableCell>
                <TableCell>
                  <Chip
                    label={user.role}
                    size="small"
                    color={user.role === 'admin' ? 'primary' : 'default'}
                  />
                </TableCell>
                <TableCell>
                  <Chip
                    label={user.status}
                    color={getStatusColor(user.status) as any}
                    size="small"
                  />
                </TableCell>
                <TableCell>
                  <Typography variant="body2">
                    {user.lastLogin ? new Date(user.lastLogin).toLocaleDateString() : 'Never'}
                  </Typography>
                </TableCell>
                <TableCell>
                  <Box display="flex" gap={1}>
                    <IconButton size="small" color="primary">
                      <Edit />
                    </IconButton>
                    <IconButton 
                      size="small" 
                      color="error"
                      onClick={() => handleDeleteUser(user.id)}
                    >
                      <Delete />
                    </IconButton>
                  </Box>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Add User Dialog */}
      <Dialog open={addUserOpen} onClose={() => setAddUserOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Add New User</DialogTitle>
        <DialogContent>
          <Box display="flex" flexDirection="column" gap={3} pt={1}>
            <TextField
              label="Full Name"
              value={newUser.name}
              onChange={(e) => setNewUser({ ...newUser, name: e.target.value })}
              fullWidth
              required
            />

            <TextField
              label="Email Address"
              type="email"
              value={newUser.email}
              onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
              fullWidth
              required
            />

            <FormControl fullWidth>
              <InputLabel>Role</InputLabel>
              <Select
                value={newUser.role}
                onChange={(e) => setNewUser({ ...newUser, role: e.target.value })}
              >
                <MenuItem value="viewer">Viewer</MenuItem>
                <MenuItem value="analyst">Analyst</MenuItem>
                <MenuItem value="admin">Admin</MenuItem>
              </Select>
            </FormControl>

            <FormControlLabel
              control={
                <Switch
                  checked={newUser.sendInvite}
                  onChange={(e) => setNewUser({ ...newUser, sendInvite: e.target.checked })}
                />
              }
              label="Send invitation email"
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setAddUserOpen(false)}>Cancel</Button>
          <Button 
            onClick={handleAddUser}
            variant="contained"
            disabled={!newUser.name || !newUser.email}
          >
            Add User
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );

  const renderSecuritySettings = () => (
    <Grid container spacing={3}>
      <Grid item xs={12} md={6}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom fontWeight="600">
              Authentication
            </Typography>
            <Box display="flex" flexDirection="column" gap={3}>
              <FormControlLabel
                control={
                  <Switch
                    checked={settings.twoFactorAuth}
                    onChange={(e) => handleSettingChange('twoFactorAuth', e.target.checked)}
                  />
                }
                label="Two-Factor Authentication"
              />

              <FormControl fullWidth>
                <InputLabel>Session Timeout (minutes)</InputLabel>
                <Select
                  value={settings.sessionTimeout}
                  onChange={(e) => handleSettingChange('sessionTimeout', e.target.value)}
                >
                  <MenuItem value={15}>15 minutes</MenuItem>
                  <MenuItem value={30}>30 minutes</MenuItem>
                  <MenuItem value={60}>1 hour</MenuItem>
                  <MenuItem value={240}>4 hours</MenuItem>
                  <MenuItem value={480}>8 hours</MenuItem>
                </Select>
              </FormControl>

              <Box>
                <Typography variant="body2" gutterBottom>
                  API Key
                </Typography>
                <Box display="flex" alignItems="center" gap={1}>
                  <TextField
                    value={showApiKey ? 'gch_1234567890abcdef' : '••••••••••••••••'}
                    fullWidth
                    size="small"
                    InputProps={{ readOnly: true }}
                  />
                  <IconButton
                    onClick={() => setShowApiKey(!showApiKey)}
                    size="small"
                  >
                    {showApiKey ? <VisibilityOff /> : <Visibility />}
                  </IconButton>
                  <Button size="small" variant="outlined">
                    Regenerate
                  </Button>
                </Box>
              </Box>
            </Box>
          </CardContent>
        </Card>
      </Grid>

      <Grid item xs={12} md={6}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom fontWeight="600">
              Data & Privacy
            </Typography>
            <Box display="flex" flexDirection="column" gap={3}>
              <FormControl fullWidth>
                <InputLabel>Data Retention (days)</InputLabel>
                <Select
                  value={settings.retentionPeriod}
                  onChange={(e) => handleSettingChange('retentionPeriod', e.target.value)}
                >
                  <MenuItem value={30}>30 days</MenuItem>
                  <MenuItem value={90}>90 days</MenuItem>
                  <MenuItem value={180}>180 days</MenuItem>
                  <MenuItem value={365}>1 year</MenuItem>
                  <MenuItem value={730}>2 years</MenuItem>
                </Select>
              </FormControl>

              <FormControlLabel
                control={
                  <Switch
                    checked={settings.autoCleanup}
                    onChange={(e) => handleSettingChange('autoCleanup', e.target.checked)}
                  />
                }
                label="Auto Cleanup Old Data"
              />

              <FormControlLabel
                control={
                  <Switch
                    checked={settings.exportBeforeCleanup}
                    onChange={(e) => handleSettingChange('exportBeforeCleanup', e.target.checked)}
                    disabled={!settings.autoCleanup}
                  />
                }
                label="Export Before Cleanup"
              />
            </Box>
          </CardContent>
        </Card>
      </Grid>
    </Grid>
  );

  return (
    <Box>
      {/* Header */}
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h4" fontWeight="bold">
          Settings
        </Typography>
        <Button startIcon={<Save />} variant="contained">
          Save Changes
        </Button>
      </Box>

      {/* Tabs */}
      <Card>
        <Tabs value={tabValue} onChange={handleTabChange}>
          <Tab icon={<SettingsIcon />} label="General" />
          <Tab icon={<Notifications />} label="Notifications" />
          <Tab icon={<Cloud />} label="AWS Accounts" />
          <Tab icon={<Group />} label="Users" />
          <Tab icon={<Security />} label="Security" />
        </Tabs>
        
        <TabPanel value={tabValue} index={0}>
          {renderGeneralSettings()}
        </TabPanel>
        
        <TabPanel value={tabValue} index={1}>
          {renderNotificationSettings()}
        </TabPanel>
        
        <TabPanel value={tabValue} index={2}>
          {renderAWSAccounts()}
        </TabPanel>
        
        <TabPanel value={tabValue} index={3}>
          {renderUserManagement()}
        </TabPanel>
        
        <TabPanel value={tabValue} index={4}>
          {renderSecuritySettings()}
        </TabPanel>
      </Card>
    </Box>
  );
};