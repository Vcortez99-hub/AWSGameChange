import React from 'react';
interface SidebarProps {
    collapsed: boolean;
    width: number;
    onToggle: () => void;
    onResize: (width: number) => void;
}
declare const Sidebar: React.FC<SidebarProps>;
export default Sidebar;
