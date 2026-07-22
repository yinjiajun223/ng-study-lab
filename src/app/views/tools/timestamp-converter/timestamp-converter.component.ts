import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { NzMessageService } from 'ng-zorro-antd/message';
import { copyTextToClipboard } from '@share/utils';

type TimestampUnit = 'auto' | 'seconds' | 'milliseconds';

interface TimestampResult {
  date: Date;
  seconds: number;
  milliseconds: number;
}

interface TimezoneOption {
  value: string;
  label: string;
}

@Component({
  selector: 'app-timestamp-converter',
  standalone: true,
  template: `
    <main class="tool-page">
      <header class="page-header">
        <div>
          <p class="eyebrow">Timestamp / Timezone Converter</p>
          <h1>时间戳转换器</h1>
          <p class="description">自动识别秒或毫秒时间戳，并同步查看本地、UTC、ISO 与指定时区时间。</p>
        </div>
        <div class="format-note"><span></span>支持 Unix 时间戳、ISO 与常见日期字符串</div>
      </header>

      <section class="work-panel">
        <div class="panel-heading">
          <div>
            <span class="step-number">01</span>
            <h2>输入时间</h2>
          </div>
          <span>{{ unitLabel() }}</span>
        </div>
        <div class="field-grid">
          <label class="field field-wide">
            <span>时间戳或日期</span>
            <input [value]="input()" (input)="updateInput($event)" placeholder="例如 1721635200000 或 2026-07-22T12:00:00+08:00" />
            <small>纯数字会按所选单位解析；其他内容交给浏览器日期解析器处理。</small>
          </label>
          <label class="field">
            <span>数字单位</span>
            <select [value]="unit()" (change)="updateUnit($event)">
              <option value="auto">自动识别</option>
              <option value="seconds">秒</option>
              <option value="milliseconds">毫秒</option>
            </select>
          </label>
          <label class="field">
            <span>目标时区</span>
            <select [value]="timezone()" (change)="updateTimezone($event)">
              @for (zone of timezones; track zone.value) {
                <option [value]="zone.value">{{ zone.label }}</option>
              }
            </select>
          </label>
        </div>
        <div class="actions">
          <button class="button button-primary" type="button" (click)="convert()">转换时间</button>
          <button class="button" type="button" (click)="useCurrentTime()">使用当前时间</button>
          <button class="button button-quiet" type="button" (click)="clear()">清空</button>
          <span>转换结果只取决于当前浏览器的时区与语言环境。</span>
        </div>
      </section>

      @if (error()) {
        <div class="error-message" role="alert">{{ error() }}</div>
      }

      @if (result(); as value) {
        <section class="result-panel" aria-live="polite">
          <div class="panel-heading">
            <div>
              <span class="step-number">02</span>
              <h2>转换结果</h2>
            </div>
            <span>{{ relativeTime() }}</span>
          </div>

          <div class="info-strip">
            <div>
              <span>Unix Seconds</span><strong>{{ value.seconds }}</strong>
            </div>
            <div>
              <span>Unix Milliseconds</span><strong>{{ value.milliseconds }}</strong>
            </div>
            <div>
              <span>Timezone</span><strong>{{ timezone() }}</strong>
            </div>
            <div>
              <span>Relative</span><strong>{{ relativeTime() }}</strong>
            </div>
          </div>

          <article class="result-card card-wide">
            <div class="card-heading">
              <div>
                <h3>时间格式</h3>
                <small>点击右侧按钮复制单项</small>
              </div>
            </div>
            <dl class="data-list">
              @for (row of resultRows(); track row.label) {
                <div>
                  <dt>{{ row.label }}</dt>
                  <dd>{{ row.value }}</dd>
                  <button class="copy-button" type="button" (click)="copy(row.value, row.label)">复制</button>
                </div>
              }
            </dl>
          </article>
        </section>
      }
    </main>
  `,
  styleUrls: ['../tool-workbench.shared.less', './timestamp-converter.component.less'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TimestampConverterComponent {
  readonly input = signal(String(Date.now()));
  readonly unit = signal<TimestampUnit>('auto');
  readonly timezone = signal('Asia/Shanghai');
  readonly result = signal<TimestampResult | null>(null);
  readonly error = signal('');

  readonly timezones: TimezoneOption[] = [
    { value: 'Asia/Shanghai', label: '中国标准时间 · Asia/Shanghai' },
    { value: 'UTC', label: '协调世界时 · UTC' },
    { value: 'Asia/Tokyo', label: '东京 · Asia/Tokyo' },
    { value: 'Europe/London', label: '伦敦 · Europe/London' },
    { value: 'America/New_York', label: '纽约 · America/New_York' },
    { value: 'America/Los_Angeles', label: '洛杉矶 · America/Los_Angeles' },
  ];

  readonly unitLabel = computed(() => {
    if (this.unit() === 'seconds') return '按秒解析';
    if (this.unit() === 'milliseconds') return '按毫秒解析';
    return '自动识别单位';
  });
  readonly relativeTime = computed(() => {
    const date = this.result()?.date;
    if (!date) return '等待转换';

    const difference = date.getTime() - Date.now();
    const absolute = Math.abs(difference);
    const formatter = new Intl.RelativeTimeFormat('zh-CN', { numeric: 'auto' });

    if (absolute < 60_000) return formatter.format(Math.round(difference / 1000), 'second');
    if (absolute < 3_600_000) return formatter.format(Math.round(difference / 60_000), 'minute');
    if (absolute < 86_400_000) return formatter.format(Math.round(difference / 3_600_000), 'hour');
    return formatter.format(Math.round(difference / 86_400_000), 'day');
  });
  readonly resultRows = computed(() => {
    const result = this.result();
    if (!result) return [];

    return [
      { label: '本地时间', value: result.date.toLocaleString('zh-CN', { hour12: false }) },
      { label: 'UTC 时间', value: result.date.toUTCString() },
      { label: 'ISO 8601', value: result.date.toISOString() },
      { label: this.timezone(), value: this.formatInTimezone(result.date, this.timezone()) },
      { label: 'Unix 秒', value: String(result.seconds) },
      { label: 'Unix 毫秒', value: String(result.milliseconds) },
    ];
  });

  constructor(private readonly message: NzMessageService) {
    this.convert(false);
  }

  updateInput(event: Event): void {
    this.input.set((event.target as HTMLInputElement).value);
  }

  updateUnit(event: Event): void {
    this.unit.set((event.target as HTMLSelectElement).value as TimestampUnit);
  }

  updateTimezone(event: Event): void {
    this.timezone.set((event.target as HTMLSelectElement).value);
  }

  convert(showMessage = true): void {
    this.error.set('');
    const raw = this.input().trim();
    if (!raw) {
      this.result.set(null);
      this.error.set('请输入时间戳或日期。');
      return;
    }

    const milliseconds = this.parseMilliseconds(raw);
    const date = new Date(milliseconds);
    if (!Number.isFinite(milliseconds) || Number.isNaN(date.getTime())) {
      this.result.set(null);
      this.error.set('无法识别该时间，请检查内容或数字单位。');
      return;
    }

    this.result.set({
      date,
      milliseconds: date.getTime(),
      seconds: Math.floor(date.getTime() / 1000),
    });
    if (showMessage) this.message.success('时间转换完成');
  }

  useCurrentTime(): void {
    this.input.set(String(Date.now()));
    this.unit.set('milliseconds');
    this.convert();
  }

  clear(): void {
    this.input.set('');
    this.result.set(null);
    this.error.set('');
  }

  async copy(value: string, label: string): Promise<void> {
    try {
      await copyTextToClipboard(value);
      this.message.success(`${label} 已复制`);
    } catch {
      this.message.error('复制失败，请检查浏览器权限');
    }
  }

  private parseMilliseconds(raw: string): number {
    if (!/^-?\d+(?:\.\d+)?$/.test(raw)) return Date.parse(raw);

    const numericValue = Number(raw);
    if (this.unit() === 'seconds') return numericValue * 1000;
    if (this.unit() === 'milliseconds') return numericValue;
    return Math.abs(numericValue) < 100_000_000_000 ? numericValue * 1000 : numericValue;
  }

  private formatInTimezone(date: Date, timezone: string): string {
    return new Intl.DateTimeFormat('zh-CN', {
      timeZone: timezone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
      timeZoneName: 'short',
    }).format(date);
  }
}
