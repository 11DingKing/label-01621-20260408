import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { ViewMode, ThemeMode, EditorSettings, AppSettings } from '@/types';
import { logger } from '@/utils/logger';

/**
 * 默认编辑器设置
 */
const defaultEditorSettings: EditorSettings = {
  fontSize: 14,
  tabSize: 2,
  wordWrap: true,
  lineNumbers: true,
  minimap: false,
};

/**
 * 默认应用设置
 */
const defaultSettings: AppSettings = {
  theme: 'light',
  viewMode: 'split',
  sidebarVisible: true,
  sidebarWidth: 260,
  editor: defaultEditorSettings,
};

/**
 * 设置状态接口
 */
interface SettingsState extends AppSettings {
  // 主题操作
  setTheme: (theme: ThemeMode) => void;
  toggleTheme: () => void;
  
  // 视图操作
  setViewMode: (mode: ViewMode) => void;
  setSidebarVisible: (visible: boolean) => void;
  toggleSidebar: () => void;
  setSidebarWidth: (width: number) => void;
  
  // 编辑器设置
  setEditorSettings: (settings: Partial<EditorSettings>) => void;
  
  // 重置
  resetSettings: () => void;
}

/**
 * 设置状态管理（带持久化）
 */
export const useSettingsStore = create<SettingsState>()(
  persist(
    (set, get) => ({
      ...defaultSettings,

      setTheme: (theme: ThemeMode) => {
        logger.info('SettingsStore', '设置主题', { theme });
        logger.trackAction('theme:change', { theme });
        set({ theme });
        // 更新文档主题类名
        document.documentElement.setAttribute('data-theme', theme);
      },

      toggleTheme: () => {
        const currentTheme = get().theme;
        const newTheme = currentTheme === 'light' ? 'dark' : 'light';
        logger.info('SettingsStore', '切换主题', { from: currentTheme, to: newTheme });
        logger.trackAction('theme:toggle', { from: currentTheme, to: newTheme });
        set({ theme: newTheme });
        document.documentElement.setAttribute('data-theme', newTheme);
      },

      setViewMode: (mode: ViewMode) => {
        logger.info('SettingsStore', '设置视图模式', { mode });
        logger.trackAction('viewMode:change', { mode });
        set({ viewMode: mode });
      },

      setSidebarVisible: (visible: boolean) => {
        logger.debug('SettingsStore', '设置侧边栏可见性', { visible });
        set({ sidebarVisible: visible });
      },

      toggleSidebar: () => {
        const currentState = get().sidebarVisible;
        logger.debug('SettingsStore', '切换侧边栏', { visible: !currentState });
        logger.trackAction('sidebar:toggle', { visible: !currentState });
        set((state) => ({ sidebarVisible: !state.sidebarVisible }));
      },

      setSidebarWidth: (width: number) => {
        const clampedWidth = Math.max(200, Math.min(400, width));
        logger.debug('SettingsStore', '设置侧边栏宽度', { width: clampedWidth });
        set({ sidebarWidth: clampedWidth });
      },

      setEditorSettings: (settings: Partial<EditorSettings>) => {
        logger.info('SettingsStore', '更新编辑器设置', settings);
        logger.trackAction('editor:settings:change', settings);
        set((state) => ({
          editor: { ...state.editor, ...settings },
        }));
      },

      resetSettings: () => {
        logger.info('SettingsStore', '重置所有设置');
        logger.trackAction('settings:reset');
        set(defaultSettings);
        document.documentElement.setAttribute('data-theme', defaultSettings.theme);
      },
    }),
    {
      name: 'markdown-editor-settings',
      storage: createJSONStorage(() => localStorage),
      onRehydrateStorage: () => (state) => {
        // 恢复主题
        if (state?.theme) {
          logger.info('SettingsStore', '恢复持久化设置', { theme: state.theme });
          document.documentElement.setAttribute('data-theme', state.theme);
        }
      },
    }
  )
);
