"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.Layout = void 0;
const react_1 = __importDefault(require("react"));
const material_1 = require("@mui/material");
const icons_material_1 = require("@mui/icons-material");
const react_2 = require("react");
const react_router_dom_1 = require("react-router-dom");
const AuthContext_1 = require("../../contexts/AuthContext");
const drawerWidth = 240;
const menuItems = [
    {
        text: 'MCP Assessment',
        icon: <icons_material_1.CloudQueue />,
        path: '/mcp',
    },
    {
        text: 'Dashboard',
        icon: <icons_material_1.DashboardRounded />,
        path: '/dashboard',
    },
    {
        text: 'Análises',
        icon: <icons_material_1.AnalyticsRounded />,
        path: '/analysis',
    },
    {
        text: 'Clientes',
        icon: <icons_material_1.PeopleRounded />,
        path: '/clients',
    },
    {
        text: 'Configurações',
        icon: <icons_material_1.SettingsRounded />,
        path: '/settings',
    },
];
const Layout = () => {
    const theme = (0, material_1.useTheme)();
    const isMobile = (0, material_1.useMediaQuery)(theme.breakpoints.down('md'));
    const navigate = (0, react_router_dom_1.useNavigate)();
    const location = (0, react_router_dom_1.useLocation)();
    const { user, logout } = (0, AuthContext_1.useAuth)();
    const [mobileOpen, setMobileOpen] = (0, react_2.useState)(false);
    const [anchorEl, setAnchorEl] = (0, react_2.useState)(null);
    const handleDrawerToggle = () => {
        setMobileOpen(!mobileOpen);
    };
    const handleProfileMenuOpen = (event) => {
        setAnchorEl(event.currentTarget);
    };
    const handleProfileMenuClose = () => {
        setAnchorEl(null);
    };
    const handleLogout = () => {
        logout();
        handleProfileMenuClose();
        navigate('/login');
    };
    const handleNavigation = (path) => {
        navigate(path);
        if (isMobile) {
            setMobileOpen(false);
        }
    };
    const drawer = (<material_1.Box>
      <material_1.Toolbar>
        <material_1.Typography variant="h6" noWrap component="div">
          AWS GameChange
        </material_1.Typography>
      </material_1.Toolbar>
      <material_1.Divider />
      <material_1.List>
        {menuItems.map((item) => (<material_1.ListItem key={item.text} onClick={() => handleNavigation(item.path)} sx={{
                cursor: 'pointer',
                backgroundColor: location.pathname === item.path
                    ? theme.palette.action.selected
                    : 'transparent',
                '&:hover': {
                    backgroundColor: theme.palette.action.hover,
                },
            }}>
            <material_1.ListItemIcon sx={{
                color: location.pathname === item.path
                    ? theme.palette.primary.main
                    : 'inherit',
            }}>
              {item.icon}
            </material_1.ListItemIcon>
            <material_1.ListItemText primary={item.text} sx={{
                color: location.pathname === item.path
                    ? theme.palette.primary.main
                    : 'inherit',
            }}/>
          </material_1.ListItem>))}
      </material_1.List>
    </material_1.Box>);
    return (<material_1.Box sx={{ display: 'flex' }}>
      <material_1.AppBar position="fixed" sx={{
            width: { md: `calc(100% - ${drawerWidth}px)` },
            ml: { md: `${drawerWidth}px` },
        }}>
        <material_1.Toolbar>
          <material_1.IconButton color="inherit" aria-label="open drawer" edge="start" onClick={handleDrawerToggle} sx={{ mr: 2, display: { md: 'none' } }}>
            <icons_material_1.MenuRounded />
          </material_1.IconButton>
          
          <material_1.Typography variant="h6" noWrap component="div" sx={{ flexGrow: 1 }}>
            {menuItems.find(item => item.path === location.pathname)?.text || 'Dashboard'}
          </material_1.Typography>

          <material_1.IconButton color="inherit" sx={{ mr: 1 }}>
            <icons_material_1.Badge badgeContent={3} color="error">
              <icons_material_1.NotificationsRounded />
            </icons_material_1.Badge>
          </material_1.IconButton>

          <material_1.IconButton size="large" edge="end" aria-label="account of current user" aria-controls="primary-search-account-menu" aria-haspopup="true" onClick={handleProfileMenuOpen} color="inherit">
            <material_1.Avatar sx={{ width: 32, height: 32 }}>
              {user?.name?.charAt(0) || 'U'}
            </material_1.Avatar>
          </material_1.IconButton>
        </material_1.Toolbar>
      </material_1.AppBar>

      <material_1.Menu anchorEl={anchorEl} anchorOrigin={{
            vertical: 'top',
            horizontal: 'right',
        }} keepMounted transformOrigin={{
            vertical: 'top',
            horizontal: 'right',
        }} open={Boolean(anchorEl)} onClose={handleProfileMenuClose}>
        <material_1.MenuItem onClick={handleProfileMenuClose}>
          <material_1.ListItemIcon>
            <icons_material_1.AccountCircleRounded fontSize="small"/>
          </material_1.ListItemIcon>
          Perfil
        </material_1.MenuItem>
        <material_1.MenuItem onClick={handleProfileMenuClose}>
          <material_1.ListItemIcon>
            <icons_material_1.SettingsRounded fontSize="small"/>
          </material_1.ListItemIcon>
          Configurações
        </material_1.MenuItem>
        <material_1.Divider />
        <material_1.MenuItem onClick={handleLogout}>
          <material_1.ListItemIcon>
            <icons_material_1.LogoutRounded fontSize="small"/>
          </material_1.ListItemIcon>
          Sair
        </material_1.MenuItem>
      </material_1.Menu>

      <material_1.Box component="nav" sx={{ width: { md: drawerWidth }, flexShrink: { md: 0 } }} aria-label="mailbox folders">
        <material_1.Drawer variant="temporary" open={mobileOpen} onClose={handleDrawerToggle} ModalProps={{
            keepMounted: true,
        }} sx={{
            display: { xs: 'block', md: 'none' },
            '& .MuiDrawer-paper': {
                boxSizing: 'border-box',
                width: drawerWidth,
            },
        }}>
          {drawer}
        </material_1.Drawer>
        <material_1.Drawer variant="permanent" sx={{
            display: { xs: 'none', md: 'block' },
            '& .MuiDrawer-paper': {
                boxSizing: 'border-box',
                width: drawerWidth,
            },
        }} open>
          {drawer}
        </material_1.Drawer>
      </material_1.Box>

      <material_1.Box component="main" sx={{
            flexGrow: 1,
            p: 3,
            width: { md: `calc(100% - ${drawerWidth}px)` },
        }}>
        <material_1.Toolbar />
        <react_router_dom_1.Outlet />
      </material_1.Box>
    </material_1.Box>);
};
exports.Layout = Layout;
exports.default = exports.Layout;
//# sourceMappingURL=Layout.js.map