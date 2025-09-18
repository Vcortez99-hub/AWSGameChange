import React from 'react';
import {
  Card,
  CardContent,
  Typography,
  Box,
  IconButton,
  Tooltip,
  Chip,
  LinearProgress,
} from '@mui/material';
import {
  TrendingUp,
  TrendingDown,
  TrendingFlat,
  Info,
  Warning,
  CheckCircle,
  Error,
} from '@mui/icons-material';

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

export const MetricCard: React.FC<MetricCardProps> = ({
  title,
  value,
  subtitle,
  icon,
  trend,
  status,
  progress,
  color,
  backgroundColor,
  onClick,
  tooltip,
  loading = false,
  compact = false,
}) => {
  const getTrendIcon = () => {
    if (!trend) return null;
    
    switch (trend.direction) {
      case 'up':
        return <TrendingUp sx={{ color: '#4caf50', fontSize: 16 }} />;
      case 'down':
        return <TrendingDown sx={{ color: '#f44336', fontSize: 16 }} />;
      case 'flat':
        return <TrendingFlat sx={{ color: '#757575', fontSize: 16 }} />;
      default:
        return null;
    }
  };

  const getTrendColor = () => {
    if (!trend) return 'text.secondary';
    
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
        return <CheckCircle sx={{ color: '#4caf50', fontSize: 16 }} />;
      case 'warning':
        return <Warning sx={{ color: '#ff9800', fontSize: 16 }} />;
      case 'error':
        return <Error sx={{ color: '#f44336', fontSize: 16 }} />;
      case 'info':
        return <Info sx={{ color: '#2196f3', fontSize: 16 }} />;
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

  const cardContent = (
    <CardContent sx={{ p: compact ? 2 : 3, '&:last-child': { pb: compact ? 2 : 3 } }}>
      <Box display="flex" justifyContent="space-between" alignItems="flex-start" mb={1}>
        <Box flex={1}>
          <Box display="flex" alignItems="center" gap={1} mb={0.5}>
            <Typography 
              variant={compact ? "body2" : "body1"} 
              color="text.secondary"
              fontWeight="500"
            >
              {title}
            </Typography>
            {tooltip && (
              <Tooltip title={tooltip}>
                <IconButton size="small" sx={{ p: 0.25 }}>
                  <Info sx={{ fontSize: 14 }} />
                </IconButton>
              </Tooltip>
            )}
            {status && getStatusIcon()}
          </Box>
          
          <Typography 
            variant={compact ? "h6" : "h4"} 
            fontWeight="bold"
            color={color || getStatusColor()}
            sx={{ mb: 0.5 }}
          >
            {loading ? '...' : value}
          </Typography>
          
          {subtitle && (
            <Typography variant="caption" color="text.secondary">
              {subtitle}
            </Typography>
          )}
        </Box>
        
        {icon && (
          <Box 
            sx={{ 
              color: color || 'primary.main',
              opacity: 0.7,
              ml: 1,
            }}
          >
            {icon}
          </Box>
        )}
      </Box>

      {/* Trend Information */}
      {trend && (
        <Box display="flex" alignItems="center" gap={0.5} mt={1}>
          {getTrendIcon()}
          <Typography 
            variant="caption" 
            color={getTrendColor()}
            fontWeight="500"
          >
            {trend.value}
          </Typography>
          {trend.label && (
            <Typography variant="caption" color="text.secondary">
              {trend.label}
            </Typography>
          )}
        </Box>
      )}

      {/* Progress Bar */}
      {progress && (
        <Box mt={2}>
          <Box display="flex" justifyContent="space-between" alignItems="center" mb={0.5}>
            {progress.label && (
              <Typography variant="caption" color="text.secondary">
                {progress.label}
              </Typography>
            )}
            <Typography variant="caption" color="text.secondary">
              {progress.value}{progress.max ? `/${progress.max}` : '%'}
            </Typography>
          </Box>
          <LinearProgress
            variant="determinate"
            value={progress.max ? (progress.value / progress.max) * 100 : progress.value}
            sx={{
              height: 6,
              borderRadius: 3,
              backgroundColor: 'rgba(0,0,0,0.1)',
              '& .MuiLinearProgress-bar': {
                borderRadius: 3,
                backgroundColor: color || 'primary.main',
              },
            }}
          />
        </Box>
      )}
    </CardContent>
  );

  return (
    <Card
      sx={{
        height: '100%',
        cursor: onClick ? 'pointer' : 'default',
        transition: 'all 0.2s ease-in-out',
        backgroundColor: backgroundColor || 'background.paper',
        '&:hover': onClick ? {
          transform: 'translateY(-2px)',
          boxShadow: 3,
        } : {},
      }}
      onClick={onClick}
    >
      {cardContent}
    </Card>
  );
};

// Specialized metric card variants
export const ScoreCard: React.FC<Omit<MetricCardProps, 'progress'> & {
  score: number;
  maxScore?: number;
  showProgress?: boolean;
}> = ({ 
  score, 
  maxScore = 100, 
  showProgress = true, 
  ...props 
}) => {
  const percentage = (score / maxScore) * 100;
  const getScoreColor = () => {
    if (percentage >= 80) return '#4caf50';
    if (percentage >= 60) return '#ff9800';
    return '#f44336';
  };

  return (
    <MetricCard
      {...props}
      value={score}
      color={getScoreColor()}
      progress={showProgress ? {
        value: percentage,
        label: `${score}/${maxScore}`,
      } : undefined}
    />
  );
};

export const CountCard: React.FC<Omit<MetricCardProps, 'value'> & {
  count: number;
  total?: number;
  unit?: string;
}> = ({ 
  count, 
  total, 
  unit = 'items',
  ...props 
}) => {
  return (
    <MetricCard
      {...props}
      value={count.toLocaleString()}
      subtitle={total ? `of ${total.toLocaleString()} ${unit}` : unit}
      progress={total ? {
        value: count,
        max: total,
        label: `${count}/${total}`,
      } : undefined}
    />
  );
};

export const CurrencyCard: React.FC<Omit<MetricCardProps, 'value'> & {
  amount: number;
  currency?: string;
  precision?: number;
}> = ({ 
  amount, 
  currency = 'USD',
  precision = 2,
  ...props 
}) => {
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency,
      minimumFractionDigits: precision,
      maximumFractionDigits: precision,
    }).format(value);
  };

  return (
    <MetricCard
      {...props}
      value={formatCurrency(amount)}
    />
  );
};

export const PercentageCard: React.FC<Omit<MetricCardProps, 'value' | 'progress'> & {
  percentage: number;
  showProgress?: boolean;
}> = ({ 
  percentage, 
  showProgress = true,
  ...props 
}) => {
  const getPercentageColor = () => {
    if (percentage >= 80) return '#4caf50';
    if (percentage >= 60) return '#ff9800';
    return '#f44336';
  };

  return (
    <MetricCard
      {...props}
      value={`${percentage.toFixed(1)}%`}
      color={getPercentageColor()}
      progress={showProgress ? {
        value: percentage,
        label: `${percentage.toFixed(1)}%`,
      } : undefined}
    />
  );
};