import { useCallback } from 'react';
import type { FC } from 'react';
import { Button, Tooltip } from 'antd';
import {
  FolderOpenOutlined,
  ReloadOutlined,
  FolderOutlined,
} from '@ant-design/icons';
import { useFileStore } from '@/stores';
import { openFolder } from '@/utils';
import FileTree from '../FileTree';
import './index.scss';

/**
 * 侧边栏组件
 */
const Sidebar: FC = () => {
  const { workspaceName, workspacePath, setWorkspace, refreshWorkspace, loading } =
    useFileStore();

  // 打开文件夹
  const handleOpenFolder = useCallback(async () => {
    const result = await openFolder();
    if (result) {
      setWorkspace(result.path, result.name, result.files);
    }
  }, [setWorkspace]);

  // 刷新文件树
  const handleRefresh = useCallback(() => {
    refreshWorkspace();
  }, [refreshWorkspace]);

  return (
    <div className="sidebar-container">
      {/* 侧边栏头部 */}
      <div className="sidebar-header">
        <div className="sidebar-title">
          <FolderOutlined />
          <span className="title-text">
            {workspaceName || '文件资源管理器'}
          </span>
        </div>
        <div className="sidebar-actions">
          {workspacePath && (
            <Tooltip title="刷新">
              <Button
                type="text"
                size="small"
                icon={<ReloadOutlined spin={loading} />}
                onClick={handleRefresh}
                disabled={loading}
              />
            </Tooltip>
          )}
          <Tooltip title="打开文件夹">
            <Button
              type="text"
              size="small"
              icon={<FolderOpenOutlined />}
              onClick={handleOpenFolder}
            />
          </Tooltip>
        </div>
      </div>

      {/* 文件树 */}
      <div className="sidebar-content">
        <FileTree />
      </div>
    </div>
  );
};

export default Sidebar;
