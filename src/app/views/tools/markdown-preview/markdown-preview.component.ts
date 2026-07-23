import { ChangeDetectionStrategy, Component, OnDestroy, computed, signal } from '@angular/core';
import { copyTextToClipboard } from '@share/utils';
import { marked } from 'marked';
import { NzMessageService } from 'ng-zorro-antd/message';
import { normalizeMarkdownInput } from './markdown-preview.util';

type SourceView = 'raw' | 'formatted';

const SAMPLE_MARKDOWN = `这次检索到了非常有价值的内容，下面整理为便于阅读的 Markdown：

---

### 大学生保持心理健康的建议

#### 一、掌握科学的情绪调节方法

- **认知重评**：重新解释压力情境，尝试找到积极的一面。
- **合理表达情绪**：通过运动、沟通或记录释放负面情绪。
- **寻求专业策略**：必要时联系学校心理咨询中心。

#### 二、建立有效的社会支持系统

1. 找可信任的朋友、老师或家人倾诉。
2. 保持稳定的人际联系，主动表达自己的感受。

> 求助是成熟和负责任的表现。

| 观察项 | 建议 |
| --- | --- |
| 情绪持续低落 | 记录变化并及时求助 |
| 睡眠明显异常 | 调整作息，必要时咨询专业人员 |`;

@Component({
  selector: 'app-markdown-preview',
  standalone: true,
  template: `
    <main class="tool-page">
      <header class="page-header">
        <div>
          <p class="eyebrow">AI Output / Markdown Viewer</p>
          <h1>Markdown 实时预览</h1>
          <p class="description">粘贴流式响应整合后的长字符串，自动还原转义并实时查看最终排版。</p>
        </div>
        <div class="format-note"><span></span>仅本地解析 · 内容不会上传</div>
      </header>

      <section class="work-panel editor-panel">
        <div class="panel-heading">
          <div>
            <span class="step-number">01</span>
            <h2>编辑与预览</h2>
          </div>
          <span>{{ renderStatus() }}</span>
        </div>

        <div class="info-strip preview-stats">
          <div><span>Input</span><strong>{{ rawInput().length }} 字符</strong></div>
          <div><span>Markdown</span><strong>{{ markdown().length }} 字符</strong></div>
          <div><span>Lines</span><strong>{{ lineCount() }} 行</strong></div>
          <div><span>Detected</span><strong>{{ sourceType() }}</strong></div>
        </div>

        <div class="markdown-workspace">
          <article class="workspace-pane source-pane">
            <div class="pane-heading">
              <div class="pane-title">
                <span class="status-dot"></span>
                <h3>{{ sourceView() === 'raw' ? '原始内容' : 'Markdown 源码' }}</h3>
              </div>
              <div class="source-tabs" role="group" aria-label="源码显示方式">
                <button
                  type="button"
                  [class.active]="sourceView() === 'raw'"
                  [attr.aria-pressed]="sourceView() === 'raw'"
                  (click)="setSourceView('raw')"
                >
                  原始输入
                </button>
                <button
                  type="button"
                  [class.active]="sourceView() === 'formatted'"
                  [attr.aria-pressed]="sourceView() === 'formatted'"
                  [disabled]="!markdown()"
                  (click)="setSourceView('formatted')"
                >
                  格式化源码
                </button>
              </div>
            </div>
            @if (sourceView() === 'raw') {
              <textarea
                class="markdown-input"
                [value]="rawInput()"
                (input)="updateInput($event)"
                spellcheck="false"
                placeholder="粘贴 Markdown，或从控制台复制带引号和 \\n 的长字符串……"
                aria-label="Markdown 原始内容"
              ></textarea>
            } @else {
              <pre class="markdown-source-view" aria-label="格式化后的 Markdown 源码"><code>{{ markdown() }}</code></pre>
            }
          </article>

          <article class="workspace-pane preview-pane">
            <div class="pane-heading">
              <div><span class="status-dot"></span><h3>格式化预览</h3></div>
              <span>{{ sourceType() }}</span>
            </div>
            @if (previewHtml()) {
              <div class="markdown-preview-content" [innerHTML]="previewHtml()"></div>
            } @else {
              <div class="preview-empty">
                <strong>等待 Markdown 内容</strong>
                <span>粘贴后会自动识别转义并实时渲染。</span>
              </div>
            }
          </article>
        </div>

        <div class="actions">
          <button class="button button-primary" type="button" (click)="loadSample()">载入转义示例</button>
          <button class="button" type="button" [disabled]="!markdown()" (click)="copyMarkdown()">复制 Markdown</button>
          <button class="button button-quiet" type="button" [disabled]="!rawInput()" (click)="clear()">清空</button>
          <span>预览由 Angular 安全过滤，HTML 中的危险内容不会直接执行。</span>
        </div>
      </section>
    </main>
  `,
  styleUrls: ['../tool-workbench.shared.less', './markdown-preview.component.less'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MarkdownPreviewComponent implements OnDestroy {
  readonly rawInput = signal('');
  readonly markdown = signal('');
  readonly sourceType = signal('Markdown');
  readonly sourceView = signal<SourceView>('raw');
  readonly previewHtml = signal('');
  readonly renderStatus = signal('等待输入');
  readonly lineCount = computed(() => (this.markdown() ? this.markdown().split(/\r?\n/).length : 0));

  private renderTimer: ReturnType<typeof setTimeout> | undefined;

  constructor(private readonly message: NzMessageService) {}

  ngOnDestroy(): void {
    if (this.renderTimer) clearTimeout(this.renderTimer);
  }

  updateInput(event: Event): void {
    const value = (event.target as HTMLTextAreaElement).value;
    this.rawInput.set(value);
    this.scheduleRender(value);
  }

  loadSample(): void {
    const sample = JSON.stringify(SAMPLE_MARKDOWN);
    this.rawInput.set(sample);
    this.render(sample);
    this.sourceView.set('formatted');
    this.message.success('已载入带转义的 Markdown 示例');
  }

  clear(): void {
    if (this.renderTimer) clearTimeout(this.renderTimer);
    this.rawInput.set('');
    this.markdown.set('');
    this.previewHtml.set('');
    this.sourceType.set('Markdown');
    this.sourceView.set('raw');
    this.renderStatus.set('等待输入');
  }

  setSourceView(view: SourceView): void {
    if (view === 'formatted' && !this.markdown()) return;
    this.sourceView.set(view);
  }

  async copyMarkdown(): Promise<void> {
    try {
      await copyTextToClipboard(this.markdown());
      this.message.success('Markdown 已复制');
    } catch {
      this.message.error('复制失败，请检查浏览器权限');
    }
  }

  private scheduleRender(value: string): void {
    if (this.renderTimer) clearTimeout(this.renderTimer);
    this.renderStatus.set(value ? '正在同步…' : '等待输入');
    this.renderTimer = setTimeout(() => this.render(value), 100);
  }

  private render(value: string): void {
    const normalized = normalizeMarkdownInput(value);
    this.markdown.set(normalized.markdown);
    this.sourceType.set(normalized.sourceType);

    if (!normalized.markdown) {
      this.previewHtml.set('');
      this.renderStatus.set('等待输入');
      return;
    }

    try {
      this.previewHtml.set(marked.parse(normalized.markdown, { async: false, breaks: true, gfm: true }));
      this.renderStatus.set('已实时渲染');
    } catch {
      this.previewHtml.set('');
      this.renderStatus.set('渲染失败');
    }
  }
}
