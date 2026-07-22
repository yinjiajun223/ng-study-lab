import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { NzMessageService } from 'ng-zorro-antd/message';
import { copyTextToClipboard } from '@share/utils';

interface JwtResult {
  header: Record<string, unknown>;
  payload: Record<string, unknown>;
  signature: string;
}

interface ClaimRow {
  key: string;
  value: string;
}

@Component({
  selector: 'app-jwt-inspector',
  standalone: true,
  template: `
    <main class="tool-page">
      <header class="page-header">
        <div>
          <p class="eyebrow">Token / Claims Inspector</p>
          <h1>JWT 解析器</h1>
          <p class="description">快速拆解 Header、Payload 与时间声明，识别 Token 是否已经过期。</p>
        </div>
        <div class="format-note"><span></span>仅本地解析 · 不会验证或上传签名</div>
      </header>

      <section class="work-panel">
        <div class="panel-heading">
          <div>
            <span class="step-number">01</span>
            <h2>粘贴 JWT</h2>
          </div>
          <span>{{ input().length }} 字符</span>
        </div>
        <textarea
          [value]="input()"
          (input)="updateInput($event)"
          spellcheck="false"
          placeholder="粘贴 eyJ... 格式的 JWT"
          aria-label="JWT 内容"
        ></textarea>
        <div class="actions">
          <button class="button button-primary" type="button" (click)="parse()">解析 Token</button>
          <button class="button" type="button" (click)="loadSample()">载入示例</button>
          <button class="button button-quiet" type="button" (click)="clear()">清空</button>
          <span>解析成功不代表签名可信，鉴权仍应由服务端完成。</span>
        </div>
      </section>

      @if (error()) {
        <div class="error-message" role="alert">{{ error() }}</div>
      }

      @if (result(); as token) {
        <section class="result-panel" aria-live="polite">
          <div class="panel-heading">
            <div>
              <span class="step-number">02</span>
              <h2>解析结果</h2>
            </div>
            <span>{{ expirationLabel() }}</span>
          </div>

          <div class="info-strip">
            <div>
              <span>Algorithm</span><strong>{{ readClaim(token.header, 'alg') }}</strong>
            </div>
            <div>
              <span>Subject</span><strong>{{ readClaim(token.payload, 'sub') }}</strong>
            </div>
            <div>
              <span>Issuer</span><strong>{{ readClaim(token.payload, 'iss') }}</strong>
            </div>
            <div>
              <span>Status</span><strong>{{ expirationLabel() }}</strong>
            </div>
          </div>

          <div class="result-grid">
            <article class="result-card">
              <div class="card-heading">
                <div>
                  <h3>Header</h3>
                  <small>JOSE 标头</small>
                </div>
                <button class="copy-button" type="button" (click)="copy(headerJson(), 'Header')">复制</button>
              </div>
              <pre class="code-block">{{ headerJson() }}</pre>
            </article>
            <article class="result-card">
              <div class="card-heading">
                <div>
                  <h3>Payload</h3>
                  <small>{{ claimRows().length }} 个声明</small>
                </div>
                <button class="copy-button" type="button" (click)="copy(payloadJson(), 'Payload')">复制</button>
              </div>
              <pre class="code-block">{{ payloadJson() }}</pre>
            </article>
            <article class="result-card card-wide">
              <div class="card-heading">
                <div>
                  <h3>Claims</h3>
                  <span class="status-badge">{{ expirationLabel() }}</span>
                </div>
                <small>时间声明已自动转换</small>
              </div>
              <dl class="data-list">
                @for (claim of claimRows(); track claim.key) {
                  <div>
                    <dt>{{ claim.key }}</dt>
                    <dd>{{ claim.value }}</dd>
                    <button class="copy-button" type="button" (click)="copy(claim.value, claim.key)">复制</button>
                  </div>
                }
              </dl>
            </article>
            <article class="result-card card-wide">
              <div class="card-heading">
                <div>
                  <h3>Signature</h3>
                  <small>未验证</small>
                </div>
                <button class="copy-button" type="button" (click)="copy(token.signature, 'Signature')">复制</button>
              </div>
              <pre class="code-block signature-block">{{ token.signature || '该 Token 没有签名片段' }}</pre>
            </article>
          </div>
        </section>
      }
    </main>
  `,
  styleUrls: ['../tool-workbench.shared.less', './jwt-inspector.component.less'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class JwtInspectorComponent {
  readonly input = signal('');
  readonly result = signal<JwtResult | null>(null);
  readonly error = signal('');

  readonly headerJson = computed(() => JSON.stringify(this.result()?.header ?? {}, null, 2));
  readonly payloadJson = computed(() => JSON.stringify(this.result()?.payload ?? {}, null, 2));
  readonly claimRows = computed<ClaimRow[]>(() =>
    Object.entries(this.result()?.payload ?? {}).map(([key, value]) => ({
      key,
      value: this.formatClaim(key, value),
    })),
  );
  readonly expirationLabel = computed(() => {
    const expiration = this.readNumericClaim(this.result()?.payload, 'exp');
    if (expiration === undefined) return '未设置过期时间';

    const remainingSeconds = Math.round(expiration - Date.now() / 1000);
    if (remainingSeconds <= 0) return `已过期 ${this.formatDuration(Math.abs(remainingSeconds))}`;
    return `${this.formatDuration(remainingSeconds)}后过期`;
  });

  constructor(private readonly message: NzMessageService) {}

  updateInput(event: Event): void {
    this.input.set((event.target as HTMLTextAreaElement).value);
  }

  parse(): void {
    const token = this.input().trim();
    this.error.set('');
    this.result.set(null);

    if (!token) {
      this.error.set('请先粘贴 JWT。');
      return;
    }

    const segments = token.split('.');
    if (segments.length !== 3) {
      this.error.set('JWT 应由 Header、Payload 和 Signature 三个片段组成。');
      return;
    }

    try {
      const header = this.parseSegment(segments[0], 'Header');
      const payload = this.parseSegment(segments[1], 'Payload');
      this.result.set({ header, payload, signature: segments[2] });
      this.message.success('JWT 解析完成');
    } catch (error) {
      this.error.set(error instanceof Error ? error.message : 'JWT 解析失败。');
    }
  }

  loadSample(): void {
    const now = Math.floor(Date.now() / 1000);
    const header = { alg: 'HS256', typ: 'JWT' };
    const payload = {
      sub: '1948246466755219487',
      name: 'NgStudyLab User',
      iss: 'ng-study-lab',
      iat: now,
      exp: now + 3600,
      roles: ['developer'],
    };
    this.input.set(`${this.encodeSegment(header)}.${this.encodeSegment(payload)}.sample-signature`);
    this.parse();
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

  readClaim(record: Record<string, unknown>, key: string): string {
    const value = record[key];
    return value === undefined || value === null || value === '' ? '—' : String(value);
  }

  private parseSegment(segment: string | undefined, label: string): Record<string, unknown> {
    if (!segment) throw new Error(`${label} 片段为空。`);

    try {
      const decoded = this.decodeBase64Url(segment);
      const value: unknown = JSON.parse(decoded);
      if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error();
      return value as Record<string, unknown>;
    } catch {
      throw new Error(`${label} 不是有效的 Base64URL JSON。`);
    }
  }

  private decodeBase64Url(value: string): string {
    const normalized = value.replace(/-/g, '+').replace(/_/g, '/');
    const padded = normalized.padEnd(Math.ceil(normalized.length / 4) * 4, '=');
    const bytes = Uint8Array.from(atob(padded), (character) => character.charCodeAt(0));
    return new TextDecoder().decode(bytes);
  }

  private encodeSegment(value: Record<string, unknown>): string {
    const bytes = new TextEncoder().encode(JSON.stringify(value));
    let binary = '';
    bytes.forEach((byte) => (binary += String.fromCharCode(byte)));
    return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
  }

  private formatClaim(key: string, value: unknown): string {
    if (['exp', 'iat', 'nbf'].includes(key) && typeof value === 'number') {
      const date = new Date(value * 1000);
      return `${value} · ${date.toLocaleString('zh-CN', { hour12: false })}`;
    }
    if (typeof value === 'string') return value;
    return JSON.stringify(value);
  }

  private readNumericClaim(record: Record<string, unknown> | undefined, key: string): number | undefined {
    const value = record?.[key];
    return typeof value === 'number' && Number.isFinite(value) ? value : undefined;
  }

  private formatDuration(totalSeconds: number): string {
    if (totalSeconds < 60) return `${totalSeconds} 秒`;
    if (totalSeconds < 3600) return `${Math.floor(totalSeconds / 60)} 分钟`;
    if (totalSeconds < 86400) return `${Math.floor(totalSeconds / 3600)} 小时`;
    return `${Math.floor(totalSeconds / 86400)} 天`;
  }
}
