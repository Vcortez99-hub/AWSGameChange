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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const react_1 = __importStar(require("react"));
const react_router_dom_1 = require("react-router-dom");
const store_1 = require("../../store");
const uiSlice_1 = require("../../store/slices/uiSlice");
const authSlice_1 = require("../../store/slices/authSlice");
const SearchBar_1 = __importDefault(require("../common/SearchBar"));
const UserMenu_1 = __importDefault(require("../common/UserMenu"));
const ThemeToggle_1 = __importDefault(require("../common/ThemeToggle"));
const NotificationBell_1 = __importDefault(require("../common/NotificationBell"));
const Header = ({ onSidebarToggle }) => {
    const navigate = (0, react_router_dom_1.useNavigate)();
    const location = (0, react_router_dom_1.useLocation)();
    const dispatch = (0, store_1.useAppDispatch)();
    const { user, isAuthenticated } = (0, store_1.useAppSelector)((state) => state.auth);
    const { theme, breadcrumbs, notifications } = (0, store_1.useAppSelector)((state) => state.ui);
    const [searchValue, setSearchValue] = (0, react_1.useState)('');
    const handleSearch = (query) => {
        if (query.trim()) {
            dispatch((0, uiSlice_1.addSearchTerm)(query));
            navigate(`/search?q=${encodeURIComponent(query)}`);
        }
    };
    const handleThemeToggle = () => {
        const newTheme = theme === 'light' ? 'dark' : theme === 'dark' ? 'auto' : 'light';
        dispatch((0, uiSlice_1.setTheme)(newTheme));
        dispatch((0, uiSlice_1.addNotification)({
            type: 'info',
            title: 'Theme Changed',
            message: `Switched to ${newTheme} theme`,
            duration: 2000,
        }));
    };
    const handleLogout = async () => {
        try {
            await dispatch((0, authSlice_1.logoutUser)()).unwrap();
            navigate('/login');
            dispatch((0, uiSlice_1.addNotification)({
                type: 'success',
                title: 'Logged Out',
                message: 'You have been successfully logged out',
                duration: 3000,
            }));
        }
        catch (error) {
            dispatch((0, uiSlice_1.addNotification)({
                type: 'error',
                title: 'Logout Failed',
                message: 'Failed to logout. Please try again.',
                duration: 5000,
            }));
        }
    };
    const handleProfileClick = () => {
        dispatch((0, uiSlice_1.openModal)({
            type: 'user-profile',
            title: 'User Profile',
            size: 'md',
            data: { user },
        }));
    };
    const handleSettingsClick = () => {
        navigate('/settings');
    };
    const handleHelpClick = () => {
        dispatch((0, uiSlice_1.openModal)({
            type: 'help',
            title: 'Help & Support',
            size: 'lg',
        }));
    };
    const unreadNotifications = notifications.filter(n => !n.persistent).length;
    return (<header className="header">
      <div className="header-container">
        {/* Left Section */}
        <div className="header-left">
          <button className="sidebar-toggle-btn" onClick={onSidebarToggle} aria-label="Toggle sidebar">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="3" y1="6" x2="21" y2="6"/>
              <line x1="3" y1="12" x2="21" y2="12"/>
              <line x1="3" y1="18" x2="21" y2="18"/>
            </svg>
          </button>

          {/* Breadcrumbs */}
          {breadcrumbs.length > 0 && (<nav className="breadcrumbs" aria-label="Breadcrumb">
              <ol className="breadcrumb-list">
                {breadcrumbs.map((crumb, index) => (<li key={index} className="breadcrumb-item">
                    {index < breadcrumbs.length - 1 ? (<>
                        <button className="breadcrumb-link" onClick={() => navigate(crumb.path)}>
                          {crumb.icon && (<span className="breadcrumb-icon">{crumb.icon}</span>)}
                          {crumb.label}
                        </button>
                        <span className="breadcrumb-separator">/</span>
                      </>) : (<span className="breadcrumb-current">
                        {crumb.icon && (<span className="breadcrumb-icon">{crumb.icon}</span>)}
                        {crumb.label}
                      </span>)}
                  </li>))}
              </ol>
            </nav>)}
        </div>

        {/* Center Section - Search */}
        <div className="header-center">
          <SearchBar_1.default value={searchValue} onChange={setSearchValue} onSearch={handleSearch} placeholder="Search assessments, findings, reports..." className="header-search"/>
        </div>

        {/* Right Section */}
        <div className="header-right">
          {/* Quick Actions */}
          <div className="header-actions">
            <button className="action-btn" onClick={() => navigate('/assessments/new')} title="New Assessment">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <line x1="12" y1="5" x2="12" y2="19"/>
                <line x1="5" y1="12" x2="19" y2="12"/>
              </svg>
            </button>

            <button className="action-btn" onClick={() => window.location.reload()} title="Refresh">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <polyline points="23 4 23 10 17 10"/>
                <polyline points="1 20 1 14 7 14"/>
                <path d="m3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"/>
              </svg>
            </button>

            <button className="action-btn" onClick={handleHelpClick} title="Help">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="10"/>
                <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/>
                <line x1="12" y1="17" x2="12.01" y2="17"/>
              </svg>
            </button>
          </div>

          {/* Theme Toggle */}
          <ThemeToggle_1.default theme={theme} onToggle={handleThemeToggle}/>

          {/* Notifications */}
          <NotificationBell_1.default count={unreadNotifications} notifications={notifications}/>

          {/* User Menu */}
          {isAuthenticated && user && (<UserMenu_1.default user={user} onProfileClick={handleProfileClick} onSettingsClick={handleSettingsClick} onLogout={handleLogout}/>)}
        </div>
      </div>
    </header>);
};
exports.default = Header;
//# sourceMappingURL=Header.js.map