import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../store';
import { login, clearError } from '../store/slices/authSlice';
import LoadingSpinner from '../components/common/LoadingSpinner';

const Login: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useAppDispatch();
  
  const { loading, error, isAuthenticated } = useAppSelector((state) => state.auth);
  
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    rememberMe: false
  });
  
  const [formErrors, setFormErrors] = useState<{[key: string]: string}>({});
  const [showPassword, setShowPassword] = useState(false);

  // Redirect if already authenticated
  useEffect(() => {
    if (isAuthenticated) {
      const from = (location.state as any)?.from?.pathname || '/dashboard';
      navigate(from, { replace: true });
    }
  }, [isAuthenticated, navigate, location]);

  // Clear errors when component mounts
  useEffect(() => {
    dispatch(clearError());
  }, [dispatch]);

  const validateForm = () => {
    const errors: {[key: string]: string} = {};
    
    if (!formData.email) {
      errors.email = 'Email é obrigatório';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      errors.email = 'Email inválido';
    }
    
    if (!formData.password) {
      errors.password = 'Senha é obrigatória';
    } else if (formData.password.length < 6) {
      errors.password = 'Senha deve ter pelo menos 6 caracteres';
    }
    
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
    
    // Clear field error when user starts typing
    if (formErrors[name]) {
      setFormErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }
    
    try {
      await dispatch(login({
        email: formData.email,
        password: formData.password,
        rememberMe: formData.rememberMe
      })).unwrap();
      
      // Navigation will be handled by useEffect when isAuthenticated changes
    } catch (error) {
      // Error will be handled by Redux state
      console.error('Login failed:', error);
    }
  };

  const handleDemoLogin = async () => {
    setFormData({
      email: 'demo@awsgamechange.com',
      password: 'demo123',
      rememberMe: false
    });
    
    try {
      await dispatch(login({
        email: 'demo@awsgamechange.com',
        password: 'demo123',
        rememberMe: false
      })).unwrap();
    } catch (error) {
      console.error('Demo login failed:', error);
    }
  };

  return (
    <div className="login-page">
      <div className="login-container">
        <div className="login-header">
          <div className="logo">
            <svg width="48" height="48" viewBox="0 0 48 48" fill="none">
              <rect width="48" height="48" rx="12" fill="var(--primary-color)"/>
              <path 
                d="M12 20L24 14L36 20V34C36 35.1 35.1 36 34 36H14C12.9 36 12 35.1 12 34V20Z" 
                stroke="white" 
                strokeWidth="2" 
                fill="none"
              />
              <path 
                d="M24 14V36M18 24L30 24M18 30L30 30" 
                stroke="white" 
                strokeWidth="2"
              />
            </svg>
          </div>
          <h1>AWS GameChange</h1>
          <p>Faça login para acessar sua plataforma de compliance</p>
        </div>

        <div className="login-form-container">
          <form onSubmit={handleSubmit} className="login-form">
            {error && (
              <div className="alert alert-error">
                <div className="alert-content">
                  <strong>Erro de autenticação:</strong> {error}
                </div>
              </div>
            )}

            <div className="form-group">
              <label htmlFor="email">Email</label>
              <input
                type="email"
                id="email"
                name="email"
                value={formData.email}
                onChange={handleInputChange}
                className={formErrors.email ? 'error' : ''}
                placeholder="seu@email.com"
                autoComplete="email"
                disabled={loading}
              />
              {formErrors.email && (
                <span className="error-message">{formErrors.email}</span>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="password">Senha</label>
              <div className="password-input-container">
                <input
                  type={showPassword ? 'text' : 'password'}
                  id="password"
                  name="password"
                  value={formData.password}
                  onChange={handleInputChange}
                  className={formErrors.password ? 'error' : ''}
                  placeholder="Sua senha"
                  autoComplete="current-password"
                  disabled={loading}
                />
                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                  disabled={loading}
                >
                  {showPassword ? '👁️' : '👁️‍🗨️'}
                </button>
              </div>
              {formErrors.password && (
                <span className="error-message">{formErrors.password}</span>
              )}
            </div>

            <div className="form-options">
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  name="rememberMe"
                  checked={formData.rememberMe}
                  onChange={handleInputChange}
                  disabled={loading}
                />
                <span>Lembrar de mim</span>
              </label>
              
              <Link to="/forgot-password" className="forgot-password-link">
                Esqueceu a senha?
              </Link>
            </div>

            <button
              type="submit"
              className="btn btn-primary btn-full"
              disabled={loading}
            >
              {loading ? (
                <LoadingSpinner size="sm" color="white" />
              ) : (
                'Entrar'
              )}
            </button>

            <div className="divider">
              <span>ou</span>
            </div>

            <button
              type="button"
              className="btn btn-secondary btn-full"
              onClick={handleDemoLogin}
              disabled={loading}
            >
              Acesso Demo
            </button>
          </form>

          <div className="login-footer">
            <p>
              Não tem uma conta?{' '}
              <Link to="/register" className="register-link">
                Cadastre-se
              </Link>
            </p>
            
            <div className="help-links">
              <Link to="/help">Central de Ajuda</Link>
              <span>•</span>
              <Link to="/privacy">Privacidade</Link>
              <span>•</span>
              <Link to="/terms">Termos</Link>
            </div>
          </div>
        </div>
      </div>

      <div className="login-background">
        <div className="background-pattern">
          <div className="pattern-grid">
            {Array.from({ length: 20 }, (_, i) => (
              <div key={i} className="grid-item"></div>
            ))}
          </div>
        </div>
        
        <div className="background-content">
          <div className="feature-highlights">
            <div className="feature-item">
              <div className="feature-icon">🛡️</div>
              <h3>Segurança Avançada</h3>
              <p>Monitoramento contínuo de compliance e segurança AWS</p>
            </div>
            
            <div className="feature-item">
              <div className="feature-icon">📊</div>
              <h3>Analytics em Tempo Real</h3>
              <p>Dashboards interativos com métricas atualizadas</p>
            </div>
            
            <div className="feature-item">
              <div className="feature-icon">🚀</div>
              <h3>Automação Inteligente</h3>
              <p>Correções automáticas e alertas proativos</p>
            </div>
          </div>
        </div>
      </div>

      <style jsx>{`
        .login-page {
          min-height: 100vh;
          display: grid;
          grid-template-columns: 1fr 1fr;
          background: var(--background-color);
        }

        .login-container {
          display: flex;
          flex-direction: column;
          justify-content: center;
          align-items: center;
          padding: 2rem;
          background: var(--surface-color);
        }

        .login-header {
          text-align: center;
          margin-bottom: 2rem;
        }

        .logo {
          margin-bottom: 1rem;
        }

        .login-header h1 {
          font-size: 2rem;
          font-weight: 700;
          color: var(--text-primary);
          margin-bottom: 0.5rem;
        }

        .login-header p {
          color: var(--text-secondary);
          font-size: 1rem;
        }

        .login-form-container {
          width: 100%;
          max-width: 400px;
        }

        .login-form {
          display: flex;
          flex-direction: column;
          gap: 1.5rem;
        }

        .password-input-container {
          position: relative;
        }

        .password-toggle {
          position: absolute;
          right: 12px;
          top: 50%;
          transform: translateY(-50%);
          background: none;
          border: none;
          cursor: pointer;
          padding: 4px;
          color: var(--text-secondary);
        }

        .form-options {
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .checkbox-label {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          font-size: 0.9rem;
          color: var(--text-secondary);
        }

        .forgot-password-link {
          color: var(--primary-color);
          text-decoration: none;
          font-size: 0.9rem;
        }

        .forgot-password-link:hover {
          text-decoration: underline;
        }

        .divider {
          text-align: center;
          position: relative;
          margin: 1rem 0;
        }

        .divider::before {
          content: '';
          position: absolute;
          top: 50%;
          left: 0;
          right: 0;
          height: 1px;
          background: var(--border-color);
        }

        .divider span {
          background: var(--surface-color);
          padding: 0 1rem;
          color: var(--text-secondary);
          font-size: 0.9rem;
        }

        .login-footer {
          margin-top: 2rem;
          text-align: center;
        }

        .login-footer p {
          color: var(--text-secondary);
          margin-bottom: 1rem;
        }

        .register-link {
          color: var(--primary-color);
          text-decoration: none;
          font-weight: 500;
        }

        .register-link:hover {
          text-decoration: underline;
        }

        .help-links {
          display: flex;
          justify-content: center;
          gap: 0.5rem;
          font-size: 0.9rem;
        }

        .help-links a {
          color: var(--text-secondary);
          text-decoration: none;
        }

        .help-links a:hover {
          color: var(--primary-color);
        }

        .login-background {
          position: relative;
          background: linear-gradient(135deg, var(--primary-color), var(--primary-dark));
          overflow: hidden;
        }

        .background-pattern {
          position: absolute;
          inset: 0;
          opacity: 0.1;
        }

        .pattern-grid {
          display: grid;
          grid-template-columns: repeat(5, 1fr);
          grid-template-rows: repeat(4, 1fr);
          height: 100%;
          gap: 2rem;
          padding: 2rem;
        }

        .grid-item {
          background: white;
          border-radius: 8px;
          opacity: 0.3;
        }

        .background-content {
          position: relative;
          z-index: 1;
          display: flex;
          align-items: center;
          justify-content: center;
          height: 100%;
          padding: 2rem;
        }

        .feature-highlights {
          display: flex;
          flex-direction: column;
          gap: 3rem;
          max-width: 400px;
        }

        .feature-item {
          text-align: center;
          color: white;
        }

        .feature-icon {
          font-size: 3rem;
          margin-bottom: 1rem;
        }

        .feature-item h3 {
          font-size: 1.5rem;
          font-weight: 600;
          margin-bottom: 0.5rem;
        }

        .feature-item p {
          opacity: 0.9;
          line-height: 1.5;
        }

        @media (max-width: 768px) {
          .login-page {
            grid-template-columns: 1fr;
          }

          .login-background {
            display: none;
          }

          .login-container {
            min-height: 100vh;
          }
        }
      `}</style>
    </div>
  );
};

export default Login;