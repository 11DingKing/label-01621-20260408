/**
 * 编辑器状态管理测试
 */

import { describe, it, expect, beforeEach } from 'vitest';
import { useEditorStore } from '@/stores/editorStore';
import { act } from '@testing-library/react';

describe('EditorStore', () => {
  beforeEach(() => {
    // 重置 store 状态
    const store = useEditorStore.getState();
    // 关闭所有标签页，会自动创建一个新的
    store.tabs.forEach((tab) => {
      if (store.tabs.length > 1) {
        store.closeTab(tab.id);
      }
    });
  });

  describe('初始状态', () => {
    it('应该有一个初始标签页', () => {
      const { tabs } = useEditorStore.getState();
      expect(tabs.length).toBeGreaterThanOrEqual(1);
    });

    it('应该有一个活动标签页', () => {
      const { activeTabId } = useEditorStore.getState();
      expect(activeTabId).not.toBeNull();
    });
  });

  describe('createTab', () => {
    it('应该创建新标签页', () => {
      const store = useEditorStore.getState();
      const initialCount = store.tabs.length;
      
      act(() => {
        store.createTab('test.md', '/path/test.md', '# Test');
      });

      const { tabs } = useEditorStore.getState();
      expect(tabs.length).toBe(initialCount + 1);
    });

    it('应该设置新标签页为活动状态', () => {
      const store = useEditorStore.getState();
      
      let newTabId: string;
      act(() => {
        newTabId = store.createTab('test.md');
      });

      const { activeTabId } = useEditorStore.getState();
      expect(activeTabId).toBe(newTabId!);
    });

    it('应该复用已打开的相同路径文件', () => {
      const store = useEditorStore.getState();
      const path = '/path/to/file.md';
      
      let firstTabId: string;
      let secondTabId: string;
      
      act(() => {
        firstTabId = store.createTab('file.md', path, 'content');
      });
      
      const countAfterFirst = useEditorStore.getState().tabs.length;
      
      act(() => {
        secondTabId = useEditorStore.getState().createTab('file.md', path, 'content');
      });

      const { tabs } = useEditorStore.getState();
      expect(tabs.length).toBe(countAfterFirst);
      expect(firstTabId!).toBe(secondTabId!);
    });

    it('应该使用默认名称创建未命名标签页', () => {
      const store = useEditorStore.getState();
      
      act(() => {
        store.createTab();
      });

      const { tabs } = useEditorStore.getState();
      const lastTab = tabs[tabs.length - 1];
      expect(lastTab.name).toBe('未命名.md');
    });
  });

  describe('closeTab', () => {
    it('应该关闭标签页', () => {
      const store = useEditorStore.getState();
      
      let tabId: string;
      act(() => {
        tabId = store.createTab('test.md');
      });

      const countBefore = useEditorStore.getState().tabs.length;
      
      act(() => {
        useEditorStore.getState().closeTab(tabId!);
      });

      const { tabs } = useEditorStore.getState();
      expect(tabs.length).toBe(countBefore - 1);
    });

    it('应该在关闭最后一个标签页时创建新标签页', () => {
      // 先确保只有一个标签页
      const store = useEditorStore.getState();
      while (store.tabs.length > 1) {
        store.closeTab(store.tabs[0].id);
      }

      const lastTab = useEditorStore.getState().tabs[0];
      
      act(() => {
        useEditorStore.getState().closeTab(lastTab.id);
      });

      const { tabs } = useEditorStore.getState();
      expect(tabs.length).toBe(1);
      expect(tabs[0].id).not.toBe(lastTab.id);
    });

    it('应该切换到相邻标签页', () => {
      const store = useEditorStore.getState();
      
      let tab1Id: string;
      let tab2Id: string;
      
      act(() => {
        tab1Id = store.createTab('tab1.md');
        tab2Id = useEditorStore.getState().createTab('tab2.md');
      });

      // 确保 tab2 是活动的
      expect(useEditorStore.getState().activeTabId).toBe(tab2Id!);
      
      act(() => {
        useEditorStore.getState().closeTab(tab2Id!);
      });

      // 应该切换到 tab1 或其他相邻标签
      expect(useEditorStore.getState().activeTabId).not.toBe(tab2Id!);
    });
  });

  describe('updateContent', () => {
    it('应该更新标签页内容', () => {
      const store = useEditorStore.getState();
      
      let tabId: string;
      act(() => {
        tabId = store.createTab('test.md', null, 'initial');
      });

      act(() => {
        useEditorStore.getState().updateContent(tabId!, 'updated content');
      });

      const tab = useEditorStore.getState().tabs.find((t) => t.id === tabId!);
      expect(tab?.content).toBe('updated content');
    });

    it('应该标记内容已修改', () => {
      const store = useEditorStore.getState();
      
      let tabId: string;
      act(() => {
        tabId = store.createTab('test.md', null, 'initial');
      });

      act(() => {
        useEditorStore.getState().updateContent(tabId!, 'modified');
      });

      const tab = useEditorStore.getState().tabs.find((t) => t.id === tabId!);
      expect(tab?.isModified).toBe(true);
    });

    it('应该在内容恢复原样时取消修改标记', () => {
      const store = useEditorStore.getState();
      const originalContent = 'original';
      
      let tabId: string;
      act(() => {
        tabId = store.createTab('test.md', null, originalContent);
      });

      // 修改内容
      act(() => {
        useEditorStore.getState().updateContent(tabId!, 'modified');
      });

      // 恢复原内容
      act(() => {
        useEditorStore.getState().updateContent(tabId!, originalContent);
      });

      const tab = useEditorStore.getState().tabs.find((t) => t.id === tabId!);
      expect(tab?.isModified).toBe(false);
    });
  });

  describe('markAsSaved', () => {
    it('应该清除修改标记', () => {
      const store = useEditorStore.getState();
      
      let tabId: string;
      act(() => {
        tabId = store.createTab('test.md', null, 'initial');
        useEditorStore.getState().updateContent(tabId!, 'modified');
      });

      act(() => {
        useEditorStore.getState().markAsSaved(tabId!);
      });

      const tab = useEditorStore.getState().tabs.find((t) => t.id === tabId!);
      expect(tab?.isModified).toBe(false);
    });

    it('应该更新保存的内容', () => {
      const store = useEditorStore.getState();
      
      let tabId: string;
      act(() => {
        tabId = store.createTab('test.md', null, 'initial');
        useEditorStore.getState().updateContent(tabId!, 'new content');
        useEditorStore.getState().markAsSaved(tabId!);
      });

      const tab = useEditorStore.getState().tabs.find((t) => t.id === tabId!);
      expect(tab?.savedContent).toBe('new content');
    });

    it('应该更新文件路径和名称', () => {
      const store = useEditorStore.getState();
      
      let tabId: string;
      act(() => {
        tabId = store.createTab();
        useEditorStore.getState().markAsSaved(tabId!, '/new/path.md', 'path.md');
      });

      const tab = useEditorStore.getState().tabs.find((t) => t.id === tabId!);
      expect(tab?.path).toBe('/new/path.md');
      expect(tab?.name).toBe('path.md');
    });
  });

  describe('getActiveTab', () => {
    it('应该返回当前活动的标签页', () => {
      const store = useEditorStore.getState();
      
      act(() => {
        store.createTab('active.md', '/path/active.md', 'content');
      });

      const activeTab = useEditorStore.getState().getActiveTab();
      expect(activeTab).not.toBeNull();
      expect(activeTab?.name).toBe('active.md');
    });
  });

  describe('hasUnsavedChanges', () => {
    it('应该检测到未保存的更改', () => {
      const store = useEditorStore.getState();
      
      let tabId: string;
      act(() => {
        tabId = store.createTab('test.md', null, 'initial');
        useEditorStore.getState().updateContent(tabId!, 'modified');
      });

      expect(useEditorStore.getState().hasUnsavedChanges()).toBe(true);
    });

    it('应该在没有更改时返回 false', () => {
      const store = useEditorStore.getState();
      
      act(() => {
        store.createTab('test.md', null, 'content');
      });

      expect(useEditorStore.getState().hasUnsavedChanges()).toBe(false);
    });
  });
});
