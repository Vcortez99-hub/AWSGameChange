import React, { ReactNode } from 'react';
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
interface AuthProviderProps {
    children: ReactNode;
}
declare const AuthProvider: React.FC<AuthProviderProps>;
declare const useAuth: () => AuthContextType;
export { AuthProvider, useAuth };
