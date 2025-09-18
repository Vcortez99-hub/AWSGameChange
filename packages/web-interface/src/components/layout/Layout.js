"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const react_1 = __importDefault(require("react"));
const react_router_dom_1 = require("react-router-dom");
const store_1 = require("../../store");
const uiSlice_1 = require("../../store/slices/uiSlice");
const Header_1 = __importDefault(require("./Header"));
const Sidebar_1 = __importDefault(require("./Sidebar"));
const NotificationContainer_1 = __importDefault(require("../common/NotificationContainer"));
const ModalContainer_1 = __importDefault(require("../common/ModalContainer"));
const Layout = () => {
    const dispatch = (0, store_1.useAppDispatch)();
    const { sidebarCollapsed, sidebarWidth, theme } = (0, store_1.useAppSelector)((state) => ({
        sidebarCollapsed: state.ui.sidebarCollapsed,
        sidebarWidth: state.ui.sidebarWidth,
        theme: state.ui.theme,
    }));
    const handleSidebarToggle = () => {
        dispatch((0, uiSlice_1.toggleSidebar)());
    };
    const handleSidebarResize = (width) => {
        dispatch((0, uiSlice_1.setSidebarWidth)(width));
    };
    return (<div className={`layout ${theme}`} data-theme={theme}>
      <div className="layout-container">
        {/* Sidebar */}
        <Sidebar_1.default collapsed={sidebarCollapsed} width={sidebarWidth} onToggle={handleSidebarToggle} onResize={handleSidebarResize}/>

        {/* Main Content Area */}
        <div className="layout-main" style={{
            marginLeft: sidebarCollapsed ? '64px' : `${sidebarWidth}px`,
            transition: 'margin-left 0.3s ease',
        }}>
          {/* Header */}
          <Header_1.default onSidebarToggle={handleSidebarToggle}/>

          {/* Content */}
          <main className="layout-content">
            <div className="content-wrapper">
              <react_router_dom_1.Outlet />
            </div>
          </main>
        </div>
      </div>

      {/* Global Components */}
      <NotificationContainer_1.default />
      <ModalContainer_1.default />
    </div>);
};
exports.default = Layout;
//# sourceMappingURL=Layout.js.map