/**
 * 文件节点接口
 */
export interface FileNode {
  name: string;
  path: string;
  isDirectory: boolean;
  children?: FileNode[];
}

/**
 * 文件标签页
 */
export interface FileTab {
  id: string;
  name: string;
  path: string | null;
  content: string;
  savedContent: string;
  isModified: boolean;
}

/**
 * 视图模式
 */
export type ViewMode = 'editor' | 'preview' | 'split';

/**
 * 主题模式
 */
export type ThemeMode = 'light' | 'dark';

/**
 * 编辑器设置
 */
export interface EditorSettings {
  fontSize: number;
  tabSize: number;
  wordWrap: boolean;
  lineNumbers: boolean;
  minimap: boolean;
}

/**
 * 应用设置
 */
export interface AppSettings {
  theme: ThemeMode;
  viewMode: ViewMode;
  sidebarVisible: boolean;
  sidebarWidth: number;
  editor: EditorSettings;
}

/**
 * Electron API 类型声明
 */
export interface ElectronAPI {
  file: {
    read: (path: string) => Promise<{ success?: boolean; content?: string; error?: string }>;
    write: (path: string, content: string) => Promise<{ success?: boolean; error?: string }>;
    readDir: (path: string) => Promise<{ success?: boolean; files?: FileNode[]; error?: string }>;
    exists: (path: string) => Promise<{ exists: boolean }>;
  };
  dialog: {
    openFile: () => Promise<{ path: string; name: string; content: string; error?: string } | null>;
    openFolder: () => Promise<{ path: string; name: string; files: FileNode[]; error?: string } | null>;
    saveFile: (content: string, defaultPath?: string) => Promise<{ path: string; name: string; error?: string } | null>;
    exportHtml: (html: string, title: string, isDark: boolean, defaultName?: string) => Promise<{ path: string; name: string; error?: string } | null>;
  };
  app: {
    getVersion: () => Promise<{ version: string }>;
  };
  window: {
    minimize: () => Promise<void>;
    maximize: () => Promise<void>;
    close: () => Promise<void>;
  };
  onMenuCommand: (callback: (command: string) => void) => () => void;
}

declare global {
  interface Window {
    electronAPI?: ElectronAPI;
  }
}
