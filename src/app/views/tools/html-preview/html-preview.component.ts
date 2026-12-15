import { ChangeDetectionStrategy, Component, HostListener, computed, signal } from '@angular/core';
import { NzMessageService } from 'ng-zorro-antd/message';
import { addBaseUrl, extractEmbeddedHtml } from './html-preview.util';

const SAMPLE_HTML = `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>HTML 预览示例</title>
  <style>
    body { margin: 0; padding: 48px 24px; font-family: sans-serif; background: #f4f7f5; color: #193629; }
    main { max-width: 580px; margin: auto; padding: 36px; background: white; border-radius: 16px; }
    button { padding: 10px 16px; border: 0; border-radius: 8px; background: #247451; color: white; cursor: pointer; }
  </style>
</head>
<body>
  <main>
    <h1>你好，HTML</h1>
    <p>在左侧编辑代码，点击渲染即可查看页面。</p>
    <button onclick="this.textContent = '交互正常'">点击试一试</button>
  </main>
</body>
</html>`;

@Component({
  selector: 'app-html-preview',
  template: `
    <main class="tool-page">
      <header class="page-header">
        <div>
          <p class="eyebrow">HTML / Page Preview</p>
          <h1>HTML 页面预览</h1>
          <p class="description">输入网页地址、粘贴代码或选择本地文件，直接查看页面。</p>
        </div>
        <div class="format-note"><span></span>隔离预览 · 支持网页地址</div>
      </header>

      <section class="work-panel" [class.has-fullscreen-fallback]="fullscreenFallback()">
        <div class="panel-heading">
          <div>
            <span class="step-number">01</span>
            <h2>编辑与预览</h2>
          </div>
          <span>{{ source().length }} 字符</span>
        </div>

        <div class="url-row">
          <label for="page-url">网页地址</label>
          <div>
            <input
              id="page-url"
              type="url"
              [value]="pageUrl()"
              (input)="updateUrl($event)"
              (keydown.enter)="loadUrl(preview)"
              placeholder="https://example.com/page.html"
            />
            <button class="button" type="button" [disabled]="loading()" (click)="loadUrl(preview)">{{ loading() ? '读取中…' : '读取地址' }}</button>
          </div>
          <small>地址会发送至本站服务端读取，支持公开的 HTTP / HTTPS 网页。</small>
        </div>

        @if (notice()) {
          <p class="notice" role="status">{{ notice() }}</p>
        }

        <div class="workspace" [class.preview-expanded]="previewExpanded()">
          <article class="pane source-pane">
            <div class="pane-heading">
              <h3>HTML 代码</h3>
              <span>Ctrl / ⌘ + Enter 渲染</span>
            </div>
            <textarea
              aria-label="HTML 代码"
              class="source-input"
              [value]="source()"
              (input)="updateSource($event)"
              (keydown.control.enter)="renderFromShortcut($event, preview)"
              (keydown.meta.enter)="renderFromShortcut($event, preview)"
              spellcheck="false"
              placeholder="在这里粘贴完整 HTML 代码…"
            ></textarea>
          </article>
          <article
            #previewPanel
            class="pane preview-pane"
            [class.fullscreen-fallback]="fullscreenFallback()"
            (fullscreenchange)="syncFullscreen(previewPanel)"
          >
            <div class="pane-heading">
              <h3>页面预览</h3>
              <div class="preview-controls">
                <span class="preview-status" aria-live="polite">{{ previewStatus() }}</span>
                <button type="button" [disabled]="!hasPreview()" (click)="render(preview)">刷新预览</button>
                @if (!isFullscreen()) {
                  <button type="button" [disabled]="!hasPreview()" [attr.aria-pressed]="previewExpanded()" (click)="togglePreviewExpanded()">
                    {{ previewExpanded() ? '返回编辑' : '展开预览' }}
                  </button>
                }
                <button type="button" [disabled]="!hasPreview()" [attr.aria-pressed]="isFullscreen()" (click)="toggleFullscreen(previewPanel)">
                  {{ isFullscreen() ? '退出全屏' : '全屏' }}
                </button>
              </div>
            </div>
            <div class="preview-area">
              <iframe #preview title="HTML 页面预览" sandbox="allow-scripts" [hidden]="!hasPreview()"></iframe>
              @if (!hasPreview()) {
                <div class="preview-empty"><strong>等待 HTML 内容</strong><span>输入代码后点击“渲染页面”。</span></div>
              }
            </div>
          </article>
        </div>

        <div class="actions">
          <button class="button button-primary" type="button" (click)="render(preview)">渲染页面</button>
          <button class="button" type="button" (click)="fileInput.click()">选择 HTML 文件</button>
          <input #fileInput class="file-input" type="file" accept=".html,.htm,text/html" (change)="readFile($event)" />
          <button class="button" type="button" (click)="loadSample()">载入示例</button>
          <button class="button button-quiet" type="button" (click)="clear(preview)">清空</button>
        </div>
        <p class="security-note">
          预览允许执行脚本，但与本站隔离。外部资源和脚本可能发起网络请求，请只运行可信代码。文件中的相对路径无法访问本地文件。
        </p>
      </section>
    </main>
  `,
  styleUrls: ['../tool-workbench.shared.less', './html-preview.component.less'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HtmlPreviewComponent {
  readonly source = signal('');
  readonly pageUrl = signal('');
  readonly hasPreview = signal(false);
  readonly renderedSource = signal('');
  readonly previewExpanded = signal(false);
  readonly isFullscreen = signal(false);
  readonly fullscreenFallback = signal(false);
  readonly loading = signal(false);
  readonly notice = signal('');
  readonly previewStatus = computed(() => {
    if (!this.hasPreview()) return '等待渲染';
    return this.source() === this.renderedSource() ? '已渲染' : '代码已修改';
  });
  private fileReadSequence = 0;
  private sourceBaseUrl = '';

  constructor(private readonly message: NzMessageService) {}

  updateSource(event: Event): void {
    this.fileReadSequence++;
    this.loading.set(false);
    this.notice.set('');
    this.source.set((event.target as HTMLTextAreaElement).value);
  }

  updateUrl(event: Event): void {
    this.fileReadSequence++;
    this.loading.set(false);
    this.notice.set('');
    this.pageUrl.set((event.target as HTMLInputElement).value);
  }

  async loadUrl(preview: HTMLIFrameElement): Promise<void> {
    const url = this.pageUrl().trim();
    if (!url) {
      this.message.warning('请输入网页地址');
      return;
    }
    const sequence = ++this.fileReadSequence;
    this.loading.set(true);
    this.notice.set('');
    try {
      const response = await fetch('/api/html-fetch', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url }),
      });
      const result: { html?: string; url?: string; error?: string } = await response.json();
      if (!response.ok || typeof result.html !== 'string' || typeof result.url !== 'string') throw new Error(result.error || '无法读取网页');
      if (sequence !== this.fileReadSequence) return;
      const parsed = extractEmbeddedHtml(result.html);
      this.source.set(parsed.html);
      this.sourceBaseUrl = result.url;
      if (parsed.incomplete) {
        this.notice.set('已提取文本框内的 HTML，未检测到 body 或 html 结束标签，内容可能不完整。你仍可点击“渲染页面”尝试。');
        this.hasPreview.set(false);
        preview.srcdoc = '';
      } else {
        this.notice.set(parsed.extracted ? '已提取并解码文本框中的 HTML。' : '已读取网页并渲染。');
        this.render(preview);
      }
    } catch (error) {
      if (sequence !== this.fileReadSequence) return;
      this.notice.set(error instanceof Error ? error.message : '读取失败，请检查地址或稍后重试');
    } finally {
      if (sequence === this.fileReadSequence) this.loading.set(false);
    }
  }

  render(preview: HTMLIFrameElement): void {
    if (!this.source().trim()) {
      this.message.warning('请先输入 HTML 代码或选择文件');
      return;
    }

    // The iframe has a fixed sandbox without same-origin access. Assigning srcdoc
    // preserves complete documents and scripts within that isolated browsing context.
    preview.srcdoc = addBaseUrl(this.source(), this.sourceBaseUrl);
    this.renderedSource.set(this.source());
    this.hasPreview.set(true);
  }

  renderFromShortcut(event: Event, preview: HTMLIFrameElement): void {
    event.preventDefault();
    this.render(preview);
  }

  togglePreviewExpanded(): void {
    this.previewExpanded.update((expanded) => !expanded);
  }

  async toggleFullscreen(panel: HTMLElement): Promise<void> {
    if (this.fullscreenFallback()) {
      this.closeFallbackFullscreen();
      return;
    }
    try {
      if (document.fullscreenElement === panel) {
        await document.exitFullscreen();
      } else if (!document.fullscreenEnabled || !panel.requestFullscreen) {
        this.fullscreenFallback.set(true);
        this.isFullscreen.set(true);
      } else {
        await panel.requestFullscreen();
      }
    } catch {
      if (document.fullscreenElement === panel) {
        this.message.error('无法退出全屏，请按 Esc 键退出');
      } else {
        this.fullscreenFallback.set(true);
        this.isFullscreen.set(true);
      }
    }
  }

  @HostListener('document:keydown.escape')
  closeFallbackFullscreen(): void {
    if (!this.fullscreenFallback()) return;
    this.fullscreenFallback.set(false);
    this.isFullscreen.set(false);
  }

  syncFullscreen(panel: HTMLElement): void {
    this.isFullscreen.set(document.fullscreenElement === panel || this.fullscreenFallback());
  }

  async readFile(event: Event): Promise<void> {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    input.value = '';
    if (!file) return;

    const sequence = ++this.fileReadSequence;
    this.loading.set(false);
    try {
      const content = await file.text();
      if (sequence !== this.fileReadSequence) return;
      this.source.set(content);
      this.sourceBaseUrl = '';
      this.notice.set('');
      this.message.success('文件已读取，点击渲染页面查看');
    } catch {
      if (sequence === this.fileReadSequence) this.message.error('文件读取失败，请重试');
    }
  }

  loadSample(): void {
    this.fileReadSequence++;
    this.source.set(SAMPLE_HTML);
    this.loading.set(false);
    this.sourceBaseUrl = '';
    this.notice.set('');
    this.message.success('已载入示例，点击渲染页面查看');
  }

  clear(preview: HTMLIFrameElement): void {
    this.fileReadSequence++;
    this.source.set('');
    this.pageUrl.set('');
    this.loading.set(false);
    this.sourceBaseUrl = '';
    this.notice.set('');
    preview.srcdoc = '';
    this.hasPreview.set(false);
    this.renderedSource.set('');
    this.previewExpanded.set(false);
    this.message.success('已清空代码和预览');
  }
}
