import React from 'react';
interface MCPToolsPanelProps {
    isConnected: boolean;
    onExecuteTool: (toolId: string, parameters: Record<string, any>) => Promise<any>;
}
export default function MCPToolsPanel({ isConnected, onExecuteTool }: MCPToolsPanelProps): React.JSX.Element;
export {};
