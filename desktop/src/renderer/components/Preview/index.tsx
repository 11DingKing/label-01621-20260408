import { useMemo, useState, useEffect, useRef, useCallback, memo } from 'react';
import type { FC, ReactNode } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeRaw from 'rehype-raw';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import {
  oneLight,
  oneDark,
} from 'react-syntax-highlighter/dist/esm/styles/prism';
import { Spin } from 'antd';
import { LoadingOutlined } from '@ant-design/icons';
import { useEditorStore, useSettingsStore } from '@/stores';
import './index.scss';

// 大文件阈值（字符数）
const LARGE_FILE_THRESHOLD = 10000;
// 防抖延迟（毫秒）
const DEBOUNCE_DELAY = 300;
// 大文件防抖延迟
const LARGE_FILE_DEBOUNCE_DELAY = 500;

/**
 * Markdown 预览组件
 */
const Preview: FC = () => {
  const { getActiveTab } = useEditorStore();
  const { theme } = useSettingsStore();

  const activeTab = getActiveTab();
  const rawContent = activeTab?.content ?? '';
  
  // 防抖后的内容
  const [content, setContent] = useState(rawContent);
  const [isRendering, setIsRendering] = useState(false);
  const debounceRef = useRef<NodeJS.Timeout | null>(null);
  
  // 判断是否为大文件
  const isLargeFile = rawContent.length > LARGE_FILE_THRESHOLD;
  
  // 防抖更新内容
  useEffect(() => {
    // 如果内容变化，显示加载状态（仅大文件）
    if (isLargeFile && rawContent !== content) {
      setIsRendering(true);
    }
    
    // 清除之前的定时器
    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }
    
    // 设置防抖延迟
    const delay = isLargeFile ? LARGE_FILE_DEBOUNCE_DELAY : DEBOUNCE_DELAY;
    
    debounceRef.current = setTimeout(() => {
      setContent(rawContent);
      setIsRendering(false);
    }, delay);
    
    return () => {
      if (debounceRef.current) {
        clearTimeout(debounceRef.current);
      }
    };
  }, [rawContent, isLargeFile]);

  // 代码高亮样式
  const codeStyle = useMemo(() => {
    return theme === 'dark' ? oneDark : oneLight;
  }, [theme]);

  // 自定义组件
  const components = useMemo(
    () => ({
      // 代码块渲染
      code: ({
        inline,
        className,
        children,
        ...props
      }: {
        inline?: boolean;
        className?: string;
        children?: ReactNode;
        [key: string]: unknown;
      }) => {
        const match = /language-(\w+)/.exec(className || '');
        const language = match ? match[1] : '';
        const codeContent = String(children).replace(/\n$/, '');

        if (!inline && language) {
          return (
            <SyntaxHighlighter
              style={codeStyle}
              language={language}
              PreTag="div"
              className="code-block"
              showLineNumbers
              {...props}
            >
              {codeContent}
            </SyntaxHighlighter>
          );
        }

        if (!inline) {
          return (
            <SyntaxHighlighter
              style={codeStyle}
              language="text"
              PreTag="div"
              className="code-block"
              {...props}
            >
              {codeContent}
            </SyntaxHighlighter>
          );
        }

        return (
          <code className={`inline-code ${className || ''}`} {...props}>
            {children}
          </code>
        );
      },

      // 链接渲染
      a: ({
        href,
        children,
        ...props
      }: {
        href?: string;
        children?: ReactNode;
        [key: string]: unknown;
      }) => (
        <a
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          {...props}
        >
          {children}
        </a>
      ),

      // 图片渲染
      img: ({
        src,
        alt,
        ...props
      }: {
        src?: string;
        alt?: string;
        [key: string]: unknown;
      }) => (
        <img
          src={src}
          alt={alt || '图片'}
          loading="lazy"
          onError={(e) => {
            const target = e.target as HTMLImageElement;
            target.style.display = 'none';
          }}
          {...props}
        />
      ),

      // 任务列表
      input: ({
        type,
        checked,
        ...props
      }: {
        type?: string;
        checked?: boolean;
        [key: string]: unknown;
      }) => {
        if (type === 'checkbox') {
          return (
            <input
              type="checkbox"
              checked={checked}
              readOnly
              className="task-checkbox"
              {...props}
            />
          );
        }
        return <input type={type} {...props} />;
      },
    }),
    [codeStyle]
  );

  // 加载图标
  const loadingIcon = <LoadingOutlined style={{ fontSize: 24 }} spin />;

  return (
    <div className="preview-container">
      {/* 渲染中提示 */}
      {isRendering && (
        <div className="preview-loading">
          <Spin indicator={loadingIcon} />
          <span>渲染中...</span>
        </div>
      )}
      
      <div className={`preview-content markdown-body ${isRendering ? 'rendering' : ''}`}>
        {content ? (
          <ReactMarkdown
            remarkPlugins={[remarkGfm]}
            rehypePlugins={[rehypeRaw]}
            components={components}
          >
            {content}
          </ReactMarkdown>
        ) : (
          <div className="preview-empty">
            <p>开始编写 Markdown 内容...</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default memo(Preview);
