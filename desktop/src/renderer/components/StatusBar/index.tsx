import { useMemo } from 'react';
import type { FC } from 'react';
import { useEditorStore, useSettingsStore } from '@/stores';
import { countWords } from '@/utils/markdown';
import './index.scss';

/**
 * 状态栏组件
 */
const StatusBar: FC = () => {
  const { getActiveTab } = useEditorStore();
  const { viewMode } = useSettingsStore();

  const activeTab = getActiveTab();
  const content = activeTab?.content ?? '';

  // 统计信息
  const stats = useMemo(() => {
    return countWords(content);
  }, [content]);

  // 视图模式显示文本
  const viewModeText = useMemo(() => {
    switch (viewMode) {
      case 'editor':
        return '编辑模式';
      case 'preview':
        return '预览模式';
      case 'split':
        return '分屏模式';
      default:
        return '';
    }
  }, [viewMode]);

  return (
    <div className="status-bar-container">
      <div className="status-left">
        {activeTab && (
          <>
            <span className="status-item">
              {activeTab.isModified ? '已修改' : '已保存'}
            </span>
            <span className="status-divider">|</span>
            <span className="status-item">{activeTab.name}</span>
          </>
        )}
      </div>

      <div className="status-right">
        <span className="status-item">{stats.lines} 行</span>
        <span className="status-divider">|</span>
        <span className="status-item">{stats.characters} 字符</span>
        <span className="status-divider">|</span>
        <span className="status-item">{stats.words} 字</span>
        <span className="status-divider">|</span>
        <span className="status-item">{viewModeText}</span>
        <span className="status-divider">|</span>
        <span className="status-item">Markdown</span>
      </div>
    </div>
  );
};

export default StatusBar;
