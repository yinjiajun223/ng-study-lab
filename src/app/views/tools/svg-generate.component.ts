import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { NzCardModule } from 'ng-zorro-antd/card';
import { NzInputModule } from 'ng-zorro-antd/input';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzGridModule } from 'ng-zorro-antd/grid';
import { NzFormModule } from 'ng-zorro-antd/form';
import { NzInputNumberModule } from 'ng-zorro-antd/input-number';
import { NzMessageService } from 'ng-zorro-antd/message';
import { NzSpaceModule } from 'ng-zorro-antd/space';
import { NzDividerModule } from 'ng-zorro-antd/divider';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzToolTipModule } from 'ng-zorro-antd/tooltip';
import { NzSwitchModule } from 'ng-zorro-antd/switch';
import { NzTypographyModule } from 'ng-zorro-antd/typography';
import { NzFlexModule } from 'ng-zorro-antd/flex';
import { NzSegmentedModule } from 'ng-zorro-antd/segmented';
@Component({
  selector: 'y-svg-generate',
  imports: [
    CommonModule,
    FormsModule,
    NzCardModule,
    NzInputModule,
    NzButtonModule,
    NzGridModule,
    NzFormModule,
    NzInputNumberModule,
    NzSpaceModule,
    NzDividerModule,
    NzIconModule,
    NzToolTipModule,
    NzSwitchModule,
    NzTypographyModule,
    NzFlexModule,
    NzSegmentedModule,
  ],
  template: `
    <div class="svg-generator-container">
      <!-- 页面标题 -->
      <div class="btn-wrappers" nz-flex [nzJustify]="'center'" [nzAlign]="'center'">
        <h3 nz-typography>SVG 编辑器</h3>
      </div>
      <div class="btn-wrappers" nz-flex [nzJustify]="'center'" [nzAlign]="'center'">
        <p nz-typography nzType="secondary">粘贴SVG代码进行预览、编辑和下载。支持实时预览和参数调整。</p>
      </div>

      <div nz-row [nzGutter]="16">
        <!-- 左侧：代码输入区域 -->
        <div nz-col [nzSpan]="12">
          <nz-card nzTitle="SVG 代码" [nzExtra]="codeActionsTemplate">
            <textarea
              nz-input
              [(ngModel)]="svgCode"
              (ngModelChange)="onSvgCodeChange()"
              placeholder="请粘贴SVG代码..."
              rows="15"
              class="code-textarea"
            ></textarea>

            <ng-template #codeActionsTemplate>
              <nz-space>
                <button *nzSpaceItem nz-button nzSize="small" nzType="default" (click)="loadSampleSvg()">
                  <i nz-icon nzType="bulb"></i>
                  示例
                </button>
                <button *nzSpaceItem nz-button nzSize="small" nzType="default" (click)="clearCode()">
                  <i nz-icon nzType="clear"></i>
                  清空
                </button>
                <button *nzSpaceItem nz-button nzSize="small" nzType="primary" (click)="formatCode()">
                  <i nz-icon nzType="code"></i>
                  格式化
                </button>
              </nz-space>
            </ng-template>
          </nz-card>

          <!-- 编辑参数 -->
          <nz-card nzTitle="参数调整" class="params-card">
            <form nz-form [nzLayout]="'vertical'">
              <div nz-row [nzGutter]="16">
                <div nz-col [nzSpan]="12">
                  <nz-form-item>
                    <nz-form-label>宽度</nz-form-label>
                    <nz-form-control>
                      <nz-input-number
                        [(ngModel)]="svgParams.width"
                        (ngModelChange)="updateSvgParams()"
                        [nzMin]="1"
                        [nzMax]="2000"
                        [nzStep]="1"
                        nzPlaceHolder="宽度"
                        name="width"
                      ></nz-input-number>
                    </nz-form-control>
                  </nz-form-item>
                </div>
                <div nz-col [nzSpan]="12">
                  <nz-form-item>
                    <nz-form-label>高度</nz-form-label>
                    <nz-form-control>
                      <nz-input-number
                        [(ngModel)]="svgParams.height"
                        (ngModelChange)="updateSvgParams()"
                        [nzMin]="1"
                        [nzMax]="2000"
                        [nzStep]="1"
                        nzPlaceHolder="高度"
                        name="height"
                      ></nz-input-number>
                    </nz-form-control>
                  </nz-form-item>
                </div>
              </div>

              <div nz-row [nzGutter]="16">
                <div nz-col [nzSpan]="12">
                  <nz-form-item>
                    <nz-form-label>填充颜色</nz-form-label>
                    <nz-form-control>
                      <input nz-input type="color" [(ngModel)]="svgParams.fillColor" (ngModelChange)="updateSvgParams()" name="fillColor" />
                    </nz-form-control>
                  </nz-form-item>
                </div>
                <div nz-col [nzSpan]="12">
                  <nz-form-item>
                    <nz-form-label>描边颜色</nz-form-label>
                    <nz-form-control>
                      <input nz-input type="color" [(ngModel)]="svgParams.strokeColor" (ngModelChange)="updateSvgParams()" name="strokeColor" />
                    </nz-form-control>
                  </nz-form-item>
                </div>
              </div>

              <div nz-row [nzGutter]="16">
                <div nz-col [nzSpan]="12">
                  <nz-form-item>
                    <nz-form-label>描边宽度</nz-form-label>
                    <nz-form-control>
                      <nz-input-number
                        [(ngModel)]="svgParams.strokeWidth"
                        (ngModelChange)="updateSvgParams()"
                        [nzMin]="0"
                        [nzMax]="20"
                        [nzStep]="0.5"
                        nzPlaceHolder="描边宽度"
                        name="strokeWidth"
                      ></nz-input-number>
                    </nz-form-control>
                  </nz-form-item>
                </div>
                <div nz-col [nzSpan]="12">
                  <nz-form-item>
                    <nz-form-label>保持比例</nz-form-label>
                    <nz-form-control>
                      <nz-switch
                        [(ngModel)]="svgParams.preserveAspectRatio"
                        (ngModelChange)="updateSvgParams()"
                        name="preserveAspectRatio"
                      ></nz-switch>
                    </nz-form-control>
                  </nz-form-item>
                </div>
              </div>
            </form>
          </nz-card>
        </div>

        <!-- 右侧：预览区域 -->
        <div nz-col [nzSpan]="12">
          <nz-card nzTitle="预览" [nzExtra]="previewActionsTemplate">
            <div class="preview-container">
              @if (processedSvgCode && isValidSvg) {
                <div class="svg-preview" [innerHTML]="processedSvgCode"></div>
              } @else if (svgCode && !isValidSvg) {
                <div class="error-message">
                  <i nz-icon nzType="exclamation-circle" nzTheme="outline"></i>
                  <span>SVG 代码格式不正确</span>
                </div>
              } @else {
                <div class="empty-state">
                  <i nz-icon nzType="picture" nzTheme="outline"></i>
                  <span>请在左侧输入SVG代码</span>
                </div>
              }
            </div>

            <ng-template #previewActionsTemplate>
              <nz-space>
                <button *nzSpaceItem nz-button nzSize="small" nzType="default" (click)="copyToClipboard()" [disabled]="!processedSvgCode">
                  <i nz-icon nzType="copy"></i>
                  复制
                </button>
                <button *nzSpaceItem nz-button nzSize="small" nzType="primary" (click)="downloadSvg()" [disabled]="!processedSvgCode">
                  <i nz-icon nzType="download"></i>
                  下载
                </button>
              </nz-space>
            </ng-template>
          </nz-card>

          <!-- SVG信息 -->
          <nz-card nzTitle="SVG 信息" class="info-card" *ngIf="svgInfo">
            <div nz-row [nzGutter]="16">
              <div nz-col [nzSpan]="12">
                <div class="info-item">
                  <span class="info-label">原始尺寸:</span>
                  <span class="info-value">{{ svgInfo.originalWidth }} × {{ svgInfo.originalHeight }}</span>
                </div>
              </div>
              <div nz-col [nzSpan]="12">
                <div class="info-item">
                  <span class="info-label">ViewBox:</span>
                  <span class="info-value">{{ svgInfo.viewBox || '未设置' }}</span>
                </div>
              </div>
            </div>
          </nz-card>
        </div>
      </div>
    </div>
  `,
  styles: [
    `
      .header-card {
        margin-bottom: 16px;
      }

      .params-card,
      .info-card {
        margin-top: 16px;
      }

      .code-textarea {
        font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', monospace;
        font-size: 12px;
        line-height: 1.4;
      }

      .preview-container {
        min-height: 400px;
        border: 1px dashed #d9d9d9;
        border-radius: 6px;
        display: flex;
        align-items: center;
        justify-content: center;
        background: #fafafa;
        position: relative;
      }

      .svg-preview {
        max-width: 100%;
        max-height: 100%;
        display: flex;
        align-items: center;
        justify-content: center;
      }

      .svg-preview :global(svg) {
        max-width: 100%;
        max-height: 400px;
        border: 1px solid #e8e8e8;
        border-radius: 4px;
        background: white;
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
      }

      .empty-state,
      .error-message {
        color: #999;
        text-align: center;
        font-size: 14px;
      }

      .empty-state i,
      .error-message i {
        font-size: 48px;
        display: block;
        margin-bottom: 8px;
      }

      .error-message {
        color: #ff4d4f;
      }

      .info-item {
        margin-bottom: 8px;
      }

      .info-label {
        font-weight: 500;
        color: #666;
        margin-right: 8px;
      }

      .info-value {
        color: #333;
      }

      input[type='color'] {
        width: 100%;
        height: 32px;
        border: 1px solid #d9d9d9;
        border-radius: 4px;
        padding: 0;
        cursor: pointer;
      }
    `,
  ],
})
export class SvgGenerateComponent implements OnInit {
  svgCode = '';
  processedSvgCode = '';
  isValidSvg = false;
  svgInfo: any = null;

  svgParams = {
    width: 200,
    height: 200,
    fillColor: '#1890ff',
    strokeColor: '#000000',
    strokeWidth: 1,
    preserveAspectRatio: true,
  };

  constructor(private message: NzMessageService) {}

  ngOnInit(): void {
    this.loadSampleSvg();
  }

  /**
   * SVG代码变化处理
   */
  onSvgCodeChange(): void {
    this.validateAndProcessSvg();
  }

  /**
   * 验证和处理SVG代码
   */
  private validateAndProcessSvg(): void {
    if (!this.svgCode.trim()) {
      this.processedSvgCode = '';
      this.isValidSvg = false;
      this.svgInfo = null;
      return;
    }

    try {
      // 创建临时DOM元素来验证SVG
      const parser = new DOMParser();
      const doc = parser.parseFromString(this.svgCode, 'image/svg+xml');
      const svgElement = doc.querySelector('svg');

      if (svgElement && !doc.querySelector('parsererror')) {
        this.isValidSvg = true;
        this.extractSvgInfo(svgElement);
        this.applyParams();
      } else {
        this.isValidSvg = false;
        this.processedSvgCode = '';
        this.svgInfo = null;
      }
    } catch {
      this.isValidSvg = false;
      this.processedSvgCode = '';
      this.svgInfo = null;
    }
  }

  /**
   * 提取SVG信息
   */
  private extractSvgInfo(svgElement: SVGSVGElement): void {
    this.svgInfo = {
      originalWidth: svgElement.getAttribute('width') || '未设置',
      originalHeight: svgElement.getAttribute('height') || '未设置',
      viewBox: svgElement.getAttribute('viewBox'),
    };

    // 如果SVG有原始尺寸，更新参数
    const width = svgElement.getAttribute('width');
    const height = svgElement.getAttribute('height');
    if (width && !isNaN(parseFloat(width))) {
      this.svgParams.width = parseFloat(width);
    }
    if (height && !isNaN(parseFloat(height))) {
      this.svgParams.height = parseFloat(height);
    }
  }

  /**
   * 应用参数到SVG
   */
  private applyParams(): void {
    if (!this.isValidSvg) return;

    let modifiedSvg = this.svgCode;

    // 应用尺寸
    modifiedSvg = modifiedSvg.replace(/<svg([^>]*)>/, (match, attributes) => {
      let newAttributes = attributes;

      // 更新或添加width和height
      newAttributes = newAttributes.replace(/width\s*=\s*["'][^"']*["']/g, '');
      newAttributes = newAttributes.replace(/height\s*=\s*["'][^"']*["']/g, '');

      return `<svg${newAttributes} width="${this.svgParams.width}" height="${this.svgParams.height}">`;
    });

    // 应用填充颜色（简单替换，实际情况可能需要更复杂的处理）
    if (this.svgParams.fillColor !== '#1890ff') {
      modifiedSvg = modifiedSvg.replace(/fill\s*=\s*["'][^"']*["']/g, `fill="${this.svgParams.fillColor}"`);
    }

    // 应用描边颜色和宽度
    if (this.svgParams.strokeColor !== '#000000') {
      modifiedSvg = modifiedSvg.replace(/stroke\s*=\s*["'][^"']*["']/g, `stroke="${this.svgParams.strokeColor}"`);
    }

    if (this.svgParams.strokeWidth !== 1) {
      modifiedSvg = modifiedSvg.replace(/stroke-width\s*=\s*["'][^"']*["']/g, `stroke-width="${this.svgParams.strokeWidth}"`);
    }

    this.processedSvgCode = modifiedSvg;
  }

  /**
   * 更新SVG参数
   */
  updateSvgParams(): void {
    if (this.isValidSvg) {
      this.applyParams();
    }
  }

  /**
   * 格式化代码
   */
  formatCode(): void {
    if (!this.svgCode.trim()) {
      this.message.warning('请先输入SVG代码');
      return;
    }

    try {
      const parser = new DOMParser();
      const doc = parser.parseFromString(this.svgCode, 'image/svg+xml');
      const serializer = new XMLSerializer();

      if (!doc.querySelector('parsererror')) {
        this.svgCode = this.formatXml(serializer.serializeToString(doc));
        this.validateAndProcessSvg();
        this.message.success('代码格式化完成');
      }
    } catch {
      this.message.error('格式化失败，请检查SVG代码');
    }
  }

  /**
   * 格式化XML字符串
   */
  private formatXml(xml: string): string {
    const formatted: string[] = [];
    const reg = /(>)(<)(\/*)/g;
    xml = xml.replace(reg, '$1\r\n$2$3');
    let pad = 0;

    xml.split('\r\n').forEach((node) => {
      let indent = 0;
      if (node.match(/.+<\/\w[^>]*>$/)) {
        indent = 0;
      } else if (node.match(/^<\/\w/)) {
        if (pad !== 0) {
          pad -= 1;
        }
      } else if (node.match(/^<\w[^>]*[^/]>.*$/)) {
        indent = 1;
      } else {
        indent = 0;
      }

      const padding = '  '.repeat(pad);
      formatted.push(padding + node);
      pad += indent;
    });

    return formatted.join('\n');
  }

  /**
   * 加载示例SVG
   */
  loadSampleSvg(): void {
    this.svgCode = `<svg width="200" height="200" viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
  <circle cx="100" cy="100" r="80" fill="#1890ff" stroke="#000" stroke-width="2"/>
  <text x="100" y="110" text-anchor="middle" fill="white" font-size="16" font-family="Arial">SVG示例</text>
</svg>`;
    this.validateAndProcessSvg();
  }

  /**
   * 清空代码
   */
  clearCode(): void {
    this.svgCode = '';
    this.processedSvgCode = '';
    this.isValidSvg = false;
    this.svgInfo = null;
  }

  /**
   * 复制到剪贴板
   */
  async copyToClipboard(): Promise<void> {
    if (!this.processedSvgCode) {
      this.message.warning('没有可复制的内容');
      return;
    }

    try {
      await navigator.clipboard.writeText(this.processedSvgCode);
      this.message.success('已复制到剪贴板');
    } catch {
      this.message.error('复制失败');
    }
  }

  /**
   * 下载SVG文件
   */
  downloadSvg(): void {
    if (!this.processedSvgCode) {
      this.message.warning('没有可下载的内容');
      return;
    }

    const blob = new Blob([this.processedSvgCode], { type: 'image/svg+xml' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `svg-export-${Date.now()}.svg`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    this.message.success('SVG文件下载完成');
  }
}
