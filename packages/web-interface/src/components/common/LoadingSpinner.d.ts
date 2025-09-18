import React from 'react';
interface LoadingSpinnerProps {
    size?: 'small' | 'medium' | 'large';
    color?: 'primary' | 'secondary' | 'white';
    text?: string;
    className?: string;
}
declare const LoadingSpinner: React.FC<LoadingSpinnerProps>;
export default LoadingSpinner;
