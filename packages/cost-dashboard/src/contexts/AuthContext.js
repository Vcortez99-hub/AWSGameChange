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
exports.useAuth = exports.AuthProvider = void 0;
const react_1 = __importStar(require("react"));
const api_1 = require("../services/api");
const AuthContext = (0, react_1.createContext)(undefined);
const AuthProvider = ({ children }) => {
    const [user, setUser] = (0, react_1.useState)(null);
    const [isLoading, setIsLoading] = (0, react_1.useState)(true);
    const api = new api_1.CostAnalyzerAPI();
    (0, react_1.useEffect)(() => {
        // Check for existing token on mount
        const token = localStorage.getItem('auth_token');
        if (token) {
            validateToken(token);
        }
        else {
            setIsLoading(false);
        }
    }, []);
    const validateToken = async (token) => {
        try {
            // Validação para token de teste
            if (token.startsWith('test-token-')) {
                const testUser = {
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
        }
        catch (error) {
            console.error('Token validation failed:', error);
            localStorage.removeItem('auth_token');
        }
        finally {
            setIsLoading(false);
        }
    };
    const login = async (email, password) => {
        setIsLoading(true);
        try {
            // Usuário de teste para facilitar o acesso
            if (email === 'admin@gamechange.com' && password === 'admin123') {
                const testUser = {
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
        }
        catch (error) {
            console.error('Login failed:', error);
            throw error;
        }
        finally {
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
        }
        catch (error) {
            console.error('Token refresh failed:', error);
            logout();
            throw error;
        }
    };
    const value = {
        user,
        isAuthenticated: !!user,
        isLoading,
        login,
        logout,
        refreshToken,
    };
    return (<AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>);
};
exports.AuthProvider = AuthProvider;
const useAuth = () => {
    const context = (0, react_1.useContext)(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};
exports.useAuth = useAuth;
//# sourceMappingURL=AuthContext.js.map