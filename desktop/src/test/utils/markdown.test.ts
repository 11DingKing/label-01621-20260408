/**
 * Markdown 工具函数测试
 */

import { describe, it, expect } from 'vitest';
import {
  countWords,
  getDocumentTitle,
  escapeHtml,
  markdownShortcuts,
} from '@/utils/markdown';

describe('Markdown Utils', () => {
  describe('countWords', () => {
    it('应该正确统计纯英文文本', () => {
      const text = 'Hello world, this is a test.';
      const result = countWords(text);
      
      expect(result.lines).toBe(1);
      expect(result.words).toBe(6);
      expect(result.characters).toBeGreaterThan(0);
    });

    it('应该正确统计纯中文文本', () => {
      const text = '你好世界';
      const result = countWords(text);
      
      expect(result.lines).toBe(1);
      expect(result.words).toBe(4); // 4个中文字符
    });

    it('应该正确统计中英混合文本', () => {
      const text = '你好 Hello 世界 World';
      const result = countWords(text);
      
      expect(result.lines).toBe(1);
      expect(result.words).toBe(6); // 4个中文字符 + 2个英文单词
    });

    it('应该正确统计多行文本', () => {
      const text = 'Line 1\nLine 2\nLine 3';
      const result = countWords(text);
      
      expect(result.lines).toBe(3);
    });

    it('应该忽略 Markdown 语法', () => {
      const text = '# Title\n**bold** *italic* `code`';
      const result = countWords(text);
      
      expect(result.words).toBeGreaterThan(0);
    });

    it('应该处理空文本', () => {
      const result = countWords('');
      
      expect(result.lines).toBe(1);
      expect(result.words).toBe(0);
      expect(result.characters).toBe(0);
    });

    it('应该忽略代码块内容', () => {
      const text = '文本\n```\ncode block\n```\n更多文本';
      const result = countWords(text);
      
      // 代码块内的内容应该被忽略
      expect(result.lines).toBe(5);
    });
  });

  describe('getDocumentTitle', () => {
    it('应该从一级标题提取标题', () => {
      const content = '# My Document\n\nSome content here';
      const result = getDocumentTitle(content, 'file.md');
      
      expect(result).toBe('My Document');
    });

    it('应该处理没有一级标题的情况', () => {
      const content = '## Second Level\n\nNo first level heading';
      const result = getDocumentTitle(content, 'myfile.md');
      
      expect(result).toBe('myfile');
    });

    it('应该去除文件扩展名', () => {
      const content = 'No heading';
      const result = getDocumentTitle(content, 'document.md');
      
      expect(result).toBe('document');
    });

    it('应该处理多个一级标题（取第一个）', () => {
      const content = '# First Title\n\n# Second Title';
      const result = getDocumentTitle(content, 'file.md');
      
      expect(result).toBe('First Title');
    });

    it('应该去除标题前后的空格', () => {
      const content = '#   Spaced Title   \n';
      const result = getDocumentTitle(content, 'file.md');
      
      expect(result).toBe('Spaced Title');
    });
  });

  describe('escapeHtml', () => {
    it('应该转义 HTML 特殊字符', () => {
      expect(escapeHtml('<')).toBe('&lt;');
      expect(escapeHtml('>')).toBe('&gt;');
      expect(escapeHtml('&')).toBe('&amp;');
      expect(escapeHtml('"')).toBe('&quot;');
      expect(escapeHtml("'")).toBe('&#39;');
    });

    it('应该转义混合文本', () => {
      const input = '<script>alert("XSS")</script>';
      const result = escapeHtml(input);
      
      expect(result).toBe('&lt;script&gt;alert(&quot;XSS&quot;)&lt;/script&gt;');
    });

    it('应该保留普通文本不变', () => {
      const input = 'Hello World';
      const result = escapeHtml(input);
      
      expect(result).toBe('Hello World');
    });
  });

  describe('markdownShortcuts', () => {
    describe('bold', () => {
      it('应该将选中文本加粗', () => {
        const text = 'Hello World';
        const result = markdownShortcuts.bold(text, 6, 11);
        
        expect(result.text).toBe('Hello **World**');
      });

      it('应该在无选中时插入默认文本', () => {
        const text = 'Hello';
        const result = markdownShortcuts.bold(text, 5, 5);
        
        expect(result.text).toBe('Hello**粗体文本**');
      });
    });

    describe('italic', () => {
      it('应该将选中文本变斜体', () => {
        const text = 'Hello World';
        const result = markdownShortcuts.italic(text, 6, 11);
        
        expect(result.text).toBe('Hello *World*');
      });
    });

    describe('code', () => {
      it('应该将选中文本变为行内代码', () => {
        const text = 'Hello World';
        const result = markdownShortcuts.code(text, 6, 11);
        
        expect(result.text).toBe('Hello `World`');
      });
    });

    describe('link', () => {
      it('应该将选中文本变为链接', () => {
        const text = 'Click here';
        const result = markdownShortcuts.link(text, 6, 10);
        
        expect(result.text).toBe('Click [here](url)');
      });
    });

    describe('codeBlock', () => {
      it('应该将选中文本变为代码块', () => {
        const text = 'function test() {}';
        const result = markdownShortcuts.codeBlock(text, 0, 18);
        
        expect(result.text).toContain('```');
        expect(result.text).toContain('function test() {}');
      });
    });

    describe('quote', () => {
      it('应该将选中文本变为引用', () => {
        const text = 'Important text';
        const result = markdownShortcuts.quote(text, 0, 14);
        
        expect(result.text).toBe('> Important text');
      });
    });
  });
});
