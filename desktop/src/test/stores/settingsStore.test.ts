/**
 * 设置状态管理测试
 */

import { describe, it, expect, beforeEach } from 'vitest';
import { useSettingsStore } from '@/stores/settingsStore';
import { act } from '@testing-library/react';

describe('SettingsStore', () => {
  beforeEach(() => {
    // 重置 store 状态
    act(() => {
      useSettingsStore.getState().resetSettings();
    });
  });

  describe('主题设置', () => {
    it('应该默认使用 light 主题', () => {
      const { theme } = useSettingsStore.getState();
      expect(theme).toBe('light');
    });

    it('应该能切换到 dark 主题', () => {
      act(() => {
        useSettingsStore.getState().setTheme('dark');
      });

      const { theme } = useSettingsStore.getState();
      expect(theme).toBe('dark');
    });

    it('应该能通过 toggleTheme 切换主题', () => {
      const initialTheme = useSettingsStore.getState().theme;
      
      act(() => {
        useSettingsStore.getState().toggleTheme();
      });

      const { theme } = useSettingsStore.getState();
      expect(theme).not.toBe(initialTheme);
    });

    it('应该在切换主题后更新 document 属性', () => {
      act(() => {
        useSettingsStore.getState().setTheme('dark');
      });

      expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
    });
  });

  describe('视图模式设置', () => {
    it('应该默认使用 split 视图模式', () => {
      const { viewMode } = useSettingsStore.getState();
      expect(viewMode).toBe('split');
    });

    it('应该能设置 editor 视图模式', () => {
      act(() => {
        useSettingsStore.getState().setViewMode('editor');
      });

      const { viewMode } = useSettingsStore.getState();
      expect(viewMode).toBe('editor');
    });

    it('应该能设置 preview 视图模式', () => {
      act(() => {
        useSettingsStore.getState().setViewMode('preview');
      });

      const { viewMode } = useSettingsStore.getState();
      expect(viewMode).toBe('preview');
    });
  });

  describe('侧边栏设置', () => {
    it('应该默认显示侧边栏', () => {
      const { sidebarVisible } = useSettingsStore.getState();
      expect(sidebarVisible).toBe(true);
    });

    it('应该能隐藏侧边栏', () => {
      act(() => {
        useSettingsStore.getState().setSidebarVisible(false);
      });

      const { sidebarVisible } = useSettingsStore.getState();
      expect(sidebarVisible).toBe(false);
    });

    it('应该能通过 toggleSidebar 切换侧边栏', () => {
      const initialState = useSettingsStore.getState().sidebarVisible;
      
      act(() => {
        useSettingsStore.getState().toggleSidebar();
      });

      const { sidebarVisible } = useSettingsStore.getState();
      expect(sidebarVisible).toBe(!initialState);
    });

    it('应该有默认的侧边栏宽度', () => {
      const { sidebarWidth } = useSettingsStore.getState();
      expect(sidebarWidth).toBe(260);
    });

    it('应该能设置侧边栏宽度', () => {
      act(() => {
        useSettingsStore.getState().setSidebarWidth(300);
      });

      const { sidebarWidth } = useSettingsStore.getState();
      expect(sidebarWidth).toBe(300);
    });

    it('应该限制侧边栏最小宽度', () => {
      act(() => {
        useSettingsStore.getState().setSidebarWidth(100);
      });

      const { sidebarWidth } = useSettingsStore.getState();
      expect(sidebarWidth).toBe(200); // 最小宽度
    });

    it('应该限制侧边栏最大宽度', () => {
      act(() => {
        useSettingsStore.getState().setSidebarWidth(500);
      });

      const { sidebarWidth } = useSettingsStore.getState();
      expect(sidebarWidth).toBe(400); // 最大宽度
    });
  });

  describe('编辑器设置', () => {
    it('应该有默认的编辑器设置', () => {
      const { editor } = useSettingsStore.getState();
      
      expect(editor.fontSize).toBe(14);
      expect(editor.tabSize).toBe(2);
      expect(editor.wordWrap).toBe(true);
      expect(editor.lineNumbers).toBe(true);
      expect(editor.minimap).toBe(false);
    });

    it('应该能更新编辑器设置', () => {
      act(() => {
        useSettingsStore.getState().setEditorSettings({
          fontSize: 16,
          tabSize: 4,
        });
      });

      const { editor } = useSettingsStore.getState();
      expect(editor.fontSize).toBe(16);
      expect(editor.tabSize).toBe(4);
      // 其他设置应保持不变
      expect(editor.wordWrap).toBe(true);
    });
  });

  describe('重置设置', () => {
    it('应该能重置所有设置到默认值', () => {
      // 先修改一些设置
      act(() => {
        useSettingsStore.getState().setTheme('dark');
        useSettingsStore.getState().setViewMode('preview');
        useSettingsStore.getState().setSidebarVisible(false);
      });

      // 重置
      act(() => {
        useSettingsStore.getState().resetSettings();
      });

      const state = useSettingsStore.getState();
      expect(state.theme).toBe('light');
      expect(state.viewMode).toBe('split');
      expect(state.sidebarVisible).toBe(true);
    });
  });
});
