/**
 * 日志工具测试
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { logger, LogLevel } from '@/utils/logger';

describe('Logger', () => {
  beforeEach(() => {
    // 清空日志
    logger.clear();
    // 重置 mock
    vi.clearAllMocks();
  });

  afterEach(() => {
    logger.clear();
  });

  describe('基本日志记录', () => {
    it('应该记录 debug 级别日志', () => {
      logger.debug('Test', 'Debug message');
      const logs = logger.getLogs();
      
      expect(logs.length).toBe(1);
      expect(logs[0].level).toBe('DEBUG');
      expect(logs[0].module).toBe('Test');
      expect(logs[0].message).toBe('Debug message');
    });

    it('应该记录 info 级别日志', () => {
      logger.info('Test', 'Info message');
      const logs = logger.getLogs();
      
      expect(logs.length).toBe(1);
      expect(logs[0].level).toBe('INFO');
    });

    it('应该记录 warn 级别日志', () => {
      logger.warn('Test', 'Warning message');
      const logs = logger.getLogs();
      
      expect(logs.length).toBe(1);
      expect(logs[0].level).toBe('WARN');
    });

    it('应该记录 error 级别日志', () => {
      logger.error('Test', 'Error message');
      const logs = logger.getLogs();
      
      expect(logs.length).toBe(1);
      expect(logs[0].level).toBe('ERROR');
    });
  });

  describe('日志数据', () => {
    it('应该记录附加数据', () => {
      const data = { key: 'value', count: 42 };
      logger.info('Test', 'Message with data', data);
      
      const logs = logger.getLogs();
      expect(logs[0].data).toEqual(data);
    });

    it('应该处理 undefined 数据', () => {
      logger.info('Test', 'Message without data');
      
      const logs = logger.getLogs();
      expect(logs[0].data).toBeUndefined();
    });
  });

  describe('日志过滤', () => {
    it('应该按级别过滤日志', () => {
      logger.debug('Test', 'Debug');
      logger.info('Test', 'Info');
      logger.warn('Test', 'Warn');
      logger.error('Test', 'Error');

      const infoLogs = logger.getLogsByLevel(LogLevel.INFO);
      expect(infoLogs.length).toBe(1);
      expect(infoLogs[0].message).toBe('Info');
    });

    it('应该按模块过滤日志', () => {
      logger.info('ModuleA', 'Message A');
      logger.info('ModuleB', 'Message B');
      logger.info('ModuleA', 'Another A');

      const moduleALogs = logger.getLogsByModule('ModuleA');
      expect(moduleALogs.length).toBe(2);
    });
  });

  describe('日志管理', () => {
    it('应该清空日志', () => {
      logger.info('Test', 'Message 1');
      logger.info('Test', 'Message 2');
      
      expect(logger.getLogs().length).toBe(2);
      
      logger.clear();
      
      expect(logger.getLogs().length).toBe(0);
    });

    it('应该导出日志为 JSON', () => {
      logger.info('Test', 'Export test');
      
      const exported = logger.export();
      const parsed = JSON.parse(exported);
      
      expect(Array.isArray(parsed)).toBe(true);
      expect(parsed.length).toBe(1);
    });
  });

  describe('时间戳', () => {
    it('应该包含有效的 ISO 时间戳', () => {
      logger.info('Test', 'Timestamp test');
      
      const logs = logger.getLogs();
      const timestamp = logs[0].timestamp;
      
      // 验证是有效的 ISO 日期格式
      expect(() => new Date(timestamp)).not.toThrow();
      expect(new Date(timestamp).toISOString()).toBe(timestamp);
    });
  });

  describe('性能监控', () => {
    it('应该能开始和结束计时器', () => {
      logger.startTimer('testTimer');
      
      // 模拟一些延迟
      const start = Date.now();
      while (Date.now() - start < 10) {
        // 等待
      }
      
      const duration = logger.endTimer('testTimer');
      
      expect(duration).toBeGreaterThanOrEqual(0);
    });

    it('应该在计时器不存在时返回 null', () => {
      const duration = logger.endTimer('nonExistentTimer');
      
      expect(duration).toBeNull();
    });

    it('应该能测量同步操作', () => {
      const result = logger.measure('syncOperation', () => {
        let sum = 0;
        for (let i = 0; i < 100; i++) {
          sum += i;
        }
        return sum;
      });
      
      expect(result).toBe(4950);
    });

    it('应该能测量异步操作', async () => {
      const result = await logger.measureAsync('asyncOperation', async () => {
        return new Promise<string>((resolve) => {
          setTimeout(() => resolve('done'), 10);
        });
      });
      
      expect(result).toBe('done');
    });
  });

  describe('用户行为追踪', () => {
    it('应该追踪用户操作', () => {
      logger.trackAction('button:click', { buttonId: 'submit' });
      
      const logs = logger.getLogs();
      expect(logs.length).toBe(1);
      expect(logs[0].module).toBe('UserAction');
      expect(logs[0].message).toBe('button:click');
    });

    it('应该追踪页面访问', () => {
      logger.trackPageView('HomePage', { section: 'main' });
      
      const logs = logger.getLogs();
      expect(logs.length).toBe(1);
      expect(logs[0].module).toBe('PageView');
    });
  });

  describe('错误追踪', () => {
    it('应该追踪错误', () => {
      const error = new Error('Test error');
      logger.trackError('TestModule', error, { action: 'testAction' });
      
      const errors = logger.getErrors();
      expect(errors.length).toBe(1);
      expect(errors[0].message).toBe('Test error');
    });

    it('应该处理非 Error 对象', () => {
      logger.trackError('TestModule', 'String error');
      
      const errors = logger.getErrors();
      expect(errors.length).toBe(1);
      expect(errors[0].message).toBe('String error');
    });
  });

  describe('日志搜索', () => {
    it('应该能搜索日志', () => {
      logger.info('ModuleA', 'Hello World');
      logger.info('ModuleB', 'Goodbye World');
      logger.info('ModuleC', 'Hello There');
      
      const results = logger.searchLogs('Hello');
      expect(results.length).toBe(2);
    });

    it('应该支持不区分大小写的搜索', () => {
      logger.info('Test', 'HELLO world');
      
      const results = logger.searchLogs('hello');
      expect(results.length).toBe(1);
    });
  });

  describe('时间范围查询', () => {
    it('应该能按时间范围获取日志', async () => {
      const startTime = new Date();
      
      logger.info('Test', 'Message 1');
      
      // 等待一小段时间
      await new Promise((resolve) => setTimeout(resolve, 10));
      
      const endTime = new Date();
      
      const logs = logger.getLogsByTimeRange(startTime, endTime);
      expect(logs.length).toBeGreaterThanOrEqual(1);
    });
  });

  describe('日志统计', () => {
    it('应该返回正确的统计信息', () => {
      logger.debug('ModuleA', 'Debug');
      logger.info('ModuleA', 'Info');
      logger.info('ModuleB', 'Info');
      logger.warn('ModuleA', 'Warn');
      logger.error('ModuleB', 'Error');
      
      const stats = logger.getStats();
      
      expect(stats.totalLogs).toBe(5);
      expect(stats.byLevel['DEBUG']).toBe(1);
      expect(stats.byLevel['INFO']).toBe(2);
      expect(stats.byLevel['WARN']).toBe(1);
      expect(stats.byLevel['ERROR']).toBe(1);
      expect(stats.byModule['ModuleA']).toBe(3);
      expect(stats.byModule['ModuleB']).toBe(2);
    });
  });

  describe('完整报告导出', () => {
    it('应该导出完整报告', () => {
      logger.info('Test', 'Test message');
      logger.trackError('Test', new Error('Test error'));
      
      const report = logger.exportFullReport();
      const parsed = JSON.parse(report);
      
      expect(parsed).toHaveProperty('exportTime');
      expect(parsed).toHaveProperty('logs');
      expect(parsed).toHaveProperty('errors');
      expect(parsed).toHaveProperty('summary');
      expect(parsed.summary).toHaveProperty('totalLogs');
      expect(parsed.summary).toHaveProperty('totalErrors');
    });
  });
});
