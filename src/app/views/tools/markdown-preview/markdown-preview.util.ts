export type MarkdownSourceType = 'Markdown' | 'JSON 字符串' | '转义文本';

export interface NormalizedMarkdown {
  markdown: string;
  sourceType: MarkdownSourceType;
}

export function normalizeMarkdownInput(input: string): NormalizedMarkdown {
  const trimmedInput = input.trim();

  if (!trimmedInput) {
    return { markdown: '', sourceType: 'Markdown' };
  }

  if (trimmedInput.startsWith('"') && trimmedInput.endsWith('"')) {
    try {
      const parsed: unknown = JSON.parse(trimmedInput);
      if (typeof parsed === 'string') {
        return { markdown: parsed, sourceType: 'JSON 字符串' };
      }
    } catch {
      // 不是完整 JSON 字符串时，继续按普通转义文本处理。
    }
  }

  if (!/[\r\n]/.test(input) && /\\(?:r\\n|n|r|t|")/.test(input)) {
    return {
      markdown: input
        .replace(/\\r\\n/g, '\n')
        .replace(/\\n/g, '\n')
        .replace(/\\r/g, '\n')
        .replace(/\\t/g, '\t')
        .replace(/\\"/g, '"'),
      sourceType: '转义文本',
    };
  }

  return { markdown: input, sourceType: 'Markdown' };
}
