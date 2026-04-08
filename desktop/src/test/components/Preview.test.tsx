/**
 * @vitest-environment happy-dom
 */

/**
 * 预览组件测试
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, screen, act, cleanup } from '@testing-library/react';
import Preview from '@/components/Preview';
import { useEditorStore } from '@/stores/editorStore';

describe('Preview', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    cleanup();
    vi.useRealTimers();
  });

  it('空状态显示提示', () => {
    render(<Preview />);
    expect(screen.getByText('开始编写 Markdown 内容...')).toBeInTheDocument();
  });

  it('渲染标题和段落', () => {
    act(() => { useEditorStore.getState().createTab('t1.md', null, '# 这是标题\n\n这是一段普通文本。'); });
    render(<Preview />);
    act(() => { vi.runOnlyPendingTimers(); });
    expect(screen.getByRole('heading', { level: 1 })).toBeInTheDocument();
    expect(screen.getByText('这是一段普通文本。')).toBeInTheDocument();
  });

  it('渲染内联格式', () => {
    act(() => { useEditorStore.getState().createTab('t2.md', null, '**粗体** *斜体* `code`'); });
    render(<Preview />);
    act(() => { vi.runOnlyPendingTimers(); });
    expect(screen.getByText('粗体').tagName.toLowerCase()).toBe('strong');
    expect(screen.getByText('斜体').tagName.toLowerCase()).toBe('em');
    expect(screen.getByText('code')).toBeInTheDocument();
  });

  it('渲染链接和块级元素', () => {
    act(() => { useEditorStore.getState().createTab('t3.md', null, '[链接](https://example.com)\n\n> 引用\n\n| A | B |\n|---|---|\n| 1 | 2 |'); });
    render(<Preview />);
    act(() => { vi.runOnlyPendingTimers(); });
    expect(screen.getByRole('link')).toHaveAttribute('href', 'https://example.com');
    expect(document.querySelector('blockquote')).toBeInTheDocument();
    expect(document.querySelector('table')).toBeInTheDocument();
  });

  it('渲染列表', () => {
    act(() => { useEditorStore.getState().createTab('t4.md', null, '- 项目1\n- 项目2'); });
    render(<Preview />);
    act(() => { vi.runOnlyPendingTimers(); });
    expect(screen.getByText('项目1')).toBeInTheDocument();
    expect(screen.getByText('项目2')).toBeInTheDocument();
  });
});
