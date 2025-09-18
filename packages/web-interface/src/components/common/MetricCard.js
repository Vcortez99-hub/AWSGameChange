"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.PercentageCard = exports.CurrencyCard = exports.CountCard = exports.ScoreCard = exports.MetricCard = void 0;
const react_1 = __importDefault(require("react"));
const material_1 = require("@mui/material");
const icons_material_1 = require("@mui/icons-material");
const MetricCard = ({ title, value, subtitle, icon, trend, status, progress, color, backgroundColor, onClick, tooltip, loading = false, compact = false, }) => {
    const getTrendIcon = () => {
        if (!trend)
            return null;
        switch (trend.direction) {
            case 'up':
                return <icons_material_1.TrendingUp sx={{ color: '#4caf50', fontSize: 16 }}/>;
            case 'down':
                return <icons_material_1.TrendingDown sx={{ color: '#f44336', fontSize: 16 }}/>;
            case 'flat':
                return <icons_material_1.TrendingFlat sx={{ color: '#757575', fontSize: 16 }}/>;
            default:
                return null;
        }
    };
    const getTrendColor = () => {
        if (!trend)
            return 'text.secondary';
        switch (trend.direction) {
            case 'up':
                return '#4caf50';
            case 'down':
                return '#f44336';
            case 'flat':
                return '#757575';
            default:
                return 'text.secondary';
        }
    };
    const getStatusIcon = () => {
        switch (status) {
            case 'success':
                return <icons_material_1.CheckCircle sx={{ color: '#4caf50', fontSize: 16 }}/>;
            case 'warning':
                return <icons_material_1.Warning sx={{ color: '#ff9800', fontSize: 16 }}/>;
            case 'error':
                return <icons_material_1.Error sx={{ color: '#f44336', fontSize: 16 }}/>;
            case 'info':
                return <icons_material_1.Info sx={{ color: '#2196f3', fontSize: 16 }}/>;
            default:
                return null;
        }
    };
    const getStatusColor = () => {
        switch (status) {
            case 'success':
                return '#4caf50';
            case 'warning':
                return '#ff9800';
            case 'error':
                return '#f44336';
            case 'info':
                return '#2196f3';
            default:
                return 'text.primary';
        }
    };
    const cardContent = (<material_1.CardContent sx={{ p: compact ? 2 : 3, '&:last-child': { pb: compact ? 2 : 3 } }}>
      <material_1.Box display="flex" justifyContent="space-between" alignItems="flex-start" mb={1}>
        <material_1.Box flex={1}>
          <material_1.Box display="flex" alignItems="center" gap={1} mb={0.5}>
            <material_1.Typography variant={compact ? "body2" : "body1"} color="text.secondary" fontWeight="500">
              {title}
            </material_1.Typography>
            {tooltip && (<material_1.Tooltip title={tooltip}>
                <material_1.IconButton size="small" sx={{ p: 0.25 }}>
                  <icons_material_1.Info sx={{ fontSize: 14 }}/>
                </material_1.IconButton>
              </material_1.Tooltip>)}
            {status && getStatusIcon()}
          </material_1.Box>
          
          <material_1.Typography variant={compact ? "h6" : "h4"} fontWeight="bold" color={color || getStatusColor()} sx={{ mb: 0.5 }}>
            {loading ? '...' : value}
          </material_1.Typography>
          
          {subtitle && (<material_1.Typography variant="caption" color="text.secondary">
              {subtitle}
            </material_1.Typography>)}
        </material_1.Box>
        
        {icon && (<material_1.Box sx={{
                color: color || 'primary.main',
                opacity: 0.7,
                ml: 1,
            }}>
            {icon}
          </material_1.Box>)}
      </material_1.Box>

      {/* Trend Information */}
      {trend && (<material_1.Box display="flex" alignItems="center" gap={0.5} mt={1}>
          {getTrendIcon()}
          <material_1.Typography variant="caption" color={getTrendColor()} fontWeight="500">
            {trend.value}
          </material_1.Typography>
          {trend.label && (<material_1.Typography variant="caption" color="text.secondary">
              {trend.label}
            </material_1.Typography>)}
        </material_1.Box>)}

      {/* Progress Bar */}
      {progress && (<material_1.Box mt={2}>
          <material_1.Box display="flex" justifyContent="space-between" alignItems="center" mb={0.5}>
            {progress.label && (<material_1.Typography variant="caption" color="text.secondary">
                {progress.label}
              </material_1.Typography>)}
            <material_1.Typography variant="caption" color="text.secondary">
              {progress.value}{progress.max ? `/${progress.max}` : '%'}
            </material_1.Typography>
          </material_1.Box>
          <material_1.LinearProgress variant="determinate" value={progress.max ? (progress.value / progress.max) * 100 : progress.value} sx={{
                height: 6,
                borderRadius: 3,
                backgroundColor: 'rgba(0,0,0,0.1)',
                '& .MuiLinearProgress-bar': {
                    borderRadius: 3,
                    backgroundColor: color || 'primary.main',
                },
            }}/>
        </material_1.Box>)}
    </material_1.CardContent>);
    return (<material_1.Card sx={{
            height: '100%',
            cursor: onClick ? 'pointer' : 'default',
            transition: 'all 0.2s ease-in-out',
            backgroundColor: backgroundColor || 'background.paper',
            '&:hover': onClick ? {
                transform: 'translateY(-2px)',
                boxShadow: 3,
            } : {},
        }} onClick={onClick}>
      {cardContent}
    </material_1.Card>);
};
exports.MetricCard = MetricCard;
// Specialized metric card variants
const ScoreCard = ({ score, maxScore = 100, showProgress = true, ...props }) => {
    const percentage = (score / maxScore) * 100;
    const getScoreColor = () => {
        if (percentage >= 80)
            return '#4caf50';
        if (percentage >= 60)
            return '#ff9800';
        return '#f44336';
    };
    return (<exports.MetricCard {...props} value={score} color={getScoreColor()} progress={showProgress ? {
            value: percentage,
            label: `${score}/${maxScore}`,
        } : undefined}/>);
};
exports.ScoreCard = ScoreCard;
const CountCard = ({ count, total, unit = 'items', ...props }) => {
    return (<exports.MetricCard {...props} value={count.toLocaleString()} subtitle={total ? `of ${total.toLocaleString()} ${unit}` : unit} progress={total ? {
            value: count,
            max: total,
            label: `${count}/${total}`,
        } : undefined}/>);
};
exports.CountCard = CountCard;
const CurrencyCard = ({ amount, currency = 'USD', precision = 2, ...props }) => {
    const formatCurrency = (value) => {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency,
            minimumFractionDigits: precision,
            maximumFractionDigits: precision,
        }).format(value);
    };
    return (<exports.MetricCard {...props} value={formatCurrency(amount)}/>);
};
exports.CurrencyCard = CurrencyCard;
const PercentageCard = ({ percentage, showProgress = true, ...props }) => {
    const getPercentageColor = () => {
        if (percentage >= 80)
            return '#4caf50';
        if (percentage >= 60)
            return '#ff9800';
        return '#f44336';
    };
    return (<exports.MetricCard {...props} value={`${percentage.toFixed(1)}%`} color={getPercentageColor()} progress={showProgress ? {
            value: percentage,
            label: `${percentage.toFixed(1)}%`,
        } : undefined}/>);
};
exports.PercentageCard = PercentageCard;
//# sourceMappingURL=MetricCard.js.map