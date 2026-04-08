/**
 * Lightweight mock for @ant-design/icons.
 * Returns simple span elements for all icon components.
 */
import React from 'react';

const createIcon = (name: string) => {
  const Icon = (props: any) => <span data-testid={`icon-${name}`} {...props} />;
  Icon.displayName = name;
  return Icon;
};

// Preview
export const LoadingOutlined = createIcon('LoadingOutlined');
// TabBar
export const CloseOutlined = createIcon('CloseOutlined');
export const FileMarkdownOutlined = createIcon('FileMarkdownOutlined');
// Toolbar
export const FileAddOutlined = createIcon('FileAddOutlined');
export const FolderOpenOutlined = createIcon('FolderOpenOutlined');
export const SaveOutlined = createIcon('SaveOutlined');
export const ExportOutlined = createIcon('ExportOutlined');
export const DesktopOutlined = createIcon('DesktopOutlined');
export const EyeOutlined = createIcon('EyeOutlined');
export const SplitCellsOutlined = createIcon('SplitCellsOutlined');
export const MenuFoldOutlined = createIcon('MenuFoldOutlined');
export const MenuUnfoldOutlined = createIcon('MenuUnfoldOutlined');
export const SunOutlined = createIcon('SunOutlined');
export const MoonOutlined = createIcon('MoonOutlined');
export const DownOutlined = createIcon('DownOutlined');
export const FileOutlined = createIcon('FileOutlined');
export const Html5Outlined = createIcon('Html5Outlined');
// Sidebar
export const FolderOutlined = createIcon('FolderOutlined');
export const ReloadOutlined = createIcon('ReloadOutlined');
// FileTree
export const FolderAddOutlined = createIcon('FolderAddOutlined');
export const FileTextOutlined = createIcon('FileTextOutlined');
export const FolderOpenFilled = createIcon('FolderOpenFilled');
// Editor
export const UndoOutlined = createIcon('UndoOutlined');
export const RedoOutlined = createIcon('RedoOutlined');
export const EditOutlined = createIcon('EditOutlined');
export const ColumnWidthOutlined = createIcon('ColumnWidthOutlined');
export const SettingOutlined = createIcon('SettingOutlined');
