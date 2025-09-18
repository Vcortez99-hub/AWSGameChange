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
exports.Settings = void 0;
const react_1 = __importStar(require("react"));
const material_1 = require("@mui/material");
const icons_material_1 = require("@mui/icons-material");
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
const TabPanel = ({ children, value, index }) => {
    return (<div hidden={value !== index}>
      {value === index && <material_1.Box sx={{ p: 3 }}>{children}</material_1.Box>}
    </div>);
};
const Settings = () => {
    const [tabValue, setTabValue] = (0, react_1.useState)(0);
    const [awsAccounts, setAwsAccounts] = (0, react_1.useState)(mockAWSAccounts);
    const [users, setUsers] = (0, react_1.useState)(mockUsers);
    const [addAccountOpen, setAddAccountOpen] = (0, react_1.useState)(false);
    const [addUserOpen, setAddUserOpen] = (0, react_1.useState)(false);
    const [showApiKey, setShowApiKey] = (0, react_1.useState)(false);
    // Settings state
    const [settings, setSettings] = (0, react_1.useState)({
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
    const [newAccount, setNewAccount] = (0, react_1.useState)({
        name: '',
        accountId: '',
        region: 'us-east-1',
        accessKeyId: '',
        secretAccessKey: '',
        roleArn: '',
        externalId: '',
    });
    // New user form
    const [newUser, setNewUser] = (0, react_1.useState)({
        name: '',
        email: '',
        role: 'viewer',
        sendInvite: true,
    });
    const handleTabChange = (event, newValue) => {
        setTabValue(newValue);
    };
    const handleSettingChange = (key, value) => {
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
            status: 'connecting',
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
            setAwsAccounts(prev => prev.map(acc => acc.id === account.id
                ? { ...acc, status: 'connected' }
                : acc));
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
            status: 'pending',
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
    const handleDeleteAccount = (accountId) => {
        setAwsAccounts(awsAccounts.filter(acc => acc.id !== accountId));
    };
    const handleDeleteUser = (userId) => {
        setUsers(users.filter(user => user.id !== userId));
    };
    const getStatusColor = (status) => {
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
    const renderGeneralSettings = () => (<material_1.Grid container spacing={3}>
      <material_1.Grid item xs={12} md={6}>
        <material_1.Card>
          <material_1.CardContent>
            <material_1.Typography variant="h6" gutterBottom fontWeight="600">
              Appearance
            </material_1.Typography>
            <material_1.Box display="flex" flexDirection="column" gap={3}>
              <material_1.FormControl fullWidth>
                <material_1.InputLabel>Theme</material_1.InputLabel>
                <material_1.Select value={settings.theme} onChange={(e) => handleSettingChange('theme', e.target.value)}>
                  <material_1.MenuItem value="light">Light</material_1.MenuItem>
                  <material_1.MenuItem value="dark">Dark</material_1.MenuItem>
                  <material_1.MenuItem value="auto">Auto</material_1.MenuItem>
                </material_1.Select>
              </material_1.FormControl>

              <material_1.FormControl fullWidth>
                <material_1.InputLabel>Language</material_1.InputLabel>
                <material_1.Select value={settings.language} onChange={(e) => handleSettingChange('language', e.target.value)}>
                  <material_1.MenuItem value="en">English</material_1.MenuItem>
                  <material_1.MenuItem value="pt">Português</material_1.MenuItem>
                  <material_1.MenuItem value="es">Español</material_1.MenuItem>
                  <material_1.MenuItem value="fr">Français</material_1.MenuItem>
                </material_1.Select>
              </material_1.FormControl>

              <material_1.FormControl fullWidth>
                <material_1.InputLabel>Timezone</material_1.InputLabel>
                <material_1.Select value={settings.timezone} onChange={(e) => handleSettingChange('timezone', e.target.value)}>
                  <material_1.MenuItem value="UTC">UTC</material_1.MenuItem>
                  <material_1.MenuItem value="America/New_York">Eastern Time</material_1.MenuItem>
                  <material_1.MenuItem value="America/Los_Angeles">Pacific Time</material_1.MenuItem>
                  <material_1.MenuItem value="Europe/London">London</material_1.MenuItem>
                  <material_1.MenuItem value="Asia/Tokyo">Tokyo</material_1.MenuItem>
                </material_1.Select>
              </material_1.FormControl>
            </material_1.Box>
          </material_1.CardContent>
        </material_1.Card>
      </material_1.Grid>

      <material_1.Grid item xs={12} md={6}>
        <material_1.Card>
          <material_1.CardContent>
            <material_1.Typography variant="h6" gutterBottom fontWeight="600">
              Assessment Settings
            </material_1.Typography>
            <material_1.Box display="flex" flexDirection="column" gap={2}>
              <material_1.FormControlLabel control={<material_1.Switch checked={settings.autoAssessment} onChange={(e) => handleSettingChange('autoAssessment', e.target.checked)}/>} label="Enable Auto Assessment"/>

              <material_1.FormControl fullWidth>
                <material_1.InputLabel>Assessment Frequency</material_1.InputLabel>
                <material_1.Select value={settings.assessmentFrequency} onChange={(e) => handleSettingChange('assessmentFrequency', e.target.value)} disabled={!settings.autoAssessment}>
                  <material_1.MenuItem value="hourly">Hourly</material_1.MenuItem>
                  <material_1.MenuItem value="daily">Daily</material_1.MenuItem>
                  <material_1.MenuItem value="weekly">Weekly</material_1.MenuItem>
                </material_1.Select>
              </material_1.FormControl>

              <material_1.FormControlLabel control={<material_1.Switch checked={settings.includeRecommendations} onChange={(e) => handleSettingChange('includeRecommendations', e.target.checked)}/>} label="Include Recommendations"/>

              <material_1.FormControlLabel control={<material_1.Switch checked={settings.mlPredictions} onChange={(e) => handleSettingChange('mlPredictions', e.target.checked)}/>} label="Enable ML Predictions"/>
            </material_1.Box>
          </material_1.CardContent>
        </material_1.Card>
      </material_1.Grid>
    </material_1.Grid>);
    const renderNotificationSettings = () => (<material_1.Grid container spacing={3}>
      <material_1.Grid item xs={12} md={6}>
        <material_1.Card>
          <material_1.CardContent>
            <material_1.Typography variant="h6" gutterBottom fontWeight="600">
              Email Notifications
            </material_1.Typography>
            <material_1.Box display="flex" flexDirection="column" gap={2}>
              <material_1.FormControlLabel control={<material_1.Switch checked={settings.emailNotifications} onChange={(e) => handleSettingChange('emailNotifications', e.target.checked)}/>} label="Enable Email Notifications"/>

              <material_1.FormControlLabel control={<material_1.Switch checked={settings.criticalAlertsOnly} onChange={(e) => handleSettingChange('criticalAlertsOnly', e.target.checked)} disabled={!settings.emailNotifications}/>} label="Critical Alerts Only"/>

              <material_1.FormControlLabel control={<material_1.Switch checked={settings.dailyDigest} onChange={(e) => handleSettingChange('dailyDigest', e.target.checked)} disabled={!settings.emailNotifications}/>} label="Daily Digest"/>

              <material_1.FormControlLabel control={<material_1.Switch checked={settings.weeklyReport} onChange={(e) => handleSettingChange('weeklyReport', e.target.checked)} disabled={!settings.emailNotifications}/>} label="Weekly Report"/>
            </material_1.Box>
          </material_1.CardContent>
        </material_1.Card>
      </material_1.Grid>

      <material_1.Grid item xs={12} md={6}>
        <material_1.Card>
          <material_1.CardContent>
            <material_1.Typography variant="h6" gutterBottom fontWeight="600">
              Integration Settings
            </material_1.Typography>
            <material_1.Box display="flex" flexDirection="column" gap={2}>
              <material_1.FormControlLabel control={<material_1.Switch checked={settings.slackNotifications} onChange={(e) => handleSettingChange('slackNotifications', e.target.checked)}/>} label="Slack Notifications"/>

              {settings.slackNotifications && (<material_1.TextField label="Slack Webhook URL" placeholder="https://hooks.slack.com/services/..." fullWidth size="small"/>)}

              <material_1.Alert severity="info">
                <material_1.AlertTitle>Webhook Configuration</material_1.AlertTitle>
                Configure webhook endpoints to receive real-time notifications about critical findings and assessment results.
              </material_1.Alert>
            </material_1.Box>
          </material_1.CardContent>
        </material_1.Card>
      </material_1.Grid>
    </material_1.Grid>);
    const renderAWSAccounts = () => (<material_1.Box>
      <material_1.Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <material_1.Typography variant="h6" fontWeight="600">
          AWS Accounts
        </material_1.Typography>
        <material_1.Button startIcon={<icons_material_1.Add />} variant="contained" onClick={() => setAddAccountOpen(true)}>
          Add Account
        </material_1.Button>
      </material_1.Box>

      <material_1.TableContainer component={material_1.Paper}>
        <material_1.Table>
          <material_1.TableHead>
            <material_1.TableRow>
              <material_1.TableCell>Account Name</material_1.TableCell>
              <material_1.TableCell>Account ID</material_1.TableCell>
              <material_1.TableCell>Region</material_1.TableCell>
              <material_1.TableCell>Status</material_1.TableCell>
              <material_1.TableCell>Last Sync</material_1.TableCell>
              <material_1.TableCell>Actions</material_1.TableCell>
            </material_1.TableRow>
          </material_1.TableHead>
          <material_1.TableBody>
            {awsAccounts.map((account) => (<material_1.TableRow key={account.id}>
                <material_1.TableCell>
                  <material_1.Typography variant="body1" fontWeight="500">
                    {account.name}
                  </material_1.Typography>
                </material_1.TableCell>
                <material_1.TableCell>
                  <material_1.Typography variant="body2" fontFamily="monospace">
                    {account.accountId}
                  </material_1.Typography>
                </material_1.TableCell>
                <material_1.TableCell>
                  <material_1.Chip label={account.region} size="small" variant="outlined"/>
                </material_1.TableCell>
                <material_1.TableCell>
                  <material_1.Box>
                    <material_1.Chip label={account.status} color={getStatusColor(account.status)} size="small"/>
                    {account.error && (<material_1.Typography variant="caption" color="error" display="block">
                        {account.error}
                      </material_1.Typography>)}
                  </material_1.Box>
                </material_1.TableCell>
                <material_1.TableCell>
                  <material_1.Typography variant="body2">
                    {account.lastSync ? new Date(account.lastSync).toLocaleString() : '-'}
                  </material_1.Typography>
                </material_1.TableCell>
                <material_1.TableCell>
                  <material_1.Box display="flex" gap={1}>
                    <material_1.IconButton size="small" color="primary">
                      <icons_material_1.Refresh />
                    </material_1.IconButton>
                    <material_1.IconButton size="small" color="primary">
                      <icons_material_1.Edit />
                    </material_1.IconButton>
                    <material_1.IconButton size="small" color="error" onClick={() => handleDeleteAccount(account.id)}>
                      <icons_material_1.Delete />
                    </material_1.IconButton>
                  </material_1.Box>
                </material_1.TableCell>
              </material_1.TableRow>))}
          </material_1.TableBody>
        </material_1.Table>
      </material_1.TableContainer>

      {/* Add Account Dialog */}
      <material_1.Dialog open={addAccountOpen} onClose={() => setAddAccountOpen(false)} maxWidth="md" fullWidth>
        <material_1.DialogTitle>Add AWS Account</material_1.DialogTitle>
        <material_1.DialogContent>
          <material_1.Box display="flex" flexDirection="column" gap={3} pt={1}>
            <material_1.TextField label="Account Name" value={newAccount.name} onChange={(e) => setNewAccount({ ...newAccount, name: e.target.value })} fullWidth required/>

            <material_1.TextField label="AWS Account ID" value={newAccount.accountId} onChange={(e) => setNewAccount({ ...newAccount, accountId: e.target.value })} fullWidth required placeholder="123456789012"/>

            <material_1.FormControl fullWidth>
              <material_1.InputLabel>Default Region</material_1.InputLabel>
              <material_1.Select value={newAccount.region} onChange={(e) => setNewAccount({ ...newAccount, region: e.target.value })}>
                <material_1.MenuItem value="us-east-1">US East (N. Virginia)</material_1.MenuItem>
                <material_1.MenuItem value="us-west-2">US West (Oregon)</material_1.MenuItem>
                <material_1.MenuItem value="eu-west-1">Europe (Ireland)</material_1.MenuItem>
                <material_1.MenuItem value="ap-southeast-1">Asia Pacific (Singapore)</material_1.MenuItem>
              </material_1.Select>
            </material_1.FormControl>

            <material_1.Accordion>
              <material_1.AccordionSummary expandIcon={<icons_material_1.ExpandMore />}>
                <material_1.Typography>Authentication Method</material_1.Typography>
              </material_1.AccordionSummary>
              <material_1.AccordionDetails>
                <material_1.Box display="flex" flexDirection="column" gap={2}>
                  <material_1.TextField label="IAM Role ARN (Recommended)" value={newAccount.roleArn} onChange={(e) => setNewAccount({ ...newAccount, roleArn: e.target.value })} fullWidth placeholder="arn:aws:iam::123456789012:role/GameChangeRole"/>

                  <material_1.TextField label="External ID (Optional)" value={newAccount.externalId} onChange={(e) => setNewAccount({ ...newAccount, externalId: e.target.value })} fullWidth/>

                  <material_1.Divider sx={{ my: 1 }}/>

                  <material_1.Typography variant="body2" color="text.secondary">
                    Alternative: Access Keys (Less Secure)
                  </material_1.Typography>

                  <material_1.TextField label="Access Key ID" value={newAccount.accessKeyId} onChange={(e) => setNewAccount({ ...newAccount, accessKeyId: e.target.value })} fullWidth/>

                  <material_1.TextField label="Secret Access Key" type="password" value={newAccount.secretAccessKey} onChange={(e) => setNewAccount({ ...newAccount, secretAccessKey: e.target.value })} fullWidth/>
                </material_1.Box>
              </material_1.AccordionDetails>
            </material_1.Accordion>
          </material_1.Box>
        </material_1.DialogContent>
        <material_1.DialogActions>
          <material_1.Button onClick={() => setAddAccountOpen(false)}>Cancel</material_1.Button>
          <material_1.Button onClick={handleAddAccount} variant="contained" disabled={!newAccount.name || !newAccount.accountId}>
            Add Account
          </material_1.Button>
        </material_1.DialogActions>
      </material_1.Dialog>
    </material_1.Box>);
    const renderUserManagement = () => (<material_1.Box>
      <material_1.Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <material_1.Typography variant="h6" fontWeight="600">
          User Management
        </material_1.Typography>
        <material_1.Button startIcon={<icons_material_1.Add />} variant="contained" onClick={() => setAddUserOpen(true)}>
          Add User
        </material_1.Button>
      </material_1.Box>

      <material_1.TableContainer component={material_1.Paper}>
        <material_1.Table>
          <material_1.TableHead>
            <material_1.TableRow>
              <material_1.TableCell>User</material_1.TableCell>
              <material_1.TableCell>Email</material_1.TableCell>
              <material_1.TableCell>Role</material_1.TableCell>
              <material_1.TableCell>Status</material_1.TableCell>
              <material_1.TableCell>Last Login</material_1.TableCell>
              <material_1.TableCell>Actions</material_1.TableCell>
            </material_1.TableRow>
          </material_1.TableHead>
          <material_1.TableBody>
            {users.map((user) => (<material_1.TableRow key={user.id}>
                <material_1.TableCell>
                  <material_1.Box display="flex" alignItems="center" gap={2}>
                    <material_1.Avatar sx={{ width: 32, height: 32 }}>
                      {user.name.charAt(0)}
                    </material_1.Avatar>
                    <material_1.Typography variant="body1" fontWeight="500">
                      {user.name}
                    </material_1.Typography>
                  </material_1.Box>
                </material_1.TableCell>
                <material_1.TableCell>
                  <material_1.Typography variant="body2">
                    {user.email}
                  </material_1.Typography>
                </material_1.TableCell>
                <material_1.TableCell>
                  <material_1.Chip label={user.role} size="small" color={user.role === 'admin' ? 'primary' : 'default'}/>
                </material_1.TableCell>
                <material_1.TableCell>
                  <material_1.Chip label={user.status} color={getStatusColor(user.status)} size="small"/>
                </material_1.TableCell>
                <material_1.TableCell>
                  <material_1.Typography variant="body2">
                    {user.lastLogin ? new Date(user.lastLogin).toLocaleDateString() : 'Never'}
                  </material_1.Typography>
                </material_1.TableCell>
                <material_1.TableCell>
                  <material_1.Box display="flex" gap={1}>
                    <material_1.IconButton size="small" color="primary">
                      <icons_material_1.Edit />
                    </material_1.IconButton>
                    <material_1.IconButton size="small" color="error" onClick={() => handleDeleteUser(user.id)}>
                      <icons_material_1.Delete />
                    </material_1.IconButton>
                  </material_1.Box>
                </material_1.TableCell>
              </material_1.TableRow>))}
          </material_1.TableBody>
        </material_1.Table>
      </material_1.TableContainer>

      {/* Add User Dialog */}
      <material_1.Dialog open={addUserOpen} onClose={() => setAddUserOpen(false)} maxWidth="sm" fullWidth>
        <material_1.DialogTitle>Add New User</material_1.DialogTitle>
        <material_1.DialogContent>
          <material_1.Box display="flex" flexDirection="column" gap={3} pt={1}>
            <material_1.TextField label="Full Name" value={newUser.name} onChange={(e) => setNewUser({ ...newUser, name: e.target.value })} fullWidth required/>

            <material_1.TextField label="Email Address" type="email" value={newUser.email} onChange={(e) => setNewUser({ ...newUser, email: e.target.value })} fullWidth required/>

            <material_1.FormControl fullWidth>
              <material_1.InputLabel>Role</material_1.InputLabel>
              <material_1.Select value={newUser.role} onChange={(e) => setNewUser({ ...newUser, role: e.target.value })}>
                <material_1.MenuItem value="viewer">Viewer</material_1.MenuItem>
                <material_1.MenuItem value="analyst">Analyst</material_1.MenuItem>
                <material_1.MenuItem value="admin">Admin</material_1.MenuItem>
              </material_1.Select>
            </material_1.FormControl>

            <material_1.FormControlLabel control={<material_1.Switch checked={newUser.sendInvite} onChange={(e) => setNewUser({ ...newUser, sendInvite: e.target.checked })}/>} label="Send invitation email"/>
          </material_1.Box>
        </material_1.DialogContent>
        <material_1.DialogActions>
          <material_1.Button onClick={() => setAddUserOpen(false)}>Cancel</material_1.Button>
          <material_1.Button onClick={handleAddUser} variant="contained" disabled={!newUser.name || !newUser.email}>
            Add User
          </material_1.Button>
        </material_1.DialogActions>
      </material_1.Dialog>
    </material_1.Box>);
    const renderSecuritySettings = () => (<material_1.Grid container spacing={3}>
      <material_1.Grid item xs={12} md={6}>
        <material_1.Card>
          <material_1.CardContent>
            <material_1.Typography variant="h6" gutterBottom fontWeight="600">
              Authentication
            </material_1.Typography>
            <material_1.Box display="flex" flexDirection="column" gap={3}>
              <material_1.FormControlLabel control={<material_1.Switch checked={settings.twoFactorAuth} onChange={(e) => handleSettingChange('twoFactorAuth', e.target.checked)}/>} label="Two-Factor Authentication"/>

              <material_1.FormControl fullWidth>
                <material_1.InputLabel>Session Timeout (minutes)</material_1.InputLabel>
                <material_1.Select value={settings.sessionTimeout} onChange={(e) => handleSettingChange('sessionTimeout', e.target.value)}>
                  <material_1.MenuItem value={15}>15 minutes</material_1.MenuItem>
                  <material_1.MenuItem value={30}>30 minutes</material_1.MenuItem>
                  <material_1.MenuItem value={60}>1 hour</material_1.MenuItem>
                  <material_1.MenuItem value={240}>4 hours</material_1.MenuItem>
                  <material_1.MenuItem value={480}>8 hours</material_1.MenuItem>
                </material_1.Select>
              </material_1.FormControl>

              <material_1.Box>
                <material_1.Typography variant="body2" gutterBottom>
                  API Key
                </material_1.Typography>
                <material_1.Box display="flex" alignItems="center" gap={1}>
                  <material_1.TextField value={showApiKey ? 'gch_1234567890abcdef' : '••••••••••••••••'} fullWidth size="small" InputProps={{ readOnly: true }}/>
                  <material_1.IconButton onClick={() => setShowApiKey(!showApiKey)} size="small">
                    {showApiKey ? <icons_material_1.VisibilityOff /> : <icons_material_1.Visibility />}
                  </material_1.IconButton>
                  <material_1.Button size="small" variant="outlined">
                    Regenerate
                  </material_1.Button>
                </material_1.Box>
              </material_1.Box>
            </material_1.Box>
          </material_1.CardContent>
        </material_1.Card>
      </material_1.Grid>

      <material_1.Grid item xs={12} md={6}>
        <material_1.Card>
          <material_1.CardContent>
            <material_1.Typography variant="h6" gutterBottom fontWeight="600">
              Data & Privacy
            </material_1.Typography>
            <material_1.Box display="flex" flexDirection="column" gap={3}>
              <material_1.FormControl fullWidth>
                <material_1.InputLabel>Data Retention (days)</material_1.InputLabel>
                <material_1.Select value={settings.retentionPeriod} onChange={(e) => handleSettingChange('retentionPeriod', e.target.value)}>
                  <material_1.MenuItem value={30}>30 days</material_1.MenuItem>
                  <material_1.MenuItem value={90}>90 days</material_1.MenuItem>
                  <material_1.MenuItem value={180}>180 days</material_1.MenuItem>
                  <material_1.MenuItem value={365}>1 year</material_1.MenuItem>
                  <material_1.MenuItem value={730}>2 years</material_1.MenuItem>
                </material_1.Select>
              </material_1.FormControl>

              <material_1.FormControlLabel control={<material_1.Switch checked={settings.autoCleanup} onChange={(e) => handleSettingChange('autoCleanup', e.target.checked)}/>} label="Auto Cleanup Old Data"/>

              <material_1.FormControlLabel control={<material_1.Switch checked={settings.exportBeforeCleanup} onChange={(e) => handleSettingChange('exportBeforeCleanup', e.target.checked)} disabled={!settings.autoCleanup}/>} label="Export Before Cleanup"/>
            </material_1.Box>
          </material_1.CardContent>
        </material_1.Card>
      </material_1.Grid>
    </material_1.Grid>);
    return (<material_1.Box>
      {/* Header */}
      <material_1.Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <material_1.Typography variant="h4" fontWeight="bold">
          Settings
        </material_1.Typography>
        <material_1.Button startIcon={<icons_material_1.Save />} variant="contained">
          Save Changes
        </material_1.Button>
      </material_1.Box>

      {/* Tabs */}
      <material_1.Card>
        <material_1.Tabs value={tabValue} onChange={handleTabChange}>
          <material_1.Tab icon={<icons_material_1.Settings />} label="General"/>
          <material_1.Tab icon={<icons_material_1.Notifications />} label="Notifications"/>
          <material_1.Tab icon={<icons_material_1.Cloud />} label="AWS Accounts"/>
          <material_1.Tab icon={<icons_material_1.Group />} label="Users"/>
          <material_1.Tab icon={<icons_material_1.Security />} label="Security"/>
        </material_1.Tabs>
        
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
      </material_1.Card>
    </material_1.Box>);
};
exports.Settings = Settings;
//# sourceMappingURL=Settings.js.map