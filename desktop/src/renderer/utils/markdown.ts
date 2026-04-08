/**
 * Markdown 工具函数
 */

/**
 * 转义 HTML 特殊字符
 */
export function escapeHtml(text: string): string {
  const htmlEscapes: Record<string, string> = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  };
  return text.replace(/[&<>"']/g, (char) => htmlEscapes[char] || char);
}

/**
 * 统计字数（中文按字符计，英文按单词计）
 */
export function countWords(text: string): { characters: number; words: number; lines: number } {
  const plainText = text
    .replace(/```[\s\S]*?```/g, '')
    .replace(/`[^`]+`/g, '')
    .replace(/!\[.*?\]\(.*?\)/g, '')
    .replace(/\[.*?\]\(.*?\)/g, '')
    .replace(/[#*_~>`-]/g, '')
    .trim();

  const characters = plainText.replace(/\s/g, '').length;
  const chineseChars = (plainText.match(/[\u4e00-\u9fa5]/g) || []).length;
  const englishWords = plainText
    .replace(/[\u4e00-\u9fa5]/g, ' ')
    .split(/\s+/)
    .filter((word) => word.length > 0).length;
  const words = chineseChars + englishWords;
  const lines = text.split('\n').length;

  return { characters, words, lines };
}

/**
 * 获取文档标题（第一个一级标题或文件名）
 */
export function getDocumentTitle(content: string, fileName: string): string {
  const match = content.match(/^#\s+(.+)$/m);
  if (match) {
    return match[1].trim();
  }
  return fileName.replace(/\.[^.]+$/, '');
}

/**
 * Markdown 快捷键处理
 */
export const markdownShortcuts = {
  bold: (text: string, selectionStart: number, selectionEnd: number) => {
    const selectedText = text.substring(selectionStart, selectionEnd);
    const newText = `**${selectedText || '粗体文本'}**`;
    return {
      text: text.substring(0, selectionStart) + newText + text.substring(selectionEnd),
      selectionStart: selectionStart + 2,
      selectionEnd: selectionStart + newText.length - 2,
    };
  },

  italic: (text: string, selectionStart: number, selectionEnd: number) => {
    const selectedText = text.substring(selectionStart, selectionEnd);
    const newText = `*${selectedText || '斜体文本'}*`;
    return {
      text: text.substring(0, selectionStart) + newText + text.substring(selectionEnd),
      selectionStart: selectionStart + 1,
      selectionEnd: selectionStart + newText.length - 1,
    };
  },

  code: (text: string, selectionStart: number, selectionEnd: number) => {
    const selectedText = text.substring(selectionStart, selectionEnd);
    const newText = `\`${selectedText || '代码'}\``;
    return {
      text: text.substring(0, selectionStart) + newText + text.substring(selectionEnd),
      selectionStart: selectionStart + 1,
      selectionEnd: selectionStart + newText.length - 1,
    };
  },

  link: (text: string, selectionStart: number, selectionEnd: number) => {
    const selectedText = text.substring(selectionStart, selectionEnd);
    const newText = `[${selectedText || '链接文本'}](url)`;
    return {
      text: text.substring(0, selectionStart) + newText + text.substring(selectionEnd),
      selectionStart: selectionStart + 1,
      selectionEnd: selectionStart + (selectedText || '链接文本').length + 1,
    };
  },

  image: (text: string, selectionStart: number, _selectionEnd: number) => {
    const newText = `![图片描述](url)`;
    return {
      text: text.substring(0, selectionStart) + newText + text.substring(_selectionEnd),
      selectionStart: selectionStart + 2,
      selectionEnd: selectionStart + 6,
    };
  },

  codeBlock: (text: string, selectionStart: number, selectionEnd: number) => {
    const selectedText = text.substring(selectionStart, selectionEnd);
    const newText = `\`\`\`\n${selectedText || '代码块'}\n\`\`\``;
    return {
      text: text.substring(0, selectionStart) + newText + text.substring(selectionEnd),
      selectionStart: selectionStart + 4,
      selectionEnd: selectionStart + 4 + (selectedText || '代码块').length,
    };
  },

  quote: (text: string, selectionStart: number, selectionEnd: number) => {
    const selectedText = text.substring(selectionStart, selectionEnd);
    const newText = `> ${selectedText || '引用文本'}`;
    return {
      text: text.substring(0, selectionStart) + newText + text.substring(selectionEnd),
      selectionStart: selectionStart + 2,
      selectionEnd: selectionStart + newText.length,
    };
  },
};
