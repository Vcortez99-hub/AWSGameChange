import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { CostAnalyzerAPI } from '../services/api';

interface User {
  id: string;
  email: string;
  name: string;
  role: 'admin' | 'user';
  permissions: string[];
}

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  refreshToken: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
  children: ReactNode;
}

const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const api = new CostAnalyzerAPI();

  useEffect(() => {
    // Check for existing token on mount
    const token = localStorage.getItem('auth_token');
    if (token) {
      validateToken(token);
    } else {
      setIsLoading(false);
    }
  }, []);

  const validateToken = async (token: string) => {
    try {
      // Validação para token de teste
      if (token.startsWith('test-token-')) {
        const testUser: User = {
          id: '1',
          email: 'admin@gamechange.com',
          name: 'Administrador',
          role: 'admin',
          permissions: ['read', 'write', 'admin']
        };
        setUser(testUser);
        return;
      }

      const userData = await api.validateToken(token);
      setUser(userData);
    } catch (error) {
      console.error('Token validation failed:', error);
      localStorage.removeItem('auth_token');
    } finally {
      setIsLoading(false);
    }
  };

  const login = async (email: string, password: string) => {
    setIsLoading(true);
    try {
      // Usuário de teste para facilitar o acesso
      if (email === 'admin@gamechange.com' && password === 'admin123') {
        const testUser: User = {
          id: '1',
          email: 'admin@gamechange.com',
          name: 'Administrador',
          role: 'admin',
          permissions: ['read', 'write', 'admin']
        };
        const testToken = 'test-token-' + Date.now();
        localStorage.setItem('auth_token', testToken);
        setUser(testUser);
        return;
      }

      const response = await api.login(email, password);
      localStorage.setItem('auth_token', response.token);
      setUser(response.user);
    } catch (error) {
      console.error('Login failed:', error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    localStorage.removeItem('auth_token');
    setUser(null);
  };

  const refreshToken = async () => {
    try {
      const response = await api.refreshToken();
      localStorage.setItem('auth_token', response.token);
      setUser(response.user);
    } catch (error) {
      console.error('Token refresh failed:', error);
      logout();
      throw error;
    }
  };

  const value: AuthContextType = {
    user,
    isAuthenticated: !!user,
    isLoading,
    login,
    logout,
    refreshToken,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export { AuthProvider, useAuth };