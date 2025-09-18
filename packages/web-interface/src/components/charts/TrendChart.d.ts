import React from 'react';
export interface TrendChartProps {
    data: any[];
    type?: 'line' | 'area' | 'bar';
    height?: number;
    title?: string;
    xAxisKey: string;
    yAxisKeys: {
        key: string;
        name: string;
        color: string;
        strokeWidth?: number;
        fillOpacity?: number;
    }[];
    showGrid?: boolean;
    showLegend?: boolean;
    showTooltip?: boolean;
    xAxisLabel?: string;
    yAxisLabel?: string;
    yAxisDomain?: [number, number] | ['auto', 'auto'];
    referenceLines?: {
        value: number;
        color?: string;
        strokeDasharray?: string;
        label?: string;
    }[];
    formatTooltip?: (value: any, name: string, props: any) => [string, string];
    formatXAxisLabel?: (value: any) => string;
    formatYAxisLabel?: (value: any) => string;
    smooth?: boolean;
    stacked?: boolean;
    gradient?: boolean;
}
export declare const TrendChart: React.FC<TrendChartProps>;
export declare const SecurityTrendChart: React.FC<{
    data: any[];
    height?: number;
    title?: string;
}>;
export declare const CostTrendChart: React.FC<{
    data: any[];
    height?: number;
    title?: string;
}>;
export declare const FindingsTrendChart: React.FC<{
    data: any[];
    height?: number;
    title?: string;
}>;
export declare const PerformanceTrendChart: React.FC<{
    data: any[];
    height?: number;
    title?: string;
}>;
