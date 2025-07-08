import { Component, OnInit, OnDestroy, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
// Ng-Zorro Ant Design Modules
import { NzCardModule } from 'ng-zorro-antd/card';
import { NzInputModule } from 'ng-zorro-antd/input';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzFormModule } from 'ng-zorro-antd/form';
import { NzSliderModule } from 'ng-zorro-antd/slider';
import { NzToolTipModule } from 'ng-zorro-antd/tooltip';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzFlexModule } from 'ng-zorro-antd/flex';
import { NzDividerModule } from 'ng-zorro-antd/divider';
import { NzMessageService } from 'ng-zorro-antd/message';
import { SafeHtmlPipe } from './pipe/safe-html.pipe';
import { NzTypographyModule } from 'ng-zorro-antd/typography';

@Component({
  selector: 'y-svg-generate',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,

    NzCardModule,
    NzInputModule,
    NzButtonModule,
    NzFormModule,
    NzSliderModule,
    NzToolTipModule,
    NzIconModule,
    NzFlexModule,
    NzDividerModule,
    SafeHtmlPipe,
    NzFlexModule,
    NzTypographyModule,
  ],
  template: `
    <div class="svg-generator-container">
      <!-- 页面标题 -->
      <div class="btn-wrappers" nz-flex [nzJustify]="'center'" [nzAlign]="'center'">
        <h3 nz-typography>SVG 编辑器</h3>
      </div>

      <nz-form-item>
        <nz-form-label [nzSm]="6" [nzXs]="24" nzRequired>SVG 代码</nz-form-label>
        <nz-form-control [nzSm]="14" [nzXs]="24">
          <textarea
            nz-input
            [(ngModel)]="svgCode"
            [nzAutosize]="{ minRows: 8, maxRows: 15 }"
            placeholder="请粘贴您的 SVG 代码，例如: <svg ...>...</svg>"
            class="block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
          >
          </textarea>
          <div nz-flex nzGap="8px" class="mt-2">
            <button nz-button nzType="primary" (click)="updateSvg()"><nz-icon nzType="eye" nzTheme="outline" /> 预览 SVG</button>
            <button nz-button nzType="default" (click)="copySvgCode()"><nz-icon nzType="copy" nzTheme="outline" /> 复制代码</button>
          </div>
        </nz-form-control>
      </nz-form-item>

      <nz-divider nzText="预览与控制" *ngIf="displaySvgCode"></nz-divider>

      <div *ngIf="displaySvgCode" class="mt-4">
        <nz-form-item>
          <nz-form-label [nzSm]="6" [nzXs]="24">缩放级别</nz-form-label>
          <nz-form-control [nzSm]="14" [nzXs]="24">
            <nz-slider
              [(ngModel)]="zoomLevel"
              [nzMin]="10"
              [nzMax]="200"
              [nzStep]="10"
              [nzMarks]="zoomMarks"
              [nzTooltipVisible]="'always'"
              [nzTipFormatter]="formatterTip"
              class="w-full"
            ></nz-slider>
          </nz-form-control>
        </nz-form-item>

        <nz-form-item>
          <nz-form-label [nzSm]="6" [nzXs]="24">SVG 预览</nz-form-label>
          <nz-form-control [nzSm]="14" [nzXs]="24">
            <div
              class="svg-preview-container border border-gray-300 p-4 min-h-[200px] overflow-auto flex justify-center items-center bg-gray-100 relative  "
              style="transform-origin: top left; transition: transform 0.1s ease-out;"
            >
              <div class="svg-content block" [style.transform]="'scale(' + zoomLevel / 100 + ')'" [innerHTML]="displaySvgCode | safeHtml"></div>
            </div>
          </nz-form-control>
        </nz-form-item>
      </div>
    </div>
  `,
  styleUrls: [],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SvgGenerateComponent implements OnInit {
  svgCode = '';
  displaySvgCode = '';
  zoomLevel = 100;

  formatterTip = (value: number): string => `${value}%`;

  readonly zoomMarks = {
    50: '50%',
    100: '100%',
    200: '200%',
  };

  constructor(private message: NzMessageService) {}

  ngOnInit() {
    this.svgCode = `<svg width="100" height="100" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg"><circle cx="50" cy="50" r="40" fill="skyblue"/></svg>`;
    this.updateSvg();
  }

  updateSvg(): void {
    if (this.svgCode.trim() === '') {
      this.displaySvgCode = '';
      this.message.warning('请输入 SVG 代码。');
      return;
    }

    if (!this.svgCode.trim().startsWith('<svg') || !this.svgCode.trim().endsWith('</svg>')) {
      this.message.error('输入的代码似乎不是一个有效的 SVG 格式。');
      this.displaySvgCode = '';
      return;
    }

    this.displaySvgCode = this.svgCode;
    this.message.success('SVG 预览已更新！');
  }

  async copySvgCode(): Promise<void> {
    try {
      if (this.svgCode.trim() === '') {
        this.message.warning('没有 SVG 代码可供复制。');
        return;
      }

      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(this.svgCode);
        this.message.success('SVG 代码已复制到剪贴板！');
      } else {
        this.fallbackCopyToClipboard(this.svgCode);
      }
    } catch (err) {
      console.error('Failed to copy using Clipboard API:', err);
      this.fallbackCopyToClipboard(this.svgCode);
    }
  }

  private fallbackCopyToClipboard(text: string): void {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();
    try {
      document.execCommand('copy');
      this.message.success('SVG 代码已复制到剪贴板！');
    } catch (err) {
      this.message.error('复制失败，请手动复制或浏览器不支持。');
      console.error('Fallback copy failed:', err);
    } finally {
      document.body.removeChild(textarea);
    }
  }
}
