import React, { useState, useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '../store';
import { updateProfile, changePassword, updatePreferences } from '../store/slices/authSlice';
import LoadingSpinner from '../components/common/LoadingSpinner';

const Profile: React.FC = () => {
  const dispatch = useAppDispatch();
  const { user, loading, error } = useAppSelector((state) => state.auth);
  
  const [activeTab, setActiveTab] = useState('profile');
  const [profileData, setProfileData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    department: user?.department || '',
    role: user?.role || '',
    timezone: user?.timezone || 'America/Sao_Paulo',
    language: user?.language || 'pt-BR'
  });
  
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  
  const [preferences, setPreferences] = useState({
    emailNotifications: user?.preferences?.emailNotifications ?? true,
    pushNotifications: user?.preferences?.pushNotifications ?? true,
    weeklyReports: user?.preferences?.weeklyReports ?? true,
    securityAlerts: user?.preferences?.securityAlerts ?? true,
    theme: user?.preferences?.theme || 'light',
    dashboardLayout: user?.preferences?.dashboardLayout || 'default'
  });
  
  const [formErrors, setFormErrors] = useState<{[key: string]: string}>({});
  const [successMessage, setSuccessMessage] = useState('');

  useEffect(() => {
    if (user) {
      setProfileData({
        name: user.name || '',
        email: user.email || '',
        phone: user.phone || '',
        department: user.department || '',
        role: user.role || '',
        timezone: user.timezone || 'America/Sao_Paulo',
        language: user.language || 'pt-BR'
      });
      
      setPreferences({
        emailNotifications: user.preferences?.emailNotifications ?? true,
        pushNotifications: user.preferences?.pushNotifications ?? true,
        weeklyReports: user.preferences?.weeklyReports ?? true,
        securityAlerts: user.preferences?.securityAlerts ?? true,
        theme: user.preferences?.theme || 'light',
        dashboardLayout: user.preferences?.dashboardLayout || 'default'
      });
    }
  }, [user]);

  const validateProfileForm = () => {
    const errors: {[key: string]: string} = {};
    
    if (!profileData.name.trim()) {
      errors.name = 'Nome é obrigatório';
    }
    
    if (!profileData.email.trim()) {
      errors.email = 'Email é obrigatório';
    } else if (!/\S+@\S+\.\S+/.test(profileData.email)) {
      errors.email = 'Email inválido';
    }
    
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const validatePasswordForm = () => {
    const errors: {[key: string]: string} = {};
    
    if (!passwordData.currentPassword) {
      errors.currentPassword = 'Senha atual é obrigatória';
    }
    
    if (!passwordData.newPassword) {
      errors.newPassword = 'Nova senha é obrigatória';
    } else if (passwordData.newPassword.length < 8) {
      errors.newPassword = 'Nova senha deve ter pelo menos 8 caracteres';
    }
    
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      errors.confirmPassword = 'Senhas não coincidem';
    }
    
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleProfileSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateProfileForm()) {
      return;
    }
    
    try {
      await dispatch(updateProfile(profileData)).unwrap();
      setSuccessMessage('Perfil atualizado com sucesso!');
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (error) {
      console.error('Erro ao atualizar perfil:', error);
    }
  };

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validatePasswordForm()) {
      return;
    }
    
    try {
      await dispatch(changePassword({
        currentPassword: passwordData.currentPassword,
        newPassword: passwordData.newPassword
      })).unwrap();
      
      setPasswordData({
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
      });
      
      setSuccessMessage('Senha alterada com sucesso!');
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (error) {
      console.error('Erro ao alterar senha:', error);
    }
  };

  const handlePreferencesSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      await dispatch(updatePreferences(preferences)).unwrap();
      setSuccessMessage('Preferências atualizadas com sucesso!');
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (error) {
      console.error('Erro ao atualizar preferências:', error);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    const checked = (e.target as HTMLInputElement).checked;
    
    if (activeTab === 'profile') {
      setProfileData(prev => ({
        ...prev,
        [name]: value
      }));
    } else if (activeTab === 'password') {
      setPasswordData(prev => ({
        ...prev,
        [name]: value
      }));
    } else if (activeTab === 'preferences') {
      setPreferences(prev => ({
        ...prev,
        [name]: type === 'checkbox' ? checked : value
      }));
    }
    
    // Clear field error when user starts typing
    if (formErrors[name]) {
      setFormErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const tabs = [
    { id: 'profile', label: 'Perfil', icon: '👤' },
    { id: 'password', label: 'Senha', icon: '🔒' },
    { id: 'preferences', label: 'Preferências', icon: '⚙️' },
    { id: 'activity', label: 'Atividade', icon: '📊' }
  ];

  return (
    <div className="profile-page">
      <div className="page-header">
        <div className="header-content">
          <h1>Meu Perfil</h1>
          <p>Gerencie suas informações pessoais e preferências</p>
        </div>
      </div>

      <div className="profile-content">
        <div className="profile-sidebar">
          <div className="user-avatar">
            <div className="avatar-circle">
              {user?.name?.charAt(0).toUpperCase() || 'U'}
            </div>
            <div className="user-info">
              <h3>{user?.name}</h3>
              <p>{user?.email}</p>
              <span className="user-role">{user?.role}</span>
            </div>
          </div>

          <nav className="profile-nav">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                className={`nav-item ${activeTab === tab.id ? 'active' : ''}`}
                onClick={() => setActiveTab(tab.id)}
              >
                <span className="nav-icon">{tab.icon}</span>
                <span className="nav-label">{tab.label}</span>
              </button>
            ))}
          </nav>
        </div>

        <div className="profile-main">
          {successMessage && (
            <div className="alert alert-success">
              {successMessage}
            </div>
          )}

          {error && (
            <div className="alert alert-error">
              {error}
            </div>
          )}

          {activeTab === 'profile' && (
            <div className="tab-content">
              <div className="card">
                <div className="card-header">
                  <h2>Informações Pessoais</h2>
                  <p>Atualize suas informações básicas</p>
                </div>
                
                <form onSubmit={handleProfileSubmit} className="card-body">
                  <div className="form-grid">
                    <div className="form-group">
                      <label htmlFor="name">Nome Completo</label>
                      <input
                        type="text"
                        id="name"
                        name="name"
                        value={profileData.name}
                        onChange={handleInputChange}
                        className={formErrors.name ? 'error' : ''}
                        disabled={loading}
                      />
                      {formErrors.name && (
                        <span className="error-message">{formErrors.name}</span>
                      )}
                    </div>

                    <div className="form-group">
                      <label htmlFor="email">Email</label>
                      <input
                        type="email"
                        id="email"
                        name="email"
                        value={profileData.email}
                        onChange={handleInputChange}
                        className={formErrors.email ? 'error' : ''}
                        disabled={loading}
                      />
                      {formErrors.email && (
                        <span className="error-message">{formErrors.email}</span>
                      )}
                    </div>

                    <div className="form-group">
                      <label htmlFor="phone">Telefone</label>
                      <input
                        type="tel"
                        id="phone"
                        name="phone"
                        value={profileData.phone}
                        onChange={handleInputChange}
                        disabled={loading}
                      />
                    </div>

                    <div className="form-group">
                      <label htmlFor="department">Departamento</label>
                      <input
                        type="text"
                        id="department"
                        name="department"
                        value={profileData.department}
                        onChange={handleInputChange}
                        disabled={loading}
                      />
                    </div>

                    <div className="form-group">
                      <label htmlFor="timezone">Fuso Horário</label>
                      <select
                        id="timezone"
                        name="timezone"
                        value={profileData.timezone}
                        onChange={handleInputChange}
                        disabled={loading}
                      >
                        <option value="America/Sao_Paulo">São Paulo (GMT-3)</option>
                        <option value="America/New_York">New York (GMT-5)</option>
                        <option value="Europe/London">London (GMT+0)</option>
                        <option value="Asia/Tokyo">Tokyo (GMT+9)</option>
                      </select>
                    </div>

                    <div className="form-group">
                      <label htmlFor="language">Idioma</label>
                      <select
                        id="language"
                        name="language"
                        value={profileData.language}
                        onChange={handleInputChange}
                        disabled={loading}
                      >
                        <option value="pt-BR">Português (Brasil)</option>
                        <option value="en-US">English (US)</option>
                        <option value="es-ES">Español</option>
                      </select>
                    </div>
                  </div>

                  <div className="form-actions">
                    <button
                      type="submit"
                      className="btn btn-primary"
                      disabled={loading}
                    >
                      {loading ? <LoadingSpinner size="sm" /> : 'Salvar Alterações'}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {activeTab === 'password' && (
            <div className="tab-content">
              <div className="card">
                <div className="card-header">
                  <h2>Alterar Senha</h2>
                  <p>Mantenha sua conta segura com uma senha forte</p>
                </div>
                
                <form onSubmit={handlePasswordSubmit} className="card-body">
                  <div className="form-group">
                    <label htmlFor="currentPassword">Senha Atual</label>
                    <input
                      type="password"
                      id="currentPassword"
                      name="currentPassword"
                      value={passwordData.currentPassword}
                      onChange={handleInputChange}
                      className={formErrors.currentPassword ? 'error' : ''}
                      disabled={loading}
                    />
                    {formErrors.currentPassword && (
                      <span className="error-message">{formErrors.currentPassword}</span>
                    )}
                  </div>

                  <div className="form-group">
                    <label htmlFor="newPassword">Nova Senha</label>
                    <input
                      type="password"
                      id="newPassword"
                      name="newPassword"
                      value={passwordData.newPassword}
                      onChange={handleInputChange}
                      className={formErrors.newPassword ? 'error' : ''}
                      disabled={loading}
                    />
                    {formErrors.newPassword && (
                      <span className="error-message">{formErrors.newPassword}</span>
                    )}
                  </div>

                  <div className="form-group">
                    <label htmlFor="confirmPassword">Confirmar Nova Senha</label>
                    <input
                      type="password"
                      id="confirmPassword"
                      name="confirmPassword"
                      value={passwordData.confirmPassword}
                      onChange={handleInputChange}
                      className={formErrors.confirmPassword ? 'error' : ''}
                      disabled={loading}
                    />
                    {formErrors.confirmPassword && (
                      <span className="error-message">{formErrors.confirmPassword}</span>
                    )}
                  </div>

                  <div className="password-requirements">
                    <h4>Requisitos da senha:</h4>
                    <ul>
                      <li>Pelo menos 8 caracteres</li>
                      <li>Pelo menos uma letra maiúscula</li>
                      <li>Pelo menos uma letra minúscula</li>
                      <li>Pelo menos um número</li>
                      <li>Pelo menos um caractere especial</li>
                    </ul>
                  </div>

                  <div className="form-actions">
                    <button
                      type="submit"
                      className="btn btn-primary"
                      disabled={loading}
                    >
                      {loading ? <LoadingSpinner size="sm" /> : 'Alterar Senha'}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {activeTab === 'preferences' && (
            <div className="tab-content">
              <div className="card">
                <div className="card-header">
                  <h2>Preferências</h2>
                  <p>Personalize sua experiência na plataforma</p>
                </div>
                
                <form onSubmit={handlePreferencesSubmit} className="card-body">
                  <div className="preferences-section">
                    <h3>Notificações</h3>
                    <div className="preference-items">
                      <label className="preference-item">
                        <input
                          type="checkbox"
                          name="emailNotifications"
                          checked={preferences.emailNotifications}
                          onChange={handleInputChange}
                          disabled={loading}
                        />
                        <div className="preference-content">
                          <span className="preference-title">Notificações por Email</span>
                          <span className="preference-description">
                            Receber alertas e atualizações por email
                          </span>
                        </div>
                      </label>

                      <label className="preference-item">
                        <input
                          type="checkbox"
                          name="pushNotifications"
                          checked={preferences.pushNotifications}
                          onChange={handleInputChange}
                          disabled={loading}
                        />
                        <div className="preference-content">
                          <span className="preference-title">Notificações Push</span>
                          <span className="preference-description">
                            Receber notificações em tempo real no navegador
                          </span>
                        </div>
                      </label>

                      <label className="preference-item">
                        <input
                          type="checkbox"
                          name="weeklyReports"
                          checked={preferences.weeklyReports}
                          onChange={handleInputChange}
                          disabled={loading}
                        />
                        <div className="preference-content">
                          <span className="preference-title">Relatórios Semanais</span>
                          <span className="preference-description">
                            Receber resumo semanal de atividades
                          </span>
                        </div>
                      </label>

                      <label className="preference-item">
                        <input
                          type="checkbox"
                          name="securityAlerts"
                          checked={preferences.securityAlerts}
                          onChange={handleInputChange}
                          disabled={loading}
                        />
                        <div className="preference-content">
                          <span className="preference-title">Alertas de Segurança</span>
                          <span className="preference-description">
                            Notificações críticas de segurança (recomendado)
                          </span>
                        </div>
                      </label>
                    </div>
                  </div>

                  <div className="preferences-section">
                    <h3>Aparência</h3>
                    <div className="preference-items">
                      <div className="form-group">
                        <label htmlFor="theme">Tema</label>
                        <select
                          id="theme"
                          name="theme"
                          value={preferences.theme}
                          onChange={handleInputChange}
                          disabled={loading}
                        >
                          <option value="light">Claro</option>
                          <option value="dark">Escuro</option>
                          <option value="auto">Automático</option>
                        </select>
                      </div>

                      <div className="form-group">
                        <label htmlFor="dashboardLayout">Layout do Dashboard</label>
                        <select
                          id="dashboardLayout"
                          name="dashboardLayout"
                          value={preferences.dashboardLayout}
                          onChange={handleInputChange}
                          disabled={loading}
                        >
                          <option value="default">Padrão</option>
                          <option value="compact">Compacto</option>
                          <option value="detailed">Detalhado</option>
                        </select>
                      </div>
                    </div>
                  </div>

                  <div className="form-actions">
                    <button
                      type="submit"
                      className="btn btn-primary"
                      disabled={loading}
                    >
                      {loading ? <LoadingSpinner size="sm" /> : 'Salvar Preferências'}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {activeTab === 'activity' && (
            <div className="tab-content">
              <div className="card">
                <div className="card-header">
                  <h2>Atividade Recente</h2>
                  <p>Histórico das suas ações na plataforma</p>
                </div>
                
                <div className="card-body">
                  <div className="activity-list">
                    <div className="activity-item">
                      <div className="activity-icon login">🔐</div>
                      <div className="activity-content">
                        <div className="activity-title">Login realizado</div>
                        <div className="activity-description">
                          Acesso via navegador Chrome
                        </div>
                        <div className="activity-time">Hoje às 14:30</div>
                      </div>
                    </div>

                    <div className="activity-item">
                      <div className="activity-icon update">✏️</div>
                      <div className="activity-content">
                        <div className="activity-title">Perfil atualizado</div>
                        <div className="activity-description">
                          Informações de contato alteradas
                        </div>
                        <div className="activity-time">Ontem às 16:45</div>
                      </div>
                    </div>

                    <div className="activity-item">
                      <div className="activity-icon assessment">📋</div>
                      <div className="activity-content">
                        <div className="activity-title">Avaliação criada</div>
                        <div className="activity-description">
                          Nova avaliação de compliance AWS
                        </div>
                        <div className="activity-time">2 dias atrás</div>
                      </div>
                    </div>

                    <div className="activity-item">
                      <div className="activity-icon report">📊</div>
                      <div className="activity-content">
                        <div className="activity-title">Relatório gerado</div>
                        <div className="activity-description">
                          Relatório de segurança mensal
                        </div>
                        <div className="activity-time">1 semana atrás</div>
                      </div>
                    </div>
                  </div>

                  <div className="activity-footer">
                    <button className="btn btn-secondary">
                      Ver Histórico Completo
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Profile;