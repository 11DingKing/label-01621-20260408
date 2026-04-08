import { create } from 'zustand';
import { FileTab } from '@/types';
import { logger } from '@/utils/logger';

/**
 * 生成简单的唯一 ID
 */
function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substring(2);
}

/**
 * 编辑器状态接口
 */
interface EditorState {
  tabs: FileTab[];
  activeTabId: string | null;
  
  // 获取器
  getActiveTab: () => FileTab | null;
  hasUnsavedChanges: () => boolean;
  
  // 操作
  createTab: (name?: string, path?: string, content?: string) => string;
  closeTab: (id: string) => void;
  setActiveTab: (id: string) => void;
  updateContent: (id: string, content: string) => void;
  markAsSaved: (id: string, path?: string, name?: string) => void;
  renameTab: (id: string, name: string) => void;
}

/**
 * 创建新的文件标签页
 */
function createNewTab(name?: string, path?: string, content?: string): FileTab {
  const tabContent = content ?? '';
  return {
    id: generateId(),
    name: name ?? '未命名.md',
    path: path ?? null,
    content: tabContent,
    savedContent: tabContent,
    isModified: false,
  };
}

/**
 * 编辑器状态管理
 */
export const useEditorStore = create<EditorState>((set, get) => {
  // 初始创建一个空标签页
  const initialTab = createNewTab();
  logger.info('EditorStore', '初始化编辑器状态', { tabId: initialTab.id });

  return {
    tabs: [initialTab],
    activeTabId: initialTab.id,

    getActiveTab: () => {
      const state = get();
      return state.tabs.find((tab) => tab.id === state.activeTabId) || null;
    },

    hasUnsavedChanges: () => {
      return get().tabs.some((tab) => tab.isModified);
    },

    createTab: (name?: string, path?: string, content?: string) => {
      // 检查是否已经打开了相同路径的文件
      if (path) {
        const existingTab = get().tabs.find((tab) => tab.path === path);
        if (existingTab) {
          logger.info('EditorStore', '文件已打开，切换到已有标签页', { path, tabId: existingTab.id });
          set({ activeTabId: existingTab.id });
          return existingTab.id;
        }
      }

      const newTab = createNewTab(name, path, content);
      logger.info('EditorStore', '创建新标签页', { name: newTab.name, path: newTab.path, tabId: newTab.id });
      set((state) => ({
        tabs: [...state.tabs, newTab],
        activeTabId: newTab.id,
      }));
      return newTab.id;
    },

    closeTab: (id: string) => {
      logger.info('EditorStore', '关闭标签页', { tabId: id });
      set((state) => {
        const tabIndex = state.tabs.findIndex((tab) => tab.id === id);
        if (tabIndex === -1) {
          logger.warn('EditorStore', '标签页不存在', { tabId: id });
          return state;
        }

        const newTabs = state.tabs.filter((tab) => tab.id !== id);
        
        // 如果关闭的是当前激活的标签页，切换到相邻标签页
        let newActiveId = state.activeTabId;
        if (state.activeTabId === id) {
          if (newTabs.length === 0) {
            // 如果没有标签页了，创建一个新的
            const newTab = createNewTab();
            logger.info('EditorStore', '所有标签页已关闭，创建新标签页', { tabId: newTab.id });
            return {
              tabs: [newTab],
              activeTabId: newTab.id,
            };
          } else {
            // 切换到相邻标签页
            const newIndex = Math.min(tabIndex, newTabs.length - 1);
            newActiveId = newTabs[newIndex].id;
          }
        }

        return {
          tabs: newTabs,
          activeTabId: newActiveId,
        };
      });
    },

    setActiveTab: (id: string) => {
      logger.debug('EditorStore', '切换活动标签页', { tabId: id });
      set({ activeTabId: id });
    },

    updateContent: (id: string, content: string) => {
      set((state) => ({
        tabs: state.tabs.map((tab) =>
          tab.id === id
            ? {
                ...tab,
                content,
                isModified: content !== tab.savedContent,
              }
            : tab
        ),
      }));
    },

    markAsSaved: (id: string, path?: string, name?: string) => {
      logger.info('EditorStore', '标记文件已保存', { tabId: id, path, name });
      set((state) => ({
        tabs: state.tabs.map((tab) =>
          tab.id === id
            ? {
                ...tab,
                path: path ?? tab.path,
                name: name ?? tab.name,
                savedContent: tab.content,
                isModified: false,
              }
            : tab
        ),
      }));
    },

    renameTab: (id: string, name: string) => {
      logger.info('EditorStore', '重命名标签页', { tabId: id, name });
      set((state) => ({
        tabs: state.tabs.map((tab) =>
          tab.id === id ? { ...tab, name } : tab
        ),
      }));
    },
  };
});
