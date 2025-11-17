/**
 * Centralized Error Logging Service
 *
 * Provides structured error logging with support for production integrations
 * (Sentry, LogRocket, DataDog, CloudWatch, etc.)
 */

export type LogLevel = 'error' | 'warn' | 'info';

export interface LogEntry {
  level: LogLevel;
  message: string;
  error?: Error;
  context?: Record<string, any>;
  userId?: string;
  timestamp: Date;
  stack?: string;
}

class ErrorLogger {
  private logs: LogEntry[] = [];
  private maxLogs = 1000; // Keep last 1000 logs in memory

  /**
   * Log an error
   */
  error(message: string, error?: Error | unknown, context?: Record<string, any>, userId?: string): void {
    const entry: LogEntry = {
      level: 'error',
      message,
      error: error instanceof Error ? error : undefined,
      context,
      userId,
      timestamp: new Date(),
      stack: error instanceof Error ? error.stack : undefined,
    };

    this.addLog(entry);

    // Console logging for development
    if (process.env.NODE_ENV === 'development') {
      console.error(`[ERROR] ${message}`, {
        error: error instanceof Error ? error.message : error,
        context,
        userId,
        stack: entry.stack,
      });
    }

    // Production integrations (uncomment and configure as needed)
    // this.sendToSentry(entry);
    // this.sendToDataDog(entry);
    // this.sendToCloudWatch(entry);
  }

  /**
   * Log a warning
   */
  warn(message: string, context?: Record<string, any>, userId?: string): void {
    const entry: LogEntry = {
      level: 'warn',
      message,
      context,
      userId,
      timestamp: new Date(),
    };

    this.addLog(entry);

    if (process.env.NODE_ENV === 'development') {
      console.warn(`[WARN] ${message}`, { context, userId });
    }
  }

  /**
   * Log an info message
   */
  info(message: string, context?: Record<string, any>, userId?: string): void {
    const entry: LogEntry = {
      level: 'info',
      message,
      context,
      userId,
      timestamp: new Date(),
    };

    this.addLog(entry);

    if (process.env.NODE_ENV === 'development') {
      console.info(`[INFO] ${message}`, { context, userId });
    }
  }

  /**
   * Add log entry to in-memory store
   */
  private addLog(entry: LogEntry): void {
    this.logs.push(entry);

    // Keep only the last maxLogs entries
    if (this.logs.length > this.maxLogs) {
      this.logs = this.logs.slice(-this.maxLogs);
    }
  }

  /**
   * Get recent logs (useful for debugging)
   */
  getLogs(count: number = 100): LogEntry[] {
    return this.logs.slice(-count);
  }

  /**
   * Clear all logs
   */
  clearLogs(): void {
    this.logs = [];
  }

  // Production Integration Methods (implement as needed)

  /**
   * Send error to Sentry
   */
  private sendToSentry(entry: LogEntry): void {
    // if (typeof window !== 'undefined' && window.Sentry) {
    //   window.Sentry.captureException(entry.error || new Error(entry.message), {
    //     level: entry.level,
    //     extra: entry.context,
    //     user: entry.userId ? { id: entry.userId } : undefined,
    //   });
    // }
  }

  /**
   * Send log to DataDog
   */
  private sendToDataDog(entry: LogEntry): void {
    // Implementation depends on DataDog setup
  }

  /**
   * Send log to CloudWatch
   */
  private sendToCloudWatch(entry: LogEntry): void {
    // Implementation depends on AWS CloudWatch setup
  }
}

// Export singleton instance
export const errorLogger = new ErrorLogger();

/**
 * Helper function to safely extract error message
 */
export function getErrorMessage(error: unknown): string {
  if (error instanceof Error) return error.message;
  if (typeof error === 'string') return error;
  if (error && typeof error === 'object' && 'message' in error) {
    return String(error.message);
  }
  return 'Unknown error';
}

/**
 * Helper function to check if error is operational (expected) vs programming error
 */
export function isOperationalError(error: unknown): boolean {
  // Operational errors are expected errors (validation, not found, etc.)
  // Programming errors are bugs (null reference, type error, etc.)

  if (error instanceof Error) {
    const operationalNames = [
      'ValidationError',
      'NotFoundError',
      'UnauthorizedError',
      'ForbiddenError',
      'BadRequestError',
      'ConflictError',
      'RateLimitError',
    ];

    return operationalNames.includes(error.name);
  }

  return false;
}

/**
 * Custom error classes for better error handling
 */
export class ValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ValidationError';
  }
}

export class NotFoundError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'NotFoundError';
  }
}

export class UnauthorizedError extends Error {
  constructor(message: string = 'Unauthorized') {
    super(message);
    this.name = 'UnauthorizedError';
  }
}

export class ForbiddenError extends Error {
  constructor(message: string = 'Forbidden') {
    super(message);
    this.name = 'ForbiddenError';
  }
}

export class RateLimitError extends Error {
  constructor(message: string = 'Rate limit exceeded') {
    super(message);
    this.name = 'RateLimitError';
  }
}
