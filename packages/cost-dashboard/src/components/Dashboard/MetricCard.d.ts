import React from 'react';
interface MetricCardProps {
    title: string;
    value: string;
    trend?: 'increasing' | 'decreasing' | 'stable';
    trendValue?: string;
    icon?: React.ReactNode;
    color?: 'primary' | 'secondary' | 'success' | 'error' | 'warning' | 'info';
    subtitle?: string;
    onClick?: () => void;
}
export declare const MetricCard: React.FC<MetricCardProps>;
export {};
