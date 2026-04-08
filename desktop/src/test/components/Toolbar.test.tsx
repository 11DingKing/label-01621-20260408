/**
 * 工具栏组件测试
 */

import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { act } from '@testing-library/react';
import { ConfigProvider } from 'antd';
import Toolbar from '@/components/Toolbar';
import { useSettingsStore } from '@/stores/settingsStore';
import { useEditorStore } from '@/stores/editorStore';
import { useFileStore } from '@/stores/fileStore';

// 包装组件以提供 Ant Design 上下文
const renderToolbar = () => {
  return render(
    <ConfigProvider>
      <Toolbar />
    </ConfigProvider>
  );
};

describe('Toolbar', () => {
  beforeEach(() => {
    // 重置所有 stores
    act(() => {
      useSettingsStore.getState().resetSettings();
      useFileStore.getState().clearWorkspace();
    });
    vi.clearAllMocks();
  });

  describe('渲染', () => {
    it('应该正确渲染工具栏', () => {
      renderToolbar();
      
      // 工具栏容器应该存在
      const toolbar = document.querySelector('.toolbar-container');
      expect(toolbar).toBeInTheDocument();
    });

    it('应该显示视图模式切换按钮组', () => {
      renderToolbar();
      
      const viewModeGroup = document.querySelector('.view-mode-group');
      expect(viewModeGroup).toBeInTheDocument();
    });
  });

  describe('主题切换', () => {
    it('应该能切换主题', async () => {
      renderToolbar();
      
      const initialTheme = useSettingsStore.getState().theme;
      
      // 找到主题切换按钮（根据图标）
      const themeButton = document.querySelector('.toolbar-right .ant-btn');
      expect(themeButton).toBeInTheDocument();
      
      await act(async () => {
        fireEvent.click(themeButton!);
      });
      
      const newTheme = useSettingsStore.getState().theme;
      expect(newTheme).not.toBe(initialTheme);
    });
  });

  describe('侧边栏切换', () => {
    it('应该能切换侧边栏显示', async () => {
      renderToolbar();
      
      const initialState = useSettingsStore.getState().sidebarVisible;
      
      // 找到侧边栏切换按钮（第一个按钮）
      const sidebarButton = document.querySelector('.toolbar-left .ant-btn');
      expect(sidebarButton).toBeInTheDocument();
      
      await act(async () => {
        fireEvent.click(sidebarButton!);
      });
      
      const newState = useSettingsStore.getState().sidebarVisible;
      expect(newState).toBe(!initialState);
    });
  });

  describe('视图模式', () => {
    it('应该能切换到编辑模式', async () => {
      renderToolbar();
      
      const buttons = document.querySelectorAll('.view-mode-group .ant-btn');
      expect(buttons.length).toBeGreaterThanOrEqual(3);
      
      // 点击第一个按钮（编辑模式）
      await act(async () => {
        fireEvent.click(buttons[0]);
      });
      
      expect(useSettingsStore.getState().viewMode).toBe('editor');
    });

    it('应该能切换到预览模式', async () => {
      renderToolbar();
      
      const buttons = document.querySelectorAll('.view-mode-group .ant-btn');
      
      // 点击第二个按钮（预览模式）
      await act(async () => {
        fireEvent.click(buttons[1]);
      });
      
      expect(useSettingsStore.getState().viewMode).toBe('preview');
    });

    it('应该能切换到分屏模式', async () => {
      // 先设置为其他模式
      act(() => {
        useSettingsStore.getState().setViewMode('editor');
      });
      
      renderToolbar();
      
      const buttons = document.querySelectorAll('.view-mode-group .ant-btn');
      
      // 点击第三个按钮（分屏模式）
      await act(async () => {
        fireEvent.click(buttons[2]);
      });
      
      expect(useSettingsStore.getState().viewMode).toBe('split');
    });

    it('应该高亮当前活动的视图模式按钮', () => {
      act(() => {
        useSettingsStore.getState().setViewMode('split');
      });
      
      renderToolbar();
      
      const activeButton = document.querySelector('.view-mode-group .ant-btn.active, .view-mode-group .ant-btn-primary');
      expect(activeButton).toBeInTheDocument();
    });
  });

  describe('新建文件', () => {
    it('应该能创建新标签页', async () => {
      renderToolbar();
      
      const initialTabCount = useEditorStore.getState().tabs.length;
      
      // 找到新建文件按钮（FileAddOutlined 图标）
      const buttons = document.querySelectorAll('.toolbar-left .ant-btn');
      // 新建按钮应该是侧边栏切换按钮之后的第一个
      const newFileButton = buttons[1];
      
      await act(async () => {
        fireEvent.click(newFileButton);
      });
      
      const newTabCount = useEditorStore.getState().tabs.length;
      expect(newTabCount).toBe(initialTabCount + 1);
    });
  });
});
