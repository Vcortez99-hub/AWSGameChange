import React from 'react';
export interface MetricCardProps {
    title: string;
    value: string | number;
    subtitle?: string;
    icon?: React.ReactNode;
    trend?: {
        direction: 'up' | 'down' | 'flat';
        value: string | number;
        label?: string;
    };
    status?: 'success' | 'warning' | 'error' | 'info';
    progress?: {
        value: number;
        max?: number;
        label?: string;
    };
    color?: string;
    backgroundColor?: string;
    onClick?: () => void;
    tooltip?: string;
    loading?: boolean;
    compact?: boolean;
}
export declare const MetricCard: React.FC<MetricCardProps>;
export declare const ScoreCard: React.FC<Omit<MetricCardProps, 'progress'> & {
    score: number;
    maxScore?: number;
    showProgress?: boolean;
}>;
export declare const CountCard: React.FC<Omit<MetricCardProps, 'value'> & {
    count: number;
    total?: number;
    unit?: string;
}>;
export declare const CurrencyCard: React.FC<Omit<MetricCardProps, 'value'> & {
    amount: number;
    currency?: string;
    precision?: number;
}>;
export declare const PercentageCard: React.FC<Omit<MetricCardProps, 'value' | 'progress'> & {
    percentage: number;
    showProgress?: boolean;
}>;
