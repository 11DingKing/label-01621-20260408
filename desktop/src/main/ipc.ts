import { ipcMain, dialog, BrowserWindow, app } from 'electron';
import { readFile, writeFile, readdir, stat, access } from 'fs/promises';
import { join, basename, extname } from 'path';
import { constants } from 'fs';
import { logger } from './logger';

/**
 * 文件节点接口
 */
interface FileNode {
  name: string;
  path: string;
  isDirectory: boolean;
  children?: FileNode[];
}

/**
 * 目录读取配置
 */
interface ReadDirOptions {
  maxDepth?: number;        // 最大递归深度，默认 10
  includeHidden?: boolean;  // 是否包含隐藏文件，默认 false
  fileExtensions?: string[]; // 允许的文件扩展名，默认 ['.md', '.markdown', '.txt']
}

// 默认配置
const DEFAULT_READ_DIR_OPTIONS: Required<ReadDirOptions> = {
  maxDepth: 10,
  includeHidden: false,
  fileExtensions: ['.md', '.markdown', '.txt'],
};

/**
 * 递归读取目录结构
 * @param dirPath 目录路径
 * @param depth 当前深度
 * @param options 配置选项
 */
async function readDirectoryRecursive(
  dirPath: string, 
  depth = 0, 
  options: ReadDirOptions = {}
): Promise<FileNode[]> {
  const config = { ...DEFAULT_READ_DIR_OPTIONS, ...options };
  
  if (depth > config.maxDepth) {
    logger.debug('IPC', '达到最大目录深度限制', { dirPath, depth, maxDepth: config.maxDepth });
    return [];
  }

  try {
    const items = await readdir(dirPath);
    const nodes: FileNode[] = [];

    for (const item of items) {
      // 忽略隐藏文件（可配置）
      if (!config.includeHidden && item.startsWith('.')) continue;
      // 始终忽略 node_modules
      if (item === 'node_modules') continue;

      const fullPath = join(dirPath, item);
      try {
        const stats = await stat(fullPath);
        const isDirectory = stats.isDirectory();

        // 如果是文件，检查扩展名是否在允许列表中
        if (!isDirectory) {
          const ext = extname(item).toLowerCase();
          if (!config.fileExtensions.includes(ext)) continue;
        }

        const node: FileNode = {
          name: item,
          path: fullPath,
          isDirectory,
        };

        if (isDirectory) {
          node.children = await readDirectoryRecursive(fullPath, depth + 1, options);
        }

        nodes.push(node);
      } catch {
        // 忽略无法访问的文件
        continue;
      }
    }

    // 排序：目录在前，文件在后，按名称排序
    return nodes.sort((a, b) => {
      if (a.isDirectory === b.isDirectory) {
        return a.name.localeCompare(b.name);
      }
      return a.isDirectory ? -1 : 1;
    });
  } catch (error) {
    logger.error('IPC', '读取目录失败', { dirPath, error });
    return [];
  }
}

/**
 * HTML 转义
 */
function escapeHtml(text: string): string {
  const map: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  return text.replace(/[&<>"']/g, (c) => map[c] || c);
}

/**
 * 构建导出用的完整 HTML 文档（直接使用渲染进程抓取的 DOM HTML，保证与预览一致）
 */
function buildExportHtml(title: string, bodyHtml: string, isDark: boolean): string {
  const themeAttr = isDark ? 'dark' : 'light';

  return `<!DOCTYPE html>
<html lang="zh-CN" data-theme="${themeAttr}">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${escapeHtml(title)}</title>
<style>
/* === CSS 变量 === */
:root {
  --primary-color: #2563eb;
  --primary-hover: #3b82f6;
  --primary-active: #1d4ed8;
  --primary-gradient: linear-gradient(135deg, #3b82f6 0%, #2563eb 50%, #1d4ed8 100%);
  --accent-color: #8b5cf6;
  --accent-hover: #a78bfa;
  --accent-gradient: linear-gradient(135deg, #a78bfa 0%, #8b5cf6 100%);
  --success-color: #10b981;
  --warning-color: #f59e0b;
  --error-color: #ef4444;
  --info-color: #06b6d4;
}

[data-theme="light"], :root {
  --bg-primary: #f8fafc;
  --bg-secondary: #f1f5f9;
  --bg-tertiary: #e2e8f0;
  --bg-card: #ffffff;
  --bg-elevated: #ffffff;
  --bg-hover: rgba(0,0,0,0.04);
  --bg-active: rgba(37,99,235,0.08);
  --text-primary: #0f172a;
  --text-secondary: #475569;
  --text-tertiary: #64748b;
  --text-disabled: #94a3b8;
  --text-placeholder: #cbd5e1;
  --border-color: #e2e8f0;
  --border-color-light: #f1f5f9;
  --border-color-strong: #cbd5e1;
  --shadow-sm: 0 1px 3px rgba(0,0,0,0.08), 0 1px 2px rgba(0,0,0,0.06);
  --shadow-md: 0 4px 6px -1px rgba(0,0,0,0.08), 0 2px 4px -2px rgba(0,0,0,0.06);
  --shadow-lg: 0 10px 15px -3px rgba(0,0,0,0.1), 0 4px 6px -4px rgba(0,0,0,0.06);
  --shadow-xl: 0 20px 25px -5px rgba(0,0,0,0.1), 0 8px 10px -6px rgba(0,0,0,0.06);
}

[data-theme="dark"] {
  --bg-primary: #0f172a;
  --bg-secondary: #1e293b;
  --bg-tertiary: #334155;
  --bg-card: #1e293b;
  --bg-elevated: #293548;
  --bg-hover: rgba(255,255,255,0.06);
  --bg-active: rgba(59,130,246,0.15);
  --text-primary: #f1f5f9;
  --text-secondary: #94a3b8;
  --text-tertiary: #64748b;
  --text-disabled: #475569;
  --text-placeholder: #334155;
  --border-color: #334155;
  --border-color-light: #1e293b;
  --border-color-strong: #475569;
  --shadow-sm: 0 1px 3px rgba(0,0,0,0.3), 0 1px 2px rgba(0,0,0,0.25);
  --shadow-md: 0 4px 6px -1px rgba(0,0,0,0.35), 0 2px 4px -2px rgba(0,0,0,0.25);
  --shadow-lg: 0 10px 15px -3px rgba(0,0,0,0.4), 0 4px 6px -4px rgba(0,0,0,0.25);
  --shadow-xl: 0 20px 25px -5px rgba(0,0,0,0.45), 0 8px 10px -6px rgba(0,0,0,0.3);
}

/* === 基础重置 === */
*{margin:0;padding:0;box-sizing:border-box}
body{
  font-family:'Inter',-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,'Helvetica Neue',Arial,'PingFang SC','Hiragino Sans GB','Microsoft YaHei',sans-serif;
  background:var(--bg-card);
  color:var(--text-primary);
  padding:32px 40px 64px;
  max-width:860px;
  margin:0 auto;
}

/* === Markdown 内容样式（与 Preview 组件一致） === */
.markdown-body{
  color:var(--text-primary);
  font-size:16px;
  line-height:1.8;
  word-wrap:break-word;
  font-feature-settings:'kern' 1,'liga' 1;
}
.markdown-body h1,.markdown-body h2,.markdown-body h3,.markdown-body h4,.markdown-body h5,.markdown-body h6{
  margin-top:2em;margin-bottom:1em;font-weight:700;line-height:1.3;
  color:var(--text-primary);letter-spacing:-0.02em;position:relative;
}
.markdown-body h1:first-child,.markdown-body h2:first-child,.markdown-body h3:first-child{margin-top:0}
.markdown-body h1{
  font-size:2.25em;padding-bottom:0.4em;border-bottom:2px solid var(--border-color-light);
  background:linear-gradient(90deg,var(--text-primary) 0%,var(--text-secondary) 100%);
  -webkit-background-clip:text;-webkit-text-fill-color:transparent;background-clip:text;
}
.markdown-body h2{font-size:1.75em;padding-bottom:0.3em;border-bottom:1px solid var(--border-color-light)}
.markdown-body h3{font-size:1.4em}
.markdown-body h4{font-size:1.15em;color:var(--text-secondary)}
.markdown-body h5{font-size:1em;color:var(--text-secondary);text-transform:uppercase;letter-spacing:0.05em}
.markdown-body h6{font-size:0.9em;color:var(--text-tertiary);text-transform:uppercase;letter-spacing:0.05em}
.markdown-body p{margin-top:0;margin-bottom:1.25em}
.markdown-body p:last-child{margin-bottom:0}
.markdown-body a{
  color:var(--primary-color);text-decoration:none;font-weight:500;
  padding-bottom:2px;
  background-image:linear-gradient(var(--primary-color),var(--primary-color));
  background-size:0% 2px;background-position:0 100%;background-repeat:no-repeat;
  transition:background-size 0.25s ease-out,color 0.15s;
}
.markdown-body a:hover{color:var(--primary-hover);background-size:100% 2px}
.markdown-body strong{font-weight:700;color:var(--text-primary)}
.markdown-body em{font-style:italic}
.markdown-body del{text-decoration:line-through;text-decoration-color:var(--error-color);color:var(--text-tertiary)}

/* 行内代码 */
.markdown-body .inline-code,
.markdown-body code:not(pre code){
  font-family:'JetBrains Mono','Fira Code',monospace;
  font-size:0.875em;padding:0.2em 0.5em;margin:0 0.15em;
  background:linear-gradient(135deg,var(--bg-secondary) 0%,var(--bg-tertiary) 100%);
  border:1px solid var(--border-color-light);border-radius:6px;
  color:#be185d;font-weight:500;white-space:nowrap;
}

/* 代码块 */
.markdown-body .code-block{
  margin:1.5em 0;border-radius:12px;font-size:14px;overflow:hidden;
  box-shadow:var(--shadow-md);border:1px solid var(--border-color-light);position:relative;
}
.markdown-body .code-block::before{
  content:'';position:absolute;top:0;left:0;right:0;height:3px;
  background:var(--primary-gradient);z-index:1;
}
.markdown-body .code-block pre{
  margin:0;padding:20px 24px !important;
  background:var(--bg-secondary) !important;
  border-radius:0 0 12px 12px;overflow-x:auto;
}
.markdown-body .code-block code{
  font-family:'JetBrains Mono','Fira Code',monospace;
  font-size:13px;line-height:1.6;
  background:none !important;border:none !important;
  padding:0 !important;margin:0 !important;
  color:inherit;white-space:pre;
}

/* 引用 */
.markdown-body blockquote{
  margin:1.5em 0;padding:1em 1.5em;
  border-left:4px solid var(--primary-color);
  background:linear-gradient(90deg,var(--bg-secondary) 0%,transparent 100%);
  border-radius:0 8px 8px 0;color:var(--text-secondary);font-style:italic;position:relative;
}
.markdown-body blockquote::before{
  content:'"';position:absolute;top:-8px;left:16px;
  font-size:48px;color:var(--primary-color);opacity:0.2;font-family:Georgia,serif;line-height:1;
}
.markdown-body blockquote>:first-child{margin-top:0}
.markdown-body blockquote>:last-child{margin-bottom:0}
.markdown-body blockquote blockquote{margin:1em 0;border-left-color:var(--accent-color)}

/* 列表 */
.markdown-body ul,.markdown-body ol{margin-top:0;margin-bottom:1.25em;padding-left:1.75em}
.markdown-body ul{list-style-type:none}
.markdown-body ul>li{position:relative}
.markdown-body ul>li::before{
  content:'';position:absolute;left:-1.25em;top:0.7em;
  width:6px;height:6px;background:var(--primary-color);border-radius:50%;
}
.markdown-body ol{list-style:none;counter-reset:ol-counter}
.markdown-body ol>li{counter-increment:ol-counter;position:relative}
.markdown-body ol>li::before{
  content:counter(ol-counter) '.';position:absolute;left:-1.75em;
  color:var(--primary-color);font-weight:600;font-size:0.9em;
}
.markdown-body li{margin-bottom:0.5em;line-height:1.7}
.markdown-body li>p{margin-bottom:0.5em}
.markdown-body li>ul,.markdown-body li>ol{margin-top:0.5em;margin-bottom:0.5em}

/* 任务列表 */
.markdown-body .task-checkbox{
  appearance:none;-webkit-appearance:none;
  width:18px;height:18px;margin-right:10px;margin-left:-28px;vertical-align:middle;
  border:2px solid var(--border-color-strong);border-radius:5px;cursor:pointer;position:relative;
}
.markdown-body .task-checkbox:checked{
  background:var(--primary-gradient);border-color:var(--primary-color);
}
.markdown-body .task-checkbox:checked::after{
  content:'✓';position:absolute;top:50%;left:50%;
  transform:translate(-50%,-50%);color:white;font-size:11px;font-weight:700;
}
.markdown-body li:has(.task-checkbox){list-style:none;padding-left:28px}
.markdown-body li:has(.task-checkbox)::before{display:none}

/* 表格 */
.markdown-body table{
  width:100%;margin:1.5em 0;border-collapse:separate;border-spacing:0;
  overflow:hidden;display:table;border-radius:10px;
  border:1px solid var(--border-color-light);box-shadow:var(--shadow-sm);
}
.markdown-body th,.markdown-body td{
  padding:12px 16px;text-align:left;border-bottom:1px solid var(--border-color-light);
}
.markdown-body th{
  background:linear-gradient(180deg,var(--bg-secondary) 0%,var(--bg-tertiary) 100%);
  font-weight:600;font-size:0.9em;text-transform:uppercase;letter-spacing:0.03em;
  color:var(--text-secondary);border-bottom:2px solid var(--border-color);
}
.markdown-body tr:hover{background-color:var(--bg-hover)}
.markdown-body tr:last-child td{border-bottom:none}
.markdown-body tr:nth-child(2n){background-color:var(--bg-secondary)}
.markdown-body tr:nth-child(2n):hover{background-color:var(--bg-hover)}

/* 分隔线 */
.markdown-body hr{
  height:0;margin:2.5em 0;border:0;position:relative;
}
.markdown-body hr::before{
  content:'';position:absolute;top:50%;left:0;right:0;height:1px;
  background:linear-gradient(90deg,transparent 0%,var(--border-color) 15%,var(--border-color) 85%,transparent 100%);
}
.markdown-body hr::after{
  content:'§';position:absolute;top:50%;left:50%;
  transform:translate(-50%,-50%);background:var(--bg-card);
  padding:0 16px;color:var(--text-disabled);font-size:14px;
}

/* 图片 */
.markdown-body img{
  max-width:100%;height:auto;border-radius:10px;
  margin:1.5em auto;display:block;box-shadow:var(--shadow-lg);
}

/* 键盘按键 */
.markdown-body kbd{
  display:inline-block;padding:3px 8px;font-size:0.85em;
  font-family:inherit;line-height:1;color:var(--text-secondary);
  background:linear-gradient(180deg,var(--bg-card) 0%,var(--bg-secondary) 100%);
  border:1px solid var(--border-color);border-radius:5px;
  box-shadow:0 2px 0 var(--border-color);margin:0 2px;
}

/* 暗色主题特殊调整 */
[data-theme="dark"] .markdown-body .inline-code,
[data-theme="dark"] .markdown-body code:not(pre code){
  color:#f472b6;background:var(--bg-secondary);border-color:var(--border-color);
}
[data-theme="dark"] .markdown-body .code-block{box-shadow:var(--shadow-lg)}
[data-theme="dark"] .markdown-body img{opacity:0.95}

/* react-syntax-highlighter 行号样式修正 */
.markdown-body .code-block .linenumber{
  min-width:2.5em !important;padding-right:1em !important;
  text-align:right;user-select:none;opacity:0.5;
}
</style>
</head>
<body>
<div class="markdown-body">
${bodyHtml}
</div>
</body>
</html>`;
}



/**
 * 注册所有 IPC 处理器
 */
export function registerIpcHandlers(): void {
  logger.info('IPC', '注册 IPC 处理器');

  // 读取文件内容
  ipcMain.handle('file:read', async (_, args: { path: string }) => {
    logger.debug('IPC', '读取文件', { path: args.path });
    try {
      const content = await readFile(args.path, 'utf-8');
      logger.info('IPC', '读取文件成功', { path: args.path, size: content.length });
      return { success: true, content };
    } catch (error) {
      const message = error instanceof Error ? error.message : '读取文件失败';
      logger.error('IPC', '读取文件失败', { path: args.path, error: message });
      return { success: false, error: message };
    }
  });

  // 写入文件内容
  ipcMain.handle('file:write', async (_, args: { path: string; content: string }) => {
    logger.debug('IPC', '写入文件', { path: args.path, size: args.content.length });
    try {
      await writeFile(args.path, args.content, 'utf-8');
      logger.info('IPC', '写入文件成功', { path: args.path });
      return { success: true };
    } catch (error) {
      const message = error instanceof Error ? error.message : '写入文件失败';
      logger.error('IPC', '写入文件失败', { path: args.path, error: message });
      return { success: false, error: message };
    }
  });

  // 读取目录结构
  ipcMain.handle('file:readDir', async (_, args: { path: string }) => {
    logger.debug('IPC', '读取目录', { path: args.path });
    try {
      const files = await readDirectoryRecursive(args.path);
      logger.info('IPC', '读取目录成功', { path: args.path, fileCount: files.length });
      return { success: true, files };
    } catch (error) {
      const message = error instanceof Error ? error.message : '读取目录失败';
      logger.error('IPC', '读取目录失败', { path: args.path, error: message });
      return { success: false, error: message };
    }
  });

  // 检查文件是否存在
  ipcMain.handle('file:exists', async (_, args: { path: string }) => {
    try {
      await access(args.path, constants.F_OK);
      return { exists: true };
    } catch {
      return { exists: false };
    }
  });

  // 打开文件对话框
  ipcMain.handle('dialog:openFile', async () => {
    logger.debug('IPC', '打开文件对话框');
    const window = BrowserWindow.getFocusedWindow();
    if (!window) {
      logger.warn('IPC', '无法获取当前窗口');
      return null;
    }

    const result = await dialog.showOpenDialog(window, {
      title: '打开文件',
      filters: [
        { name: 'Markdown 文件', extensions: ['md', 'markdown'] },
        { name: '文本文件', extensions: ['txt'] },
        { name: '所有文件', extensions: ['*'] },
      ],
      properties: ['openFile'],
    });

    if (result.canceled || result.filePaths.length === 0) {
      logger.debug('IPC', '用户取消打开文件');
      return null;
    }

    const filePath = result.filePaths[0];
    try {
      const content = await readFile(filePath, 'utf-8');
      logger.info('IPC', '打开文件成功', { path: filePath });
      return {
        path: filePath,
        name: basename(filePath),
        content,
      };
    } catch (error) {
      const message = error instanceof Error ? error.message : '读取文件失败';
      logger.error('IPC', '打开文件失败', { path: filePath, error: message });
      return { error: message };
    }
  });

  // 打开文件夹对话框
  ipcMain.handle('dialog:openFolder', async () => {
    logger.debug('IPC', '打开文件夹对话框');
    const window = BrowserWindow.getFocusedWindow();
    if (!window) {
      logger.warn('IPC', '无法获取当前窗口');
      return null;
    }

    const result = await dialog.showOpenDialog(window, {
      title: '打开文件夹',
      properties: ['openDirectory'],
    });

    if (result.canceled || result.filePaths.length === 0) {
      logger.debug('IPC', '用户取消打开文件夹');
      return null;
    }

    const folderPath = result.filePaths[0];
    try {
      const files = await readDirectoryRecursive(folderPath);
      logger.info('IPC', '打开文件夹成功', { path: folderPath, fileCount: files.length });
      return {
        path: folderPath,
        name: basename(folderPath),
        files,
      };
    } catch (error) {
      const message = error instanceof Error ? error.message : '读取目录失败';
      logger.error('IPC', '打开文件夹失败', { path: folderPath, error: message });
      return { error: message };
    }
  });

  // 保存文件对话框
  ipcMain.handle('dialog:saveFile', async (_, args: { content: string; defaultPath?: string }) => {
    logger.debug('IPC', '保存文件对话框', { defaultPath: args.defaultPath });
    const window = BrowserWindow.getFocusedWindow();
    if (!window) {
      logger.warn('IPC', '无法获取当前窗口');
      return null;
    }

    const result = await dialog.showSaveDialog(window, {
      title: '保存文件',
      defaultPath: args.defaultPath || 'untitled.md',
      filters: [
        { name: 'Markdown 文件', extensions: ['md'] },
        { name: '文本文件', extensions: ['txt'] },
      ],
    });

    if (result.canceled || !result.filePath) {
      logger.debug('IPC', '用户取消保存文件');
      return null;
    }

    try {
      await writeFile(result.filePath, args.content, 'utf-8');
      logger.info('IPC', '保存文件成功', { path: result.filePath });
      return {
        path: result.filePath,
        name: basename(result.filePath),
      };
    } catch (error) {
      const message = error instanceof Error ? error.message : '保存文件失败';
      logger.error('IPC', '保存文件失败', { path: result.filePath, error: message });
      return { error: message };
    }
  });

  // 导出为 HTML（接收渲染进程抓取的 DOM HTML，保证与预览一致）
  ipcMain.handle('dialog:exportHtml', async (_, args: { html: string; title: string; isDark: boolean; defaultName?: string }) => {
    logger.debug('IPC', '导出 HTML 对话框', { defaultName: args.defaultName });
    const window = BrowserWindow.getFocusedWindow();
    if (!window) {
      logger.warn('IPC', '无法获取当前窗口');
      return null;
    }

    const result = await dialog.showSaveDialog(window, {
      title: '导出为 HTML',
      defaultPath: args.defaultName?.replace(/\.[^.]+$/, '.html') || 'untitled.html',
      filters: [{ name: 'HTML 文件', extensions: ['html'] }],
    });

    if (result.canceled || !result.filePath) {
      logger.debug('IPC', '用户取消导出 HTML');
      return null;
    }

    try {
      const fullHtml = buildExportHtml(args.title || 'Untitled', args.html || '', !!args.isDark);

      await writeFile(result.filePath, fullHtml, 'utf-8');
      logger.info('IPC', '导出 HTML 成功', { path: result.filePath });
      return {
        path: result.filePath,
        name: basename(result.filePath),
      };
    } catch (error) {
      const message = error instanceof Error ? error.message : '导出失败';
      logger.error('IPC', '导出 HTML 失败', { path: result.filePath, error: message });
      return { error: message };
    }
  });

  // 获取应用版本
  ipcMain.handle('app:getVersion', () => {
    return { version: app.getVersion() };
  });

  // 窗口控制
  ipcMain.handle('window:minimize', () => {
    const window = BrowserWindow.getFocusedWindow();
    window?.minimize();
    logger.debug('IPC', '窗口最小化');
  });

  ipcMain.handle('window:maximize', () => {
    const window = BrowserWindow.getFocusedWindow();
    if (window?.isMaximized()) {
      window.unmaximize();
      logger.debug('IPC', '窗口还原');
    } else {
      window?.maximize();
      logger.debug('IPC', '窗口最大化');
    }
  });

  ipcMain.handle('window:close', () => {
    const window = BrowserWindow.getFocusedWindow();
    logger.info('IPC', '关闭窗口');
    window?.close();
  });

  logger.info('IPC', 'IPC 处理器注册完成');
}
