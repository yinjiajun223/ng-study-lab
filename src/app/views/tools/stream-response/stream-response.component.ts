import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { copyTextToClipboard } from '@share/utils';
import { FullscreenExitOutline, FullscreenOutline } from '@ant-design/icons-angular/icons';
import { NzIconModule, provideNzIconsPatch } from 'ng-zorro-antd/icon';
import { NzMessageService } from 'ng-zorro-antd/message';
import { parseStreamResponse, StreamEvent, StreamParseError } from './stream-response.parser';

type ResultView = 'merged' | 'timeline' | 'json';

interface TokenUsage {
  promptTokens?: number;
  completionTokens?: number;
  totalTokens?: number;
  cachedTokens?: number;
  answerWordCount?: number;
}

const PAGE_SIZE = 50;

const SAMPLE_STREAM = `data:{"type":"REASONING","message":{"id":"3f5942af-a389-4acf-8c72-b6d67d533461","name":"蜂鸟助手","role":"ASSISTANT","content":[{"type":"text","text":"你好"}],"metadata":{},"timestamp":"2026-07-22 11:49:58.542"},"isLast":false,"messageId":"3f5942af-a389-4acf-8c72-b6d67d533461"}

data:{"type":"REASONING","message":{"id":"3f5942af-a389-4acf-8c72-b6d67d533461","name":"蜂鸟助手","role":"ASSISTANT","content":[{"type":"text","text":"，请问有什么可以帮你的？"}],"metadata":{},"timestamp":"2026-07-22 11:49:58.639"},"isLast":false,"messageId":"3f5942af-a389-4acf-8c72-b6d67d533461"}

data:{"type":"REASONING","message":{"id":"3f5942af-a389-4acf-8c72-b6d67d533461","name":"蜂鸟助手","role":"ASSISTANT","content":[{"type":"text","text":"你可以告诉我具体需求。"}],"metadata":{},"timestamp":"2026-07-22 11:49:58.843"},"isLast":false,"messageId":"3f5942af-a389-4acf-8c72-b6d67d533461"}

data:{"type":"AGENT_RESULT","message":{"id":"3f5942af-a389-4acf-8c72-b6d67d533461","name":"蜂鸟助手","role":"ASSISTANT","content":[{"type":"text","text":"你好，请问有什么可以帮你的？你可以告诉我具体需求。"}],"metadata":{"requestId":"9b3126b7-5aa6-4d12-97ef-8f902e054fa6","conversationId":1948246466755219487,"agentName":"蜂鸟助手","usage":{"promptTokens":18929,"completionTokens":30,"totalTokens":18959,"answerWordCount":50,"cachedTokens":16896}},"timestamp":"2026-07-22 11:49:59.141"},"isLast":true,"messageId":"3f5942af-a389-4acf-8c72-b6d67d533461"}`;

@Component({
  selector: 'app-stream-response',
  standalone: true,
  imports: [NzIconModule],
  providers: [provideNzIconsPatch([FullscreenOutline, FullscreenExitOutline])],
  template: `
    <main class="stream-page">
      <header class="page-header">
        <div>
          <p class="eyebrow">SSE / NDJSON Inspector</p>
          <h1>流式响应分析器</h1>
          <p class="description">粘贴完整响应，一次看清事件、合并文本、耗时与 Token。</p>
        </div>
        <div class="format-note"><span></span>支持 data: JSON、逐行 JSON 与 [DONE]</div>
      </header>

      <section class="input-panel">
        <div class="panel-heading">
          <div>
            <span class="step-number">01</span>
            <h2>粘贴原始响应</h2>
          </div>
          <span>{{ inputStats() }}</span>
        </div>
        <textarea
          class="stream-input"
          [value]="rawInput()"
          (input)="updateRawInput($event)"
          spellcheck="false"
          placeholder="从浏览器开发者工具复制完整响应并粘贴到这里…"
        ></textarea>
        <div class="input-actions">
          <button class="button button-primary" type="button" (click)="analyze()">解析数据</button>
          <button class="button" type="button" (click)="loadSample()">载入示例</button>
          <button class="button button-quiet" type="button" (click)="clear()">清空</button>
          <span>数据只在当前浏览器内处理，不会上传。</span>
        </div>
      </section>

      @if (hasAnalyzed()) {
        <section class="results" aria-live="polite">
          <div class="section-heading">
            <div>
              <span class="step-number">02</span>
              <h2>解析结果</h2>
            </div>
            <span>{{ resultLabel() }}</span>
          </div>

          <div class="summary-grid">
            <article>
              <span>事件总数</span><strong>{{ events().length }}</strong
              ><small>有效数据帧</small>
            </article>
            <article>
              <span>事件类型</span><strong>{{ eventTypes().length }}</strong
              ><small>{{ typeSummary() }}</small>
            </article>
            <article>
              <span>响应耗时</span><strong>{{ durationLabel() }}</strong
              ><small>{{ timeRangeLabel() }}</small>
            </article>
            <article [class.has-error]="errors().length > 0">
              <span>异常行</span><strong>{{ errors().length }}</strong
              ><small>{{ ignoredLabel() }}</small>
            </article>
          </div>

          @if (events().length > 0) {
            <div class="metadata-strip">
              @if (agentName()) {
                <span><small>Agent</small>{{ agentName() }}</span>
              }
              @if (messageId()) {
                <span
                  ><small>Message ID</small><code>{{ messageId() }}</code></span
                >
              }
              @if (requestId()) {
                <span
                  ><small>Request ID</small><code>{{ requestId() }}</code></span
                >
              }
              @if (tokenUsage(); as usage) {
                <span class="usage"
                  ><small>Token usage</small>{{ formatNumber(usage.totalTokens) }} total · {{ formatNumber(usage.cachedTokens) }} cached</span
                >
              }
            </div>

            <nav class="view-tabs" aria-label="结果视图">
              <button type="button" [class.active]="activeView() === 'merged'" (click)="setView('merged')">合并内容</button>
              <button type="button" [class.active]="activeView() === 'timeline'" (click)="setView('timeline')">事件时间线</button>
              <button type="button" [class.active]="activeView() === 'json'" (click)="setView('json')">格式化 JSON</button>
            </nav>

            @if (activeView() === 'merged') {
              <div class="merged-grid">
                <article class="content-card final-card">
                  <div class="content-heading">
                    <div>
                      <span class="status-dot"></span>
                      <h3>最终回答</h3>
                      <small>{{ finalText().length }} 字符</small>
                    </div>
                    <button type="button" (click)="copy(finalText(), '最终回答')">复制内容</button>
                  </div>
                  <pre>{{ finalText() || '未识别到最终回答' }}</pre>
                </article>
                <article class="content-card reasoning-card">
                  <div class="content-heading">
                    <div>
                      <span class="status-dot"></span>
                      <h3>流式片段合并</h3>
                      <small>{{ reasoningEvents().length }} 个片段</small>
                    </div>
                    <button type="button" (click)="copy(reasoningText(), '合并文本')">复制内容</button>
                  </div>
                  <pre>{{ reasoningText() || '未识别到带文本的流式片段' }}</pre>
                </article>
                @if (tokenUsage(); as usage) {
                  <article class="usage-card">
                    <div>
                      <span>Prompt</span><strong>{{ formatNumber(usage.promptTokens) }}</strong>
                    </div>
                    <div>
                      <span>Completion</span><strong>{{ formatNumber(usage.completionTokens) }}</strong>
                    </div>
                    <div>
                      <span>Cached</span><strong>{{ formatNumber(usage.cachedTokens) }}</strong>
                    </div>
                    <div>
                      <span>Answer chars</span><strong>{{ formatNumber(usage.answerWordCount) }}</strong>
                    </div>
                  </article>
                }
              </div>
            }

            @if (activeView() === 'timeline') {
              <div class="timeline-toolbar">
                <label>
                  <span>事件类型</span>
                  <select [value]="selectedType()" (change)="updateType($event)">
                    <option value="ALL">全部类型</option>
                    @for (type of eventTypes(); track type) {
                      <option [value]="type">{{ type }}</option>
                    }
                  </select>
                </label>
                <label class="search-field">
                  <span>搜索</span>
                  <input [value]="searchTerm()" (input)="updateSearch($event)" placeholder="文本、消息 ID 或类型" />
                </label>
                <span class="filter-count">{{ filteredEvents().length }} 条结果</span>
              </div>

              <div class="timeline-list">
                @for (event of pagedEvents(); track event.sequence) {
                  <article class="event-row" [class.is-final]="event.isLast">
                    <div class="event-index">{{ padSequence(event.sequence) }}</div>
                    <div class="event-body">
                      <div class="event-meta">
                        <span class="type-badge">{{ event.type }}</span>
                        @if (event.isLast) {
                          <span class="last-badge">LAST</span>
                        }
                        <time>{{ event.timestamp || '无时间戳' }}</time>
                        <span>{{ eventDelta(event) }}</span>
                        <span>Line {{ event.lineNumber }}</span>
                      </div>
                      <p>{{ event.text || '该事件没有文本内容' }}</p>
                      <details>
                        <summary>查看原始 JSON</summary>
                        <pre>{{ prettyEvent(event) }}</pre>
                      </details>
                    </div>
                  </article>
                } @empty {
                  <div class="empty-state">当前筛选条件下没有事件。</div>
                }
              </div>

              @if (totalPages() > 1) {
                <div class="pagination">
                  <button type="button" [disabled]="currentPage() === 1" (click)="previousPage()">上一页</button>
                  <span>{{ currentPage() }} / {{ totalPages() }}</span>
                  <button type="button" [disabled]="currentPage() === totalPages()" (click)="nextPage()">下一页</button>
                </div>
              }
            }

            @if (activeView() === 'json') {
              <article #jsonPanel class="json-panel" (fullscreenchange)="syncJsonFullscreen(jsonPanel)">
                <div class="content-heading">
                  <div>
                    <h3>格式化事件数组</h3>
                    <small>{{ events().length }} 个对象</small>
                  </div>
                  <div class="json-actions">
                    <button type="button" (click)="copy(formattedJson(), '格式化 JSON')">复制 JSON</button>
                    <button
                      class="fullscreen-button"
                      type="button"
                      [attr.aria-label]="isJsonFullscreen() ? '退出 JSON 全屏' : '全屏查看 JSON'"
                      [attr.title]="isJsonFullscreen() ? '退出全屏' : '全屏查看'"
                      [attr.aria-pressed]="isJsonFullscreen()"
                      (click)="toggleJsonFullscreen(jsonPanel)"
                    >
                      <nz-icon [nzType]="isJsonFullscreen() ? 'fullscreen-exit' : 'fullscreen'" />
                      <span>{{ isJsonFullscreen() ? '退出全屏' : '全屏' }}</span>
                    </button>
                  </div>
                </div>
                <pre>{{ formattedJson() }}</pre>
              </article>
            }
          }

          @if (errors().length > 0) {
            <div class="error-panel">
              <h3>未解析的内容</h3>
              <p>以下行存在格式问题，其余有效事件已正常处理。</p>
              @for (error of errors(); track error.lineNumber) {
                <details>
                  <summary>第 {{ error.lineNumber }} 行 · {{ error.message }}</summary>
                  <pre>{{ error.payload }}</pre>
                </details>
              }
            </div>
          }

          @if (events().length === 0) {
            <div class="empty-result">
              <strong>没有识别到有效事件</strong>
              <span>请确认每条内容是 data: 后的 JSON，或一行一个 JSON 对象。</span>
            </div>
          }
        </section>
      }
    </main>
  `,
  styleUrls: ['./stream-response.theme.less', './stream-response.component.less'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StreamResponseComponent {
  readonly rawInput = signal('');
  readonly events = signal<StreamEvent[]>([]);
  readonly errors = signal<StreamParseError[]>([]);
  readonly ignoredCount = signal(0);
  readonly hasAnalyzed = signal(false);
  readonly activeView = signal<ResultView>('merged');
  readonly selectedType = signal('ALL');
  readonly searchTerm = signal('');
  readonly currentPage = signal(1);
  readonly isJsonFullscreen = signal(false);

  readonly inputStats = computed(() => {
    const input = this.rawInput();
    const lines = input ? input.split(/\r?\n/).length : 0;
    return `${lines} 行 · ${this.formatNumber(input.length)} 字符`;
  });

  readonly eventTypes = computed(() => [...new Set(this.events().map((event) => event.type))]);
  readonly typeSummary = computed(() => this.eventTypes().slice(0, 3).join(' · ') || '暂无类型');
  readonly reasoningEvents = computed(() => this.events().filter((event) => event.type === 'REASONING' && event.text));
  readonly reasoningText = computed(() =>
    this.reasoningEvents()
      .map((event) => event.text)
      .join(''),
  );
  readonly finalEvent = computed(() => {
    const events = this.events();
    return (
      [...events].reverse().find((event) => event.type === 'AGENT_RESULT' && event.text) ??
      [...events].reverse().find((event) => event.isLast && event.text)
    );
  });
  readonly finalText = computed(() => this.finalEvent()?.text ?? this.reasoningText());
  readonly messageId = computed(() => this.finalEvent()?.messageId ?? this.events().find((event) => event.messageId)?.messageId);
  readonly agentName = computed(() => this.finalEvent()?.name ?? this.events().find((event) => event.name)?.name);
  readonly requestId = computed(() => this.readString(this.finalEvent()?.metadata, 'requestId'));
  readonly tokenUsage = computed<TokenUsage | undefined>(() => {
    const usage = this.readRecord(this.finalEvent()?.metadata, 'usage');
    if (!usage) return undefined;

    return {
      promptTokens: this.readNumber(usage, 'promptTokens'),
      completionTokens: this.readNumber(usage, 'completionTokens'),
      totalTokens: this.readNumber(usage, 'totalTokens'),
      cachedTokens: this.readNumber(usage, 'cachedTokens'),
      answerWordCount: this.readNumber(usage, 'answerWordCount'),
    };
  });
  readonly durationMs = computed(() => {
    const timestamps = this.events()
      .map((event) => event.timestampMs)
      .filter((value): value is number => value !== undefined);
    return timestamps.length > 1 ? Math.max(...timestamps) - Math.min(...timestamps) : undefined;
  });
  readonly durationLabel = computed(() => this.formatDuration(this.durationMs()));
  readonly timeRangeLabel = computed(() => {
    const timestamps = this.events().filter((event) => event.timestamp);
    if (timestamps.length === 0) return '无有效时间戳';
    return `${timestamps[0].timestamp} → ${timestamps.at(-1)?.timestamp}`;
  });
  readonly ignoredLabel = computed(() => `${this.ignoredCount()} 条协议行已忽略`);
  readonly resultLabel = computed(() => `${this.events().length + this.errors().length} 条数据已检查`);
  readonly filteredEvents = computed(() => {
    const type = this.selectedType();
    const term = this.searchTerm().trim().toLowerCase();

    return this.events().filter((event) => {
      const matchesType = type === 'ALL' || event.type === type;
      const haystack = `${event.type} ${event.text} ${event.messageId ?? ''}`.toLowerCase();
      return matchesType && (!term || haystack.includes(term));
    });
  });
  readonly totalPages = computed(() => Math.max(1, Math.ceil(this.filteredEvents().length / PAGE_SIZE)));
  readonly pagedEvents = computed(() => {
    const start = (this.currentPage() - 1) * PAGE_SIZE;
    return this.filteredEvents().slice(start, start + PAGE_SIZE);
  });
  readonly formattedJson = computed(() =>
    JSON.stringify(
      this.events().map((event) => event.raw),
      null,
      2,
    ),
  );

  constructor(private readonly message: NzMessageService) {}

  updateRawInput(event: Event): void {
    this.rawInput.set((event.target as HTMLTextAreaElement).value);
  }

  analyze(): void {
    if (!this.rawInput().trim()) {
      this.message.warning('请先粘贴流式响应数据');
      return;
    }

    const result = parseStreamResponse(this.rawInput());
    this.events.set(result.events);
    this.errors.set(result.errors);
    this.ignoredCount.set(result.ignoredCount);
    this.hasAnalyzed.set(true);
    this.resetFilters();

    if (result.events.length > 0) {
      this.message.success(`已解析 ${result.events.length} 个事件`);
    } else {
      this.message.error('没有识别到有效事件');
    }
  }

  loadSample(): void {
    this.rawInput.set(SAMPLE_STREAM);
    this.analyze();
  }

  clear(): void {
    this.rawInput.set('');
    this.events.set([]);
    this.errors.set([]);
    this.ignoredCount.set(0);
    this.hasAnalyzed.set(false);
    this.resetFilters();
  }

  setView(view: ResultView): void {
    this.activeView.set(view);
  }

  updateType(event: Event): void {
    this.selectedType.set((event.target as HTMLSelectElement).value);
    this.currentPage.set(1);
  }

  updateSearch(event: Event): void {
    this.searchTerm.set((event.target as HTMLInputElement).value);
    this.currentPage.set(1);
  }

  previousPage(): void {
    this.currentPage.update((page) => Math.max(1, page - 1));
  }

  nextPage(): void {
    this.currentPage.update((page) => Math.min(this.totalPages(), page + 1));
  }

  async copy(content: string, label: string): Promise<void> {
    if (!content) {
      this.message.warning(`没有可复制的${label}`);
      return;
    }

    try {
      await copyTextToClipboard(content);
      this.message.success(`${label}已复制`);
    } catch {
      this.message.error('复制失败，请检查浏览器权限');
    }
  }

  async toggleJsonFullscreen(panel: HTMLElement): Promise<void> {
    if (!document.fullscreenEnabled) {
      this.message.warning('当前浏览器不支持全屏显示');
      return;
    }

    try {
      if (document.fullscreenElement === panel) {
        await document.exitFullscreen();
      } else {
        await panel.requestFullscreen();
      }
    } catch {
      this.message.error('无法进入全屏，请检查浏览器权限');
    }
  }

  syncJsonFullscreen(panel: HTMLElement): void {
    this.isJsonFullscreen.set(document.fullscreenElement === panel);
  }

  prettyEvent(event: StreamEvent): string {
    return JSON.stringify(event.raw, null, 2);
  }

  eventDelta(event: StreamEvent): string {
    const firstTimestamp = this.events().find((item) => item.timestampMs !== undefined)?.timestampMs;
    if (firstTimestamp === undefined || event.timestampMs === undefined) return '无耗时';
    return `+${this.formatDuration(event.timestampMs - firstTimestamp)}`;
  }

  padSequence(sequence: number): string {
    return sequence.toString().padStart(3, '0');
  }

  formatNumber(value: number | undefined): string {
    return value === undefined ? '—' : new Intl.NumberFormat('zh-CN').format(value);
  }

  private resetFilters(): void {
    this.activeView.set('merged');
    this.selectedType.set('ALL');
    this.searchTerm.set('');
    this.currentPage.set(1);
  }

  private formatDuration(value: number | undefined): string {
    if (value === undefined) return '—';
    if (value < 1000) return `${value} ms`;
    return `${(value / 1000).toFixed(value < 10_000 ? 2 : 1)} s`;
  }

  private readRecord(source: Record<string, unknown> | undefined, key: string): Record<string, unknown> | undefined {
    const value = source?.[key];
    return typeof value === 'object' && value !== null && !Array.isArray(value) ? (value as Record<string, unknown>) : undefined;
  }

  private readString(source: Record<string, unknown> | undefined, key: string): string | undefined {
    const value = source?.[key];
    return typeof value === 'string' ? value : undefined;
  }

  private readNumber(source: Record<string, unknown>, key: string): number | undefined {
    const value = source[key];
    return typeof value === 'number' ? value : undefined;
  }
}
