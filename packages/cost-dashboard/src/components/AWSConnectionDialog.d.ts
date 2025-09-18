import React from 'react';
import { AWSCredentials } from '../services/mcpService';
interface AWSConnectionDialogProps {
    open: boolean;
    onClose: () => void;
    onConnect: (credentials: AWSCredentials) => Promise<void>;
    isLoading?: boolean;
    error?: string | null;
}
export default function AWSConnectionDialog({ open, onClose, onConnect, isLoading, error, }: AWSConnectionDialogProps): React.JSX.Element;
export {};
