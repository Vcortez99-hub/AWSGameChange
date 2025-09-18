"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.logError = exports.logPerformanceIssue = exports.logCostOptimization = exports.logSecurityFinding = exports.logAssessmentProgress = exports.logAWSOperation = exports.logger = exports.logStream = void 0;
const winston_1 = __importDefault(require("winston"));
const path_1 = __importDefault(require("path"));
// Create logs directory if it doesn't exist
const logsDir = path_1.default.join(process.cwd(), 'logs');
const logger = winston_1.default.createLogger({
    level: process.env.LOG_LEVEL || 'info',
    format: winston_1.default.format.combine(winston_1.default.format.timestamp({
        format: 'YYYY-MM-DD HH:mm:ss'
    }), winston_1.default.format.errors({ stack: true }), winston_1.default.format.json()),
    defaultMeta: { service: 'mcp-aws-assessment' },
    transports: [
        // Write all logs with importance level of `error` or less to `error.log`
        new winston_1.default.transports.File({
            filename: path_1.default.join(logsDir, 'error.log'),
            level: 'error',
            maxsize: 5242880, // 5MB
            maxFiles: 5,
        }),
        // Write all logs with importance level of `info` or less to `combined.log`
        new winston_1.default.transports.File({
            filename: path_1.default.join(logsDir, 'combined.log'),
            maxsize: 5242880, // 5MB
            maxFiles: 5,
        }),
    ],
});
exports.logger = logger;
// If we're not in production then log to the `console` with the format:
// `${info.level}: ${info.message} JSON.stringify({ ...rest }) `
if (process.env.NODE_ENV !== 'production') {
    logger.add(new winston_1.default.transports.Console({
        format: winston_1.default.format.combine(winston_1.default.format.colorize(), winston_1.default.format.simple())
    }));
}
// Create a stream object with a 'write' function that will be used by `morgan`
exports.logStream = {
    write: (message) => {
        logger.info(message.trim());
    },
};
// Helper functions for structured logging
const logAWSOperation = (operation, accountId, region, metadata) => {
    logger.info('AWS Operation', {
        operation,
        accountId,
        region,
        ...metadata,
    });
};
exports.logAWSOperation = logAWSOperation;
const logAssessmentProgress = (assessmentId, stage, progress, metadata) => {
    logger.info('Assessment Progress', {
        assessmentId,
        stage,
        progress,
        ...metadata,
    });
};
exports.logAssessmentProgress = logAssessmentProgress;
const logSecurityFinding = (severity, finding, resource, metadata) => {
    logger.warn('Security Finding', {
        severity,
        finding,
        resource,
        ...metadata,
    });
};
exports.logSecurityFinding = logSecurityFinding;
const logCostOptimization = (accountId, service, potentialSavings, recommendation) => {
    logger.info('Cost Optimization', {
        accountId,
        service,
        potentialSavings,
        recommendation,
    });
};
exports.logCostOptimization = logCostOptimization;
const logPerformanceIssue = (resource, metric, value, threshold, recommendation) => {
    logger.warn('Performance Issue', {
        resource,
        metric,
        value,
        threshold,
        recommendation,
    });
};
exports.logPerformanceIssue = logPerformanceIssue;
const logError = (error, context) => {
    logger.error('Application Error', {
        message: error.message,
        stack: error.stack,
        ...context,
    });
};
exports.logError = logError;
//# sourceMappingURL=logger.js.map