import React, { useState, useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '../store';
import { 
  fetchUsers, 
  createUser, 
  updateUser, 
  deleteUser,
  fetchSystemSettings,
  updateSystemSettings,
  fetchAuditLogs,
  fetchSystemHealth 
} from '../store/slices/adminSlice';
import LoadingSpinner from '../components/common/LoadingSpinner';

interface User {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'manager' | 'analyst' | 'viewer';
  status: 'active' | 'inactive' | 'pending';
  lastLogin: string;
  createdAt: string;
  permissions: string[];
}

interface SystemSettings {
  general: {
    siteName: string;
    siteUrl: string;
    timezone: string;
    language: string;
  };
  security: {
    sessionTimeout: number;
    passwordPolicy: {
      minLength: number;
      requireUppercase: boolean;
      requireLowercase: boolean;
      requireNumbers: boolean;
      requireSymbols: boolean;
    };
    mfaRequired: boolean;
    ipWhitelist: string[];
  };
  notifications: {
    emailEnabled: boolean;
    slackEnabled: boolean;
    webhookUrl: string;
    alertThresholds: {
      critical: number;
      high: number;
      medium: number;
    };
  };
  integrations: {
    awsRegions: string[];
    scanFrequency: string;
    retentionPeriod: number;
    apiRateLimit: number;
  };
}

const Admin: React.FC = () => {
  const dispatch = useAppDispatch();
  const { 
    users, 
    systemSettings, 
    auditLogs, 
    systemHealth, 
    loading, 
    error 
  } = useAppSelector((state) => state.admin);

  const [activeTab, setActiveTab] = useState('users');
  const [showUserModal, setShowUserModal] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [userForm, setUserForm] = useState({
    name: '',
    email: '',
    role: 'viewer' as User['role'],
    permissions: [] as string[]
  });
  const [settingsForm, setSettingsForm] = useState<SystemSettings | null>(null);
  const [formErrors, setFormErrors] = useState<{[key: string]: string}>({});

  const tabs = [
    { id: 'users', label: 'Usuários', icon: '👥' },
    { id: 'settings', label: 'Configurações', icon: '⚙️' },
    { id: 'audit', label: 'Auditoria', icon: '📋' },
    { id: 'system', label: 'Sistema', icon: '🖥️' }
  ];

  const roles = [
    { 
      value: 'admin', 
      label: 'Administrador', 
      description: 'Acesso completo ao sistema',
      permissions: ['all']
    },
    { 
      value: 'manager', 
      label: 'Gerente', 
      description: 'Gerenciar avaliações e relatórios',
      permissions: ['assessments.manage', 'reports.manage', 'findings.manage']
    },
    { 
      value: 'analyst', 
      label: 'Analista', 
      description: 'Visualizar e analisar dados',
      permissions: ['assessments.view', 'findings.view', 'reports.view']
    },
    { 
      value: 'viewer', 
      label: 'Visualizador', 
      description: 'Apenas visualização',
      permissions: ['findings.view', 'reports.view']
    }
  ];

  const availablePermissions = [
    'assessments.view', 'assessments.create', 'assessments.edit', 'assessments.delete',
    'findings.view', 'findings.edit', 'findings.delete',
    'reports.view', 'reports.create', 'reports.edit', 'reports.delete',
    'users.view', 'users.create', 'users.edit', 'users.delete',
    'settings.view', 'settings.edit',
    'audit.view'
  ];

  useEffect(() => {
    const fetchData = async () => {
      await Promise.all([
        dispatch(fetchUsers()),
        dispatch(fetchSystemSettings()),
        dispatch(fetchAuditLogs({ limit: 100 })),
        dispatch(fetchSystemHealth())
      ]);
    };

    fetchData();
  }, [dispatch]);

  useEffect(() => {
    if (systemSettings) {
      setSettingsForm(systemSettings);
    }
  }, [systemSettings]);

  const handleUserSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const errors: {[key: string]: string} = {};
    
    if (!userForm.name.trim()) {
      errors.name = 'Nome é obrigatório';
    }
    
    if (!userForm.email.trim()) {
      errors.email = 'Email é obrigatório';
    } else if (!/\S+@\S+\.\S+/.test(userForm.email)) {
      errors.email = 'Email inválido';
    }
    
    setFormErrors(errors);
    
    if (Object.keys(errors).length > 0) {
      return;
    }
    
    try {
      if (editingUser) {
        await dispatch(updateUser({ 
          id: editingUser.id, 
          ...userForm 
        })).unwrap();
      } else {
        await dispatch(createUser(userForm)).unwrap();
      }
      
      setShowUserModal(false);
      setEditingUser(null);
      setUserForm({
        name: '',
        email: '',
        role: 'viewer',
        permissions: []
      });
    } catch (error) {
      console.error('Erro ao salvar usuário:', error);
    }
  };

  const handleEditUser = (user: User) => {
    setEditingUser(user);
    setUserForm({
      name: user.name,
      email: user.email,
      role: user.role,
      permissions: user.permissions
    });
    setShowUserModal(true);
  };

  const handleDeleteUser = async (userId: string) => {
    if (window.confirm('Tem certeza que deseja deletar este usuário?')) {
      try {
        await dispatch(deleteUser(userId)).unwrap();
      } catch (error) {
        console.error('Erro ao deletar usuário:', error);
      }
    }
  };

  const handleSettingsSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!settingsForm) return;
    
    try {
      await dispatch(updateSystemSettings(settingsForm)).unwrap();
    } catch (error) {
      console.error('Erro ao salvar configurações:', error);
    }
  };

  const updateSettingsField = (path: string, value: any) => {
    if (!settingsForm) return;
    
    setSettingsForm(prev => {
      if (!prev) return null;
      
      const keys = path.split('.');
      const newSettings = { ...prev };
      let current: any = newSettings;
      
      for (let i = 0; i < keys.length - 1; i++) {
        current[keys[i]] = { ...current[keys[i]] };
        current = current[keys[i]];
      }
      
      current[keys[keys.length - 1]] = value;
      return newSettings;
    });
  };

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      'active': { label: 'Ativo', class: 'success' },
      'inactive': { label: 'Inativo', class: 'error' },
      'pending': { label: 'Pendente', class: 'warning' }
    };
    
    const config = statusConfig[status as keyof typeof statusConfig] || 
                  { label: status, class: 'default' };
    
    return (
      <span className={`badge badge-${config.class}`}>
        {config.label}
      </span>
    );
  };

  const getRoleBadge = (role: string) => {
    const roleConfig = {
      'admin': { label: 'Admin', class: 'purple' },
      'manager': { label: 'Gerente', class: 'blue' },
      'analyst': { label: 'Analista', class: 'green' },
      'viewer': { label: 'Visualizador', class: 'gray' }
    };
    
    const config = roleConfig[role as keyof typeof roleConfig] || 
                  { label: role, class: 'default' };
    
    return (
      <span className={`badge badge-${config.class}`}>
        {config.label}
      </span>
    );
  };

  const renderUsersTab = () => (
    <div className="admin-users">
      <div className="section-header">
        <h2>Gerenciamento de Usuários</h2>
        <button 
          className="btn btn-primary"
          onClick={() => setShowUserModal(true)}
        >
          + Novo Usuário
        </button>
      </div>

      <div className="users-table">
        <table>
          <thead>
            <tr>
              <th>Nome</th>
              <th>Email</th>
              <th>Função</th>
              <th>Status</th>
              <th>Último Login</th>
              <th>Ações</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user) => (
              <tr key={user.id}>
                <td>
                  <div className="user-info">
                    <div className="user-avatar">
                      {user.name.charAt(0).toUpperCase()}
                    </div>
                    <span>{user.name}</span>
                  </div>
                </td>
                <td>{user.email}</td>
                <td>{getRoleBadge(user.role)}</td>
                <td>{getStatusBadge(user.status)}</td>
                <td>
                  {user.lastLogin ? 
                    new Date(user.lastLogin).toLocaleString() : 
                    'Nunca'
                  }
                </td>
                <td>
                  <div className="action-buttons">
                    <button 
                      className="btn btn-sm btn-secondary"
                      onClick={() => handleEditUser(user)}
                    >
                      ✏️
                    </button>
                    <button 
                      className="btn btn-sm btn-danger"
                      onClick={() => handleDeleteUser(user.id)}
                    >
                      🗑️
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );

  const renderSettingsTab = () => (
    <div className="admin-settings">
      <form onSubmit={handleSettingsSubmit}>
        <div className="settings-sections">
          {/* General Settings */}
          <div className="settings-section">
            <h3>Configurações Gerais</h3>
            <div className="form-grid">
              <div className="form-group">
                <label>Nome do Site</label>
                <input
                  type="text"
                  value={settingsForm?.general.siteName || ''}
                  onChange={(e) => updateSettingsField('general.siteName', e.target.value)}
                />
              </div>
              
              <div className="form-group">
                <label>URL do Site</label>
                <input
                  type="url"
                  value={settingsForm?.general.siteUrl || ''}
                  onChange={(e) => updateSettingsField('general.siteUrl', e.target.value)}
                />
              </div>
              
              <div className="form-group">
                <label>Fuso Horário</label>
                <select
                  value={settingsForm?.general.timezone || ''}
                  onChange={(e) => updateSettingsField('general.timezone', e.target.value)}
                >
                  <option value="America/Sao_Paulo">América/São Paulo</option>
                  <option value="America/New_York">América/Nova York</option>
                  <option value="Europe/London">Europa/Londres</option>
                  <option value="UTC">UTC</option>
                </select>
              </div>
              
              <div className="form-group">
                <label>Idioma</label>
                <select
                  value={settingsForm?.general.language || ''}
                  onChange={(e) => updateSettingsField('general.language', e.target.value)}
                >
                  <option value="pt-BR">Português (Brasil)</option>
                  <option value="en-US">English (US)</option>
                  <option value="es-ES">Español</option>
                </select>
              </div>
            </div>
          </div>

          {/* Security Settings */}
          <div className="settings-section">
            <h3>Configurações de Segurança</h3>
            <div className="form-grid">
              <div className="form-group">
                <label>Timeout de Sessão (minutos)</label>
                <input
                  type="number"
                  value={settingsForm?.security.sessionTimeout || ''}
                  onChange={(e) => updateSettingsField('security.sessionTimeout', parseInt(e.target.value))}
                />
              </div>
              
              <div className="form-group">
                <label className="checkbox-item">
                  <input
                    type="checkbox"
                    checked={settingsForm?.security.mfaRequired || false}
                    onChange={(e) => updateSettingsField('security.mfaRequired', e.target.checked)}
                  />
                  <span>Exigir Autenticação Multifator (MFA)</span>
                </label>
              </div>
            </div>

            <div className="password-policy">
              <h4>Política de Senhas</h4>
              <div className="form-grid">
                <div className="form-group">
                  <label>Comprimento Mínimo</label>
                  <input
                    type="number"
                    value={settingsForm?.security.passwordPolicy.minLength || ''}
                    onChange={(e) => updateSettingsField('security.passwordPolicy.minLength', parseInt(e.target.value))}
                  />
                </div>
                
                <div className="checkbox-options">
                  <label className="checkbox-item">
                    <input
                      type="checkbox"
                      checked={settingsForm?.security.passwordPolicy.requireUppercase || false}
                      onChange={(e) => updateSettingsField('security.passwordPolicy.requireUppercase', e.target.checked)}
                    />
                    <span>Exigir maiúsculas</span>
                  </label>
                  
                  <label className="checkbox-item">
                    <input
                      type="checkbox"
                      checked={settingsForm?.security.passwordPolicy.requireLowercase || false}
                      onChange={(e) => updateSettingsField('security.passwordPolicy.requireLowercase', e.target.checked)}
                    />
                    <span>Exigir minúsculas</span>
                  </label>
                  
                  <label className="checkbox-item">
                    <input
                      type="checkbox"
                      checked={settingsForm?.security.passwordPolicy.requireNumbers || false}
                      onChange={(e) => updateSettingsField('security.passwordPolicy.requireNumbers', e.target.checked)}
                    />
                    <span>Exigir números</span>
                  </label>
                  
                  <label className="checkbox-item">
                    <input
                      type="checkbox"
                      checked={settingsForm?.security.passwordPolicy.requireSymbols || false}
                      onChange={(e) => updateSettingsField('security.passwordPolicy.requireSymbols', e.target.checked)}
                    />
                    <span>Exigir símbolos</span>
                  </label>
                </div>
              </div>
            </div>
          </div>

          {/* Notification Settings */}
          <div className="settings-section">
            <h3>Configurações de Notificações</h3>
            <div className="form-grid">
              <div className="form-group">
                <label className="checkbox-item">
                  <input
                    type="checkbox"
                    checked={settingsForm?.notifications.emailEnabled || false}
                    onChange={(e) => updateSettingsField('notifications.emailEnabled', e.target.checked)}
                  />
                  <span>Habilitar notificações por email</span>
                </label>
              </div>
              
              <div className="form-group">
                <label className="checkbox-item">
                  <input
                    type="checkbox"
                    checked={settingsForm?.notifications.slackEnabled || false}
                    onChange={(e) => updateSettingsField('notifications.slackEnabled', e.target.checked)}
                  />
                  <span>Habilitar notificações no Slack</span>
                </label>
              </div>
              
              <div className="form-group">
                <label>Webhook URL</label>
                <input
                  type="url"
                  value={settingsForm?.notifications.webhookUrl || ''}
                  onChange={(e) => updateSettingsField('notifications.webhookUrl', e.target.value)}
                />
              </div>
            </div>
          </div>
        </div>

        <div className="form-actions">
          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? <LoadingSpinner size="sm" /> : 'Salvar Configurações'}
          </button>
        </div>
      </form>
    </div>
  );

  const renderAuditTab = () => (
    <div className="admin-audit">
      <div className="section-header">
        <h2>Logs de Auditoria</h2>
        <div className="audit-filters">
          <input type="date" placeholder="Data inicial" />
          <input type="date" placeholder="Data final" />
          <select>
            <option value="">Todos os usuários</option>
            {users.map(user => (
              <option key={user.id} value={user.id}>{user.name}</option>
            ))}
          </select>
          <select>
            <option value="">Todas as ações</option>
            <option value="login">Login</option>
            <option value="logout">Logout</option>
            <option value="create">Criar</option>
            <option value="update">Atualizar</option>
            <option value="delete">Deletar</option>
          </select>
        </div>
      </div>

      <div className="audit-logs">
        <table>
          <thead>
            <tr>
              <th>Data/Hora</th>
              <th>Usuário</th>
              <th>Ação</th>
              <th>Recurso</th>
              <th>IP</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {auditLogs.map((log, index) => (
              <tr key={index}>
                <td>{new Date(log.timestamp).toLocaleString()}</td>
                <td>{log.userName}</td>
                <td>
                  <span className={`action-badge ${log.action}`}>
                    {log.action}
                  </span>
                </td>
                <td>{log.resource}</td>
                <td>{log.ipAddress}</td>
                <td>
                  <span className={`status-badge ${log.status}`}>
                    {log.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );

  const renderSystemTab = () => (
    <div className="admin-system">
      <div className="system-health">
        <h2>Status do Sistema</h2>
        <div className="health-metrics">
          <div className="metric-card">
            <div className="metric-header">
              <span className="metric-icon">🖥️</span>
              <span className="metric-title">CPU</span>
            </div>
            <div className="metric-value">{systemHealth?.cpu}%</div>
            <div className="metric-bar">
              <div 
                className="metric-fill"
                style={{ width: `${systemHealth?.cpu}%` }}
              />
            </div>
          </div>

          <div className="metric-card">
            <div className="metric-header">
              <span className="metric-icon">💾</span>
              <span className="metric-title">Memória</span>
            </div>
            <div className="metric-value">{systemHealth?.memory}%</div>
            <div className="metric-bar">
              <div 
                className="metric-fill"
                style={{ width: `${systemHealth?.memory}%` }}
              />
            </div>
          </div>

          <div className="metric-card">
            <div className="metric-header">
              <span className="metric-icon">💿</span>
              <span className="metric-title">Disco</span>
            </div>
            <div className="metric-value">{systemHealth?.disk}%</div>
            <div className="metric-bar">
              <div 
                className="metric-fill"
                style={{ width: `${systemHealth?.disk}%` }}
              />
            </div>
          </div>

          <div className="metric-card">
            <div className="metric-header">
              <span className="metric-icon">🌐</span>
              <span className="metric-title">Rede</span>
            </div>
            <div className="metric-value">{systemHealth?.network}ms</div>
          </div>
        </div>
      </div>

      <div className="system-services">
        <h3>Serviços</h3>
        <div className="services-list">
          {systemHealth?.services?.map((service, index) => (
            <div key={index} className="service-item">
              <div className="service-info">
                <span className="service-name">{service.name}</span>
                <span className="service-description">{service.description}</span>
              </div>
              <div className="service-status">
                <span className={`status-indicator ${service.status}`}>
                  {service.status === 'running' ? '🟢' : '🔴'}
                </span>
                <span className="status-text">{service.status}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  if (loading && !users.length) {
    return (
      <div className="admin-loading">
        <LoadingSpinner />
        <p>Carregando painel administrativo...</p>
      </div>
    );
  }

  return (
    <div className="admin-page">
      <div className="page-header">
        <h1>Administração</h1>
        <p>Gerenciar usuários, configurações e sistema</p>
      </div>

      <div className="admin-tabs">
        <div className="tab-nav">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              className={`tab-button ${activeTab === tab.id ? 'active' : ''}`}
              onClick={() => setActiveTab(tab.id)}
            >
              <span className="tab-icon">{tab.icon}</span>
              <span className="tab-label">{tab.label}</span>
            </button>
          ))}
        </div>

        <div className="tab-content">
          {activeTab === 'users' && renderUsersTab()}
          {activeTab === 'settings' && renderSettingsTab()}
          {activeTab === 'audit' && renderAuditTab()}
          {activeTab === 'system' && renderSystemTab()}
        </div>
      </div>

      {/* User Modal */}
      {showUserModal && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <h3>{editingUser ? 'Editar Usuário' : 'Novo Usuário'}</h3>
              <button 
                className="modal-close"
                onClick={() => {
                  setShowUserModal(false);
                  setEditingUser(null);
                  setUserForm({ name: '', email: '', role: 'viewer', permissions: [] });
                }}
              >
                ×
              </button>
            </div>
            <form onSubmit={handleUserSubmit}>
              <div className="modal-body">
                <div className="form-group">
                  <label htmlFor="userName">Nome *</label>
                  <input
                    type="text"
                    id="userName"
                    value={userForm.name}
                    onChange={(e) => setUserForm(prev => ({ ...prev, name: e.target.value }))}
                    className={formErrors.name ? 'error' : ''}
                  />
                  {formErrors.name && (
                    <span className="error-message">{formErrors.name}</span>
                  )}
                </div>

                <div className="form-group">
                  <label htmlFor="userEmail">Email *</label>
                  <input
                    type="email"
                    id="userEmail"
                    value={userForm.email}
                    onChange={(e) => setUserForm(prev => ({ ...prev, email: e.target.value }))}
                    className={formErrors.email ? 'error' : ''}
                  />
                  {formErrors.email && (
                    <span className="error-message">{formErrors.email}</span>
                  )}
                </div>

                <div className="form-group">
                  <label htmlFor="userRole">Função</label>
                  <select
                    id="userRole"
                    value={userForm.role}
                    onChange={(e) => {
                      const role = e.target.value as User['role'];
                      const roleConfig = roles.find(r => r.value === role);
                      setUserForm(prev => ({ 
                        ...prev, 
                        role,
                        permissions: roleConfig?.permissions || []
                      }));
                    }}
                  >
                    {roles.map((role) => (
                      <option key={role.value} value={role.value}>
                        {role.label} - {role.description}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label>Permissões Específicas</label>
                  <div className="permissions-grid">
                    {availablePermissions.map((permission) => (
                      <label key={permission} className="checkbox-item">
                        <input
                          type="checkbox"
                          checked={userForm.permissions.includes(permission)}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setUserForm(prev => ({
                                ...prev,
                                permissions: [...prev.permissions, permission]
                              }));
                            } else {
                              setUserForm(prev => ({
                                ...prev,
                                permissions: prev.permissions.filter(p => p !== permission)
                              }));
                            }
                          }}
                        />
                        <span>{permission}</span>
                      </label>
                    ))}
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button 
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => {
                    setShowUserModal(false);
                    setEditingUser(null);
                    setUserForm({ name: '', email: '', role: 'viewer', permissions: [] });
                  }}
                >
                  Cancelar
                </button>
                <button 
                  type="submit"
                  className="btn btn-primary"
                  disabled={loading}
                >
                  {loading ? <LoadingSpinner size="sm" /> : (editingUser ? 'Atualizar' : 'Criar')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {error && (
        <div className="alert alert-error">
          <strong>Erro:</strong> {error}
        </div>
      )}
    </div>
  );
};

export default Admin;