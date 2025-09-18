import React from 'react';
interface AWSAccountSelectorProps {
    onAccountSelect: (accountId: string) => void;
    selectedAccount?: string;
    multiSelect?: boolean;
    selectedAccounts?: string[];
    onMultiAccountSelect?: (accountIds: string[]) => void;
}
export declare const AWSAccountSelector: React.FC<AWSAccountSelectorProps>;
export default AWSAccountSelector;
