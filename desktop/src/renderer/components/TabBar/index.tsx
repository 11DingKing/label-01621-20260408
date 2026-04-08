import { useCallback } from 'react';
import type { FC } from 'react';
import { Tabs, Tooltip, Modal } from 'antd';
import { CloseOutlined, FileMarkdownOutlined } from '@ant-design/icons';
import { useEditorStore } from '@/stores';
import './index.scss';

/**
 * 标签栏组件
 */
const TabBar: FC = () => {
  const { tabs, activeTabId, setActiveTab, closeTab } = useEditorStore();

  // 切换标签页
  const handleTabChange = useCallback(
    (key: string) => {
      setActiveTab(key);
    },
    [setActiveTab]
  );

  // 关闭标签页
  const handleTabClose = useCallback(
    (id: string, e?: React.MouseEvent | React.KeyboardEvent) => {
      e?.stopPropagation();
      
      const tab = tabs.find((t) => t.id === id);
      if (tab?.isModified) {
        Modal.confirm({
          title: '未保存的更改',
          content: `"${tab.name}" 有未保存的更改，是否关闭？`,
          okText: '不保存',
          cancelText: '取消',
          onOk: () => closeTab(id),
        });
      } else {
        closeTab(id);
      }
    },
    [tabs, closeTab]
  );

  // 标签页项目
  const tabItems = tabs.map((tab) => ({
    key: tab.id,
    label: (
      <div className="tab-label">
        <FileMarkdownOutlined className="tab-icon" />
        <span className="tab-name">
          {tab.isModified ? '• ' : ''}
          {tab.name}
        </span>
        <Tooltip title="关闭">
          <CloseOutlined
            className="tab-close"
            onClick={(e) => handleTabClose(tab.id, e)}
          />
        </Tooltip>
      </div>
    ),
  }));

  return (
    <div className="tab-bar-container">
      <Tabs
        type="card"
        size="small"
        activeKey={activeTabId || undefined}
        onChange={handleTabChange}
        items={tabItems}
        className="tab-bar"
        tabBarGutter={0}
      />
    </div>
  );
};

export default TabBar;
