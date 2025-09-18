import React from 'react';
import { Outlet } from 'react-router-dom';
import { useAppSelector, useAppDispatch } from '../../store';
import { toggleSidebar, setSidebarWidth } from '../../store/slices/uiSlice';
import Header from './Header';
import Sidebar from './Sidebar';
import NotificationContainer from '../common/NotificationContainer';
import ModalContainer from '../common/ModalContainer';

const Layout: React.FC = () => {
  const dispatch = useAppDispatch();
  const { sidebarCollapsed, sidebarWidth, theme } = useAppSelector((state) => ({
    sidebarCollapsed: state.ui.sidebarCollapsed,
    sidebarWidth: state.ui.sidebarWidth,
    theme: state.ui.theme,
  }));

  const handleSidebarToggle = () => {
    dispatch(toggleSidebar());
  };

  const handleSidebarResize = (width: number) => {
    dispatch(setSidebarWidth(width));
  };

  return (
    <div className={`layout ${theme}`} data-theme={theme}>
      <div className="layout-container">
        {/* Sidebar */}
        <Sidebar
          collapsed={sidebarCollapsed}
          width={sidebarWidth}
          onToggle={handleSidebarToggle}
          onResize={handleSidebarResize}
        />

        {/* Main Content Area */}
        <div 
          className="layout-main"
          style={{
            marginLeft: sidebarCollapsed ? '64px' : `${sidebarWidth}px`,
            transition: 'margin-left 0.3s ease',
          }}
        >
          {/* Header */}
          <Header onSidebarToggle={handleSidebarToggle} />

          {/* Content */}
          <main className="layout-content">
            <div className="content-wrapper">
              <Outlet />
            </div>
          </main>
        </div>
      </div>

      {/* Global Components */}
      <NotificationContainer />
      <ModalContainer />
    </div>
  );
};

export default Layout;