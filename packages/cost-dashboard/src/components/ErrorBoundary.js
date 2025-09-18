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
exports.ErrorBoundary = void 0;
const react_1 = __importStar(require("react"));
const material_1 = require("@mui/material");
const icons_material_1 = require("@mui/icons-material");
class ErrorBoundary extends react_1.Component {
    constructor(props) {
        super(props);
        this.state = {
            hasError: false,
            error: null,
            errorInfo: null,
        };
    }
    static getDerivedStateFromError(error) {
        return {
            hasError: true,
            error,
            errorInfo: null,
        };
    }
    componentDidCatch(error, errorInfo) {
        console.error('ErrorBoundary caught an error:', error, errorInfo);
        this.setState({
            error,
            errorInfo,
        });
        // Log error to monitoring service
        if (process.env.NODE_ENV === 'production') {
            // Here you would send the error to your monitoring service
            console.error('Production error:', {
                error: error.toString(),
                stack: error.stack,
                componentStack: errorInfo.componentStack,
            });
        }
    }
    handleReload = () => {
        window.location.reload();
    };
    handleReset = () => {
        this.setState({
            hasError: false,
            error: null,
            errorInfo: null,
        });
    };
    render() {
        if (this.state.hasError) {
            if (this.props.fallback) {
                return this.props.fallback;
            }
            return (<material_1.Box sx={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    minHeight: '100vh',
                    p: 3,
                    bgcolor: 'background.default',
                }}>
          <material_1.Paper elevation={3} sx={{
                    p: 4,
                    maxWidth: 600,
                    width: '100%',
                    textAlign: 'center',
                }}>
            <icons_material_1.BugReportRounded sx={{
                    fontSize: 64,
                    color: 'error.main',
                    mb: 2,
                }}/>
            
            <material_1.Typography variant="h4" gutterBottom color="error">
              Oops! Algo deu errado
            </material_1.Typography>
            
            <material_1.Typography variant="body1" color="text.secondary" paragraph>
              Ocorreu um erro inesperado na aplicação. Nossa equipe foi notificada
              e está trabalhando para resolver o problema.
            </material_1.Typography>

            <material_1.Alert severity="error" sx={{ mb: 3, textAlign: 'left' }}>
              <material_1.Typography variant="body2" component="div">
                <strong>Erro:</strong> {this.state.error?.message}
              </material_1.Typography>
            </material_1.Alert>

            <material_1.Box sx={{ display: 'flex', gap: 2, justifyContent: 'center' }}>
              <material_1.Button variant="contained" startIcon={<icons_material_1.RefreshRounded />} onClick={this.handleReload} color="primary">
                Recarregar Página
              </material_1.Button>
              
              <material_1.Button variant="outlined" onClick={this.handleReset} color="secondary">
                Tentar Novamente
              </material_1.Button>
            </material_1.Box>

            {process.env.NODE_ENV === 'development' && this.state.errorInfo && (<material_1.Box sx={{ mt: 3, textAlign: 'left' }}>
                <material_1.Typography variant="h6" gutterBottom>
                  Detalhes do Erro (Desenvolvimento):
                </material_1.Typography>
                <material_1.Paper sx={{
                        p: 2,
                        bgcolor: 'grey.100',
                        maxHeight: 200,
                        overflow: 'auto',
                    }}>
                  <material_1.Typography variant="body2" component="pre" sx={{
                        fontFamily: 'monospace',
                        fontSize: '0.75rem',
                        whiteSpace: 'pre-wrap',
                    }}>
                    {this.state.error?.stack}
                    {this.state.errorInfo.componentStack}
                  </material_1.Typography>
                </material_1.Paper>
              </material_1.Box>)}
          </material_1.Paper>
        </material_1.Box>);
        }
        return this.props.children;
    }
}
exports.ErrorBoundary = ErrorBoundary;
exports.default = ErrorBoundary;
//# sourceMappingURL=ErrorBoundary.js.map