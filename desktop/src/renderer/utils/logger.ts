/**
 * 前端日志工具
 * 提供统一的日志记录接口，支持不同级别的日志输出
 * 包含性能监控、错误追踪和用户行为分析功能
 */

/**
 * 日志级别
 */
export enum LogLevel {
  DEBUG = 0,
  INFO = 1,
  WARN = 2,
  ERROR = 3,
}

/**
 * 日志条目接口
 */
interface LogEntry {
  timestamp: string;
  level: string;
  module: string;
  message: string;
  data?: unknown;
  stack?: string;
  duration?: number;
  userAgent?: string;
}

/**
 * 性能追踪条目
 */
interface PerformanceEntry {
  name: string;
  startTime: number;
  endTime?: number;
  duration?: number;
  metadata?: Record<string, unknown>;
}

/**
 * 日志配置
 */
interface LoggerConfig {
  level: LogLevel;
  enableConsole: boolean;
  enableStorage: boolean;
  maxStorageEntries: number;
  enablePerformance: boolean;
  enableErrorTracking: boolean;
}

/**
 * 默认配置
 */
const defaultConfig: LoggerConfig = {
  level: LogLevel.DEBUG,
  enableConsole: true,
  enableStorage: true,
  maxStorageEntries: 1000,
  enablePerformance: true,
  enableErrorTracking: true,
};

/**
 * 日志存储键名
 */
const STORAGE_KEY = 'markdown-editor-logs';
const PERFORMANCE_KEY = 'markdown-editor-performance';
const ERRORS_KEY = 'markdown-editor-errors';

/**
 * 日志类
 */
class Logger {
  private config: LoggerConfig;
  private logs: LogEntry[] = [];
  private performanceMarks: Map<string, PerformanceEntry> = new Map();
  private errors: LogEntry[] = [];

  constructor(config: Partial<LoggerConfig> = {}) {
    this.config = { ...defaultConfig, ...config };
    this.loadFromStorage();
    this.setupGlobalErrorHandlers();
  }

  /**
   * 设置全局错误处理
   */
  private setupGlobalErrorHandlers(): void {
    if (!this.config.enableErrorTracking) return;

    // 捕获未处理的 Promise 错误
    if (typeof window !== 'undefined') {
      window.addEventListener('unhandledrejection', (event) => {
        this.trackError('UnhandledRejection', event.reason);
      });

      // 捕获全局错误
      window.addEventListener('error', (event) => {
        this.trackError('GlobalError', event.error || event.message, {
          filename: event.filename,
          lineno: event.lineno,
          colno: event.colno,
        });
      });
    }
  }

  /**
   * 从 localStorage 加载日志
   */
  private loadFromStorage(): void {
    if (!this.config.enableStorage) return;
    
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        this.logs = JSON.parse(stored);
      }
      
      const errors = localStorage.getItem(ERRORS_KEY);
      if (errors) {
        this.errors = JSON.parse(errors);
      }
    } catch (error) {
      // 忽略解析错误
    }
  }

  /**
   * 保存日志到 localStorage
   */
  private saveToStorage(): void {
    if (!this.config.enableStorage) return;

    try {
      // 限制存储条目数量
      if (this.logs.length > this.config.maxStorageEntries) {
        this.logs = this.logs.slice(-this.config.maxStorageEntries);
      }
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.logs));
    } catch (error) {
      // 忽略存储错误（可能是存储空间不足）
    }
  }

  /**
   * 保存错误日志到 localStorage
   */
  private saveErrorsToStorage(): void {
    if (!this.config.enableStorage) return;

    try {
      // 限制错误条目数量
      if (this.errors.length > 100) {
        this.errors = this.errors.slice(-100);
      }
      localStorage.setItem(ERRORS_KEY, JSON.stringify(this.errors));
    } catch (error) {
      // 忽略存储错误
    }
  }

  /**
   * 格式化时间戳
   */
  private formatTimestamp(): string {
    return new Date().toISOString();
  }

  /**
   * 获取日志级别名称
   */
  private getLevelName(level: LogLevel): string {
    switch (level) {
      case LogLevel.DEBUG:
        return 'DEBUG';
      case LogLevel.INFO:
        return 'INFO';
      case LogLevel.WARN:
        return 'WARN';
      case LogLevel.ERROR:
        return 'ERROR';
      default:
        return 'UNKNOWN';
    }
  }

  /**
   * 获取控制台样式
   */
  private getConsoleStyle(level: LogLevel): string {
    switch (level) {
      case LogLevel.DEBUG:
        return 'color: #64748b; font-weight: normal';
      case LogLevel.INFO:
        return 'color: #2563eb; font-weight: normal';
      case LogLevel.WARN:
        return 'color: #f59e0b; font-weight: 500';
      case LogLevel.ERROR:
        return 'color: #ef4444; font-weight: bold';
      default:
        return '';
    }
  }

  /**
   * 获取错误堆栈
   */
  private getErrorStack(error: unknown): string | undefined {
    if (error instanceof Error) {
      return error.stack;
    }
    return undefined;
  }

  /**
   * 记录日志
   */
  private log(level: LogLevel, module: string, message: string, data?: unknown): void {
    // 检查日志级别
    if (level < this.config.level) return;

    const entry: LogEntry = {
      timestamp: this.formatTimestamp(),
      level: this.getLevelName(level),
      module,
      message,
      data,
      userAgent: typeof navigator !== 'undefined' ? navigator.userAgent : undefined,
    };

    // 如果是错误，提取堆栈信息
    if (level === LogLevel.ERROR && data instanceof Error) {
      entry.stack = data.stack;
    }

    // 添加到日志数组
    this.logs.push(entry);
    this.saveToStorage();

    // 控制台输出
    if (this.config.enableConsole) {
      const prefix = `[${entry.timestamp}] [${entry.level}] [${module}]`;
      const style = this.getConsoleStyle(level);

      switch (level) {
        case LogLevel.DEBUG:
          if (data !== undefined) {
            console.debug(`%c${prefix} ${message}`, style, data);
          } else {
            console.debug(`%c${prefix} ${message}`, style);
          }
          break;
        case LogLevel.INFO:
          if (data !== undefined) {
            console.info(`%c${prefix} ${message}`, style, data);
          } else {
            console.info(`%c${prefix} ${message}`, style);
          }
          break;
        case LogLevel.WARN:
          if (data !== undefined) {
            console.warn(`%c${prefix} ${message}`, style, data);
          } else {
            console.warn(`%c${prefix} ${message}`, style);
          }
          break;
        case LogLevel.ERROR:
          if (data !== undefined) {
            console.error(`%c${prefix} ${message}`, style, data);
          } else {
            console.error(`%c${prefix} ${message}`, style);
          }
          break;
      }
    }
  }

  /**
   * Debug 级别日志
   */
  debug(module: string, message: string, data?: unknown): void {
    this.log(LogLevel.DEBUG, module, message, data);
  }

  /**
   * Info 级别日志
   */
  info(module: string, message: string, data?: unknown): void {
    this.log(LogLevel.INFO, module, message, data);
  }

  /**
   * Warn 级别日志
   */
  warn(module: string, message: string, data?: unknown): void {
    this.log(LogLevel.WARN, module, message, data);
  }

  /**
   * Error 级别日志
   */
  error(module: string, message: string, data?: unknown): void {
    this.log(LogLevel.ERROR, module, message, data);
  }

  /**
   * 追踪错误
   */
  trackError(module: string, error: unknown, metadata?: Record<string, unknown>): void {
    const entry: LogEntry = {
      timestamp: this.formatTimestamp(),
      level: 'ERROR',
      module,
      message: error instanceof Error ? error.message : String(error),
      stack: this.getErrorStack(error),
      data: metadata,
      userAgent: typeof navigator !== 'undefined' ? navigator.userAgent : undefined,
    };

    this.errors.push(entry);
    this.saveErrorsToStorage();

    // 同时记录到普通日志
    this.error(module, entry.message, { ...metadata, stack: entry.stack });
  }

  // ==========================================
  // 性能监控方法
  // ==========================================

  /**
   * 开始性能计时
   */
  startTimer(name: string, metadata?: Record<string, unknown>): void {
    if (!this.config.enablePerformance) return;

    this.performanceMarks.set(name, {
      name,
      startTime: performance.now(),
      metadata,
    });
  }

  /**
   * 结束性能计时并记录
   */
  endTimer(name: string): number | null {
    if (!this.config.enablePerformance) return null;

    const mark = this.performanceMarks.get(name);
    if (!mark) {
      this.warn('Performance', `未找到计时器: ${name}`);
      return null;
    }

    const endTime = performance.now();
    const duration = endTime - mark.startTime;

    mark.endTime = endTime;
    mark.duration = duration;

    // 记录性能日志
    this.debug('Performance', `${name} 耗时: ${duration.toFixed(2)}ms`, mark.metadata);

    // 如果耗时过长，记录警告
    if (duration > 1000) {
      this.warn('Performance', `${name} 耗时过长: ${duration.toFixed(2)}ms`, mark.metadata);
    }

    this.performanceMarks.delete(name);
    return duration;
  }

  /**
   * 测量异步操作耗时
   */
  async measureAsync<T>(name: string, fn: () => Promise<T>, metadata?: Record<string, unknown>): Promise<T> {
    this.startTimer(name, metadata);
    try {
      const result = await fn();
      this.endTimer(name);
      return result;
    } catch (error) {
      this.endTimer(name);
      throw error;
    }
  }

  /**
   * 测量同步操作耗时
   */
  measure<T>(name: string, fn: () => T, metadata?: Record<string, unknown>): T {
    this.startTimer(name, metadata);
    try {
      const result = fn();
      this.endTimer(name);
      return result;
    } catch (error) {
      this.endTimer(name);
      throw error;
    }
  }

  // ==========================================
  // 用户行为追踪
  // ==========================================

  /**
   * 追踪用户操作
   */
  trackAction(action: string, details?: Record<string, unknown>): void {
    this.info('UserAction', action, details);
  }

  /**
   * 追踪页面访问
   */
  trackPageView(pageName: string, details?: Record<string, unknown>): void {
    this.info('PageView', pageName, {
      ...details,
      url: typeof window !== 'undefined' ? window.location.href : undefined,
    });
  }

  // ==========================================
  // 日志查询和导出
  // ==========================================

  /**
   * 获取所有日志
   */
  getLogs(): LogEntry[] {
    return [...this.logs];
  }

  /**
   * 获取指定级别的日志
   */
  getLogsByLevel(level: LogLevel): LogEntry[] {
    const levelName = this.getLevelName(level);
    return this.logs.filter((log) => log.level === levelName);
  }

  /**
   * 获取指定模块的日志
   */
  getLogsByModule(module: string): LogEntry[] {
    return this.logs.filter((log) => log.module === module);
  }

  /**
   * 获取错误日志
   */
  getErrors(): LogEntry[] {
    return [...this.errors];
  }

  /**
   * 获取指定时间范围的日志
   */
  getLogsByTimeRange(startTime: Date, endTime: Date): LogEntry[] {
    return this.logs.filter((log) => {
      const logTime = new Date(log.timestamp);
      return logTime >= startTime && logTime <= endTime;
    });
  }

  /**
   * 搜索日志
   */
  searchLogs(keyword: string): LogEntry[] {
    const lowerKeyword = keyword.toLowerCase();
    return this.logs.filter(
      (log) =>
        log.message.toLowerCase().includes(lowerKeyword) ||
        log.module.toLowerCase().includes(lowerKeyword) ||
        (log.data && JSON.stringify(log.data).toLowerCase().includes(lowerKeyword))
    );
  }

  /**
   * 清空日志
   */
  clear(): void {
    this.logs = [];
    this.errors = [];
    this.performanceMarks.clear();
    if (this.config.enableStorage) {
      localStorage.removeItem(STORAGE_KEY);
      localStorage.removeItem(ERRORS_KEY);
      localStorage.removeItem(PERFORMANCE_KEY);
    }
  }

  /**
   * 设置日志级别
   */
  setLevel(level: LogLevel): void {
    this.config.level = level;
  }

  /**
   * 导出日志为 JSON 字符串
   */
  export(): string {
    return JSON.stringify(this.logs, null, 2);
  }

  /**
   * 导出完整报告
   */
  exportFullReport(): string {
    return JSON.stringify(
      {
        exportTime: new Date().toISOString(),
        logs: this.logs,
        errors: this.errors,
        summary: {
          totalLogs: this.logs.length,
          totalErrors: this.errors.length,
          logsByLevel: {
            DEBUG: this.getLogsByLevel(LogLevel.DEBUG).length,
            INFO: this.getLogsByLevel(LogLevel.INFO).length,
            WARN: this.getLogsByLevel(LogLevel.WARN).length,
            ERROR: this.getLogsByLevel(LogLevel.ERROR).length,
          },
        },
      },
      null,
      2
    );
  }

  /**
   * 获取日志统计
   */
  getStats(): {
    totalLogs: number;
    totalErrors: number;
    byLevel: Record<string, number>;
    byModule: Record<string, number>;
  } {
    const byLevel: Record<string, number> = {};
    const byModule: Record<string, number> = {};

    this.logs.forEach((log) => {
      byLevel[log.level] = (byLevel[log.level] || 0) + 1;
      byModule[log.module] = (byModule[log.module] || 0) + 1;
    });

    return {
      totalLogs: this.logs.length,
      totalErrors: this.errors.length,
      byLevel,
      byModule,
    };
  }
}

// 创建全局日志实例
export const logger = new Logger();

// 导出日志级别枚举
export { LogLevel as Level };
