import React from 'react';
interface MCPSelectorProps {
    onMCPSelect: (mcpId: string) => void;
    selectedMCP?: string;
}
export declare const MCPSelector: React.FC<MCPSelectorProps>;
export default MCPSelector;
