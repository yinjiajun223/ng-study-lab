export interface ExtractedHtml {
  html: string;
  extracted: boolean;
  incomplete: boolean;
}

export function extractEmbeddedHtml(source: string): ExtractedHtml {
  const textareas = source.matchAll(/<textarea\b[^>]*>([\s\S]*?)<\/textarea\s*>/gi);
  for (const match of textareas) {
    let value = match[1];
    if (!/^\s*(?:&lt;|<)!(?:doctype)\s+html/i.test(value) && !/^\s*(?:&lt;|<)html(?:\s|&gt;|>)/i.test(value)) continue;

    // Repair the unterminated numeric entities used by this preview service.
    if (/&quot&#59;|&#40--/.test(value)) {
      value = value.replace(/&#40/g, '(').replace(/&#41/g, ')').replace(/&#47/g, '/').replace(/&#59;/g, ';');
    }
    const decoder = document.createElement('textarea');
    decoder.innerHTML = value;
    const html = decoder.value;
    return { html, extracted: true, incomplete: !/<body(?:\s|>)/i.test(html) || !/<\/html\s*>/i.test(html) };
  }
  return { html: source, extracted: false, incomplete: false };
}

export function addBaseUrl(html: string, baseUrl: string): string {
  if (!baseUrl || /<base\b/i.test(html)) return html;
  const escaped = baseUrl.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
  const base = '<base href="' + escaped + '">';
  const head = /<head(?:\s[^>]*)?>/i;
  return head.test(html) ? html.replace(head, (match) => match + base) : base + html;
}
