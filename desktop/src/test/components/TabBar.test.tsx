/**
 * @vitest-environment happy-dom
 */

/**
 * 标签栏组件测试
 */

import { describe, it, expect, afterEach, vi } from 'vitest';
import { render, screen, fireEvent, act, cleanup } from '@testing-library/react';
import { ConfigProvider } from 'antd';
import TabBar from '@/components/TabBar';
import { useEditorStore } from '@/stores/editorStore';

const renderTabBar = () => {
  return render(
    <ConfigProvider>
      <TabBar />
    </ConfigProvider>
  );
};

describe('TabBar', () => {
  afterEach(() => {
    cleanup();
  });

  it('渲染标签栏和标签页', () => {
    renderTabBar();
    expect(document.querySelector('.tab-bar-container')).toBeInTheDocument();
    expect(document.querySelectorAll('.ant-tabs-tab').length).toBeGreaterThanOrEqual(1);
  });

  it('显示文件名和切换标签页', async () => {
    const store = useEditorStore.getState();
    let tab1Id: string;
    let tab2Id: string;
    act(() => {
      tab1Id = store.createTab('file1.md', '/path/file1.md', 'Content 1');
      tab2Id = useEditorStore.getState().createTab('file2.md', '/path/file2.md', 'Content 2');
    });
    renderTabBar();
    expect(screen.getByText('file1.md')).toBeInTheDocument();
    expect(useEditorStore.getState().activeTabId).toBe(tab2Id!);
    const tab1 = screen.getByText('file1.md');
    await act(async () => {
      fireEvent.click(tab1);
    });
    expect(useEditorStore.getState().activeTabId).toBe(tab1Id!);
  });

  it('修改指示器和关闭按钮', () => {
    const store = useEditorStore.getState();
    let tabId: string;
    act(() => {
      tabId = store.createTab('modified.md', null, 'initial');
      useEditorStore.getState().updateContent(tabId!, 'modified content');
    });
    renderTabBar();
    expect(screen.getByText(/•\s*modified\.md/)).toBeInTheDocument();
    expect(document.querySelectorAll('.tab-close').length).toBeGreaterThanOrEqual(1);
  });

  it('高亮活动标签页和显示图标', () => {
    const store = useEditorStore.getState();
    act(() => {
      store.createTab('readme.md', '/path/readme.md', '# README');
    });
    renderTabBar();
    expect(document.querySelectorAll('.ant-tabs-tab-active').length).toBe(1);
    expect(document.querySelectorAll('.tab-icon').length).toBeGreaterThanOrEqual(1);
  });
});
