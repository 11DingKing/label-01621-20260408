/**
 * 文件状态管理测试
 */

import { describe, it, expect, beforeEach, vi } from 'vitest';
import { useFileStore } from '@/stores/fileStore';
import { act } from '@testing-library/react';

describe('FileStore', () => {
  beforeEach(() => {
    // 重置 store 状态
    act(() => {
      useFileStore.getState().clearWorkspace();
    });
  });

  describe('初始状态', () => {
    it('应该没有工作区', () => {
      const state = useFileStore.getState();
      
      expect(state.workspacePath).toBeNull();
      expect(state.workspaceName).toBeNull();
      expect(state.fileTree).toEqual([]);
    });

    it('应该没有选中的文件', () => {
      const state = useFileStore.getState();
      
      expect(state.selectedKey).toBeNull();
    });

    it('应该不在加载状态', () => {
      const state = useFileStore.getState();
      
      expect(state.loading).toBe(false);
    });
  });

  describe('setWorkspace', () => {
    it('应该设置工作区信息', () => {
      const mockFiles = [
        { name: 'file1.md', path: '/workspace/file1.md', isDirectory: false },
        { name: 'folder', path: '/workspace/folder', isDirectory: true, children: [] },
      ];

      act(() => {
        useFileStore.getState().setWorkspace('/workspace', 'workspace', mockFiles);
      });

      const state = useFileStore.getState();
      expect(state.workspacePath).toBe('/workspace');
      expect(state.workspaceName).toBe('workspace');
      expect(state.fileTree).toEqual(mockFiles);
    });

    it('应该自动展开根目录', () => {
      act(() => {
        useFileStore.getState().setWorkspace('/workspace', 'workspace', []);
      });

      const state = useFileStore.getState();
      expect(state.expandedKeys).toContain('/workspace');
    });

    it('应该清除之前的选中状态', () => {
      act(() => {
        useFileStore.getState().setSelectedKey('/old/file.md');
        useFileStore.getState().setWorkspace('/workspace', 'workspace', []);
      });

      const state = useFileStore.getState();
      expect(state.selectedKey).toBeNull();
    });
  });

  describe('clearWorkspace', () => {
    it('应该清除所有工作区信息', () => {
      act(() => {
        useFileStore.getState().setWorkspace('/workspace', 'workspace', [
          { name: 'file.md', path: '/workspace/file.md', isDirectory: false },
        ]);
        useFileStore.getState().clearWorkspace();
      });

      const state = useFileStore.getState();
      expect(state.workspacePath).toBeNull();
      expect(state.workspaceName).toBeNull();
      expect(state.fileTree).toEqual([]);
      expect(state.expandedKeys).toEqual([]);
      expect(state.selectedKey).toBeNull();
    });
  });

  describe('setFileTree', () => {
    it('应该更新文件树', () => {
      const newFiles = [
        { name: 'new.md', path: '/workspace/new.md', isDirectory: false },
      ];

      act(() => {
        useFileStore.getState().setFileTree(newFiles);
      });

      const state = useFileStore.getState();
      expect(state.fileTree).toEqual(newFiles);
    });
  });

  describe('展开/折叠操作', () => {
    it('应该设置展开的键', () => {
      const keys = ['/path/a', '/path/b'];

      act(() => {
        useFileStore.getState().setExpandedKeys(keys);
      });

      const state = useFileStore.getState();
      expect(state.expandedKeys).toEqual(keys);
    });

    it('应该切换展开状态 - 展开', () => {
      act(() => {
        useFileStore.getState().toggleExpanded('/path/folder');
      });

      const state = useFileStore.getState();
      expect(state.expandedKeys).toContain('/path/folder');
    });

    it('应该切换展开状态 - 折叠', () => {
      act(() => {
        useFileStore.getState().setExpandedKeys(['/path/folder']);
        useFileStore.getState().toggleExpanded('/path/folder');
      });

      const state = useFileStore.getState();
      expect(state.expandedKeys).not.toContain('/path/folder');
    });
  });

  describe('选中操作', () => {
    it('应该设置选中的键', () => {
      act(() => {
        useFileStore.getState().setSelectedKey('/path/file.md');
      });

      const state = useFileStore.getState();
      expect(state.selectedKey).toBe('/path/file.md');
    });

    it('应该能清除选中状态', () => {
      act(() => {
        useFileStore.getState().setSelectedKey('/path/file.md');
        useFileStore.getState().setSelectedKey(null);
      });

      const state = useFileStore.getState();
      expect(state.selectedKey).toBeNull();
    });
  });

  describe('加载状态', () => {
    it('应该能设置加载状态', () => {
      act(() => {
        useFileStore.getState().setLoading(true);
      });

      expect(useFileStore.getState().loading).toBe(true);

      act(() => {
        useFileStore.getState().setLoading(false);
      });

      expect(useFileStore.getState().loading).toBe(false);
    });
  });

  describe('refreshWorkspace', () => {
    it('应该在没有工作区时不执行', async () => {
      const readDirMock = vi.fn();
      if (window.electronAPI) {
        window.electronAPI.file.readDir = readDirMock;
      }

      await act(async () => {
        await useFileStore.getState().refreshWorkspace();
      });

      expect(readDirMock).not.toHaveBeenCalled();
    });

    it('应该刷新工作区文件树', async () => {
      const mockFiles = [
        { name: 'refreshed.md', path: '/workspace/refreshed.md', isDirectory: false },
      ];
      
      if (window.electronAPI) {
        window.electronAPI.file.readDir = vi.fn().mockResolvedValue({
          success: true,
          files: mockFiles,
        });
      }

      act(() => {
        useFileStore.getState().setWorkspace('/workspace', 'workspace', []);
      });

      await act(async () => {
        await useFileStore.getState().refreshWorkspace();
      });

      const state = useFileStore.getState();
      expect(state.fileTree).toEqual(mockFiles);
    });
  });
});
