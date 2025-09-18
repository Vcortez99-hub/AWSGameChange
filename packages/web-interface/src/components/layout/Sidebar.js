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
const react_1 = __importStar(require("react"));
const react_router_dom_1 = require("react-router-dom");
const store_1 = require("../../store");
const Sidebar = ({ collapsed, width, onToggle, onResize }) => {
    const location = (0, react_router_dom_1.useLocation)();
    const { user } = (0, store_1.useAppSelector)((state) => state.auth);
    const [isResizing, setIsResizing] = (0, react_1.useState)(false);
    const [expandedItems, setExpandedItems] = (0, react_1.useState)(['assessments']);
    const sidebarRef = (0, react_1.useRef)(null);
    // Menu items configuration
    const menuItems = [
        {
            id: 'dashboard',
            label: 'Dashboard',
            icon: (<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <rect x="3" y="3" width="7" height="7"/>
          <rect x="14" y="3" width="7" height="7"/>
          <rect x="14" y="14" width="7" height="7"/>
          <rect x="3" y="14" width="7" height="7"/>
        </svg>),
            path: '/dashboard',
        },
        {
            id: 'assessments',
            label: 'Assessments',
            icon: (<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
          <polyline points="14,2 14,8 20,8"/>
          <line x1="16" y1="13" x2="8" y2="13"/>
          <line x1="16" y1="17" x2="8" y2="17"/>
          <polyline points="10,9 9,9 8,9"/>
        </svg>),
            path: '/assessments',
            children: [
                {
                    id: 'assessments-list',
                    label: 'All Assessments',
                    icon: <span className="menu-dot">•</span>,
                    path: '/assessments',
                },
                {
                    id: 'assessments-new',
                    label: 'New Assessment',
                    icon: <span className="menu-dot">•</span>,
                    path: '/assessments/new',
                },
                {
                    id: 'assessments-templates',
                    label: 'Templates',
                    icon: <span className="menu-dot">•</span>,
                    path: '/assessments/templates',
                },
            ],
        },
        {
            id: 'findings',
            label: 'Findings',
            icon: (<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="11" cy="11" r="8"/>
          <path d="m21 21-4.35-4.35"/>
          <circle cx="11" cy="11" r="3"/>
        </svg>),
            path: '/findings',
            children: [
                {
                    id: 'findings-all',
                    label: 'All Findings',
                    icon: <span className="menu-dot">•</span>,
                    path: '/findings',
                },
                {
                    id: 'findings-critical',
                    label: 'Critical',
                    icon: <span className="menu-dot critical">•</span>,
                    path: '/findings?severity=critical',
                },
                {
                    id: 'findings-high',
                    label: 'High',
                    icon: <span className="menu-dot high">•</span>,
                    path: '/findings?severity=high',
                },
                {
                    id: 'findings-assigned',
                    label: 'Assigned to Me',
                    icon: <span className="menu-dot">•</span>,
                    path: '/findings?assignee=me',
                },
            ],
        },
        {
            id: 'reports',
            label: 'Reports',
            icon: (<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M13 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/>
          <polyline points="13,2 13,9 20,9"/>
        </svg>),
            path: '/reports',
            children: [
                {
                    id: 'reports-all',
                    label: 'All Reports',
                    icon: <span className="menu-dot">•</span>,
                    path: '/reports',
                },
                {
                    id: 'reports-generate',
                    label: 'Generate Report',
                    icon: <span className="menu-dot">•</span>,
                    path: '/reports/generate',
                },
                {
                    id: 'reports-scheduled',
                    label: 'Scheduled',
                    icon: <span className="menu-dot">•</span>,
                    path: '/reports/scheduled',
                },
            ],
        },
        {
            id: 'compliance',
            label: 'Compliance',
            icon: (<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
          <path d="m9 12 2 2 4-4"/>
        </svg>),
            path: '/compliance',
            children: [
                {
                    id: 'compliance-overview',
                    label: 'Overview',
                    icon: <span className="menu-dot">•</span>,
                    path: '/compliance',
                },
                {
                    id: 'compliance-frameworks',
                    label: 'Frameworks',
                    icon: <span className="menu-dot">•</span>,
                    path: '/compliance/frameworks',
                },
                {
                    id: 'compliance-controls',
                    label: 'Controls',
                    icon: <span className="menu-dot">•</span>,
                    path: '/compliance/controls',
                },
            ],
        },
        {
            id: 'analytics',
            label: 'Analytics',
            icon: (<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <line x1="18" y1="20" x2="18" y2="10"/>
          <line x1="12" y1="20" x2="12" y2="4"/>
          <line x1="6" y1="20" x2="6" y2="14"/>
        </svg>),
            path: '/analytics',
        },
    ];
    // Admin-only menu items
    const adminMenuItems = [
        {
            id: 'admin',
            label: 'Administration',
            icon: (<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="12" cy="12" r="3"/>
          <path d="M12 1v6m0 6v6m11-7h-6m-6 0H1m15.5-3.5L19 4l-1.5 1.5M5 20l1.5-1.5M19 20l-1.5-1.5M5 4l1.5 1.5"/>
        </svg>),
            path: '/admin',
            children: [
                {
                    id: 'admin-users',
                    label: 'Users',
                    icon: <span className="menu-dot">•</span>,
                    path: '/admin/users',
                },
                {
                    id: 'admin-settings',
                    label: 'Settings',
                    icon: <span className="menu-dot">•</span>,
                    path: '/admin/settings',
                },
                {
                    id: 'admin-audit',
                    label: 'Audit Log',
                    icon: <span className="menu-dot">•</span>,
                    path: '/admin/audit',
                },
            ],
        },
    ];
    // Combine menu items based on user role
    const allMenuItems = user?.role === 'admin'
        ? [...menuItems, ...adminMenuItems]
        : menuItems;
    const handleMouseDown = (e) => {
        if (collapsed)
            return;
        setIsResizing(true);
        e.preventDefault();
    };
    (0, react_1.useEffect)(() => {
        const handleMouseMove = (e) => {
            if (!isResizing)
                return;
            const newWidth = e.clientX;
            if (newWidth >= 240 && newWidth <= 400) {
                onResize(newWidth);
            }
        };
        const handleMouseUp = () => {
            setIsResizing(false);
        };
        if (isResizing) {
            document.addEventListener('mousemove', handleMouseMove);
            document.addEventListener('mouseup', handleMouseUp);
        }
        return () => {
            document.removeEventListener('mousemove', handleMouseMove);
            document.removeEventListener('mouseup', handleMouseUp);
        };
    }, [isResizing, onResize]);
    const toggleExpanded = (itemId) => {
        setExpandedItems(prev => prev.includes(itemId)
            ? prev.filter(id => id !== itemId)
            : [...prev, itemId]);
    };
    const isActive = (path) => {
        return location.pathname === path || location.pathname.startsWith(path + '/');
    };
    const renderMenuItem = (item, level = 0) => {
        const hasChildren = item.children && item.children.length > 0;
        const isExpanded = expandedItems.includes(item.id);
        const active = isActive(item.path);
        return (<li key={item.id} className={`menu-item level-${level}`}>
        {hasChildren ? (<button className={`menu-button ${active ? 'active' : ''}`} onClick={() => toggleExpanded(item.id)} title={collapsed ? item.label : undefined}>
            <span className="menu-icon">{item.icon}</span>
            {!collapsed && (<>
                <span className="menu-label">{item.label}</span>
                <span className={`menu-arrow ${isExpanded ? 'expanded' : ''}`}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <polyline points="6 9 12 15 18 9"/>
                  </svg>
                </span>
              </>)}
            {item.badge && !collapsed && (<span className="menu-badge">{item.badge}</span>)}
          </button>) : (<react_router_dom_1.NavLink to={item.path} className={({ isActive }) => `menu-link ${isActive ? 'active' : ''}`} title={collapsed ? item.label : undefined}>
            <span className="menu-icon">{item.icon}</span>
            {!collapsed && (<>
                <span className="menu-label">{item.label}</span>
                {item.badge && (<span className="menu-badge">{item.badge}</span>)}
              </>)}
          </react_router_dom_1.NavLink>)}

        {hasChildren && isExpanded && !collapsed && (<ul className="submenu">
            {item.children.map(child => renderMenuItem(child, level + 1))}
          </ul>)}
      </li>);
    };
    return (<>
      <aside ref={sidebarRef} className={`sidebar ${collapsed ? 'collapsed' : ''}`} style={{ width: collapsed ? '64px' : `${width}px` }}>
        {/* Logo */}
        <div className="sidebar-header">
          <div className="logo">
            {collapsed ? (<span className="logo-icon">AWS</span>) : (<span className="logo-text">AWS GameChange</span>)}
          </div>
        </div>

        {/* Navigation */}
        <nav className="sidebar-nav">
          <ul className="menu">
            {allMenuItems.map(item => renderMenuItem(item))}
          </ul>
        </nav>

        {/* Footer */}
        <div className="sidebar-footer">
          {!collapsed && (<div className="sidebar-info">
              <div className="version">v1.0.0</div>
            </div>)}
        </div>

        {/* Resize Handle */}
        {!collapsed && (<div className="resize-handle" onMouseDown={handleMouseDown} style={{ cursor: isResizing ? 'col-resize' : 'col-resize' }}/>)}
      </aside>

      {/* Overlay for mobile */}
      {!collapsed && (<div className="sidebar-overlay" onClick={onToggle}/>)}
    </>);
};
exports.default = Sidebar;
//# sourceMappingURL=Sidebar.js.map