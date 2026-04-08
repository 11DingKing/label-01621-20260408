import { useEffect, useCallback, useMemo } from 'react';
import type { FC } from 'react';
import { ConfigProvider, theme as antdTheme, Modal } from 'antd';
import zhCN from 'antd/locale/zh_CN';
import {
  Toolbar,
  TabBar,
  Sidebar,
  Editor,
  Preview,
  StatusBar,
} from '@/components';
import { useSettingsStore, useEditorStore, useFileStore } from '@/stores';
import { openFile, openFolder, saveFile, saveFileAs, exportToHtml } from '@/utils';
import { getDocumentTitle } from '@/utils/markdown';
import './MainLayout.scss';

/**
 * 主布局组件
 */
const MainLayout: FC = () => {
  const { theme, viewMode, sidebarVisible, sidebarWidth, toggleTheme, setViewMode, toggleSidebar } =
    useSettingsStore();
  const { createTab, getActiveTab, markAsSaved } = useEditorStore();
  const { setWorkspace } = useFileStore();

  // Ant Design 主题配置
  const antdThemeConfig = useMemo(
    () => ({
      algorithm: theme === 'dark' ? antdTheme.darkAlgorithm : antdTheme.defaultAlgorithm,
      token: {
        colorPrimary: '#1677ff',
        borderRadius: 6,
        colorBgContainer: theme === 'dark' ? '#1f1f1f' : '#ffffff',
        colorBgElevated: theme === 'dark' ? '#2a2a2a' : '#ffffff',
      },
    }),
    [theme]
  );

  // 处理菜单命令
  const handleMenuCommand = useCallback(
    async (command: string) => {
      const activeTab = getActiveTab();

      switch (command) {
        case 'file:new':
          createTab();
          break;

        case 'file:open': {
          const fileResult = await openFile();
          if (fileResult) {
            createTab(fileResult.name, fileResult.path, fileResult.content);
          }
          break;
        }

        case 'file:openFolder': {
          const folderResult = await openFolder();
          if (folderResult) {
            setWorkspace(folderResult.path, folderResult.name, folderResult.files);
          }
          break;
        }

        case 'file:save':
          if (activeTab) {
            const saveResult = await saveFile(activeTab.content, activeTab.path);
            if (saveResult) {
              markAsSaved(activeTab.id, saveResult.path, saveResult.name);
            }
          }
          break;

        case 'file:saveAs':
          if (activeTab) {
            const saveAsResult = await saveFileAs(
              activeTab.content,
              activeTab.path || undefined
            );
            if (saveAsResult) {
              markAsSaved(activeTab.id, saveAsResult.path, saveAsResult.name);
            }
          }
          break;

        case 'file:exportHtml':
          if (activeTab) {
            const title = getDocumentTitle(activeTab.content, activeTab.name);
            await exportToHtml(title, theme === 'dark', activeTab.name);
          }
          break;

        case 'view:editor':
          setViewMode('editor');
          break;

        case 'view:preview':
          setViewMode('preview');
          break;

        case 'view:split':
          setViewMode('split');
          break;

        case 'view:toggleSidebar':
          toggleSidebar();
          break;

        case 'view:toggleTheme':
          toggleTheme();
          break;

        case 'help:markdownGuide':
          Modal.info({
            title: 'Markdown 语法参考',
            width: 520,
            content: (
              <div style={{ maxHeight: 400, overflow: 'auto', lineHeight: 1.8 }}>
                <p><code># 标题</code> — 一级标题（支持 1-6 级）</p>
                <p><code>**粗体**</code> — <strong>粗体文本</strong></p>
                <p><code>*斜体*</code> — <em>斜体文本</em></p>
                <p><code>- 列表项</code> — 无序列表</p>
                <p><code>1. 列表项</code> — 有序列表</p>
                <p><code>[文本](url)</code> — 链接</p>
                <p><code>![alt](url)</code> — 图片</p>
                <p><code>`代码`</code> — 行内代码</p>
                <p><code>```代码块```</code> — 代码块</p>
                <p><code>&gt; 引用</code> — 引用块</p>
                <p><code>---</code> — 分隔线</p>
                <p><code>| 表头 |</code> — 表格（GFM）</p>
                <p><code>- [x] 任务</code> — 任务列表（GFM）</p>
              </div>
            ),
          });
          break;

        case 'help:shortcuts':
          Modal.info({
            title: '快捷键列表',
            width: 480,
            content: (
              <div style={{ maxHeight: 400, overflow: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <tbody>
                    {[
                      ['Ctrl/Cmd + N', '新建文件'],
                      ['Ctrl/Cmd + O', '打开文件'],
                      ['Ctrl/Cmd + Shift + O', '打开文件夹'],
                      ['Ctrl/Cmd + S', '保存'],
                      ['Ctrl/Cmd + Shift + S', '另存为'],
                      ['Ctrl/Cmd + Shift + E', '导出 HTML'],
                      ['Ctrl/Cmd + 1', '编辑模式'],
                      ['Ctrl/Cmd + 2', '预览模式'],
                      ['Ctrl/Cmd + 3', '分屏模式'],
                      ['Ctrl/Cmd + B', '切换侧边栏'],
                    ].map(([key, desc]) => (
                      <tr key={key}>
                        <td style={{ padding: '4px 8px', fontFamily: 'monospace' }}>{key}</td>
                        <td style={{ padding: '4px 8px' }}>{desc}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ),
          });
          break;

        case 'help:about':
          Modal.info({
            title: '关于 Markdown Editor',
            content: (
              <div>
                <p>Markdown Desktop Editor v1.0.0</p>
                <p>一个本地个人离线使用的 Markdown 桌面编辑器</p>
                <p style={{ marginTop: 8, opacity: 0.65 }}>基于 Electron + React + TypeScript 构建</p>
              </div>
            ),
          });
          break;

        default:
          break;
      }
    },
    [createTab, getActiveTab, markAsSaved, setWorkspace, setViewMode, toggleSidebar, toggleTheme, theme]
  );

  // 监听菜单命令
  useEffect(() => {
    if (window.electronAPI) {
      const unsubscribe = window.electronAPI.onMenuCommand(handleMenuCommand);
      return () => unsubscribe();
    }
  }, [handleMenuCommand]);

  // 键盘快捷键
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const isMod = e.metaKey || e.ctrlKey;

      if (isMod && e.key === 'n') {
        e.preventDefault();
        handleMenuCommand('file:new');
      } else if (isMod && e.key === 'o' && !e.shiftKey) {
        e.preventDefault();
        handleMenuCommand('file:open');
      } else if (isMod && e.shiftKey && e.key === 'o') {
        e.preventDefault();
        handleMenuCommand('file:openFolder');
      } else if (isMod && e.key === 's' && !e.shiftKey) {
        e.preventDefault();
        handleMenuCommand('file:save');
      } else if (isMod && e.shiftKey && e.key === 's') {
        e.preventDefault();
        handleMenuCommand('file:saveAs');
      } else if (isMod && e.key === '1') {
        e.preventDefault();
        setViewMode('editor');
      } else if (isMod && e.key === '2') {
        e.preventDefault();
        setViewMode('preview');
      } else if (isMod && e.key === '3') {
        e.preventDefault();
        setViewMode('split');
      } else if (isMod && e.key === 'b') {
        e.preventDefault();
        toggleSidebar();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleMenuCommand, setViewMode, toggleSidebar]);

  // 渲染主内容区
  const renderMainContent = () => {
    switch (viewMode) {
      case 'editor':
        return (
          <div className="content-editor-only">
            <Editor />
          </div>
        );

      case 'preview':
        return (
          <div className="content-preview-only">
            <Preview />
          </div>
        );

      case 'split':
      default:
        return (
          <div className="content-split">
            <div className="split-editor">
              <Editor />
            </div>
            <div className="split-divider" />
            <div className="split-preview">
              <Preview />
            </div>
          </div>
        );
    }
  };

  return (
    <ConfigProvider theme={antdThemeConfig} locale={zhCN}>
      <div className="main-layout" data-theme={theme}>
        {/* macOS 标题栏占位 */}
        {navigator.platform.includes('Mac') && (
          <div className="titlebar-placeholder" />
        )}

        {/* 工具栏 */}
        <Toolbar />

        {/* 主体区域 */}
        <div className="main-body">
          {/* 侧边栏 */}
          {sidebarVisible && (
            <div className="sidebar" style={{ width: sidebarWidth }}>
              <Sidebar />
            </div>
          )}

          {/* 内容区域 */}
          <div className="content-area">
            {/* 标签栏 */}
            <TabBar />

            {/* 编辑/预览区域 */}
            <div className="content-main">{renderMainContent()}</div>
          </div>
        </div>

        {/* 状态栏 */}
        <StatusBar />
      </div>
    </ConfigProvider>
  );
};

export default MainLayout;
