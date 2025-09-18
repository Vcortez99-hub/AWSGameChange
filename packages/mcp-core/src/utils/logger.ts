import winston from 'winston';
import path from 'path';

// Create logs directory if it doesn't exist
const logsDir = path.join(process.cwd(), 'logs');

const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || 'info',
  format: winston.format.combine(
    winston.format.timestamp({
      format: 'YYYY-MM-DD HH:mm:ss'
    }),
    winston.format.errors({ stack: true }),
    winston.format.json()
  ),
  defaultMeta: { service: 'mcp-aws-assessment' },
  transports: [
    // Write all logs with importance level of `error` or less to `error.log`
    new winston.transports.File({ 
      filename: path.join(logsDir, 'error.log'), 
      level: 'error',
      maxsize: 5242880, // 5MB
      maxFiles: 5,
    }),
    // Write all logs with importance level of `info` or less to `combined.log`
    new winston.transports.File({ 
      filename: path.join(logsDir, 'combined.log'),
      maxsize: 5242880, // 5MB
      maxFiles: 5,
    }),
  ],
});

// If we're not in production then log to the `console` with the format:
// `${info.level}: ${info.message} JSON.stringify({ ...rest }) `
if (process.env.NODE_ENV !== 'production') {
  logger.add(new winston.transports.Console({
    format: winston.format.combine(
      winston.format.colorize(),
      winston.format.simple()
    )
  }));
}

// Create a stream object with a 'write' function that will be used by `morgan`
export const logStream = {
  write: (message: string) => {
    logger.info(message.trim());
  },
};

export { logger };

// Helper functions for structured logging
export const logAWSOperation = (operation: string, accountId: string, region?: string, metadata?: any) => {
  logger.info('AWS Operation', {
    operation,
    accountId,
    region,
    ...metadata,
  });
};

export const logAssessmentProgress = (assessmentId: string, stage: string, progress: number, metadata?: any) => {
  logger.info('Assessment Progress', {
    assessmentId,
    stage,
    progress,
    ...metadata,
  });
};

export const logSecurityFinding = (severity: string, finding: string, resource: string, metadata?: any) => {
  logger.warn('Security Finding', {
    severity,
    finding,
    resource,
    ...metadata,
  });
};

export const logCostOptimization = (accountId: string, service: string, potentialSavings: number, recommendation: string) => {
  logger.info('Cost Optimization', {
    accountId,
    service,
    potentialSavings,
    recommendation,
  });
};

export const logPerformanceIssue = (resource: string, metric: string, value: number, threshold: number, recommendation: string) => {
  logger.warn('Performance Issue', {
    resource,
    metric,
    value,
    threshold,
    recommendation,
  });
};

export const logError = (error: Error, context?: any) => {
  logger.error('Application Error', {
    message: error.message,
    stack: error.stack,
    ...context,
  });
};