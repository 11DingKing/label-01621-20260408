/**
 * 状态栏组件测试
 */

import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { act } from '@testing-library/react';
import StatusBar from '@/components/StatusBar';
import { useEditorStore } from '@/stores/editorStore';
import { useSettingsStore } from '@/stores/settingsStore';

describe('StatusBar', () => {
  beforeEach(() => {
    // 重置 stores
    act(() => {
      useSettingsStore.getState().resetSettings();
    });
  });

  it('应该渲染状态栏', () => {
    render(<StatusBar />);
    
    // 应该显示 Markdown 标识
    expect(screen.getByText('Markdown')).toBeInTheDocument();
  });

  it('应该显示视图模式', () => {
    act(() => {
      useSettingsStore.getState().setViewMode('split');
    });

    render(<StatusBar />);
    
    expect(screen.getByText('分屏模式')).toBeInTheDocument();
  });

  it('应该显示编辑器模式', () => {
    act(() => {
      useSettingsStore.getState().setViewMode('editor');
    });

    render(<StatusBar />);
    
    expect(screen.getByText('编辑模式')).toBeInTheDocument();
  });

  it('应该显示预览模式', () => {
    act(() => {
      useSettingsStore.getState().setViewMode('preview');
    });

    render(<StatusBar />);
    
    expect(screen.getByText('预览模式')).toBeInTheDocument();
  });

  it('应该显示行数统计', () => {
    const store = useEditorStore.getState();
    
    act(() => {
      store.createTab('test.md', null, 'Line 1\nLine 2\nLine 3');
    });

    render(<StatusBar />);
    
    expect(screen.getByText('3 行')).toBeInTheDocument();
  });

  it('应该显示文件保存状态', () => {
    const store = useEditorStore.getState();
    
    act(() => {
      store.createTab('test.md', '/path/test.md', 'content');
    });

    render(<StatusBar />);
    
    expect(screen.getByText('已保存')).toBeInTheDocument();
  });

  it('应该显示文件修改状态', () => {
    const store = useEditorStore.getState();
    
    let tabId: string;
    act(() => {
      tabId = store.createTab('test.md', null, 'initial');
      useEditorStore.getState().updateContent(tabId!, 'modified');
    });

    render(<StatusBar />);
    
    expect(screen.getByText('已修改')).toBeInTheDocument();
  });
});
