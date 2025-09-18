"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.MetricCard = void 0;
const react_1 = __importDefault(require("react"));
const material_1 = require("@mui/material");
const icons_material_1 = require("@mui/icons-material");
const framer_motion_1 = require("framer-motion");
const MetricCard = ({ title, value, trend, trendValue, icon, color = 'primary', subtitle, onClick, }) => {
    const theme = (0, material_1.useTheme)();
    const getTrendIcon = () => {
        switch (trend) {
            case 'increasing':
                return <icons_material_1.TrendingUp fontSize="small"/>;
            case 'decreasing':
                return <icons_material_1.TrendingDown fontSize="small"/>;
            case 'stable':
                return <icons_material_1.TrendingFlat fontSize="small"/>;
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
    return (<framer_motion_1.motion.div whileHover={{ scale: onClick ? 1.02 : 1 }} transition={{ duration: 0.2 }}>
      <material_1.Card sx={{
            cursor: onClick ? 'pointer' : 'default',
            height: '100%',
            background: `linear-gradient(135deg, ${theme.palette[color].main}15, ${theme.palette[color].main}05)`,
            border: `1px solid ${theme.palette[color].main}20`,
            '&:hover': onClick ? {
                boxShadow: theme.shadows[4],
                borderColor: theme.palette[color].main,
            } : {},
        }} onClick={onClick}>
        <material_1.CardContent>
          <material_1.Box display="flex" justifyContent="space-between" alignItems="flex-start" mb={2}>
            <material_1.Typography variant="subtitle2" color="text.secondary" sx={{ fontWeight: 500 }}>
              {title}
            </material_1.Typography>
            {icon && (<material_1.Box sx={{
                color: theme.palette[color].main,
                backgroundColor: `${theme.palette[color].main}15`,
                borderRadius: '50%',
                p: 1,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
            }}>
                {icon}
              </material_1.Box>)}
          </material_1.Box>

          <material_1.Typography variant="h4" component="div" sx={{
            fontWeight: 'bold',
            color: theme.palette[color].main,
            mb: 1,
        }}>
            {value}
          </material_1.Typography>

          {subtitle && (<material_1.Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
              {subtitle}
            </material_1.Typography>)}

          {trend && (<material_1.Box display="flex" alignItems="center" gap={0.5}>
              <material_1.Chip icon={getTrendIcon()} label={trendValue || trend} size="small" color={getTrendColor()} variant="outlined" sx={{
                height: 24,
                fontSize: '0.75rem',
                '& .MuiChip-icon': {
                    fontSize: '0.875rem',
                },
            }}/>
            </material_1.Box>)}
        </material_1.CardContent>
      </material_1.Card>
    </framer_motion_1.motion.div>);
};
exports.MetricCard = MetricCard;
//# sourceMappingURL=MetricCard.js.map