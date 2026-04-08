/**
 * 文件工具函数测试
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import {
  isElectron,
  getFileName,
  getFileExtension,
  isMarkdownFile,
  openFile,
  openFolder,
  saveFile,
  saveFileAs,
  exportToHtml,
  readFileContent,
} from '@/utils/file';

describe('File Utils', () => {
  describe('isElectron', () => {
    it('应该检测到 Electron 环境', () => {
      // window.electronAPI 在 setup.ts 中已被 mock
      expect(isElectron()).toBe(true);
    });

    it('应该返回 boolean 类型', () => {
      const result = isElectron();
      expect(typeof result).toBe('boolean');
    });
  });

  describe('getFileName', () => {
    it('应该从 Unix 路径提取文件名', () => {
      expect(getFileName('/path/to/file.md')).toBe('file.md');
    });

    it('应该处理带反斜杠的路径', () => {
      // 在 macOS/Linux 上，反斜杠不是路径分隔符，所以整个字符串会被当作文件名
      // 这是预期的行为，getFileName 使用 split('/') 和 split('\\')
      const result = getFileName('C:\\Users\\test\\file.md');
      // 函数先用 / 分割，如果分割后只有一个元素，再用 \\ 分割
      expect(result).toBe('file.md');
    });

    it('应该处理只有文件名的情况', () => {
      expect(getFileName('file.md')).toBe('file.md');
    });

    it('应该处理带空格的文件名', () => {
      expect(getFileName('/path/to/my file.md')).toBe('my file.md');
    });
  });

  describe('getFileExtension', () => {
    it('应该提取文件扩展名', () => {
      expect(getFileExtension('file.md')).toBe('.md');
      expect(getFileExtension('file.txt')).toBe('.txt');
      expect(getFileExtension('file.markdown')).toBe('.markdown');
    });

    it('应该处理多个点的文件名', () => {
      expect(getFileExtension('file.test.md')).toBe('.md');
    });

    it('应该处理没有扩展名的文件', () => {
      expect(getFileExtension('Makefile')).toBe('');
    });

    it('应该处理隐藏文件', () => {
      expect(getFileExtension('.gitignore')).toBe('');
    });

    it('应该从完整路径提取扩展名', () => {
      expect(getFileExtension('/path/to/file.md')).toBe('.md');
    });
  });

  describe('isMarkdownFile', () => {
    it('应该识别 .md 文件', () => {
      expect(isMarkdownFile('file.md')).toBe(true);
      expect(isMarkdownFile('FILE.MD')).toBe(true);
    });

    it('应该识别 .markdown 文件', () => {
      expect(isMarkdownFile('file.markdown')).toBe(true);
    });

    it('应该识别 .mdown 文件', () => {
      expect(isMarkdownFile('file.mdown')).toBe(true);
    });

    it('应该识别 .mkd 文件', () => {
      expect(isMarkdownFile('file.mkd')).toBe(true);
    });

    it('应该拒绝非 Markdown 文件', () => {
      expect(isMarkdownFile('file.txt')).toBe(false);
      expect(isMarkdownFile('file.js')).toBe(false);
      expect(isMarkdownFile('file.html')).toBe(false);
    });

    it('应该处理完整路径', () => {
      expect(isMarkdownFile('/path/to/file.md')).toBe(true);
      expect(isMarkdownFile('/path/to/file.txt')).toBe(false);
    });
  });

  describe('openFile', () => {
    beforeEach(() => {
      vi.clearAllMocks();
    });

    it('应该成功打开文件', async () => {
      window.electronAPI!.dialog.openFile = vi.fn().mockResolvedValue({
        path: '/test/file.md',
        name: 'file.md',
        content: '# Test Content',
      });

      const result = await openFile();

      expect(result).toEqual({
        path: '/test/file.md',
        name: 'file.md',
        content: '# Test Content',
      });
    });

    it('应该处理用户取消', async () => {
      window.electronAPI!.dialog.openFile = vi.fn().mockResolvedValue(null);

      const result = await openFile();

      expect(result).toBeNull();
    });

    it('应该处理错误响应', async () => {
      window.electronAPI!.dialog.openFile = vi.fn().mockResolvedValue({
        error: '文件读取失败',
      });

      const result = await openFile();

      expect(result).toBeNull();
    });

    it('应该处理异常', async () => {
      window.electronAPI!.dialog.openFile = vi.fn().mockRejectedValue(new Error('Network error'));

      const result = await openFile();

      expect(result).toBeNull();
    });

  });

  describe('openFolder', () => {
    beforeEach(() => {
      vi.clearAllMocks();
    });

    it('应该成功打开文件夹', async () => {
      const mockFiles = [
        { name: 'file1.md', path: '/folder/file1.md', isDirectory: false },
        { name: 'subfolder', path: '/folder/subfolder', isDirectory: true },
      ];

      window.electronAPI!.dialog.openFolder = vi.fn().mockResolvedValue({
        path: '/folder',
        name: 'folder',
        files: mockFiles,
      });

      const result = await openFolder();

      expect(result).toEqual({
        path: '/folder',
        name: 'folder',
        files: mockFiles,
      });
    });

    it('应该处理用户取消', async () => {
      window.electronAPI!.dialog.openFolder = vi.fn().mockResolvedValue(null);

      const result = await openFolder();

      expect(result).toBeNull();
    });

    it('应该处理错误响应', async () => {
      window.electronAPI!.dialog.openFolder = vi.fn().mockResolvedValue({
        error: '无法读取文件夹',
      });

      const result = await openFolder();

      expect(result).toBeNull();
    });
  });

  describe('saveFile', () => {
    beforeEach(() => {
      vi.clearAllMocks();
    });

    it('应该保存到已有路径', async () => {
      window.electronAPI!.file.write = vi.fn().mockResolvedValue({
        success: true,
      });

      const result = await saveFile('# Content', '/path/to/file.md');

      expect(result).toEqual({
        path: '/path/to/file.md',
        name: 'file.md',
      });
      expect(window.electronAPI!.file.write).toHaveBeenCalledWith('/path/to/file.md', '# Content');
    });

    it('应该在没有路径时调用另存为', async () => {
      window.electronAPI!.dialog.saveFile = vi.fn().mockResolvedValue({
        path: '/new/path.md',
        name: 'path.md',
      });

      const result = await saveFile('# Content', null);

      expect(result).toEqual({
        path: '/new/path.md',
        name: 'path.md',
      });
    });

    it('应该处理保存失败', async () => {
      window.electronAPI!.file.write = vi.fn().mockResolvedValue({
        success: false,
        error: '写入失败',
      });

      const result = await saveFile('# Content', '/path/to/file.md');

      expect(result).toBeNull();
    });
  });

  describe('saveFileAs', () => {
    beforeEach(() => {
      vi.clearAllMocks();
    });

    it('应该成功另存为', async () => {
      window.electronAPI!.dialog.saveFile = vi.fn().mockResolvedValue({
        path: '/saved/file.md',
        name: 'file.md',
      });

      const result = await saveFileAs('# Content', '/default/path.md');

      expect(result).toEqual({
        path: '/saved/file.md',
        name: 'file.md',
      });
    });

    it('应该处理用户取消', async () => {
      window.electronAPI!.dialog.saveFile = vi.fn().mockResolvedValue(null);

      const result = await saveFileAs('# Content');

      expect(result).toBeNull();
    });
  });

  describe('exportToHtml', () => {
    beforeEach(() => {
      vi.clearAllMocks();
    });

    it('应该成功导出 HTML', async () => {
      // 模拟预览 DOM 元素
      const mockEl = document.createElement('div');
      mockEl.className = 'preview-content markdown-body';
      mockEl.innerHTML = '<h1>Test</h1>';
      document.body.appendChild(mockEl);

      window.electronAPI!.dialog.exportHtml = vi.fn().mockResolvedValue({
        success: true,
      });

      const result = await exportToHtml('document', false);

      expect(result).toBe(true);
      document.body.removeChild(mockEl);
    });

    it('应该处理导出失败', async () => {
      const mockEl = document.createElement('div');
      mockEl.className = 'preview-content markdown-body';
      mockEl.innerHTML = '<h1>Test</h1>';
      document.body.appendChild(mockEl);

      window.electronAPI!.dialog.exportHtml = vi.fn().mockResolvedValue({
        error: '导出失败',
      });

      const result = await exportToHtml('document', false);

      expect(result).toBe(false);
      document.body.removeChild(mockEl);
    });

    it('应该处理用户取消', async () => {
      const mockEl = document.createElement('div');
      mockEl.className = 'preview-content markdown-body';
      mockEl.innerHTML = '<h1>Test</h1>';
      document.body.appendChild(mockEl);

      window.electronAPI!.dialog.exportHtml = vi.fn().mockResolvedValue(null);

      const result = await exportToHtml('document', false);

      expect(result).toBe(false);
      document.body.removeChild(mockEl);
    });
  });

  describe('readFileContent', () => {
    beforeEach(() => {
      vi.clearAllMocks();
    });

    it('应该成功读取文件内容', async () => {
      window.electronAPI!.file.read = vi.fn().mockResolvedValue({
        success: true,
        content: '# File Content',
      });

      const result = await readFileContent('/path/to/file.md');

      expect(result).toBe('# File Content');
    });

    it('应该处理读取失败', async () => {
      window.electronAPI!.file.read = vi.fn().mockResolvedValue({
        success: false,
      });

      const result = await readFileContent('/path/to/file.md');

      expect(result).toBeNull();
    });

    it('应该处理异常', async () => {
      window.electronAPI!.file.read = vi.fn().mockRejectedValue(new Error('Read error'));

      const result = await readFileContent('/path/to/file.md');

      expect(result).toBeNull();
    });

  });
});
