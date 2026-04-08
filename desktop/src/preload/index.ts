import { contextBridge, ipcRenderer, IpcRendererEvent } from 'electron';

/**
 * 文件节点接口
 */
interface FileNode {
  name: string;
  path: string;
  isDirectory: boolean;
  children?: FileNode[];
}

/**
 * 文件操作结果
 */
interface FileResult {
  success?: boolean;
  content?: string;
  error?: string;
}

/**
 * 对话框打开文件结果
 */
interface OpenFileResult {
  path: string;
  name: string;
  content: string;
  error?: string;
}

/**
 * 对话框打开文件夹结果
 */
interface OpenFolderResult {
  path: string;
  name: string;
  files: FileNode[];
  error?: string;
}

/**
 * 对话框保存文件结果
 */
interface SaveFileResult {
  path: string;
  name: string;
  error?: string;
}

/**
 * 暴露给渲染进程的 API
 */
const electronAPI = {
  // 文件操作
  file: {
    read: (path: string): Promise<FileResult> =>
      ipcRenderer.invoke('file:read', { path }),
    
    write: (path: string, content: string): Promise<FileResult> =>
      ipcRenderer.invoke('file:write', { path, content }),
    
    readDir: (path: string): Promise<{ success?: boolean; files?: FileNode[]; error?: string }> =>
      ipcRenderer.invoke('file:readDir', { path }),
    
    exists: (path: string): Promise<{ exists: boolean }> =>
      ipcRenderer.invoke('file:exists', { path }),
  },

  // 对话框
  dialog: {
    openFile: (): Promise<OpenFileResult | null> =>
      ipcRenderer.invoke('dialog:openFile'),
    
    openFolder: (): Promise<OpenFolderResult | null> =>
      ipcRenderer.invoke('dialog:openFolder'),
    
    saveFile: (content: string, defaultPath?: string): Promise<SaveFileResult | null> =>
      ipcRenderer.invoke('dialog:saveFile', { content, defaultPath }),
    
    exportHtml: (html: string, title: string, isDark: boolean, defaultName?: string): Promise<SaveFileResult | null> =>
      ipcRenderer.invoke('dialog:exportHtml', { html, title, isDark, defaultName }),
  },

  // 应用信息
  app: {
    getVersion: (): Promise<{ version: string }> =>
      ipcRenderer.invoke('app:getVersion'),
  },

  // 窗口控制
  window: {
    minimize: (): Promise<void> => ipcRenderer.invoke('window:minimize'),
    maximize: (): Promise<void> => ipcRenderer.invoke('window:maximize'),
    close: (): Promise<void> => ipcRenderer.invoke('window:close'),
  },

  // 菜单命令监听
  onMenuCommand: (callback: (command: string) => void): (() => void) => {
    const handler = (_event: IpcRendererEvent, command: string) => callback(command);
    ipcRenderer.on('menu-command', handler);
    return () => ipcRenderer.removeListener('menu-command', handler);
  },
};

// 暴露 API 到渲染进程
contextBridge.exposeInMainWorld('electronAPI', electronAPI);

// 类型声明
export type ElectronAPI = typeof electronAPI;
