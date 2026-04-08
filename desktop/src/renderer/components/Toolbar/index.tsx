import { useCallback } from 'react';
import type { FC, ReactNode } from 'react';
import { Button, Tooltip, Divider, Dropdown, Space } from 'antd';
import type { MenuProps } from 'antd';
import {
  FileAddOutlined,
  FolderOpenOutlined,
  SaveOutlined,
  ExportOutlined,
  DesktopOutlined,
  EyeOutlined,
  SplitCellsOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  SunOutlined,
  MoonOutlined,
  DownOutlined,
  FileOutlined,
  Html5Outlined,
} from '@ant-design/icons';
import { useSettingsStore, useEditorStore, useFileStore } from '@/stores';
import { openFile, openFolder, saveFile, saveFileAs, exportToHtml } from '@/utils';
import { getDocumentTitle } from '@/utils/markdown';
import { ViewMode } from '@/types';
import './index.scss';

/**
 * 工具栏组件
 */
const Toolbar: FC = () => {
  const {
    theme,
    viewMode,
    sidebarVisible,
    toggleTheme,
    setViewMode,
    toggleSidebar,
  } = useSettingsStore();

  const { createTab, getActiveTab, markAsSaved } = useEditorStore();
  const { setWorkspace } = useFileStore();

  // 新建文件
  const handleNewFile = useCallback(() => {
    createTab();
  }, [createTab]);

  // 打开文件
  const handleOpenFile = useCallback(async () => {
    const result = await openFile();
    if (result) {
      createTab(result.name, result.path, result.content);
    }
  }, [createTab]);

  // 打开文件夹
  const handleOpenFolder = useCallback(async () => {
    const result = await openFolder();
    if (result) {
      setWorkspace(result.path, result.name, result.files);
    }
  }, [setWorkspace]);

  // 保存文件
  const handleSaveFile = useCallback(async () => {
    const activeTab = getActiveTab();
    if (!activeTab) return;

    const result = await saveFile(activeTab.content, activeTab.path);
    if (result) {
      markAsSaved(activeTab.id, result.path, result.name);
    }
  }, [getActiveTab, markAsSaved]);

  // 另存为
  const handleSaveAs = useCallback(async () => {
    const activeTab = getActiveTab();
    if (!activeTab) return;

    const result = await saveFileAs(activeTab.content, activeTab.path || undefined);
    if (result) {
      markAsSaved(activeTab.id, result.path, result.name);
    }
  }, [getActiveTab, markAsSaved]);

  // 导出为 HTML
  const handleExportHtml = useCallback(async () => {
    const activeTab = getActiveTab();
    if (!activeTab) return;

    const title = getDocumentTitle(activeTab.content, activeTab.name);
    await exportToHtml(title, theme === 'dark', activeTab.name);
  }, [getActiveTab, theme]);

  // 判断是否为 macOS
  const isMac = navigator.platform.includes('Mac');
  const modKey = isMac ? '⌘' : 'Ctrl+';

  // 保存菜单
  const saveMenuItems: MenuProps['items'] = [
    {
      key: 'save',
      label: (
        <div className="menu-item-with-shortcut">
          <span>保存</span>
          <span className="shortcut">{modKey}S</span>
        </div>
      ),
      icon: <SaveOutlined />,
      onClick: handleSaveFile,
    },
    {
      key: 'saveAs',
      label: (
        <div className="menu-item-with-shortcut">
          <span>另存为...</span>
          <span className="shortcut">{modKey}⇧S</span>
        </div>
      ),
      icon: <FileOutlined />,
      onClick: handleSaveAs,
    },
    {
      type: 'divider',
    },
    {
      key: 'exportHtml',
      label: (
        <div className="menu-item-with-shortcut">
          <span>导出为 HTML</span>
        </div>
      ),
      icon: <Html5Outlined />,
      onClick: handleExportHtml,
    },
  ];

  // 视图模式选项
  const viewModes: { key: ViewMode; icon: ReactNode; label: string }[] = [
    { key: 'editor', icon: <DesktopOutlined />, label: '编辑模式' },
    { key: 'preview', icon: <EyeOutlined />, label: '预览模式' },
    { key: 'split', icon: <SplitCellsOutlined />, label: '分屏模式' },
  ];

  return (
    <div className="toolbar-container">
      <div className="toolbar-left">
        {/* 侧边栏切换 */}
        <Tooltip title={sidebarVisible ? '隐藏侧边栏' : '显示侧边栏'}>
          <Button
            type="text"
            icon={sidebarVisible ? <MenuFoldOutlined /> : <MenuUnfoldOutlined />}
            onClick={toggleSidebar}
          />
        </Tooltip>

        <Divider type="vertical" />

        {/* 文件操作 */}
        <Tooltip title="新建文件">
          <Button type="text" icon={<FileAddOutlined />} onClick={handleNewFile} />
        </Tooltip>

        <Tooltip title="打开文件">
          <Button type="text" icon={<FolderOpenOutlined />} onClick={handleOpenFile} />
        </Tooltip>

        <Dropdown 
          menu={{ items: saveMenuItems, className: 'save-dropdown-menu' }} 
          trigger={['click']}
          placement="bottomLeft"
        >
          <Button type="text" className="save-dropdown-btn">
            <Space>
              <SaveOutlined />
              保存
              <DownOutlined style={{ fontSize: 10 }} />
            </Space>
          </Button>
        </Dropdown>
      </div>

      <div className="toolbar-center">
        {/* 视图模式切换 */}
        <div className="view-mode-group">
          {viewModes.map((mode) => (
            <Tooltip key={mode.key} title={mode.label}>
              <Button
                type={viewMode === mode.key ? 'primary' : 'text'}
                icon={mode.icon}
                onClick={() => setViewMode(mode.key)}
                className={viewMode === mode.key ? 'active' : ''}
              />
            </Tooltip>
          ))}
        </div>
      </div>

      <div className="toolbar-right">
        {/* 主题切换 */}
        <Tooltip title={theme === 'light' ? '切换到暗色主题' : '切换到亮色主题'}>
          <Button
            type="text"
            icon={theme === 'light' ? <MoonOutlined /> : <SunOutlined />}
            onClick={toggleTheme}
          />
        </Tooltip>
      </div>
    </div>
  );
};

export default Toolbar;
