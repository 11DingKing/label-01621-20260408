import { useCallback, useMemo } from 'react';
import type { FC } from 'react';
import CodeMirror from '@uiw/react-codemirror';
import { markdown, markdownLanguage } from '@codemirror/lang-markdown';
import { languages } from '@codemirror/language-data';
import { githubLight } from '@uiw/codemirror-theme-github';
import { vscodeDark } from '@uiw/codemirror-theme-vscode';
import { EditorView } from '@codemirror/view';
import { useEditorStore, useSettingsStore } from '@/stores';
import './index.scss';

/**
 * Markdown 编辑器组件
 */
const Editor: FC = () => {
  const { getActiveTab, updateContent } = useEditorStore();
  const { theme, editor: editorSettings } = useSettingsStore();

  const activeTab = getActiveTab();
  const content = activeTab?.content ?? '';

  // 内容变更处理
  const handleChange = useCallback(
    (value: string) => {
      if (activeTab) {
        updateContent(activeTab.id, value);
      }
    },
    [activeTab, updateContent]
  );

  // 编辑器主题
  const editorTheme = useMemo(() => {
    return theme === 'dark' ? vscodeDark : githubLight;
  }, [theme]);

  // 编辑器扩展
  const extensions = useMemo(() => {
    const exts = [
      markdown({ base: markdownLanguage, codeLanguages: languages }),
      EditorView.lineWrapping,
    ];
    return exts;
  }, []);

  // 基础设置
  const basicSetup = useMemo(
    () => ({
      lineNumbers: editorSettings.lineNumbers,
      highlightActiveLineGutter: true,
      highlightSpecialChars: true,
      history: true,
      foldGutter: true,
      drawSelection: true,
      dropCursor: true,
      allowMultipleSelections: true,
      indentOnInput: true,
      syntaxHighlighting: true,
      bracketMatching: true,
      closeBrackets: true,
      autocompletion: true,
      rectangularSelection: true,
      crosshairCursor: false,
      highlightActiveLine: true,
      highlightSelectionMatches: true,
      closeBracketsKeymap: true,
      defaultKeymap: true,
      searchKeymap: true,
      historyKeymap: true,
      foldKeymap: true,
      completionKeymap: true,
      lintKeymap: true,
      tabSize: editorSettings.tabSize,
    }),
    [editorSettings]
  );

  return (
    <div className="editor-container">
      <CodeMirror
        value={content}
        height="100%"
        theme={editorTheme}
        extensions={extensions}
        onChange={handleChange}
        basicSetup={basicSetup}
        style={{
          fontSize: `${editorSettings.fontSize}px`,
          height: '100%',
        }}
        className="code-mirror-editor"
      />
    </div>
  );
};

export default Editor;
