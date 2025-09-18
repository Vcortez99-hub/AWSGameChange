import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

export interface Client {
  id: string;
  name: string;
  email: string;
  company: string;
  awsAccountId: string;
  awsRegion: string;
  totalCost?: number;
  potentialSavings?: number;
  lastAnalysis?: string;
  status: 'active' | 'inactive';
  createdAt: string;
  updatedAt?: string;
}

interface ClientContextType {
  clients: Client[];
  selectedClient: Client | null;
  isLoading: boolean;
  addClient: (client: Omit<Client, 'id' | 'createdAt'>) => void;
  updateClient: (id: string, client: Partial<Client>) => void;
  deleteClient: (id: string) => void;
  selectClient: (client: Client | null) => void;
  getClientById: (id: string) => Client | undefined;
}

const ClientContext = createContext<ClientContextType | undefined>(undefined);

interface ClientProviderProps {
  children: ReactNode;
}

const STORAGE_KEY = 'aws_gamechange_clients';

export const ClientProvider: React.FC<ClientProviderProps> = ({ children }) => {
  const [clients, setClients] = useState<Client[]>([]);
  const [selectedClient, setSelectedClient] = useState<Client | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Carregar clientes do localStorage na inicialização
  useEffect(() => {
    const loadClients = () => {
      try {
        const storedClients = localStorage.getItem(STORAGE_KEY);
        if (storedClients) {
          const parsedClients = JSON.parse(storedClients);
          setClients(parsedClients);
        }
      } catch (error) {
        console.error('Erro ao carregar clientes:', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadClients();
  }, []);

  // Salvar clientes no localStorage sempre que a lista mudar
  useEffect(() => {
    if (!isLoading) {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(clients));
      } catch (error) {
        console.error('Erro ao salvar clientes:', error);
      }
    }
  }, [clients, isLoading]);

  const addClient = (clientData: Omit<Client, 'id' | 'createdAt'>) => {
    const newClient: Client = {
      ...clientData,
      id: `client_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      createdAt: new Date().toISOString(),
      status: 'active',
    };

    setClients(prev => [...prev, newClient]);
  };

  const updateClient = (id: string, updates: Partial<Client>) => {
    setClients(prev => 
      prev.map(client => 
        client.id === id 
          ? { ...client, ...updates, updatedAt: new Date().toISOString() }
          : client
      )
    );

    // Atualizar cliente selecionado se for o mesmo
    if (selectedClient?.id === id) {
      setSelectedClient(prev => prev ? { ...prev, ...updates } : null);
    }
  };

  const deleteClient = (id: string) => {
    setClients(prev => prev.filter(client => client.id !== id));
    
    // Limpar seleção se o cliente deletado estava selecionado
    if (selectedClient?.id === id) {
      setSelectedClient(null);
    }
  };

  const selectClient = (client: Client | null) => {
    setSelectedClient(client);
  };

  const getClientById = (id: string): Client | undefined => {
    return clients.find(client => client.id === id);
  };

  const value: ClientContextType = {
    clients,
    selectedClient,
    isLoading,
    addClient,
    updateClient,
    deleteClient,
    selectClient,
    getClientById,
  };

  return (
    <ClientContext.Provider value={value}>
      {children}
    </ClientContext.Provider>
  );
};

export const useClient = (): ClientContextType => {
  const context = useContext(ClientContext);
  if (context === undefined) {
    throw new Error('useClient deve ser usado dentro de um ClientProvider');
  }
  return context;
};

export default ClientProvider;