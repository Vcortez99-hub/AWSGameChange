import React, { ReactNode } from 'react';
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
interface ClientProviderProps {
    children: ReactNode;
}
export declare const ClientProvider: React.FC<ClientProviderProps>;
export declare const useClient: () => ClientContextType;
export default ClientProvider;
