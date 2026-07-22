import { Component } from '@angular/core';
import { RouterModule } from '@angular/router';
import { BgColorsOutline, FileImageOutline } from '@ant-design/icons-angular/icons';
import { NzIconModule, provideNzIconsPatch } from 'ng-zorro-antd/icon';

@Component({
  selector: 'app-tools-index',
  standalone: true,
  imports: [RouterModule, NzIconModule],
  providers: [provideNzIconsPatch([BgColorsOutline, FileImageOutline])],
  styleUrls: ['./tools-index.component.less'],
  template: `
    <div class="tools-page">
      <header class="page-header">
        <p class="eyebrow">Utility collection</p>
        <h1>为日常开发准备的工具。</h1>
        <p class="page-description">没有复杂配置，打开即可使用。</p>
      </header>

      <div class="tools-grid">
        <a routerLink="/tools/svg-generate" class="tool-card">
          <div class="card-meta"><span>01</span><nz-icon nzType="arrow-up" /></div>
          <div class="tool-icon"><nz-icon nzType="file-image" /></div>
          <div class="card-copy">
            <p>Graphics</p>
            <h2>SVG Studio</h2>
            <span>上传、编辑、预览和复制 SVG 代码。</span>
          </div>
        </a>

        <a routerLink="/tools/color-translate" class="tool-card">
          <div class="card-meta"><span>02</span><nz-icon nzType="arrow-up" /></div>
          <div class="tool-icon"><nz-icon nzType="bg-colors" /></div>
          <div class="card-copy">
            <p>Color</p>
            <h2>Color Converter</h2>
            <span>快速转换 RGB、HEX、HEXA 等颜色格式。</span>
          </div>
        </a>
      </div>
    </div>
  `,
})
export class ToolsIndexComponent {}
