import { useCallback, useMemo } from 'react';
import type { FC, ReactNode } from 'react';
import { Tree, Empty, Spin } from 'antd';
import {
  FolderOutlined,
  FolderOpenOutlined,
  FileMarkdownOutlined,
  FileTextOutlined,
} from '@ant-design/icons';
import type { DataNode, TreeProps } from 'antd/es/tree';
import { useFileStore, useEditorStore } from '@/stores';
import { readFileContent, getFileName, isMarkdownFile } from '@/utils';
import { FileNode } from '@/types';
import './index.scss';

/**
 * 文件树组件
 */
const FileTree: FC = () => {
  const {
    workspaceName,
    fileTree,
    expandedKeys,
    selectedKey,
    loading,
    setExpandedKeys,
    setSelectedKey,
  } = useFileStore();

  const { createTab } = useEditorStore();

  // 将文件节点转换为 Tree 数据节点
  const convertToTreeData = useCallback(
    (nodes: FileNode[]): DataNode[] => {
      return nodes.map((node) => {
        const isDir = node.isDirectory;
        const isExpanded = expandedKeys.includes(node.path);
        const isMd = !isDir && isMarkdownFile(node.path);

        let icon: ReactNode;
        if (isDir) {
          icon = isExpanded ? <FolderOpenOutlined /> : <FolderOutlined />;
        } else if (isMd) {
          icon = <FileMarkdownOutlined />;
        } else {
          icon = <FileTextOutlined />;
        }

        return {
          key: node.path,
          title: node.name,
          icon,
          isLeaf: !isDir,
          children: node.children ? convertToTreeData(node.children) : undefined,
        };
      });
    },
    [expandedKeys]
  );

  // 树数据
  const treeData = useMemo(() => {
    return convertToTreeData(fileTree);
  }, [fileTree, convertToTreeData]);

  // 展开/折叠处理
  const handleExpand: TreeProps['onExpand'] = (keys) => {
    setExpandedKeys(keys as string[]);
  };

  // 选择节点处理
  const handleSelect: TreeProps['onSelect'] = async (keys, info) => {
    if (keys.length === 0) return;

    const key = keys[0] as string;
    setSelectedKey(key);

    // 如果是文件，打开它
    if (info.node.isLeaf) {
      const content = await readFileContent(key);
      if (content !== null) {
        createTab(getFileName(key), key, content);
      }
    }
  };

  // 双击处理（用于展开/折叠目录）
  const handleDoubleClick = useCallback(
    (e: React.MouseEvent, node: DataNode) => {
      if (!node.isLeaf) {
        const key = node.key as string;
        const newKeys = expandedKeys.includes(key)
          ? expandedKeys.filter((k) => k !== key)
          : [...expandedKeys, key];
        setExpandedKeys(newKeys);
      }
    },
    [expandedKeys, setExpandedKeys]
  );

  if (loading) {
    return (
      <div className="file-tree-loading">
        <Spin tip="加载中..." />
      </div>
    );
  }

  if (fileTree.length === 0) {
    return (
      <div className="file-tree-empty">
        <Empty
          image={Empty.PRESENTED_IMAGE_SIMPLE}
          description={
            workspaceName ? '文件夹为空' : '打开文件夹开始编辑'
          }
        />
      </div>
    );
  }

  return (
    <div className="file-tree-container">
      <Tree
        showIcon
        blockNode
        treeData={treeData}
        expandedKeys={expandedKeys}
        selectedKeys={selectedKey ? [selectedKey] : []}
        onExpand={handleExpand}
        onSelect={handleSelect}
        onDoubleClick={handleDoubleClick}
        className="file-tree"
      />
    </div>
  );
};

export default FileTree;
