import { Component } from '@angular/core';
import { RouterModule } from '@angular/router';
import { ApiOutline, ClockCircleOutline, CodeOutline, FileImageOutline, SafetyCertificateOutline } from '@ant-design/icons-angular/icons';
import { NzIconModule, provideNzIconsPatch } from 'ng-zorro-antd/icon';

@Component({
  selector: 'app-tools-index',
  standalone: true,
  imports: [RouterModule, NzIconModule],
  providers: [provideNzIconsPatch([ApiOutline, ClockCircleOutline, CodeOutline, FileImageOutline, SafetyCertificateOutline])],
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

        <a routerLink="/tools/stream-response" class="tool-card stream-card">
          <div class="card-meta"><span>02</span><nz-icon nzType="arrow-up" /></div>
          <div class="tool-icon"><nz-icon nzType="api" /></div>
          <div class="card-copy">
            <p>AI Debugging</p>
            <h2>Stream Inspector</h2>
            <span>拆解 SSE 事件、合并流式文本并查看耗时与 Token。</span>
          </div>
        </a>

        <a routerLink="/tools/jwt-inspector" class="tool-card">
          <div class="card-meta"><span>03</span><nz-icon nzType="arrow-up" /></div>
          <div class="tool-icon"><nz-icon nzType="safety-certificate" /></div>
          <div class="card-copy">
            <p>Authentication</p>
            <h2>JWT Inspector</h2>
            <span>解析 Token 声明、时间字段与过期状态。</span>
          </div>
        </a>

        <a routerLink="/tools/timestamp-converter" class="tool-card">
          <div class="card-meta"><span>04</span><nz-icon nzType="arrow-up" /></div>
          <div class="tool-icon"><nz-icon nzType="clock-circle" /></div>
          <div class="card-copy">
            <p>Date & Time</p>
            <h2>Timestamp</h2>
            <span>转换秒、毫秒、ISO 时间与常用时区。</span>
          </div>
        </a>

        <a routerLink="/tools/codec-workbench" class="tool-card">
          <div class="card-meta"><span>05</span><nz-icon nzType="arrow-up" /></div>
          <div class="tool-icon"><nz-icon nzType="code" /></div>
          <div class="card-copy">
            <p>Text Utility</p>
            <h2>Codec Workbench</h2>
            <span>处理 Base64、URL、Unicode、Hex 与常用摘要。</span>
          </div>
        </a>
      </div>
    </div>
  `,
})
export class ToolsIndexComponent {}
