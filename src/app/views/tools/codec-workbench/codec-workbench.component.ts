import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { NzMessageService } from 'ng-zorro-antd/message';
import { copyTextToClipboard } from '@share/utils';
import { CODEC_OPTIONS, CodecOperation, transformText } from './codec-workbench.util';

@Component({
  selector: 'app-codec-workbench',
  standalone: true,
  template: `
    <main class="tool-page">
      <header class="page-header">
        <div>
          <p class="eyebrow">Encode / Decode / Hash</p>
          <h1>编码解码工作台</h1>
          <p class="description">集中处理 Base64、URL、Unicode、HTML、Hex、UTF-8 与常用摘要。</p>
        </div>
        <div class="format-note"><span></span>浏览器本地转换 · 输入内容不会上传</div>
      </header>

      <section class="work-panel">
        <div class="panel-heading">
          <div>
            <span class="step-number">01</span>
            <h2>选择操作并输入内容</h2>
          </div>
          <span>{{ currentOption().group }}</span>
        </div>
        <label class="field operation-field">
          <span>转换类型</span>
          <select [value]="operation()" (change)="updateOperation($event)">
            @for (option of options; track option.value) {
              <option [value]="option.value">{{ option.label }}</option>
            }
          </select>
          <small>{{ currentOption().description }}</small>
        </label>
        <div class="codec-grid">
          <label class="field">
            <span>输入</span>
            <textarea [value]="input()" (input)="updateInput($event)" spellcheck="false" placeholder="输入需要处理的文本…"></textarea>
          </label>
          <label class="field">
            <span>输出</span>
            <textarea [value]="output()" readonly spellcheck="false" placeholder="转换结果会显示在这里"></textarea>
          </label>
        </div>
        <div class="actions">
          <button class="button button-primary" type="button" (click)="transform()">执行转换</button>
          <button class="button" type="button" [disabled]="!output()" (click)="swap()">结果作为输入</button>
          <button class="button" type="button" [disabled]="!output()" (click)="copyOutput()">复制结果</button>
          <button class="button button-quiet" type="button" (click)="clear()">清空</button>
          <span>{{ input().length }} 输入字符 · {{ output().length }} 输出字符</span>
        </div>
      </section>

      @if (error()) {
        <div class="error-message" role="alert">{{ error() }}</div>
      }

      <section class="result-panel operation-list">
        <div class="panel-heading">
          <div>
            <span class="step-number">02</span>
            <h2>支持的操作</h2>
          </div>
          <span>{{ options.length }} 项</span>
        </div>
        <div class="operation-grid">
          @for (option of options; track option.value) {
            <button type="button" [class.active]="operation() === option.value" (click)="selectOperation(option.value)">
              <span>{{ option.group }}</span>
              <strong>{{ option.label }}</strong>
              <small>{{ option.description }}</small>
            </button>
          }
        </div>
        <p class="hash-note">MD5 与 SHA-1 仅适合兼容和校验场景，不应用于密码存储或安全签名。</p>
      </section>
    </main>
  `,
  styleUrls: ['../tool-workbench.shared.less', './codec-workbench.component.less'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CodecWorkbenchComponent {
  readonly options = CODEC_OPTIONS;
  readonly operation = signal<CodecOperation>('base64-encode');
  readonly input = signal('');
  readonly output = signal('');
  readonly error = signal('');
  readonly currentOption = computed(() => this.options.find((option) => option.value === this.operation()) ?? this.options[0]);

  constructor(private readonly message: NzMessageService) {}

  updateOperation(event: Event): void {
    this.selectOperation((event.target as HTMLSelectElement).value as CodecOperation);
  }

  selectOperation(operation: CodecOperation): void {
    this.operation.set(operation);
    this.output.set('');
    this.error.set('');
  }

  updateInput(event: Event): void {
    this.input.set((event.target as HTMLTextAreaElement).value);
  }

  async transform(): Promise<void> {
    this.error.set('');
    this.output.set('');
    if (!this.input()) {
      this.error.set('请输入需要处理的内容。');
      return;
    }

    try {
      this.output.set(await transformText(this.operation(), this.input()));
      this.message.success('转换完成');
    } catch (error) {
      this.error.set(this.readError(error));
    }
  }

  swap(): void {
    const output = this.output();
    if (!output) return;
    this.input.set(output);
    this.output.set('');
    this.error.set('');
  }

  clear(): void {
    this.input.set('');
    this.output.set('');
    this.error.set('');
  }

  async copyOutput(): Promise<void> {
    if (!this.output()) return;

    try {
      await copyTextToClipboard(this.output());
      this.message.success('转换结果已复制');
    } catch {
      this.message.error('复制失败，请检查浏览器权限');
    }
  }

  private readError(error: unknown): string {
    if (error instanceof URIError) return 'URL 编码内容格式不正确。';
    if (error instanceof DOMException) return '输入内容无法按所选格式解码。';
    if (error instanceof Error && error.message) return error.message;
    return '转换失败，请检查输入内容。';
  }
}
