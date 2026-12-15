import { addBaseUrl, extractEmbeddedHtml } from './html-preview.util';

describe('HTML preview extraction', () => {
  it('extracts and repairs a complete HTML document from a preview textarea', () => {
    const input =
      '<textarea>&lt;!DOCTYPE html&gt;&lt;html lang=&quot&#59;zh-CN&quot&#59;&gt;&lt;body&gt;OK&lt;&#47body&gt;&lt;&#47html&gt;</textarea>';
    const result = extractEmbeddedHtml(input);
    expect(result.extracted).toBeTrue();
    expect(result.incomplete).toBeFalse();
    expect(result.html).toContain('<html lang="zh-CN">');
    expect(result.html).toContain('<body>OK</body>');
  });

  it('reports a truncated embedded document', () => {
    const result = extractEmbeddedHtml('<textarea>&lt;!DOCTYPE html&gt;&lt;html&gt;&lt;head&gt;&lt;style&gt;body {</textarea>');
    expect(result.extracted).toBeTrue();
    expect(result.incomplete).toBeTrue();
  });

  it('keeps normal pages and inserts a base for relative resources', () => {
    const html = '<html><head></head><body><img src="test.png"></body></html>';
    expect(extractEmbeddedHtml(html).html).toBe(html);
    expect(addBaseUrl(html, 'https://example.com/page?a=1&b=2')).toContain('<head><base href="https://example.com/page?a=1&amp;b=2">');
    expect(addBaseUrl('<base href="https://other.example/">', 'https://example.com/')).toBe('<base href="https://other.example/">');
  });
});
