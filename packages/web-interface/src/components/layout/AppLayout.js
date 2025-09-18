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
exports.AppLayout = void 0;
const react_1 = __importStar(require("react"));
const material_1 = require("@mui/material");
const icons_material_1 = require("@mui/icons-material");
const react_router_dom_1 = require("react-router-dom");
const styles_1 = require("@mui/material/styles");
const drawerWidth = 280;
const navigationItems = [
    {
        text: 'Dashboard',
        icon: <icons_material_1.Dashboard />,
        path: '/dashboard',
    },
    {
        text: 'Assessments',
        icon: <icons_material_1.Assessment />,
        path: '/assessments',
        badge: 3,
    },
    {
        text: 'AWS Accounts',
        icon: <icons_material_1.AccountBalance />,
        path: '/accounts',
    },
    {
        text: 'Reports',
        icon: <icons_material_1.Report />,
        path: '/reports',
    },
    {
        text: 'Settings',
        icon: <icons_material_1.Settings />,
        path: '/settings',
    },
];
const AppLayout = ({ children }) => {
    const [mobileOpen, setMobileOpen] = (0, react_1.useState)(false);
    const [anchorEl, setAnchorEl] = (0, react_1.useState)(null);
    const [notificationAnchorEl, setNotificationAnchorEl] = (0, react_1.useState)(null);
    const navigate = (0, react_router_dom_1.useNavigate)();
    const location = (0, react_router_dom_1.useLocation)();
    const theme = (0, styles_1.useTheme)();
    const handleDrawerToggle = () => {
        setMobileOpen(!mobileOpen);
    };
    const handleProfileMenuOpen = (event) => {
        setAnchorEl(event.currentTarget);
    };
    const handleProfileMenuClose = () => {
        setAnchorEl(null);
    };
    const handleNotificationMenuOpen = (event) => {
        setNotificationAnchorEl(event.currentTarget);
    };
    const handleNotificationMenuClose = () => {
        setNotificationAnchorEl(null);
    };
    const handleNavigation = (path) => {
        navigate(path);
        setMobileOpen(false);
    };
    const handleLogout = () => {
        // Implement logout logic
        handleProfileMenuClose();
    };
    const drawer = (<material_1.Box>
      <material_1.Toolbar>
        <material_1.Box display="flex" alignItems="center" gap={2}>
          <material_1.Avatar sx={{
            bgcolor: theme.palette.primary.main,
            width: 40,
            height: 40,
        }}>
            AWS
          </material_1.Avatar>
          <material_1.Box>
            <material_1.Typography variant="h6" noWrap component="div" fontWeight="bold">
              AWS GameChange
            </material_1.Typography>
            <material_1.Typography variant="caption" color="text.secondary">
              Assessment Platform
            </material_1.Typography>
          </material_1.Box>
        </material_1.Box>
      </material_1.Toolbar>
      <material_1.Divider />
      <material_1.List>
        {navigationItems.map((item) => (<material_1.ListItem key={item.text} disablePadding>
            <material_1.ListItemButton selected={location.pathname === item.path} onClick={() => handleNavigation(item.path)} sx={{
                mx: 1,
                borderRadius: 2,
                '&.Mui-selected': {
                    backgroundColor: theme.palette.primary.main + '20',
                    '&:hover': {
                        backgroundColor: theme.palette.primary.main + '30',
                    },
                },
            }}>
              <material_1.ListItemIcon sx={{
                color: location.pathname === item.path
                    ? theme.palette.primary.main
                    : 'inherit',
            }}>
                {item.badge ? (<material_1.Badge badgeContent={item.badge} color="error">
                    {item.icon}
                  </material_1.Badge>) : (item.icon)}
              </material_1.ListItemIcon>
              <material_1.ListItemText primary={item.text} sx={{
                '& .MuiListItemText-primary': {
                    fontWeight: location.pathname === item.path ? 600 : 400,
                    color: location.pathname === item.path
                        ? theme.palette.primary.main
                        : 'inherit',
                },
            }}/>
            </material_1.ListItemButton>
          </material_1.ListItem>))}
      </material_1.List>
    </material_1.Box>);
    return (<material_1.Box sx={{ display: 'flex' }}>
      <material_1.AppBar position="fixed" sx={{
            width: { sm: `calc(100% - ${drawerWidth}px)` },
            ml: { sm: `${drawerWidth}px` },
            backgroundColor: 'white',
            color: 'text.primary',
            boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
        }}>
        <material_1.Toolbar>
          <material_1.IconButton color="inherit" aria-label="open drawer" edge="start" onClick={handleDrawerToggle} sx={{ mr: 2, display: { sm: 'none' } }}>
            <icons_material_1.Menu />
          </material_1.IconButton>
          
          <material_1.Typography variant="h6" noWrap component="div" sx={{ flexGrow: 1 }}>
            {navigationItems.find(item => item.path === location.pathname)?.text || 'Dashboard'}
          </material_1.Typography>

          <material_1.Box display="flex" alignItems="center" gap={1}>
            <material_1.Tooltip title="Notifications">
              <material_1.IconButton color="inherit" onClick={handleNotificationMenuOpen}>
                <material_1.Badge badgeContent={5} color="error">
                  <icons_material_1.Notifications />
                </material_1.Badge>
              </material_1.IconButton>
            </material_1.Tooltip>

            <material_1.Tooltip title="Help">
              <material_1.IconButton color="inherit">
                <icons_material_1.Help />
              </material_1.IconButton>
            </material_1.Tooltip>

            <material_1.Tooltip title="Profile">
              <material_1.IconButton color="inherit" onClick={handleProfileMenuOpen}>
                <icons_material_1.AccountCircle />
              </material_1.IconButton>
            </material_1.Tooltip>
          </material_1.Box>
        </material_1.Toolbar>
      </material_1.AppBar>

      {/* Profile Menu */}
      <material_1.Menu anchorEl={anchorEl} open={Boolean(anchorEl)} onClose={handleProfileMenuClose} onClick={handleProfileMenuClose} PaperProps={{
            elevation: 0,
            sx: {
                overflow: 'visible',
                filter: 'drop-shadow(0px 2px 8px rgba(0,0,0,0.32))',
                mt: 1.5,
                '& .MuiAvatar-root': {
                    width: 32,
                    height: 32,
                    ml: -0.5,
                    mr: 1,
                },
            },
        }} transformOrigin={{ horizontal: 'right', vertical: 'top' }} anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}>
        <material_1.MenuItem onClick={handleProfileMenuClose}>
          <material_1.Avatar /> Profile
        </material_1.MenuItem>
        <material_1.MenuItem onClick={handleProfileMenuClose}>
          <material_1.Avatar /> My account
        </material_1.MenuItem>
        <material_1.Divider />
        <material_1.MenuItem onClick={handleProfileMenuClose}>
          <material_1.ListItemIcon>
            <Settings fontSize="small"/>
          </material_1.ListItemIcon>
          Settings
        </material_1.MenuItem>
        <material_1.MenuItem onClick={handleLogout}>
          <material_1.ListItemIcon>
            <icons_material_1.Logout fontSize="small"/>
          </material_1.ListItemIcon>
          Logout
        </material_1.MenuItem>
      </material_1.Menu>

      {/* Notification Menu */}
      <material_1.Menu anchorEl={notificationAnchorEl} open={Boolean(notificationAnchorEl)} onClose={handleNotificationMenuClose} PaperProps={{
            elevation: 0,
            sx: {
                overflow: 'visible',
                filter: 'drop-shadow(0px 2px 8px rgba(0,0,0,0.32))',
                mt: 1.5,
                minWidth: 300,
            },
        }} transformOrigin={{ horizontal: 'right', vertical: 'top' }} anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}>
        <material_1.Box p={2}>
          <material_1.Typography variant="h6" gutterBottom>
            Notifications
          </material_1.Typography>
          <material_1.Typography variant="body2" color="text.secondary">
            Critical security finding detected in prod-account
          </material_1.Typography>
          <material_1.Typography variant="caption" color="text.secondary">
            2 minutes ago
          </material_1.Typography>
        </material_1.Box>
        <material_1.Divider />
        <material_1.Box p={2}>
          <material_1.Typography variant="body2" color="text.secondary">
            Cost optimization recommendations available
          </material_1.Typography>
          <material_1.Typography variant="caption" color="text.secondary">
            1 hour ago
          </material_1.Typography>
        </material_1.Box>
        <material_1.Divider />
        <material_1.Box p={2}>
          <material_1.Typography variant="body2" color="text.secondary">
            Assessment completed for dev-account
          </material_1.Typography>
          <material_1.Typography variant="caption" color="text.secondary">
            3 hours ago
          </material_1.Typography>
        </material_1.Box>
      </material_1.Menu>

      <material_1.Box component="nav" sx={{ width: { sm: drawerWidth }, flexShrink: { sm: 0 } }} aria-label="mailbox folders">
        <material_1.Drawer variant="temporary" open={mobileOpen} onClose={handleDrawerToggle} ModalProps={{
            keepMounted: true,
        }} sx={{
            display: { xs: 'block', sm: 'none' },
            '& .MuiDrawer-paper': {
                boxSizing: 'border-box',
                width: drawerWidth,
            },
        }}>
          {drawer}
        </material_1.Drawer>
        <material_1.Drawer variant="permanent" sx={{
            display: { xs: 'none', sm: 'block' },
            '& .MuiDrawer-paper': {
                boxSizing: 'border-box',
                width: drawerWidth,
                borderRight: '1px solid rgba(0,0,0,0.12)',
            },
        }} open>
          {drawer}
        </material_1.Drawer>
      </material_1.Box>

      <material_1.Box component="main" sx={{
            flexGrow: 1,
            p: 3,
            width: { sm: `calc(100% - ${drawerWidth}px)` },
            minHeight: '100vh',
            backgroundColor: theme.palette.background.default,
        }}>
        <material_1.Toolbar />
        {children}
      </material_1.Box>
    </material_1.Box>);
};
exports.AppLayout = AppLayout;
//# sourceMappingURL=AppLayout.js.map