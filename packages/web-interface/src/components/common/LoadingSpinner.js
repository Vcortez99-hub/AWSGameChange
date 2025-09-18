"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const react_1 = __importDefault(require("react"));
const LoadingSpinner = ({ size = 'medium', color = 'primary', text, className = '', }) => {
    const sizeClasses = {
        small: 'w-4 h-4',
        medium: 'w-8 h-8',
        large: 'w-12 h-12',
    };
    const colorClasses = {
        primary: 'text-blue-600',
        secondary: 'text-gray-600',
        white: 'text-white',
    };
    return (<div className={`flex flex-col items-center justify-center ${className}`}>
      <div className={`animate-spin rounded-full border-2 border-solid border-current border-r-transparent ${sizeClasses[size]} ${colorClasses[color]}`} role="status" aria-label="Loading">
        <span className="sr-only">Loading...</span>
      </div>
      {text && (<p className={`mt-2 text-sm ${colorClasses[color]}`}>
          {text}
        </p>)}
    </div>);
};
exports.default = LoadingSpinner;
//# sourceMappingURL=LoadingSpinner.js.map