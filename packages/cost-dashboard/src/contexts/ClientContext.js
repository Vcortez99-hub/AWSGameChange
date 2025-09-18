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
exports.useClient = exports.ClientProvider = void 0;
const react_1 = __importStar(require("react"));
const ClientContext = (0, react_1.createContext)(undefined);
const STORAGE_KEY = 'aws_gamechange_clients';
const ClientProvider = ({ children }) => {
    const [clients, setClients] = (0, react_1.useState)([]);
    const [selectedClient, setSelectedClient] = (0, react_1.useState)(null);
    const [isLoading, setIsLoading] = (0, react_1.useState)(true);
    // Carregar clientes do localStorage na inicialização
    (0, react_1.useEffect)(() => {
        const loadClients = () => {
            try {
                const storedClients = localStorage.getItem(STORAGE_KEY);
                if (storedClients) {
                    const parsedClients = JSON.parse(storedClients);
                    setClients(parsedClients);
                }
            }
            catch (error) {
                console.error('Erro ao carregar clientes:', error);
            }
            finally {
                setIsLoading(false);
            }
        };
        loadClients();
    }, []);
    // Salvar clientes no localStorage sempre que a lista mudar
    (0, react_1.useEffect)(() => {
        if (!isLoading) {
            try {
                localStorage.setItem(STORAGE_KEY, JSON.stringify(clients));
            }
            catch (error) {
                console.error('Erro ao salvar clientes:', error);
            }
        }
    }, [clients, isLoading]);
    const addClient = (clientData) => {
        const newClient = {
            ...clientData,
            id: `client_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
            createdAt: new Date().toISOString(),
            status: 'active',
        };
        setClients(prev => [...prev, newClient]);
    };
    const updateClient = (id, updates) => {
        setClients(prev => prev.map(client => client.id === id
            ? { ...client, ...updates, updatedAt: new Date().toISOString() }
            : client));
        // Atualizar cliente selecionado se for o mesmo
        if (selectedClient?.id === id) {
            setSelectedClient(prev => prev ? { ...prev, ...updates } : null);
        }
    };
    const deleteClient = (id) => {
        setClients(prev => prev.filter(client => client.id !== id));
        // Limpar seleção se o cliente deletado estava selecionado
        if (selectedClient?.id === id) {
            setSelectedClient(null);
        }
    };
    const selectClient = (client) => {
        setSelectedClient(client);
    };
    const getClientById = (id) => {
        return clients.find(client => client.id === id);
    };
    const value = {
        clients,
        selectedClient,
        isLoading,
        addClient,
        updateClient,
        deleteClient,
        selectClient,
        getClientById,
    };
    return (<ClientContext.Provider value={value}>
      {children}
    </ClientContext.Provider>);
};
exports.ClientProvider = ClientProvider;
const useClient = () => {
    const context = (0, react_1.useContext)(ClientContext);
    if (context === undefined) {
        throw new Error('useClient deve ser usado dentro de um ClientProvider');
    }
    return context;
};
exports.useClient = useClient;
exports.default = exports.ClientProvider;
//# sourceMappingURL=ClientContext.js.map