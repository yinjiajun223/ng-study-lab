import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { NzIconModule } from 'ng-zorro-antd/icon';

@Component({
  selector: 'app-tools-index',
  standalone: true,
  imports: [CommonModule, RouterModule, NzIconModule],
  styleUrls: ['./tools-index.component.less'],
  template: `
    <div class="tools-index">
      <h1 class="page-title">🛠️ 工具箱</h1>
      <p class="page-desc">选择一个工具开始使用</p>
      <div class="tools-grid">
        <a routerLink="/tools/svg-generate" class="tool-card">
          <div class="tool-icon">
            <nz-icon nzType="file-image" nzTheme="outline" />
          </div>
          <h3>SVG 生成器</h3>
          <p>生成和编辑 SVG 图形</p>
        </a>
        <a routerLink="/tools/color-translate" class="tool-card">
          <div class="tool-icon">
            <nz-icon nzType="bg-colors" nzTheme="outline" />
          </div>
          <h3>颜色转换器</h3>
          <p>RGB/HEX/HSL 颜色格式转换</p>
        </a>
      </div>
    </div>
  `,
})
export class ToolsIndexComponent {}
