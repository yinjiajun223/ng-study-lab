import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { NzIconModule } from 'ng-zorro-antd/icon';

@Component({
  selector: 'app-oss-index',
  standalone: true,
  imports: [CommonModule, RouterModule, NzIconModule],
  styleUrls: ['./oss-index.component.less'],
  template: `
    <div class="oss-index">
      <h1 class="page-title">☁️ OSS 管理</h1>
      <p class="page-desc">对象存储服务演示与管理</p>
      <div class="oss-grid">
        <a routerLink="/oss/upload" class="oss-card">
          <div class="oss-icon">
            <nz-icon nzType="cloud-upload" nzTheme="outline" />
          </div>
          <h3>文件上传</h3>
          <p>上传文件到对象存储</p>
        </a>
        <a routerLink="/oss/list" class="oss-card">
          <div class="oss-icon">
            <nz-icon nzType="unordered-list" nzTheme="outline" />
          </div>
          <h3>文件列表</h3>
          <p>查看和管理已上传的文件</p>
        </a>
      </div>
    </div>
  `,
})
export class OssIndexComponent {}
