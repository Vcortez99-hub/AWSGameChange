import React from 'react';
interface MCPActionsSelectorProps {
    selectedMCP: string;
    selectedAccounts: string[];
    onActionsSelect: (actionIds: string[]) => void;
    onExecuteActions: (actionIds: string[]) => void;
}
export declare const MCPActionsSelector: React.FC<MCPActionsSelectorProps>;
export default MCPActionsSelector;
