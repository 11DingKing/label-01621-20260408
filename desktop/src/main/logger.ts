/**
 * 主进程日志工具
 * 提供统一的日志记录接口，输出到控制台和文件
 * 包含日志轮转、清理和性能监控功能
 */

import { app } from 'electron';
import { appendFile, mkdir, readdir, stat, unlink } from 'fs/promises';
import { join, dirname } from 'path';
import { existsSync } from 'fs';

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
 * 日志配置
 */
interface LoggerConfig {
  level: LogLevel;
  enableConsole: boolean;
  enableFile: boolean;
  logDir: string;
  maxFileSize: number; // 单个日志文件最大大小（字节）
  maxFiles: number; // 保留的日志文件数量
  maxAge: number; // 日志文件保留天数
}

/**
 * 性能追踪条目
 */
interface PerformanceEntry {
  name: string;
  startTime: number;
  metadata?: Record<string, unknown>;
}

/**
 * 获取默认日志目录
 */
function getDefaultLogDir(): string {
  try {
    return join(app.getPath('userData'), 'logs');
  } catch {
    // 如果 app 未初始化，使用临时目录
    return join(process.cwd(), 'logs');
  }
}

/**
 * 默认配置
 */
const defaultConfig: LoggerConfig = {
  level: LogLevel.DEBUG,
  enableConsole: true,
  enableFile: true,
  logDir: getDefaultLogDir(),
  maxFileSize: 10 * 1024 * 1024, // 10MB
  maxFiles: 10,
  maxAge: 30, // 30天
};

/**
 * 主进程日志类
 */
class MainLogger {
  private config: LoggerConfig;
  private logFilePath: string;
  private initialized: boolean = false;
  private currentFileSize: number = 0;
  private performanceMarks: Map<string, PerformanceEntry> = new Map();
  private writeQueue: Promise<void> = Promise.resolve();
  private lastCleanup: number = 0;
  private cleanupInterval: number = 24 * 60 * 60 * 1000; // 24小时

  constructor(config: Partial<LoggerConfig> = {}) {
    this.config = { ...defaultConfig, ...config };
    this.logFilePath = this.getLogFilePath();
    
    // 启动时清理旧日志
    this.scheduleCleanup();
  }

  /**
   * 获取日志文件路径
   */
  private getLogFilePath(): string {
    const date = new Date().toISOString().split('T')[0];
    return join(this.config.logDir, `app-${date}.log`);
  }

  /**
   * 确保日志目录存在
   */
  private async ensureLogDir(): Promise<void> {
    if (this.initialized) return;

    const dir = dirname(this.logFilePath);
    if (!existsSync(dir)) {
      await mkdir(dir, { recursive: true });
    }
    
    // 检查当前文件大小
    if (existsSync(this.logFilePath)) {
      try {
        const stats = await stat(this.logFilePath);
        this.currentFileSize = stats.size;
      } catch {
        this.currentFileSize = 0;
      }
    }
    
    this.initialized = true;
  }

  /**
   * 检查并轮转日志文件
   */
  private async checkRotation(): Promise<void> {
    // 检查日期是否变化
    const newPath = this.getLogFilePath();
    if (newPath !== this.logFilePath) {
      this.logFilePath = newPath;
      this.currentFileSize = 0;
      return;
    }

    // 检查文件大小
    if (this.currentFileSize >= this.config.maxFileSize) {
      await this.rotateLog();
    }
  }

  /**
   * 轮转日志文件
   */
  private async rotateLog(): Promise<void> {
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const rotatedPath = this.logFilePath.replace('.log', `-${timestamp}.log`);
    
    try {
      const { rename } = await import('fs/promises');
      await rename(this.logFilePath, rotatedPath);
      this.currentFileSize = 0;
      
      // 触发清理
      this.scheduleCleanup();
    } catch (error) {
      console.error('日志轮转失败:', error);
    }
  }

  /**
   * 计划清理任务
   */
  private scheduleCleanup(): void {
    const now = Date.now();
    if (now - this.lastCleanup < this.cleanupInterval) return;
    
    this.lastCleanup = now;
    this.cleanupOldLogs().catch((error) => {
      console.error('清理旧日志失败:', error);
    });
  }

  /**
   * 清理旧日志文件
   */
  async cleanupOldLogs(): Promise<void> {
    try {
      const dir = this.config.logDir;
      if (!existsSync(dir)) return;

      const files = await readdir(dir);
      const logFiles = files.filter((f) => f.startsWith('app-') && f.endsWith('.log'));
      
      if (logFiles.length <= this.config.maxFiles) return;

      // 获取文件信息
      const fileInfos = await Promise.all(
        logFiles.map(async (file) => {
          const filePath = join(dir, file);
          const stats = await stat(filePath);
          return {
            path: filePath,
            mtime: stats.mtime.getTime(),
            age: (Date.now() - stats.mtime.getTime()) / (1000 * 60 * 60 * 24),
          };
        })
      );

      // 按修改时间排序
      fileInfos.sort((a, b) => b.mtime - a.mtime);

      // 删除超出数量限制或超龄的文件
      for (let i = 0; i < fileInfos.length; i++) {
        const file = fileInfos[i];
        if (i >= this.config.maxFiles || file.age > this.config.maxAge) {
          try {
            await unlink(file.path);
            this.info('Logger', `已删除旧日志文件: ${file.path}`);
          } catch (error) {
            console.error(`删除日志文件失败: ${file.path}`, error);
          }
        }
      }
    } catch (error) {
      console.error('清理日志失败:', error);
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
   * 获取日志级别颜色代码
   */
  private getLevelColor(level: LogLevel): string {
    switch (level) {
      case LogLevel.DEBUG:
        return '\x1b[90m'; // 灰色
      case LogLevel.INFO:
        return '\x1b[36m'; // 青色
      case LogLevel.WARN:
        return '\x1b[33m'; // 黄色
      case LogLevel.ERROR:
        return '\x1b[31m'; // 红色
      default:
        return '\x1b[0m';
    }
  }

  /**
   * 格式化日志数据
   */
  private formatData(data?: unknown): string {
    if (data === undefined) return '';
    try {
      if (data instanceof Error) {
        return `${data.message}\n${data.stack || ''}`;
      }
      return typeof data === 'string' ? data : JSON.stringify(data, null, 2);
    } catch {
      return String(data);
    }
  }

  /**
   * 写入日志到文件（队列化以避免并发问题）
   */
  private async writeToFile(line: string): Promise<void> {
    if (!this.config.enableFile) return;

    this.writeQueue = this.writeQueue.then(async () => {
      try {
        await this.ensureLogDir();
        await this.checkRotation();
        await appendFile(this.logFilePath, line + '\n', 'utf-8');
        this.currentFileSize += Buffer.byteLength(line + '\n', 'utf-8');
      } catch (error) {
        // 静默处理文件写入错误
        console.error('Failed to write log file:', error);
      }
    });

    await this.writeQueue;
  }

  /**
   * 记录日志
   */
  private async log(level: LogLevel, module: string, message: string, data?: unknown): Promise<void> {
    // 检查日志级别
    if (level < this.config.level) return;

    const timestamp = this.formatTimestamp();
    const levelName = this.getLevelName(level);
    const dataStr = this.formatData(data);
    
    const logLine = dataStr
      ? `[${timestamp}] [${levelName}] [${module}] ${message} | ${dataStr}`
      : `[${timestamp}] [${levelName}] [${module}] ${message}`;

    // 控制台输出（带颜色）
    if (this.config.enableConsole) {
      const color = this.getLevelColor(level);
      const reset = '\x1b[0m';
      const coloredLine = `${color}[${timestamp}] [${levelName}]${reset} [${module}] ${message}`;
      
      switch (level) {
        case LogLevel.DEBUG:
          if (data !== undefined) {
            console.debug(coloredLine, data);
          } else {
            console.debug(coloredLine);
          }
          break;
        case LogLevel.INFO:
          if (data !== undefined) {
            console.info(coloredLine, data);
          } else {
            console.info(coloredLine);
          }
          break;
        case LogLevel.WARN:
          if (data !== undefined) {
            console.warn(coloredLine, data);
          } else {
            console.warn(coloredLine);
          }
          break;
        case LogLevel.ERROR:
          if (data !== undefined) {
            console.error(coloredLine, data);
          } else {
            console.error(coloredLine);
          }
          break;
      }
    }

    // 写入文件
    await this.writeToFile(logLine);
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

  // ==========================================
  // 性能监控方法
  // ==========================================

  /**
   * 开始性能计时
   */
  startTimer(name: string, metadata?: Record<string, unknown>): void {
    this.performanceMarks.set(name, {
      name,
      startTime: Date.now(),
      metadata,
    });
  }

  /**
   * 结束性能计时并记录
   */
  endTimer(name: string): number | null {
    const mark = this.performanceMarks.get(name);
    if (!mark) {
      this.warn('Performance', `未找到计时器: ${name}`);
      return null;
    }

    const duration = Date.now() - mark.startTime;
    this.debug('Performance', `${name} 耗时: ${duration}ms`, mark.metadata);

    // 如果耗时过长，记录警告
    if (duration > 1000) {
      this.warn('Performance', `${name} 耗时过长: ${duration}ms`, mark.metadata);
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

  // ==========================================
  // 错误追踪
  // ==========================================

  /**
   * 追踪错误
   */
  trackError(module: string, error: unknown, metadata?: Record<string, unknown>): void {
    const errorMessage = error instanceof Error ? error.message : String(error);
    const stack = error instanceof Error ? error.stack : undefined;
    
    this.error(module, errorMessage, {
      ...metadata,
      stack,
      type: error instanceof Error ? error.name : 'UnknownError',
    });
  }

  /**
   * 设置日志级别
   */
  setLevel(level: LogLevel): void {
    this.config.level = level;
  }

  /**
   * 获取日志文件路径
   */
  getLogPath(): string {
    return this.logFilePath;
  }

  /**
   * 获取日志目录
   */
  getLogDir(): string {
    return this.config.logDir;
  }

  /**
   * 获取当前配置
   */
  getConfig(): LoggerConfig {
    return { ...this.config };
  }
}

// 创建全局日志实例
export const logger = new MainLogger();

// 导出日志级别枚举
export { LogLevel as Level };
