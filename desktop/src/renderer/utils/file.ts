import { message } from 'antd';

/**
 * 文件操作工具函数
 */

/**
 * 检查是否在 Electron 环境中
 */
export function isElectron(): boolean {
  return typeof window !== 'undefined' && !!window.electronAPI;
}

/**
 * 打开文件
 */
export async function openFile(): Promise<{
  path: string;
  name: string;
  content: string;
} | null> {
  if (!isElectron()) {
    message.warning('此功能仅在桌面应用中可用');
    return null;
  }

  try {
    const result = await window.electronAPI!.dialog.openFile();
    if (!result) return null;

    if (result.error) {
      message.error(result.error);
      return null;
    }

    return {
      path: result.path,
      name: result.name,
      content: result.content,
    };
  } catch (error) {
    message.error('打开文件失败');
    return null;
  }
}

/**
 * 打开文件夹
 */
export async function openFolder(): Promise<{
  path: string;
  name: string;
  files: any[];
} | null> {
  if (!isElectron()) {
    message.warning('此功能仅在桌面应用中可用');
    return null;
  }

  try {
    const result = await window.electronAPI!.dialog.openFolder();
    if (!result) return null;

    if (result.error) {
      message.error(result.error);
      return null;
    }

    return {
      path: result.path,
      name: result.name,
      files: result.files,
    };
  } catch (error) {
    message.error('打开文件夹失败');
    return null;
  }
}

/**
 * 保存文件
 */
export async function saveFile(
  content: string,
  path: string | null
): Promise<{ path: string; name: string } | null> {
  if (!isElectron()) {
    message.warning('此功能仅在桌面应用中可用');
    return null;
  }

  try {
    if (path) {
      // 已有路径，直接保存
      const result = await window.electronAPI!.file.write(path, content);
      if (result.success) {
        message.success('保存成功');
        return {
          path,
          name: path.split('/').pop() || path.split('\\').pop() || 'file',
        };
      } else {
        message.error(result.error || '保存失败');
        return null;
      }
    } else {
      // 没有路径，弹出保存对话框
      return await saveFileAs(content);
    }
  } catch (error) {
    message.error('保存文件失败');
    return null;
  }
}

/**
 * 另存为
 */
export async function saveFileAs(
  content: string,
  defaultPath?: string
): Promise<{ path: string; name: string } | null> {
  if (!isElectron()) {
    message.warning('此功能仅在桌面应用中可用');
    return null;
  }

  try {
    const result = await window.electronAPI!.dialog.saveFile(content, defaultPath);
    if (!result) return null;

    if (result.error) {
      message.error(result.error);
      return null;
    }

    message.success('保存成功');
    return {
      path: result.path,
      name: result.name,
    };
  } catch (error) {
    message.error('保存文件失败');
    return null;
  }
}

/**
 * 导出为 HTML（从预览 DOM 抓取渲染后的 HTML，保证与预览一致）
 */
export async function exportToHtml(
  title: string,
  isDark: boolean,
  defaultName?: string
): Promise<boolean> {
  if (!isElectron()) {
    message.warning('此功能仅在桌面应用中可用');
    return false;
  }

  try {
    // 从预览 DOM 抓取已渲染的 HTML
    const previewEl = document.querySelector('.preview-content.markdown-body');
    if (!previewEl) {
      message.warning('请先切换到预览或分屏模式再导出');
      return false;
    }
    const html = previewEl.innerHTML;

    const result = await window.electronAPI!.dialog.exportHtml(html, title, isDark, defaultName);
    if (!result) return false;

    if (result.error) {
      message.error(result.error);
      return false;
    }

    message.success('导出成功');
    return true;
  } catch (error) {
    message.error('导出失败');
    return false;
  }
}

/**
 * 读取文件内容
 */
export async function readFileContent(path: string): Promise<string | null> {
  if (!isElectron()) {
    return null;
  }

  try {
    const result = await window.electronAPI!.file.read(path);
    if (result.success && result.content !== undefined) {
      return result.content;
    }
    return null;
  } catch (error) {
    return null;
  }
}

/**
 * 从路径获取文件名
 */
export function getFileName(filePath: string): string {
  // 同时处理 Unix 和 Windows 路径分隔符
  const parts = filePath.split(/[/\\]/);
  return parts[parts.length - 1] || 'file';
}

/**
 * 从路径获取文件扩展名
 */
export function getFileExtension(filePath: string): string {
  const name = getFileName(filePath);
  const dotIndex = name.lastIndexOf('.');
  return dotIndex > 0 ? name.substring(dotIndex) : '';
}

/**
 * 检查是否为 Markdown 文件
 */
export function isMarkdownFile(filePath: string): boolean {
  const ext = getFileExtension(filePath).toLowerCase();
  return ['.md', '.markdown', '.mdown', '.mkd'].includes(ext);
}
