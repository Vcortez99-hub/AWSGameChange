import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { AWSAccount, AWSAccountFormData, AWSCredentials } from '../types/aws';
import toast from 'react-hot-toast';

interface AWSAccountContextType {
  accounts: AWSAccount[];
  selectedAccount: AWSAccount | null;
  isLoading: boolean;
  addAccount: (accountData: AWSAccountFormData) => Promise<void>;
  updateAccount: (id: string, updates: Partial<AWSAccount>) => Promise<void>;
  deleteAccount: (id: string) => Promise<void>;
  selectAccount: (account: AWSAccount | null) => void;
  getAccountById: (id: string) => AWSAccount | undefined;
  getDefaultAccount: () => AWSAccount | undefined;
  setDefaultAccount: (id: string) => Promise<void>;
  validateCredentials: (credentials: AWSCredentials) => Promise<boolean>;
}

interface AWSAccountProviderProps {
  children: ReactNode;
}

const AWSAccountContext = createContext<AWSAccountContextType | undefined>(undefined);

const STORAGE_KEY = 'aws_accounts';
const SELECTED_ACCOUNT_KEY = 'selected_aws_account';

export const AWSAccountProvider: React.FC<AWSAccountProviderProps> = ({ children }) => {
  const [accounts, setAccounts] = useState<AWSAccount[]>([]);
  const [selectedAccount, setSelectedAccount] = useState<AWSAccount | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Carregar contas do localStorage
  useEffect(() => {
    const loadAccounts = () => {
      try {
        const storedAccounts = localStorage.getItem(STORAGE_KEY);
        const storedSelectedId = localStorage.getItem(SELECTED_ACCOUNT_KEY);
        
        if (storedAccounts) {
          const parsedAccounts: AWSAccount[] = JSON.parse(storedAccounts);
          setAccounts(parsedAccounts);
          
          // Restaurar conta selecionada
          if (storedSelectedId) {
            const selected = parsedAccounts.find(acc => acc.id === storedSelectedId);
            if (selected) {
              setSelectedAccount(selected);
            }
          } else {
            // Se não há conta selecionada, usar a padrão
            const defaultAccount = parsedAccounts.find(acc => acc.isDefault);
            if (defaultAccount) {
              setSelectedAccount(defaultAccount);
            }
          }
        }
      } catch (error) {
        console.error('Erro ao carregar contas AWS:', error);
        toast.error('Erro ao carregar contas AWS salvas');
      } finally {
        setIsLoading(false);
      }
    };

    loadAccounts();
  }, []);

  // Salvar contas no localStorage
  useEffect(() => {
    if (!isLoading) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(accounts));
    }
  }, [accounts, isLoading]);

  // Salvar conta selecionada
  useEffect(() => {
    if (selectedAccount) {
      localStorage.setItem(SELECTED_ACCOUNT_KEY, selectedAccount.id);
    } else {
      localStorage.removeItem(SELECTED_ACCOUNT_KEY);
    }
  }, [selectedAccount]);

  const addAccount = async (accountData: AWSAccountFormData): Promise<void> => {
    try {
      // Validar credenciais antes de adicionar
      const credentials: AWSCredentials = {
        accessKeyId: accountData.accessKeyId,
        secretAccessKey: accountData.secretAccessKey,
        region: accountData.region,
        sessionToken: accountData.sessionToken,
      };

      const isValid = await validateCredentials(credentials);
      if (!isValid) {
        throw new Error('Credenciais AWS inválidas');
      }

      const newAccount: AWSAccount = {
        id: `aws_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        name: accountData.name,
        accountId: accountData.accountId,
        accessKeyId: accountData.accessKeyId,
        secretAccessKey: accountData.secretAccessKey,
        region: accountData.region,
        sessionToken: accountData.sessionToken,
        isDefault: accountData.isDefault || accounts.length === 0,
        createdAt: new Date().toISOString(),
        status: 'active',
        description: accountData.description,
      };

      setAccounts(prev => {
        let updatedAccounts = [...prev];
        
        // Se esta conta deve ser padrão, remover padrão das outras
        if (newAccount.isDefault) {
          updatedAccounts = updatedAccounts.map(acc => ({ ...acc, isDefault: false }));
        }
        
        return [...updatedAccounts, newAccount];
      });

      // Se é a primeira conta ou é marcada como padrão, selecionar automaticamente
      if (accounts.length === 0 || newAccount.isDefault) {
        setSelectedAccount(newAccount);
      }

      toast.success(`Conta AWS "${accountData.name}" adicionada com sucesso!`);
    } catch (error) {
      console.error('Erro ao adicionar conta AWS:', error);
      toast.error(error instanceof Error ? error.message : 'Erro ao adicionar conta AWS');
      throw error;
    }
  };

  const updateAccount = async (id: string, updates: Partial<AWSAccount>): Promise<void> => {
    try {
      setAccounts(prev => prev.map(account => {
        if (account.id === id) {
          const updatedAccount = { ...account, ...updates };
          
          // Se esta conta está sendo marcada como padrão, remover padrão das outras
          if (updates.isDefault) {
            setAccounts(prevAccounts => 
              prevAccounts.map(acc => 
                acc.id === id ? updatedAccount : { ...acc, isDefault: false }
              )
            );
          }
          
          // Atualizar conta selecionada se for a mesma
          if (selectedAccount?.id === id) {
            setSelectedAccount(updatedAccount);
          }
          
          return updatedAccount;
        }
        return account;
      }));

      toast.success('Conta AWS atualizada com sucesso!');
    } catch (error) {
      console.error('Erro ao atualizar conta AWS:', error);
      toast.error('Erro ao atualizar conta AWS');
      throw error;
    }
  };

  const deleteAccount = async (id: string): Promise<void> => {
    try {
      const accountToDelete = accounts.find(acc => acc.id === id);
      if (!accountToDelete) {
        throw new Error('Conta não encontrada');
      }

      setAccounts(prev => prev.filter(account => account.id !== id));

      // Se a conta deletada era a selecionada, limpar seleção
      if (selectedAccount?.id === id) {
        setSelectedAccount(null);
        
        // Tentar selecionar a conta padrão ou a primeira disponível
        const remainingAccounts = accounts.filter(acc => acc.id !== id);
        const defaultAccount = remainingAccounts.find(acc => acc.isDefault);
        if (defaultAccount) {
          setSelectedAccount(defaultAccount);
        } else if (remainingAccounts.length > 0) {
          setSelectedAccount(remainingAccounts[0]);
        }
      }

      toast.success(`Conta AWS "${accountToDelete.name}" removida com sucesso!`);
    } catch (error) {
      console.error('Erro ao deletar conta AWS:', error);
      toast.error('Erro ao deletar conta AWS');
      throw error;
    }
  };

  const selectAccount = (account: AWSAccount | null) => {
    setSelectedAccount(account);
    if (account) {
      // Atualizar lastUsed
      updateAccount(account.id, { lastUsed: new Date().toISOString() });
    }
  };

  const getAccountById = (id: string): AWSAccount | undefined => {
    return accounts.find(account => account.id === id);
  };

  const getDefaultAccount = (): AWSAccount | undefined => {
    return accounts.find(account => account.isDefault);
  };

  const setDefaultAccount = async (id: string): Promise<void> => {
    try {
      setAccounts(prev => prev.map(account => ({
        ...account,
        isDefault: account.id === id
      })));

      toast.success('Conta padrão atualizada!');
    } catch (error) {
      console.error('Erro ao definir conta padrão:', error);
      toast.error('Erro ao definir conta padrão');
      throw error;
    }
  };

  const validateCredentials = async (credentials: AWSCredentials): Promise<boolean> => {
    try {
      // Aqui você pode implementar uma validação real das credenciais AWS
      // Por enquanto, vamos simular uma validação básica
      if (!credentials.accessKeyId || !credentials.secretAccessKey || !credentials.region) {
        return false;
      }

      // Simular chamada de validação (substituir por validação real)
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      return true;
    } catch (error) {
      console.error('Erro ao validar credenciais:', error);
      return false;
    }
  };

  const value: AWSAccountContextType = {
    accounts,
    selectedAccount,
    isLoading,
    addAccount,
    updateAccount,
    deleteAccount,
    selectAccount,
    getAccountById,
    getDefaultAccount,
    setDefaultAccount,
    validateCredentials,
  };

  return (
    <AWSAccountContext.Provider value={value}>
      {children}
    </AWSAccountContext.Provider>
  );
};

export const useAWSAccount = (): AWSAccountContextType => {
  const context = useContext(AWSAccountContext);
  if (context === undefined) {
    throw new Error('useAWSAccount deve ser usado dentro de um AWSAccountProvider');
  }
  return context;
};