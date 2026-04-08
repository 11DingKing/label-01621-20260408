/**
 * 文件树组件测试
 */

import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { act } from '@testing-library/react';
import { ConfigProvider } from 'antd';
import FileTree from '@/components/FileTree';
import { useFileStore } from '@/stores/fileStore';
import { useEditorStore } from '@/stores/editorStore';

// 包装组件以提供 Ant Design 上下文
const renderFileTree = () => {
  return render(
    <ConfigProvider>
      <FileTree />
    </ConfigProvider>
  );
};

// Mock 文件数据
const mockFiles = [
  {
    name: 'docs',
    path: '/workspace/docs',
    isDirectory: true,
    children: [
      { name: 'readme.md', path: '/workspace/docs/readme.md', isDirectory: false },
      { name: 'guide.md', path: '/workspace/docs/guide.md', isDirectory: false },
    ],
  },
  { name: 'index.md', path: '/workspace/index.md', isDirectory: false },
  { name: 'config.json', path: '/workspace/config.json', isDirectory: false },
];

describe('FileTree', () => {
  beforeEach(() => {
    // 重置 stores
    act(() => {
      useFileStore.getState().clearWorkspace();
    });
    vi.clearAllMocks();
  });

  describe('空状态', () => {
    it('应该在没有工作区时显示空状态', () => {
      renderFileTree();
      
      const emptyState = document.querySelector('.file-tree-empty');
      expect(emptyState).toBeInTheDocument();
    });

    it('应该显示提示文本', () => {
      renderFileTree();
      
      expect(screen.getByText('打开文件夹开始编辑')).toBeInTheDocument();
    });
  });

  describe('工作区为空', () => {
    it('应该在工作区为空时显示空状态', () => {
      act(() => {
        useFileStore.getState().setWorkspace('/empty', 'empty', []);
      });
      
      renderFileTree();
      
      expect(screen.getByText('文件夹为空')).toBeInTheDocument();
    });
  });

  describe('文件树渲染', () => {
    it('应该正确渲染文件树', () => {
      act(() => {
        useFileStore.getState().setWorkspace('/workspace', 'workspace', mockFiles);
      });
      
      renderFileTree();
      
      const treeContainer = document.querySelector('.file-tree-container');
      expect(treeContainer).toBeInTheDocument();
    });

    it('应该显示文件夹', () => {
      act(() => {
        useFileStore.getState().setWorkspace('/workspace', 'workspace', mockFiles);
      });
      
      renderFileTree();
      
      expect(screen.getByText('docs')).toBeInTheDocument();
    });

    it('应该显示文件', () => {
      act(() => {
        useFileStore.getState().setWorkspace('/workspace', 'workspace', mockFiles);
      });
      
      renderFileTree();
      
      expect(screen.getByText('index.md')).toBeInTheDocument();
    });
  });

  describe('文件夹展开/折叠', () => {
    it('应该能展开文件夹', async () => {
      act(() => {
        useFileStore.getState().setWorkspace('/workspace', 'workspace', mockFiles);
        useFileStore.getState().setExpandedKeys(['/workspace/docs']);
      });
      
      renderFileTree();
      
      // 展开后应该能看到子文件
      await waitFor(() => {
        expect(screen.getByText('readme.md')).toBeInTheDocument();
      });
    });

    it('应该记录展开的键', () => {
      act(() => {
        useFileStore.getState().setWorkspace('/workspace', 'workspace', mockFiles);
        useFileStore.getState().setExpandedKeys(['/workspace', '/workspace/docs']);
      });
      
      const state = useFileStore.getState();
      expect(state.expandedKeys).toContain('/workspace/docs');
    });
  });

  describe('文件选择', () => {
    it('应该能选中文件', async () => {
      // Mock readFileContent
      if (window.electronAPI) {
        window.electronAPI.file.read = vi.fn().mockResolvedValue({
          success: true,
          content: '# Test Content',
        });
      }
      
      act(() => {
        useFileStore.getState().setWorkspace('/workspace', 'workspace', mockFiles);
      });
      
      renderFileTree();
      
      const fileNode = screen.getByText('index.md');
      
      await act(async () => {
        fireEvent.click(fileNode);
      });
      
      expect(useFileStore.getState().selectedKey).toBe('/workspace/index.md');
    });
  });

  describe('加载状态', () => {
    it('应该在加载时显示加载指示器', () => {
      act(() => {
        useFileStore.getState().setLoading(true);
      });
      
      renderFileTree();
      
      const loading = document.querySelector('.file-tree-loading');
      expect(loading).toBeInTheDocument();
    });
  });

  describe('文件图标', () => {
    it('应该为文件树设置工作区后渲染内容', () => {
      act(() => {
        useFileStore.getState().setWorkspace('/workspace', 'workspace', mockFiles);
      });
      
      renderFileTree();
      
      // 验证 store 状态已更新
      const state = useFileStore.getState();
      expect(state.workspacePath).toBe('/workspace');
      expect(state.fileTree.length).toBeGreaterThan(0);
    });
  });
});
