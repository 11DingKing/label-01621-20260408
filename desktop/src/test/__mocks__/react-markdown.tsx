import React from 'react';
import type { ReactNode } from 'react';

interface ReactMarkdownProps {
  children?: string;
  remarkPlugins?: any[];
  rehypePlugins?: any[];
  components?: Record<string, any>;
}

/**
 * Lightweight mock of ReactMarkdown that parses basic markdown to HTML elements.
 */
function ReactMarkdown({ children, components }: ReactMarkdownProps): ReactNode {
  if (!children) return null;

  const lines = children.split('\n');
  const elements: ReactNode[] = [];

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];

    // Headings
    const headingMatch = line.match(/^(#{1,6})\s+(.+)$/);
    if (headingMatch) {
      const level = headingMatch[1].length;
      const Tag = `h${level}` as keyof JSX.IntrinsicElements;
      elements.push(React.createElement(Tag, { key: i }, parseInline(headingMatch[2], components)));
      continue;
    }

    // Blockquote
    if (line.startsWith('> ')) {
      elements.push(<blockquote key={i}>{parseInline(line.slice(2), components)}</blockquote>);
      continue;
    }

    // Unordered list item
    if (line.match(/^[-*]\s+/)) {
      const text = line.replace(/^[-*]\s+/, '');
      // Task list
      const taskMatch = text.match(/^\[([ x])\]\s+(.*)/);
      if (taskMatch) {
        const checked = taskMatch[1] === 'x';
        const InputComp = components?.input || 'input';
        elements.push(
          <li key={i}>
            <InputComp type="checkbox" checked={checked} readOnly />
            {parseInline(taskMatch[2], components)}
          </li>
        );
      } else {
        elements.push(<li key={i}>{parseInline(text, components)}</li>);
      }
      continue;
    }

    // Ordered list item
    if (line.match(/^\d+\.\s+/)) {
      const text = line.replace(/^\d+\.\s+/, '');
      elements.push(<li key={i}>{parseInline(text, components)}</li>);
      continue;
    }

    // Table (simple)
    if (line.includes('|') && line.trim().startsWith('|')) {
      // Collect table lines
      const tableLines: string[] = [line];
      while (i + 1 < lines.length && lines[i + 1].includes('|')) {
        i++;
        tableLines.push(lines[i]);
      }
      elements.push(<table key={i}><tbody>{tableLines.filter(l => !l.match(/^\|[-|:\s]+\|$/)).map((tl, ti) => (
        <tr key={ti}>{tl.split('|').filter(c => c.trim()).map((cell, ci) => (
          <td key={ci}>{cell.trim()}</td>
        ))}</tr>
      ))}</tbody></table>);
      continue;
    }

    // Code block
    if (line.startsWith('```')) {
      const lang = line.slice(3).trim();
      const codeLines: string[] = [];
      i++;
      while (i < lines.length && !lines[i].startsWith('```')) {
        codeLines.push(lines[i]);
        i++;
      }
      const codeContent = codeLines.join('\n');
      const CodeComp = components?.code;
      if (CodeComp) {
        elements.push(<CodeComp key={i} className={lang ? `language-${lang}` : ''} inline={false}>{codeContent}</CodeComp>);
      } else {
        elements.push(<pre key={i}><code>{codeContent}</code></pre>);
      }
      continue;
    }

    // Horizontal rule
    if (line.match(/^---+$/)) {
      elements.push(<hr key={i} />);
      continue;
    }

    // Strikethrough
    if (line.includes('~~')) {
      const parts = line.split(/~~(.+?)~~/);
      if (parts.length > 1) {
        elements.push(
          <p key={i}>
            {parts.map((part, pi) => pi % 2 === 1 ? <del key={pi}>{part}</del> : parseInline(part, components))}
          </p>
        );
        continue;
      }
    }

    // Paragraph
    if (line.trim()) {
      elements.push(<p key={i}>{parseInline(line, components)}</p>);
    }
  }

  return <>{elements}</>;
}

function parseInline(text: string, components?: Record<string, any>): ReactNode {
  const parts: ReactNode[] = [];
  let remaining = text;
  let key = 0;

  while (remaining.length > 0) {
    // Inline code
    const codeMatch = remaining.match(/^(.*?)`([^`]+)`(.*)/s);
    if (codeMatch) {
      if (codeMatch[1]) parts.push(parseInline(codeMatch[1], components));
      const CodeComp = components?.code;
      if (CodeComp) {
        parts.push(<CodeComp key={`c${key++}`} inline={true} className="inline-code">{codeMatch[2]}</CodeComp>);
      } else {
        parts.push(<code key={`c${key++}`}>{codeMatch[2]}</code>);
      }
      remaining = codeMatch[3];
      continue;
    }

    // Bold
    const boldMatch = remaining.match(/^(.*?)\*\*(.+?)\*\*(.*)/s);
    if (boldMatch) {
      if (boldMatch[1]) parts.push(boldMatch[1]);
      parts.push(<strong key={`b${key++}`}>{boldMatch[2]}</strong>);
      remaining = boldMatch[3];
      continue;
    }

    // Italic
    const italicMatch = remaining.match(/^(.*?)\*(.+?)\*(.*)/s);
    if (italicMatch) {
      if (italicMatch[1]) parts.push(italicMatch[1]);
      parts.push(<em key={`i${key++}`}>{italicMatch[2]}</em>);
      remaining = italicMatch[3];
      continue;
    }

    // Image
    const imgMatch = remaining.match(/^(.*?)!\[([^\]]*)\]\(([^)]+)\)(.*)/s);
    if (imgMatch) {
      if (imgMatch[1]) parts.push(imgMatch[1]);
      const ImgComp = components?.img || 'img';
      parts.push(<ImgComp key={`img${key++}`} src={imgMatch[3]} alt={imgMatch[2]} />);
      remaining = imgMatch[4];
      continue;
    }

    // Link
    const linkMatch = remaining.match(/^(.*?)\[([^\]]+)\]\(([^)]+)\)(.*)/s);
    if (linkMatch) {
      if (linkMatch[1]) parts.push(linkMatch[1]);
      const AComp = components?.a || 'a';
      parts.push(<AComp key={`a${key++}`} href={linkMatch[3]} target="_blank" rel="noopener noreferrer">{linkMatch[2]}</AComp>);
      remaining = linkMatch[4];
      continue;
    }

    // Plain text
    parts.push(remaining);
    break;
  }

  return parts.length === 1 ? parts[0] : <>{parts}</>;
}

export default ReactMarkdown;
