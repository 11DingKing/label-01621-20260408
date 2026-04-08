import { create } from 'zustand';
import { FileNode } from '@/types';
import { logger } from '@/utils/logger';

/**
 * 文件管理状态接口
 */
interface FileState {
  workspacePath: string | null;
  workspaceName: string | null;
  fileTree: FileNode[];
  expandedKeys: string[];
  selectedKey: string | null;
  loading: boolean;

  // 操作
  setWorkspace: (path: string, name: string, files: FileNode[]) => void;
  clearWorkspace: () => void;
  setFileTree: (files: FileNode[]) => void;
  setExpandedKeys: (keys: string[]) => void;
  toggleExpanded: (key: string) => void;
  setSelectedKey: (key: string | null) => void;
  setLoading: (loading: boolean) => void;
  refreshWorkspace: () => Promise<void>;
}

/**
 * 文件管理状态
 */
export const useFileStore = create<FileState>((set, get) => ({
  workspacePath: null,
  workspaceName: null,
  fileTree: [],
  expandedKeys: [],
  selectedKey: null,
  loading: false,

  setWorkspace: (path: string, name: string, files: FileNode[]) => {
    logger.info('FileStore', '设置工作区', { path, name, fileCount: files.length });
    logger.trackAction('workspace:open', { path, name });
    set({
      workspacePath: path,
      workspaceName: name,
      fileTree: files,
      expandedKeys: [path],
      selectedKey: null,
    });
  },

  clearWorkspace: () => {
    logger.info('FileStore', '清空工作区');
    logger.trackAction('workspace:close');
    set({
      workspacePath: null,
      workspaceName: null,
      fileTree: [],
      expandedKeys: [],
      selectedKey: null,
    });
  },

  setFileTree: (files: FileNode[]) => {
    logger.debug('FileStore', '更新文件树', { fileCount: files.length });
    set({ fileTree: files });
  },

  setExpandedKeys: (keys: string[]) => {
    logger.debug('FileStore', '更新展开状态', { expandedCount: keys.length });
    set({ expandedKeys: keys });
  },

  toggleExpanded: (key: string) => {
    set((state) => {
      const isExpanding = !state.expandedKeys.includes(key);
      logger.debug('FileStore', isExpanding ? '展开文件夹' : '折叠文件夹', { key });
      const newKeys = isExpanding
        ? [...state.expandedKeys, key]
        : state.expandedKeys.filter((k) => k !== key);
      return { expandedKeys: newKeys };
    });
  },

  setSelectedKey: (key: string | null) => {
    if (key) {
      logger.debug('FileStore', '选中文件', { key });
      logger.trackAction('file:select', { path: key });
    }
    set({ selectedKey: key });
  },

  setLoading: (loading: boolean) => {
    set({ loading });
  },

  refreshWorkspace: async () => {
    const { workspacePath } = get();
    if (!workspacePath || !window.electronAPI) return;

    logger.info('FileStore', '刷新工作区', { path: workspacePath });
    logger.startTimer('refreshWorkspace');
    
    set({ loading: true });
    try {
      const result = await window.electronAPI.file.readDir(workspacePath);
      if (result.success && result.files) {
        set({ fileTree: result.files });
        logger.info('FileStore', '工作区刷新完成', { fileCount: result.files.length });
      } else {
        logger.warn('FileStore', '工作区刷新失败', { error: result.error });
      }
    } catch (error) {
      logger.trackError('FileStore', error, { action: 'refreshWorkspace', path: workspacePath });
    } finally {
      set({ loading: false });
      logger.endTimer('refreshWorkspace');
    }
  },
}));
