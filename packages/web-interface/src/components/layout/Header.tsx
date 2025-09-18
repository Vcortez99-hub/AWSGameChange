import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAppSelector, useAppDispatch } from '../../store';
import { 
  setTheme, 
  addNotification, 
  openModal,
  addSearchTerm,
  setBreadcrumbs 
} from '../../store/slices/uiSlice';
import { logoutUser } from '../../store/slices/authSlice';
import SearchBar from '../common/SearchBar';
import UserMenu from '../common/UserMenu';
import ThemeToggle from '../common/ThemeToggle';
import NotificationBell from '../common/NotificationBell';

interface HeaderProps {
  onSidebarToggle: () => void;
}

const Header: React.FC<HeaderProps> = ({ onSidebarToggle }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useAppDispatch();
  
  const { user, isAuthenticated } = useAppSelector((state) => state.auth);
  const { theme, breadcrumbs, notifications } = useAppSelector((state) => state.ui);
  
  const [searchValue, setSearchValue] = useState('');

  const handleSearch = (query: string) => {
    if (query.trim()) {
      dispatch(addSearchTerm(query));
      navigate(`/search?q=${encodeURIComponent(query)}`);
    }
  };

  const handleThemeToggle = () => {
    const newTheme = theme === 'light' ? 'dark' : theme === 'dark' ? 'auto' : 'light';
    dispatch(setTheme(newTheme));
    dispatch(addNotification({
      type: 'info',
      title: 'Theme Changed',
      message: `Switched to ${newTheme} theme`,
      duration: 2000,
    }));
  };

  const handleLogout = async () => {
    try {
      await dispatch(logoutUser()).unwrap();
      navigate('/login');
      dispatch(addNotification({
        type: 'success',
        title: 'Logged Out',
        message: 'You have been successfully logged out',
        duration: 3000,
      }));
    } catch (error) {
      dispatch(addNotification({
        type: 'error',
        title: 'Logout Failed',
        message: 'Failed to logout. Please try again.',
        duration: 5000,
      }));
    }
  };

  const handleProfileClick = () => {
    dispatch(openModal({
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
    dispatch(openModal({
      type: 'help',
      title: 'Help & Support',
      size: 'lg',
    }));
  };

  const unreadNotifications = notifications.filter(n => !n.persistent).length;

  return (
    <header className="header">
      <div className="header-container">
        {/* Left Section */}
        <div className="header-left">
          <button
            className="sidebar-toggle-btn"
            onClick={onSidebarToggle}
            aria-label="Toggle sidebar"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="3" y1="6" x2="21" y2="6"/>
              <line x1="3" y1="12" x2="21" y2="12"/>
              <line x1="3" y1="18" x2="21" y2="18"/>
            </svg>
          </button>

          {/* Breadcrumbs */}
          {breadcrumbs.length > 0 && (
            <nav className="breadcrumbs" aria-label="Breadcrumb">
              <ol className="breadcrumb-list">
                {breadcrumbs.map((crumb, index) => (
                  <li key={index} className="breadcrumb-item">
                    {index < breadcrumbs.length - 1 ? (
                      <>
                        <button
                          className="breadcrumb-link"
                          onClick={() => navigate(crumb.path)}
                        >
                          {crumb.icon && (
                            <span className="breadcrumb-icon">{crumb.icon}</span>
                          )}
                          {crumb.label}
                        </button>
                        <span className="breadcrumb-separator">/</span>
                      </>
                    ) : (
                      <span className="breadcrumb-current">
                        {crumb.icon && (
                          <span className="breadcrumb-icon">{crumb.icon}</span>
                        )}
                        {crumb.label}
                      </span>
                    )}
                  </li>
                ))}
              </ol>
            </nav>
          )}
        </div>

        {/* Center Section - Search */}
        <div className="header-center">
          <SearchBar
            value={searchValue}
            onChange={setSearchValue}
            onSearch={handleSearch}
            placeholder="Search assessments, findings, reports..."
            className="header-search"
          />
        </div>

        {/* Right Section */}
        <div className="header-right">
          {/* Quick Actions */}
          <div className="header-actions">
            <button
              className="action-btn"
              onClick={() => navigate('/assessments/new')}
              title="New Assessment"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <line x1="12" y1="5" x2="12" y2="19"/>
                <line x1="5" y1="12" x2="19" y2="12"/>
              </svg>
            </button>

            <button
              className="action-btn"
              onClick={() => window.location.reload()}
              title="Refresh"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <polyline points="23 4 23 10 17 10"/>
                <polyline points="1 20 1 14 7 14"/>
                <path d="m3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"/>
              </svg>
            </button>

            <button
              className="action-btn"
              onClick={handleHelpClick}
              title="Help"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="10"/>
                <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/>
                <line x1="12" y1="17" x2="12.01" y2="17"/>
              </svg>
            </button>
          </div>

          {/* Theme Toggle */}
          <ThemeToggle theme={theme} onToggle={handleThemeToggle} />

          {/* Notifications */}
          <NotificationBell 
            count={unreadNotifications}
            notifications={notifications}
          />

          {/* User Menu */}
          {isAuthenticated && user && (
            <UserMenu
              user={user}
              onProfileClick={handleProfileClick}
              onSettingsClick={handleSettingsClick}
              onLogout={handleLogout}
            />
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;