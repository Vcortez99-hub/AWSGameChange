"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.PerformanceTrendChart = exports.FindingsTrendChart = exports.CostTrendChart = exports.SecurityTrendChart = exports.TrendChart = void 0;
const react_1 = __importDefault(require("react"));
const recharts_1 = require("recharts");
const material_1 = require("@mui/material");
const TrendChart = ({ data, type = 'line', height = 300, title, xAxisKey, yAxisKeys, showGrid = true, showLegend = true, showTooltip = true, xAxisLabel, yAxisLabel, yAxisDomain, referenceLines = [], formatTooltip, formatXAxisLabel, formatYAxisLabel, smooth = true, stacked = false, gradient = false, }) => {
    const theme = (0, material_1.useTheme)();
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
                return (<recharts_1.AreaChart {...commonProps}>
            {showGrid && <recharts_1.CartesianGrid strokeDasharray="3 3" stroke={theme.palette.divider}/>}
            <recharts_1.XAxis {...xAxisProps}/>
            <recharts_1.YAxis {...yAxisProps}/>
            {showTooltip && <recharts_1.Tooltip {...tooltipProps}/>}
            {showLegend && <recharts_1.Legend />}
            
            {referenceLines.map((refLine, index) => (<recharts_1.ReferenceLine key={index} y={refLine.value} stroke={refLine.color || theme.palette.text.secondary} strokeDasharray={refLine.strokeDasharray || "5 5"} label={refLine.label}/>))}
            
            {processedYAxisKeys.map((yKey, index) => (<recharts_1.Area key={yKey.key} type={smooth ? "monotone" : "linear"} dataKey={yKey.key} name={yKey.name} stroke={yKey.color} fill={gradient ? `url(#gradient-${index})` : yKey.color} fillOpacity={yKey.fillOpacity || 0.3} strokeWidth={yKey.strokeWidth || 2} stackId={stacked ? "1" : undefined}/>))}
            
            {gradient && (<defs>
                {processedYAxisKeys.map((yKey, index) => (<linearGradient key={index} id={`gradient-${index}`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={yKey.color} stopOpacity={0.8}/>
                    <stop offset="95%" stopColor={yKey.color} stopOpacity={0.1}/>
                  </linearGradient>))}
              </defs>)}
          </recharts_1.AreaChart>);
            case 'bar':
                return (<recharts_1.BarChart {...commonProps}>
            {showGrid && <recharts_1.CartesianGrid strokeDasharray="3 3" stroke={theme.palette.divider}/>}
            <recharts_1.XAxis {...xAxisProps}/>
            <recharts_1.YAxis {...yAxisProps}/>
            {showTooltip && <recharts_1.Tooltip {...tooltipProps}/>}
            {showLegend && <recharts_1.Legend />}
            
            {referenceLines.map((refLine, index) => (<recharts_1.ReferenceLine key={index} y={refLine.value} stroke={refLine.color || theme.palette.text.secondary} strokeDasharray={refLine.strokeDasharray || "5 5"} label={refLine.label}/>))}
            
            {processedYAxisKeys.map((yKey) => (<recharts_1.Bar key={yKey.key} dataKey={yKey.key} name={yKey.name} fill={yKey.color} stackId={stacked ? "1" : undefined}/>))}
          </recharts_1.BarChart>);
            case 'line':
            default:
                return (<recharts_1.LineChart {...commonProps}>
            {showGrid && <recharts_1.CartesianGrid strokeDasharray="3 3" stroke={theme.palette.divider}/>}
            <recharts_1.XAxis {...xAxisProps}/>
            <recharts_1.YAxis {...yAxisProps}/>
            {showTooltip && <recharts_1.Tooltip {...tooltipProps}/>}
            {showLegend && <recharts_1.Legend />}
            
            {referenceLines.map((refLine, index) => (<recharts_1.ReferenceLine key={index} y={refLine.value} stroke={refLine.color || theme.palette.text.secondary} strokeDasharray={refLine.strokeDasharray || "5 5"} label={refLine.label}/>))}
            
            {processedYAxisKeys.map((yKey) => (<recharts_1.Line key={yKey.key} type={smooth ? "monotone" : "linear"} dataKey={yKey.key} name={yKey.name} stroke={yKey.color} strokeWidth={yKey.strokeWidth || 2} dot={{ fill: yKey.color, strokeWidth: 2, r: 4 }} activeDot={{ r: 6, stroke: yKey.color, strokeWidth: 2 }}/>))}
          </recharts_1.LineChart>);
        }
    };
    return (<material_1.Box>
      {title && (<material_1.Typography variant="h6" gutterBottom fontWeight="600">
          {title}
        </material_1.Typography>)}
      <recharts_1.ResponsiveContainer width="100%" height={height}>
        {renderChart()}
      </recharts_1.ResponsiveContainer>
    </material_1.Box>);
};
exports.TrendChart = TrendChart;
// Specialized chart components
const SecurityTrendChart = ({ data, height = 300, title = "Security Score Trend" }) => {
    return (<exports.TrendChart data={data} type="line" height={height} title={title} xAxisKey="date" yAxisKeys={[
            { key: 'securityScore', name: 'Security Score', color: '#f44336' },
        ]} yAxisDomain={[0, 100]} formatTooltip={(value, name) => [`${value}%`, name]} formatXAxisLabel={(value) => new Date(value).toLocaleDateString()} referenceLines={[
            { value: 80, color: '#4caf50', label: 'Target' },
            { value: 60, color: '#ff9800', label: 'Warning' },
        ]}/>);
};
exports.SecurityTrendChart = SecurityTrendChart;
const CostTrendChart = ({ data, height = 300, title = "Cost Trend" }) => {
    return (<exports.TrendChart data={data} type="area" height={height} title={title} xAxisKey="date" yAxisKeys={[
            { key: 'cost', name: 'Monthly Cost', color: '#ff9800', fillOpacity: 0.3 },
            { key: 'forecast', name: 'Forecast', color: '#2196f3', fillOpacity: 0.1 },
        ]} formatTooltip={(value, name) => [`$${value.toLocaleString()}`, name]} formatXAxisLabel={(value) => new Date(value).toLocaleDateString()} formatYAxisLabel={(value) => `$${value.toLocaleString()}`} gradient/>);
};
exports.CostTrendChart = CostTrendChart;
const FindingsTrendChart = ({ data, height = 300, title = "Findings Trend" }) => {
    return (<exports.TrendChart data={data} type="bar" height={height} title={title} xAxisKey="date" yAxisKeys={[
            { key: 'critical', name: 'Critical', color: '#f44336' },
            { key: 'high', name: 'High', color: '#ff9800' },
            { key: 'medium', name: 'Medium', color: '#2196f3' },
            { key: 'low', name: 'Low', color: '#4caf50' },
        ]} formatXAxisLabel={(value) => new Date(value).toLocaleDateString()} stacked/>);
};
exports.FindingsTrendChart = FindingsTrendChart;
const PerformanceTrendChart = ({ data, height = 300, title = "Performance Metrics" }) => {
    return (<exports.TrendChart data={data} type="line" height={height} title={title} xAxisKey="time" yAxisKeys={[
            { key: 'cpuUtilization', name: 'CPU %', color: '#f44336' },
            { key: 'memoryUtilization', name: 'Memory %', color: '#ff9800' },
            { key: 'networkIn', name: 'Network In', color: '#2196f3' },
            { key: 'networkOut', name: 'Network Out', color: '#4caf50' },
        ]} yAxisDomain={[0, 100]} formatTooltip={(value, name) => {
            if (name.includes('Network')) {
                return [`${(value / 1024 / 1024).toFixed(2)} MB/s`, name];
            }
            return [`${value}%`, name];
        }} formatXAxisLabel={(value) => new Date(value).toLocaleTimeString()} referenceLines={[
            { value: 80, color: '#ff9800', label: 'High Usage' },
        ]}/>);
};
exports.PerformanceTrendChart = PerformanceTrendChart;
//# sourceMappingURL=TrendChart.js.map