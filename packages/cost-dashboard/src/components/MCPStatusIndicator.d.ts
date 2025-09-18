import React from 'react';
import { MCPConnectionStatus } from '../hooks/useMCP';
interface MCPStatusIndicatorProps {
    status: MCPConnectionStatus;
    onConnect: () => void;
    onDisconnect: () => void;
    onRefresh: () => void;
    lastUpdate?: Date;
    error?: string | null;
}
export default function MCPStatusIndicator({ status, onConnect, onDisconnect, onRefresh, lastUpdate, error, }: MCPStatusIndicatorProps): React.JSX.Element;
export {};
