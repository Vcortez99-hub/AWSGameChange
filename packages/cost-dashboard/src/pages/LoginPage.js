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
exports.LoginPage = void 0;
const react_1 = __importStar(require("react"));
const material_1 = require("@mui/material");
const icons_material_1 = require("@mui/icons-material");
const framer_motion_1 = require("framer-motion");
const AuthContext_1 = require("../contexts/AuthContext");
const react_router_dom_1 = require("react-router-dom");
const react_hot_toast_1 = __importDefault(require("react-hot-toast"));
const LoginPage = () => {
    const [email, setEmail] = (0, react_1.useState)('');
    const [password, setPassword] = (0, react_1.useState)('');
    const [showPassword, setShowPassword] = (0, react_1.useState)(false);
    const [isLoading, setIsLoading] = (0, react_1.useState)(false);
    const [error, setError] = (0, react_1.useState)('');
    const { login } = (0, AuthContext_1.useAuth)();
    const navigate = (0, react_router_dom_1.useNavigate)();
    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setIsLoading(true);
        try {
            await login(email, password);
            react_hot_toast_1.default.success('Login realizado com sucesso!');
            navigate('/');
        }
        catch (err) {
            const errorMessage = err.response?.data?.message || 'Erro ao fazer login';
            setError(errorMessage);
            react_hot_toast_1.default.error(errorMessage);
        }
        finally {
            setIsLoading(false);
        }
    };
    const handleTogglePassword = () => {
        setShowPassword(!showPassword);
    };
    return (<material_1.Box sx={{
            minHeight: '100vh',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            p: 2,
        }}>
      <framer_motion_1.motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
        <material_1.Card sx={{
            maxWidth: 400,
            width: '100%',
            boxShadow: '0 20px 40px rgba(0,0,0,0.1)',
        }}>
          <material_1.CardContent sx={{ p: 4 }}>
            <material_1.Box sx={{ textAlign: 'center', mb: 4 }}>
              <material_1.Typography variant="h4" component="h1" gutterBottom sx={{
            fontWeight: 'bold',
            background: 'linear-gradient(45deg, #667eea, #764ba2)',
            backgroundClip: 'text',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
        }}>
                AWS GameChange
              </material_1.Typography>
              <material_1.Typography variant="body1" color="text.secondary">
                Faça login para acessar o dashboard
              </material_1.Typography>
            </material_1.Box>

            {error && (<material_1.Alert severity="error" sx={{ mb: 3 }}>
                {error}
              </material_1.Alert>)}

            <material_1.Box component="form" onSubmit={handleSubmit}>
              <material_1.TextField fullWidth label="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required margin="normal" InputProps={{
            startAdornment: (<material_1.InputAdornment position="start">
                      <icons_material_1.EmailRounded color="action"/>
                    </material_1.InputAdornment>),
        }} sx={{ mb: 2 }}/>

              <material_1.TextField fullWidth label="Senha" type={showPassword ? 'text' : 'password'} value={password} onChange={(e) => setPassword(e.target.value)} required margin="normal" InputProps={{
            startAdornment: (<material_1.InputAdornment position="start">
                      <icons_material_1.LockRounded color="action"/>
                    </material_1.InputAdornment>),
            endAdornment: (<material_1.InputAdornment position="end">
                      <material_1.IconButton aria-label="toggle password visibility" onClick={handleTogglePassword} edge="end">
                        {showPassword ? <icons_material_1.VisibilityOff /> : <icons_material_1.Visibility />}
                      </material_1.IconButton>
                    </material_1.InputAdornment>),
        }} sx={{ mb: 3 }}/>

              <material_1.Button type="submit" fullWidth variant="contained" size="large" disabled={isLoading} startIcon={<icons_material_1.LoginRounded />} sx={{
            py: 1.5,
            background: 'linear-gradient(45deg, #667eea, #764ba2)',
            '&:hover': {
                background: 'linear-gradient(45deg, #5a6fd8, #6a4190)',
            },
        }}>
                {isLoading ? 'Entrando...' : 'Entrar'}
              </material_1.Button>
            </material_1.Box>

            <material_1.Divider sx={{ my: 3 }}>
              <material_1.Typography variant="body2" color="text.secondary">
                ou
              </material_1.Typography>
            </material_1.Divider>

            <material_1.Box sx={{ textAlign: 'center' }}>
              <material_1.Typography variant="body2" color="text.secondary">
                Não tem uma conta?{' '}
                <material_1.Link href="#" underline="hover">
                  Entre em contato
                </material_1.Link>
              </material_1.Typography>
            </material_1.Box>

            <material_1.Box sx={{ mt: 3, textAlign: 'center' }}>
              <material_1.Typography variant="caption" color="text.secondary">
                Para fins de demonstração, use qualquer email e senha
              </material_1.Typography>
            </material_1.Box>
          </material_1.CardContent>
        </material_1.Card>
      </framer_motion_1.motion.div>
    </material_1.Box>);
};
exports.LoginPage = LoginPage;
exports.default = exports.LoginPage;
//# sourceMappingURL=LoginPage.js.map