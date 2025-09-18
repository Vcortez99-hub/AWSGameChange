import React from 'react';
import {
  Card,
  CardContent,
  Typography,
  Box,
  Chip,
  useTheme,
} from '@mui/material';
import {
  TrendingUp,
  TrendingDown,
  TrendingFlat,
} from '@mui/icons-material';
import { motion } from 'framer-motion';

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

export const MetricCard: React.FC<MetricCardProps> = ({
  title,
  value,
  trend,
  trendValue,
  icon,
  color = 'primary',
  subtitle,
  onClick,
}) => {
  const theme = useTheme();

  const getTrendIcon = () => {
    switch (trend) {
      case 'increasing':
        return <TrendingUp fontSize="small" />;
      case 'decreasing':
        return <TrendingDown fontSize="small" />;
      case 'stable':
        return <TrendingFlat fontSize="small" />;
      default:
        return null;
    }
  };

  const getTrendColor = () => {
    switch (trend) {
      case 'increasing':
        return 'error';
      case 'decreasing':
        return 'success';
      case 'stable':
        return 'info';
      default:
        return 'default';
    }
  };

  return (
    <motion.div
      whileHover={{ scale: onClick ? 1.02 : 1 }}
      transition={{ duration: 0.2 }}
    >
      <Card
        sx={{
          cursor: onClick ? 'pointer' : 'default',
          height: '100%',
          background: `linear-gradient(135deg, ${theme.palette[color].main}15, ${theme.palette[color].main}05)`,
          border: `1px solid ${theme.palette[color].main}20`,
          '&:hover': onClick ? {
            boxShadow: theme.shadows[4],
            borderColor: theme.palette[color].main,
          } : {},
        }}
        onClick={onClick}
      >
        <CardContent>
          <Box display="flex" justifyContent="space-between" alignItems="flex-start" mb={2}>
            <Typography
              variant="subtitle2"
              color="text.secondary"
              sx={{ fontWeight: 500 }}
            >
              {title}
            </Typography>
            {icon && (
              <Box
                sx={{
                  color: theme.palette[color].main,
                  backgroundColor: `${theme.palette[color].main}15`,
                  borderRadius: '50%',
                  p: 1,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                {icon}
              </Box>
            )}
          </Box>

          <Typography
            variant="h4"
            component="div"
            sx={{
              fontWeight: 'bold',
              color: theme.palette[color].main,
              mb: 1,
            }}
          >
            {value}
          </Typography>

          {subtitle && (
            <Typography
              variant="body2"
              color="text.secondary"
              sx={{ mb: 1 }}
            >
              {subtitle}
            </Typography>
          )}

          {trend && (
            <Box display="flex" alignItems="center" gap={0.5}>
              <Chip
                icon={getTrendIcon()}
                label={trendValue || trend}
                size="small"
                color={getTrendColor() as any}
                variant="outlined"
                sx={{
                  height: 24,
                  fontSize: '0.75rem',
                  '& .MuiChip-icon': {
                    fontSize: '0.875rem',
                  },
                }}
              />
            </Box>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
};