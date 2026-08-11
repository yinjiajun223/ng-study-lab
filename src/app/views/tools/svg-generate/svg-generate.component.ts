import { ChangeDetectionStrategy, Component, HostListener, OnDestroy, inject, signal } from '@angular/core';
import { NzMessageService } from 'ng-zorro-antd/message';
import { ClipboardService } from '@share/services/clipboard.service';

const DEFAULT_SVG = `<svg width="100" height="100" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg"><circle cx="50" cy="50" r="40" fill="skyblue"/></svg>`;
const MAX_FILE_SIZE = 1024 * 1024;
const MAX_PREVIEW_SIZE = 320;

@Component({
  selector: 'app-svg-generate',
  template: `
    <main class="svg-page">
      <header class="page-header">
        <div>
          <p class="eyebrow">Graphics / SVG Studio</p>
          <h1>SVG 编辑器</h1>
          <p class="description">上传或粘贴 SVG 代码，在同一工作区完成编辑、缩放与复制。</p>
        </div>
        <div class="format-note"><span></span>本地处理 · 支持粘贴与拖拽</div>
      </header>

      <section class="editor-panel">
        <div class="panel-heading">
          <div>
            <span class="step-number">01</span>
            <h2>编辑与预览</h2>
          </div>
          <span>{{ svgCode().length }} 字符 · {{ zoomLevel() }}%</span>
        </div>

        <div class="workspace-grid">
          <section class="source-column" aria-labelledby="svg-source-title">
            <input #fileInput class="file-input" type="file" accept=".svg,image/svg+xml" (change)="onFileSelected($event)" />
            <button class="upload-zone" type="button" (click)="fileInput.click()" (dragover)="allowDrop($event)" (drop)="onDrop($event)">
              <span class="upload-mark">SVG</span>
              <strong>点击选择或拖拽 SVG 文件</strong>
              <small>最大 1MB，也可以在页面任意位置粘贴 SVG</small>
            </button>

            <div class="field-heading">
              <div>
                <span class="status-dot"></span>
                <h3 id="svg-source-title">SVG 代码</h3>
              </div>
              <span>支持 Ctrl + V</span>
            </div>

            <textarea
              id="svg-code"
              class="svg-input"
              [value]="svgCode()"
              (input)="updateCode($event)"
              spellcheck="false"
              placeholder="请粘贴完整的 <svg>...</svg> 代码"
              aria-label="SVG 代码"
            ></textarea>

            <div class="input-actions">
              <button class="button button-primary" type="button" (click)="updateSvg()">更新预览</button>
              <button class="button" type="button" (click)="clipboard.copy(svgCode(), 'SVG 代码', { emptyHint: '没有 SVG 代码可供复制' })">
                复制代码
              </button>
              <button class="button button-quiet" type="button" (click)="clearSvg()">清空</button>
            </div>
          </section>

          <section class="preview-column" aria-labelledby="svg-preview-title">
            <div class="field-heading preview-heading">
              <div>
                <span class="status-dot" [class.is-idle]="!displaySvgCode()"></span>
                <h3 id="svg-preview-title">SVG 预览</h3>
              </div>
              <span>{{ displaySvgCode() ? '已渲染' : '等待代码' }}</span>
            </div>

            <div class="preview-stage" [class.is-empty]="!previewUrl()">
              @if (previewUrl(); as url) {
                <img
                  class="svg-content"
                  [src]="url"
                  [attr.width]="previewWidth()"
                  [attr.height]="previewHeight()"
                  [style.transform]="'scale(' + zoomLevel() / 100 + ')'"
                  alt="SVG 预览"
                />
              } @else {
                <div class="empty-preview">
                  <span>SVG</span>
                  <strong>预览区域</strong>
                  <small>输入有效代码后点击“更新预览”</small>
                </div>
              }
            </div>

            <div class="zoom-control">
              <div class="zoom-heading">
                <label for="svg-zoom">缩放级别</label>
                <output for="svg-zoom">{{ zoomLevel() }}%</output>
              </div>
              <input id="svg-zoom" type="range" [value]="zoomLevel()" (input)="updateZoom($event)" min="10" max="200" step="10" />
              <div class="zoom-marks" aria-hidden="true"><span>10%</span><span>100%</span><span>200%</span></div>
            </div>
          </section>
        </div>

        <p class="privacy-note">文件与代码只在当前浏览器内处理，不会上传到服务器。</p>
      </section>
    </main>
  `,
  styleUrls: ['./svg-generate.component.theme.less', './svg-generate.component.less'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SvgGenerateComponent implements OnDestroy {
  readonly svgCode = signal('');
  readonly displaySvgCode = signal('');
  readonly previewUrl = signal('');
  readonly previewWidth = signal(320);
  readonly previewHeight = signal(180);
  readonly zoomLevel = signal(100);
  readonly clipboard = inject(ClipboardService);

  private readonly message = inject(NzMessageService);

  constructor() {
    this.svgCode.set(DEFAULT_SVG);
    this.renderSvg(DEFAULT_SVG);
  }

  ngOnDestroy(): void {
    this.clearPreviewUrl();
  }

  @HostListener('window:paste', ['$event'])
  onPaste(event: ClipboardEvent): void {
    const items = event.clipboardData?.items;
    if (!items) return;

    for (const item of Array.from(items)) {
      if (item.type === 'image/svg+xml' || item.kind === 'file') {
        const file = item.getAsFile();
        if (file && this.isSvgFile(file)) {
          event.preventDefault();
          this.readSvgFile(file);
          return;
        }
      }

      if (item.type === 'text/plain') {
        item.getAsString((text) => {
          if (!this.isSvgMarkup(text)) return;
          this.svgCode.set(text);
          this.renderSvg(text);
          this.message.success('已从剪贴板载入 SVG 代码');
        });
      }
    }
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (file) this.readSvgFile(file);
    input.value = '';
  }

  allowDrop(event: DragEvent): void {
    event.preventDefault();
  }

  onDrop(event: DragEvent): void {
    event.preventDefault();
    const file = event.dataTransfer?.files[0];

    if (!file || !this.isSvgFile(file)) {
      this.message.error('请选择 SVG 格式文件');
      return;
    }

    this.readSvgFile(file);
  }

  updateCode(event: Event): void {
    this.svgCode.set((event.target as HTMLTextAreaElement).value);
  }

  updateZoom(event: Event): void {
    this.zoomLevel.set(Number((event.target as HTMLInputElement).value));
  }

  clearSvg(): void {
    this.svgCode.set('');
    this.displaySvgCode.set('');
    this.clearPreviewUrl();
    this.zoomLevel.set(100);
    this.message.info('已清空 SVG 代码');
  }

  updateSvg(): void {
    const code = this.svgCode();
    if (!code.trim()) {
      this.displaySvgCode.set('');
      this.clearPreviewUrl();
      this.message.warning('请输入 SVG 代码');
      return;
    }

    if (!this.isSvgMarkup(code)) {
      this.displaySvgCode.set('');
      this.clearPreviewUrl();
      this.message.error('输入内容不是完整的 SVG 格式');
      return;
    }

    this.renderSvg(code);
    this.message.success('SVG 预览已更新');
  }

  private readSvgFile(file: File): void {
    if (file.size > MAX_FILE_SIZE) {
      this.message.error('文件过大，请选择 1MB 以内的 SVG 文件');
      return;
    }

    const reader = new FileReader();
    reader.readAsText(file);
    reader.onload = (event) => {
      const content = typeof event.target?.result === 'string' ? event.target.result : '';

      if (!this.isSvgMarkup(content)) {
        this.message.error('文件内容不是有效的 SVG 格式');
        return;
      }

      this.svgCode.set(content);
      this.renderSvg(content);
      this.zoomLevel.set(100);
      this.message.success(`已载入 ${file.name}`);
    };
    reader.onerror = () => this.message.error('读取文件失败，请重试');
  }

  private isSvgFile(file: File): boolean {
    return file.type === 'image/svg+xml' || file.name.toLowerCase().endsWith('.svg');
  }

  private isSvgMarkup(content: string): boolean {
    const doc = new DOMParser().parseFromString(content.trim(), 'image/svg+xml');
    return doc.documentElement.localName.toLowerCase() === 'svg' && !doc.querySelector('parsererror');
  }

  private renderSvg(content: string): void {
    this.clearPreviewUrl();
    this.updatePreviewDimensions(content);
    this.displaySvgCode.set(content);
    this.previewUrl.set(URL.createObjectURL(new Blob([content], { type: 'image/svg+xml' })));
  }

  private updatePreviewDimensions(content: string): void {
    const doc = new DOMParser().parseFromString(content, 'image/svg+xml');
    const svg = doc.documentElement;
    const viewBox = svg
      .getAttribute('viewBox')
      ?.trim()
      .split(/[\s,]+/)
      .map(Number);
    const sourceWidth = viewBox?.length === 4 ? Math.abs(viewBox[2]) : Number.parseFloat(svg.getAttribute('width') ?? '');
    const sourceHeight = viewBox?.length === 4 ? Math.abs(viewBox[3]) : Number.parseFloat(svg.getAttribute('height') ?? '');
    const width = Number.isFinite(sourceWidth) && sourceWidth > 0 ? sourceWidth : 300;
    const height = Number.isFinite(sourceHeight) && sourceHeight > 0 ? sourceHeight : 150;

    if (width >= height) {
      this.previewWidth.set(MAX_PREVIEW_SIZE);
      this.previewHeight.set(Math.max(1, Math.round((MAX_PREVIEW_SIZE * height) / width)));
      return;
    }

    this.previewHeight.set(MAX_PREVIEW_SIZE);
    this.previewWidth.set(Math.max(1, Math.round((MAX_PREVIEW_SIZE * width) / height)));
  }

  private clearPreviewUrl(): void {
    const url = this.previewUrl();
    if (url) URL.revokeObjectURL(url);
    this.previewUrl.set('');
  }
}
