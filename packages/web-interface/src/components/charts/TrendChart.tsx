import React from 'react';
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  ReferenceLine,
} from 'recharts';
import { Box, Typography, useTheme } from '@mui/material';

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

export const TrendChart: React.FC<TrendChartProps> = ({
  data,
  type = 'line',
  height = 300,
  title,
  xAxisKey,
  yAxisKeys,
  showGrid = true,
  showLegend = true,
  showTooltip = true,
  xAxisLabel,
  yAxisLabel,
  yAxisDomain,
  referenceLines = [],
  formatTooltip,
  formatXAxisLabel,
  formatYAxisLabel,
  smooth = true,
  stacked = false,
  gradient = false,
}) => {
  const theme = useTheme();

  const defaultColors = [
    theme.palette.primary.main,
    theme.palette.secondary.main,
    theme.palette.error.main,
    theme.palette.warning.main,
    theme.palette.info.main,
    theme.palette.success.main,
  ];

  // Ensure colors are assigned if not provided
  const processedYAxisKeys = yAxisKeys.map((key, index) => ({
    ...key,
    color: key.color || defaultColors[index % defaultColors.length],
  }));

  const renderChart = () => {
    const commonProps = {
      data,
      margin: { top: 5, right: 30, left: 20, bottom: 5 },
    };

    const xAxisProps = {
      dataKey: xAxisKey,
      tick: { fontSize: 12 },
      tickFormatter: formatXAxisLabel,
      label: xAxisLabel ? { value: xAxisLabel, position: 'insideBottom', offset: -10 } : undefined,
    };

    const yAxisProps = {
      tick: { fontSize: 12 },
      tickFormatter: formatYAxisLabel,
      domain: yAxisDomain,
      label: yAxisLabel ? { value: yAxisLabel, angle: -90, position: 'insideLeft' } : undefined,
    };

    const tooltipProps = showTooltip ? {
      formatter: formatTooltip,
      labelStyle: { color: theme.palette.text.primary },
      contentStyle: {
        backgroundColor: theme.palette.background.paper,
        border: `1px solid ${theme.palette.divider}`,
        borderRadius: theme.shape.borderRadius,
      },
    } : undefined;

    switch (type) {
      case 'area':
        return (
          <AreaChart {...commonProps}>
            {showGrid && <CartesianGrid strokeDasharray="3 3" stroke={theme.palette.divider} />}
            <XAxis {...xAxisProps} />
            <YAxis {...yAxisProps} />
            {showTooltip && <Tooltip {...tooltipProps} />}
            {showLegend && <Legend />}
            
            {referenceLines.map((refLine, index) => (
              <ReferenceLine
                key={index}
                y={refLine.value}
                stroke={refLine.color || theme.palette.text.secondary}
                strokeDasharray={refLine.strokeDasharray || "5 5"}
                label={refLine.label}
              />
            ))}
            
            {processedYAxisKeys.map((yKey, index) => (
              <Area
                key={yKey.key}
                type={smooth ? "monotone" : "linear"}
                dataKey={yKey.key}
                name={yKey.name}
                stroke={yKey.color}
                fill={gradient ? `url(#gradient-${index})` : yKey.color}
                fillOpacity={yKey.fillOpacity || 0.3}
                strokeWidth={yKey.strokeWidth || 2}
                stackId={stacked ? "1" : undefined}
              />
            ))}
            
            {gradient && (
              <defs>
                {processedYAxisKeys.map((yKey, index) => (
                  <linearGradient key={index} id={`gradient-${index}`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={yKey.color} stopOpacity={0.8} />
                    <stop offset="95%" stopColor={yKey.color} stopOpacity={0.1} />
                  </linearGradient>
                ))}
              </defs>
            )}
          </AreaChart>
        );

      case 'bar':
        return (
          <BarChart {...commonProps}>
            {showGrid && <CartesianGrid strokeDasharray="3 3" stroke={theme.palette.divider} />}
            <XAxis {...xAxisProps} />
            <YAxis {...yAxisProps} />
            {showTooltip && <Tooltip {...tooltipProps} />}
            {showLegend && <Legend />}
            
            {referenceLines.map((refLine, index) => (
              <ReferenceLine
                key={index}
                y={refLine.value}
                stroke={refLine.color || theme.palette.text.secondary}
                strokeDasharray={refLine.strokeDasharray || "5 5"}
                label={refLine.label}
              />
            ))}
            
            {processedYAxisKeys.map((yKey) => (
              <Bar
                key={yKey.key}
                dataKey={yKey.key}
                name={yKey.name}
                fill={yKey.color}
                stackId={stacked ? "1" : undefined}
              />
            ))}
          </BarChart>
        );

      case 'line':
      default:
        return (
          <LineChart {...commonProps}>
            {showGrid && <CartesianGrid strokeDasharray="3 3" stroke={theme.palette.divider} />}
            <XAxis {...xAxisProps} />
            <YAxis {...yAxisProps} />
            {showTooltip && <Tooltip {...tooltipProps} />}
            {showLegend && <Legend />}
            
            {referenceLines.map((refLine, index) => (
              <ReferenceLine
                key={index}
                y={refLine.value}
                stroke={refLine.color || theme.palette.text.secondary}
                strokeDasharray={refLine.strokeDasharray || "5 5"}
                label={refLine.label}
              />
            ))}
            
            {processedYAxisKeys.map((yKey) => (
              <Line
                key={yKey.key}
                type={smooth ? "monotone" : "linear"}
                dataKey={yKey.key}
                name={yKey.name}
                stroke={yKey.color}
                strokeWidth={yKey.strokeWidth || 2}
                dot={{ fill: yKey.color, strokeWidth: 2, r: 4 }}
                activeDot={{ r: 6, stroke: yKey.color, strokeWidth: 2 }}
              />
            ))}
          </LineChart>
        );
    }
  };

  return (
    <Box>
      {title && (
        <Typography variant="h6" gutterBottom fontWeight="600">
          {title}
        </Typography>
      )}
      <ResponsiveContainer width="100%" height={height}>
        {renderChart()}
      </ResponsiveContainer>
    </Box>
  );
};

// Specialized chart components
export const SecurityTrendChart: React.FC<{
  data: any[];
  height?: number;
  title?: string;
}> = ({ data, height = 300, title = "Security Score Trend" }) => {
  return (
    <TrendChart
      data={data}
      type="line"
      height={height}
      title={title}
      xAxisKey="date"
      yAxisKeys={[
        { key: 'securityScore', name: 'Security Score', color: '#f44336' },
      ]}
      yAxisDomain={[0, 100]}
      formatTooltip={(value, name) => [`${value}%`, name]}
      formatXAxisLabel={(value) => new Date(value).toLocaleDateString()}
      referenceLines={[
        { value: 80, color: '#4caf50', label: 'Target' },
        { value: 60, color: '#ff9800', label: 'Warning' },
      ]}
    />
  );
};

export const CostTrendChart: React.FC<{
  data: any[];
  height?: number;
  title?: string;
}> = ({ data, height = 300, title = "Cost Trend" }) => {
  return (
    <TrendChart
      data={data}
      type="area"
      height={height}
      title={title}
      xAxisKey="date"
      yAxisKeys={[
        { key: 'cost', name: 'Monthly Cost', color: '#ff9800', fillOpacity: 0.3 },
        { key: 'forecast', name: 'Forecast', color: '#2196f3', fillOpacity: 0.1 },
      ]}
      formatTooltip={(value, name) => [`$${value.toLocaleString()}`, name]}
      formatXAxisLabel={(value) => new Date(value).toLocaleDateString()}
      formatYAxisLabel={(value) => `$${value.toLocaleString()}`}
      gradient
    />
  );
};

export const FindingsTrendChart: React.FC<{
  data: any[];
  height?: number;
  title?: string;
}> = ({ data, height = 300, title = "Findings Trend" }) => {
  return (
    <TrendChart
      data={data}
      type="bar"
      height={height}
      title={title}
      xAxisKey="date"
      yAxisKeys={[
        { key: 'critical', name: 'Critical', color: '#f44336' },
        { key: 'high', name: 'High', color: '#ff9800' },
        { key: 'medium', name: 'Medium', color: '#2196f3' },
        { key: 'low', name: 'Low', color: '#4caf50' },
      ]}
      formatXAxisLabel={(value) => new Date(value).toLocaleDateString()}
      stacked
    />
  );
};

export const PerformanceTrendChart: React.FC<{
  data: any[];
  height?: number;
  title?: string;
}> = ({ data, height = 300, title = "Performance Metrics" }) => {
  return (
    <TrendChart
      data={data}
      type="line"
      height={height}
      title={title}
      xAxisKey="time"
      yAxisKeys={[
        { key: 'cpuUtilization', name: 'CPU %', color: '#f44336' },
        { key: 'memoryUtilization', name: 'Memory %', color: '#ff9800' },
        { key: 'networkIn', name: 'Network In', color: '#2196f3' },
        { key: 'networkOut', name: 'Network Out', color: '#4caf50' },
      ]}
      yAxisDomain={[0, 100]}
      formatTooltip={(value, name) => {
        if (name.includes('Network')) {
          return [`${(value / 1024 / 1024).toFixed(2)} MB/s`, name];
        }
        return [`${value}%`, name];
      }}
      formatXAxisLabel={(value) => new Date(value).toLocaleTimeString()}
      referenceLines={[
        { value: 80, color: '#ff9800', label: 'High Usage' },
      ]}
    />
  );
};