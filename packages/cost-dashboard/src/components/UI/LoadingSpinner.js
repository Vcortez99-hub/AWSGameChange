"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.LoadingSpinner = void 0;
const react_1 = __importDefault(require("react"));
const material_1 = require("@mui/material");
const LoadingSpinner = ({ message = 'Carregando...', size = 40 }) => {
    return (<material_1.Box display="flex" flexDirection="column" alignItems="center" justifyContent="center" minHeight="200px" gap={2}>
      <material_1.CircularProgress size={size}/>
      <material_1.Typography variant="body2" color="text.secondary">
        {message}
      </material_1.Typography>
    </material_1.Box>);
};
exports.LoadingSpinner = LoadingSpinner;
exports.default = exports.LoadingSpinner;
//# sourceMappingURL=LoadingSpinner.js.map