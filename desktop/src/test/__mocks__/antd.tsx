/**
 * Lightweight mock for antd components used in tests.
 * Must support: Button (with icon, onClick, type, className), Tooltip, Divider,
 * Dropdown, Space, Tabs, Modal, ConfigProvider, Spin, Tree, Empty, message, theme
 */
import React from 'react';

export const ConfigProvider = ({ children }: { children?: React.ReactNode }) => <>{children}</>;

export const Spin = ({ children, indicator }: { children?: React.ReactNode; indicator?: React.ReactNode }) => (
  <div data-testid="spin">{indicator}{children}</div>
);

export const Tabs = ({ items, activeKey, onChange, className, ...props }: any) => (
  <div className={className} {...props}>
    {items?.map((item: any) => (
      <div
        key={item.key}
        className={`ant-tabs-tab ${item.key === activeKey ? 'ant-tabs-tab-active' : ''}`}
        onClick={() => onChange?.(item.key)}
      >
        {item.label}
      </div>
    ))}
  </div>
);

export const Tooltip = ({ children }: { children?: React.ReactNode }) => <>{children}</>;

export const Modal = Object.assign(
  ({ children }: { children?: React.ReactNode }) => <div>{children}</div>,
  {
    confirm: ({ onOk }: any) => onOk?.(),
    info: () => {},
    success: () => {},
    error: () => {},
    warning: () => {},
  }
);

export const Button = ({ children, icon, onClick, className, type, disabled, size, ...props }: any) => (
  <button
    onClick={onClick}
    className={`ant-btn ${type === 'primary' ? 'ant-btn-primary active' : ''} ${className || ''}`}
    disabled={disabled}
    {...props}
  >
    {icon}
    {children}
  </button>
);

export const Tree = ({ treeData, onSelect, onExpand, expandedKeys, selectedKeys, className, ...props }: any) => {
  const renderNodes = (nodes: any[]): React.ReactNode =>
    nodes?.map((node: any) => (
      <div key={node.key} className="ant-tree-treenode" data-key={node.key}>
        {node.icon}
        <span
          className="ant-tree-title"
          onClick={() => {
            if (node.isLeaf) {
              onSelect?.([node.key], { node });
            } else {
              const newKeys = expandedKeys?.includes(node.key)
                ? expandedKeys.filter((k: string) => k !== node.key)
                : [...(expandedKeys || []), node.key];
              onExpand?.(newKeys);
            }
          }}
        >
          {node.title}
        </span>
        {node.children && expandedKeys?.includes(node.key) && (
          <div className="ant-tree-child">{renderNodes(node.children)}</div>
        )}
      </div>
    ));
  return <div className={className}>{renderNodes(treeData || [])}</div>;
};

export const Empty = ({ description }: { description?: string }) => <div>{description || 'No Data'}</div>;
export const Divider = ({ type }: { type?: string }) => <hr />;

export const Dropdown = ({ children, menu, trigger, placement }: any) => <>{children}</>;

export const Space = ({ children }: { children?: React.ReactNode }) => <div>{children}</div>;

export const message = {
  success: () => {},
  error: () => {},
  info: () => {},
  warning: () => {},
  loading: () => {},
};

export const theme = {
  defaultAlgorithm: {},
  darkAlgorithm: {},
  useToken: () => ({ token: {} }),
};

export type MenuProps = any;

export default {
  ConfigProvider,
  Spin,
  Tabs,
  Tooltip,
  Modal,
  Button,
  Tree,
  Empty,
  Divider,
  Dropdown,
  Space,
  message,
  theme,
};
