import { Component } from '@angular/core';
import { CommonModule } from '@angular/common'; // 导入 CommonModule 以使用 ngIf, ngFor 等指令
import { FormsModule } from '@angular/forms'; // 导入 FormsModule 以使用 ngModel
import { NzInputModule } from 'ng-zorro-antd/input';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzCardModule } from 'ng-zorro-antd/card';
import { NzFormModule } from 'ng-zorro-antd/form';
import { NzDividerModule } from 'ng-zorro-antd/divider';
import { NzToolTipModule } from 'ng-zorro-antd/tooltip';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzColorPickerModule } from 'ng-zorro-antd/color-picker'; // 导入颜色选择器模块
import tinycolor from 'tinycolor2'; // 导入 tinycolor2 库
import { NzMessageService } from 'ng-zorro-antd/message';
import { NzFlexModule } from 'ng-zorro-antd/flex';
import { NzTypographyModule } from 'ng-zorro-antd/typography';

interface ConvertedColors {
  rgba: string;
  hex: string; // #RRGGBB
  hexa: string; // #RRGGBBAA
  rgb: { r: number; g: number; b: number; a: number };
  // 添加一个用于显示转换后颜色预览的属性，不带透明度，方便在背景上预览
  rgbNoAlpha: string;
}

interface RgbaColor {
  r: number;
  g: number;
  b: number;
  a: number; // Alpha channel from 0 to 1
}

@Component({
  selector: 'app-color-converter',
  imports: [
    // 导入组件所需的所有依赖模块
    CommonModule,
    FormsModule,
    NzInputModule,
    NzButtonModule,
    NzCardModule,
    NzFormModule,
    NzDividerModule,
    NzToolTipModule,
    NzIconModule,
    NzColorPickerModule,
    NzFlexModule,
    NzTypographyModule,
  ],
  template: `
    <div class="svg-generator-container">
      <!-- 页面标题 -->
      <div class="btn-wrappers" nz-flex [nzJustify]="'center'" [nzAlign]="'center'">
        <h3 nz-typography>颜色转换器</h3>
      </div>

      <nz-form-item>
        <nz-form-label [nzSm]="6" [nzXs]="24" nzRequired>输入颜色</nz-form-label>
        <nz-form-control [nzSm]="14" [nzXs]="24">
          <nz-input-group nzCompact>
            <input
              nz-input
              [(ngModel)]="inputColor"
              placeholder="例如: rgba(255, 0, 0, 0.5) 或 #FF000080"
              style="width: calc(100% - 80px);"
              (keyup.enter)="convert()"
            />
            <button nz-button nzType="primary" (click)="convert()">转换</button>
          </nz-input-group>
        </nz-form-control>
      </nz-form-item>

      <nz-form-item>
        <nz-form-label [nzSm]="6" [nzXs]="24">背景预览色</nz-form-label>
        <nz-form-control [nzSm]="14" [nzXs]="24">
          <nz-input-group nzCompact>
            <input
              nz-input
              [(ngModel)]="backgroundColorForPreview"
              placeholder="用于计算不透明度后的背景色 (例如 #FFFFFF)"
              style="width: calc(100% - 80px);"
              (keyup.enter)="convert()"
            />
            <nz-color-picker [(ngModel)]="backgroundColorForPreview"></nz-color-picker>
          </nz-input-group>
          <nz-form-text>
            <div
              [style.width.px]="20"
              [style.height.px]="20"
              [style.backgroundColor]="backgroundColorForPreview"
              style="border: 1px solid #ddd; display: inline-block; vertical-align: middle; margin-left: 8px;"
            ></div>
          </nz-form-text>
        </nz-form-control>
      </nz-form-item>

      <nz-divider nzText="转换结果" *ngIf="convertedColors"></nz-divider>

      <div *ngIf="convertedColors">
        <nz-form-item>
          <nz-form-label [nzSm]="6" [nzXs]="24">RGBA</nz-form-label>
          <nz-form-control [nzSm]="14" [nzXs]="24">
            <nz-input-group nzCompact>
              <input nz-input [ngModel]="convertedColors.rgba" readonly style="width: calc(100% - 80px);" />
              <button nz-button nzType="default" nzTooltipTitle="复制" (click)="copyToClipboard(convertedColors!.rgba)">
                <span nz-icon nzType="copy"></span>
              </button>
            </nz-input-group>
            <nz-form-text>
              <div class="color-preview-box" [style.backgroundColor]="convertedColors.rgba"></div>
            </nz-form-text>
          </nz-form-control>
        </nz-form-item>

        <nz-form-item>
          <nz-form-label [nzSm]="6" [nzXs]="24">HEX (不带透明度)</nz-form-label>
          <nz-form-control [nzSm]="14" [nzXs]="24">
            <nz-input-group nzCompact>
              <input nz-input [ngModel]="convertedColors.hex" readonly style="width: calc(100% - 80px);" />
              <button nz-button nzType="default" nzTooltipTitle="复制" (click)="copyToClipboard(convertedColors!.hex)">
                <span nz-icon nzType="copy"></span>
              </button>
            </nz-input-group>
            <nz-form-text>
              <div class="color-preview-box" [style.backgroundColor]="convertedColors.hex"></div>
            </nz-form-text>
          </nz-form-control>
        </nz-form-item>

        <nz-form-item>
          <nz-form-label [nzSm]="6" [nzXs]="24">HEXA (带透明度)</nz-form-label>
          <nz-form-control [nzSm]="14" [nzXs]="24">
            <nz-input-group nzCompact>
              <input nz-input [ngModel]="convertedColors.hexa" readonly style="width: calc(100% - 80px);" />
              <button nz-button nzType="default" nzTooltipTitle="复制" (click)="copyToClipboard(convertedColors!.hexa)">
                <span nz-icon nzType="copy"></span>
              </button>
            </nz-input-group>
            <nz-form-text>
              <div class="color-preview-box" [style.backgroundColor]="convertedColors.hexa"></div>
            </nz-form-text>
          </nz-form-control>
        </nz-form-item>

        <nz-form-item>
          <nz-form-label [nzSm]="6" [nzXs]="24">不带透明度 (基于背景色)</nz-form-label>
          <nz-form-control [nzSm]="14" [nzXs]="24">
            <nz-input-group nzCompact>
              <input nz-input [ngModel]="convertedColors.rgbNoAlpha" readonly style="width: calc(100% - 80px);" />
              <button nz-button nzType="default" nzTooltipTitle="复制" (click)="copyToClipboard(convertedColors!.rgbNoAlpha)">
                <span nz-icon nzType="copy"></span>
              </button>
            </nz-input-group>
            <nz-form-text>
              <div class="color-preview-box" [style.backgroundColor]="convertedColors.rgbNoAlpha"></div>
              <span style="margin-left: 8px;">此颜色是前景色与您设定的**背景色**混合后的效果，用于文字显示优化。</span>
            </nz-form-text>
          </nz-form-control>
        </nz-form-item>
      </div>
    </div>
  `,
  styles: [
    `
      .color-preview-box {
        width: 28px;
        height: 28px;
        border: 1px solid #ddd;
        display: inline-block;
        vertical-align: middle;
        margin-left: 8px;
        border-radius: 4px;
        box-shadow: inset 0 0 0 1px rgba(0, 0, 0, 0.05);
      }

      :host-context(html.dark) .color-preview-box {
        border-color: rgba(255, 255, 255, 0.2);
        box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.1);
      }
    `,
  ],
})
export class ColorTranslateComponent {
  inputColor = '';
  convertedColors: ConvertedColors | null = null;
  backgroundColorForPreview = '#FFFFFF';

  constructor(private message: NzMessageService) {}

  convert() {
    const color = tinycolor(this.inputColor);

    if (!color.isValid()) {
      this.message.error('输入的颜色格式无效，请检查。');
      this.convertedColors = null;
      return;
    }

    const rgba = color.toRgb();
    const hex = color.toHexString();
    const hexa = color.toHex8String();

    const blendedColor = this.blendColorWithBackground(rgba, tinycolor(this.backgroundColorForPreview).toRgb());
    const rgbNoAlphaString = `rgb(${Math.round(blendedColor.r)}, ${Math.round(blendedColor.g)}, ${Math.round(blendedColor.b)})`;

    this.convertedColors = {
      rgba: color.toRgbString(),
      hex: hex,
      hexa: hexa,
      rgb: rgba,
      rgbNoAlpha: rgbNoAlphaString,
    };
  }

  /**
   * 混合一个前景颜色 (fg) 到一个背景颜色 (bg) 上，
   * 并在一个假定的最终不透明画布颜色 (finalCanvasColor) 上渲染，
   * 从而得到一个最终不带透明度的 RGB 结果。
   *
   * @param fg 前景颜色 (RGBA, 可带透明度)。
   * @param bg 背景颜色 (RGB 或 RGBA, 可带透明度)。
   * @param finalCanvasColor 最终的底层画布颜色 (RGB, 不带透明度)。
   * @returns 混合后在 finalCanvasColor 上显示的不带透明度 RGB 颜色。
   */
  private blendColorWithBackground(
    fg: RgbaColor,
    bg: RgbaColor, // 现在 bg 也可以是 RGBA，而不是只有 RGB
    finalCanvasColor: RgbaColor = { r: 255, g: 255, b: 255, a: 1 }, // 默认最终画布为白色不透明
  ): { r: number; g: number; b: number } {
    // 步骤 1: 将前景 fg 混合到背景 bg 上 (得到一个中间的 RGBA 结果)
    // Porter-Duff 'Over' operation
    const finalAlpha = fg.a + bg.a * (1 - fg.a);

    // 避免除以零，如果 finalAlpha 接近零
    if (finalAlpha < 1e-6) {
      // 如果混合后的透明度极低，视为完全透明的黑色
      // 在最终渲染到不透明画布时，会变成画布颜色
      const r = (1 - finalCanvasColor.a) * finalCanvasColor.r + finalCanvasColor.a * 0;
      const g = (1 - finalCanvasColor.a) * finalCanvasColor.g + finalCanvasColor.a * 0;
      const b = (1 - finalCanvasColor.a) * finalCanvasColor.b + finalCanvasColor.a * 0;
      return { r: Math.round(r), g: Math.round(g), b: Math.round(b) };
    }

    const blendedR = (fg.r * fg.a + bg.r * bg.a * (1 - fg.a)) / finalAlpha;
    const blendedG = (fg.g * fg.a + bg.g * bg.a * (1 - fg.a)) / finalAlpha;
    const blendedB = (fg.b * fg.a + bg.b * bg.a * (1 - fg.a)) / finalAlpha;

    const intermediateRgba: RgbaColor = {
      r: blendedR,
      g: blendedG,
      b: blendedB,
      a: finalAlpha, // 中间结果的透明度
    };

    // 步骤 2: 将中间结果 intermediateRgba 混合到最终的不透明画布 finalCanvasColor 上
    // 此时 finalCanvasColor 应该被视为完全不透明 (a=1)
    const finalR = intermediateRgba.r * intermediateRgba.a + finalCanvasColor.r * (1 - intermediateRgba.a);
    const finalG = intermediateRgba.g * intermediateRgba.a + finalCanvasColor.g * (1 - intermediateRgba.a);
    const finalB = intermediateRgba.b * intermediateRgba.a + finalCanvasColor.b * (1 - intermediateRgba.a);

    // 返回四舍五入后的 RGB 值
    return {
      r: Math.round(finalR),
      g: Math.round(finalG),
      b: Math.round(finalB),
    };
  }

  /**
   * 复制文本到剪贴板，带有回退机制
   * @param text 要复制的文本
   */
  async copyToClipboard(text: string) {
    try {
      // 尝试使用 Clipboard API (推荐)
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
        this.message.success('已复制到剪贴板！');
      } else {
        // 回退到 execCommand 方法
        this.fallbackCopyToClipboard(text);
      }
    } catch (err) {
      console.error('Failed to copy using Clipboard API:', err);
      // 如果 Clipboard API 失败，尝试回退方法
      this.fallbackCopyToClipboard(text);
    }
  }

  /**
   * 回退的复制方法：使用 document.execCommand('copy')
   * @param text 要复制的文本
   */
  private fallbackCopyToClipboard(text: string) {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.style.position = 'fixed'; // 防止滚动
    textarea.style.opacity = '0'; // 隐藏元素
    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();
    try {
      document.execCommand('copy');
      this.message.success('已复制到剪贴板！');
    } catch (err) {
      this.message.error('复制失败，请手动复制或浏览器不支持。');
      console.error('Fallback copy failed:', err);
    } finally {
      document.body.removeChild(textarea); // 清理创建的 textarea
    }
  }
}
