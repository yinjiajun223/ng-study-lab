import { Component } from '@angular/core';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzCardModule } from 'ng-zorro-antd/card';
import { NzStatisticModule } from 'ng-zorro-antd/statistic';
import { NzGridModule } from 'ng-zorro-antd/grid';

@Component({
  selector: 'app-dashboard',
  template: `
    <div class="dashboard-container">
      <div class="welcome-section">
        <h1>欢迎使用 NgStudyLab</h1>
        <p>这是一个简约的 Angular 学习实验室</p>
      </div>

      <div nz-row [nzGutter]="[16, 16]" class="stats-section">
        <div nz-col nzXs="24" nzSm="12" nzMd="6">
          <nz-card>
            <nz-statistic nzTitle="组件数量" nzValue="70+" [nzValueStyle]="{ color: '#1890ff' }">
              <ng-template #nzPrefix>
                <i nz-icon nzType="appstore"></i>
              </ng-template>
            </nz-statistic>
          </nz-card>
        </div>

        <div nz-col nzXs="24" nzSm="12" nzMd="6">
          <nz-card>
            <nz-statistic nzTitle="支持主题" nzValue="4" [nzValueStyle]="{ color: '#52c41a' }">
              <ng-template #nzPrefix>
                <i nz-icon nzType="bg-colors"></i>
              </ng-template>
            </nz-statistic>
          </nz-card>
        </div>

        <div nz-col nzXs="24" nzSm="12" nzMd="6">
          <nz-card>
            <nz-statistic nzTitle="TypeScript" nzValue="100%" [nzValueStyle]="{ color: '#722ed1' }">
              <ng-template #nzPrefix>
                <i nz-icon nzType="code"></i>
              </ng-template>
            </nz-statistic>
          </nz-card>
        </div>

        <div nz-col nzXs="24" nzSm="12" nzMd="6">
          <nz-card>
            <nz-statistic nzTitle="响应式" nzValue="全支持" [nzValueStyle]="{ color: '#fa541c' }">
              <ng-template #nzPrefix>
                <i nz-icon nzType="mobile"></i>
              </ng-template>
            </nz-statistic>
          </nz-card>
        </div>
      </div>

      <div nz-row [nzGutter]="[16, 16]" class="features-section">
        <div nz-col nzXs="24" nzSm="12" nzLg="8">
          <nz-card nzTitle="响应式设计" class="feature-card">
            <i nz-icon nzType="mobile" class="feature-icon"></i>
            <p>完全响应式的设计，适配所有屏幕尺寸</p>
          </nz-card>
        </div>

        <div nz-col nzXs="24" nzSm="12" nzLg="8">
          <nz-card nzTitle="多主题支持" class="feature-card">
            <i nz-icon nzType="bg-colors" class="feature-icon"></i>
            <p>支持默认、暗色、紧凑、阿里多套主题</p>
          </nz-card>
        </div>

        <div nz-col nzXs="24" nzSm="12" nzLg="8">
          <nz-card nzTitle="组件化开发" class="feature-card">
            <i nz-icon nzType="appstore" class="feature-icon"></i>
            <p>基于 ng-zorro-antd 的企业级组件库</p>
          </nz-card>
        </div>
      </div>
    </div>
  `,
  styles: [
    `
      .dashboard-container {
        padding: 24px;
      }

      .welcome-section {
        text-align: center;
        margin-bottom: 32px;
      }

      .welcome-section h1 {
        font-size: 32px;
        margin-bottom: 16px;
        color: #262626;
      }

      .welcome-section p {
        font-size: 16px;
        color: #8c8c8c;
      }

      .stats-section {
        margin-bottom: 32px;
      }

      .features-section .feature-card {
        text-align: center;
        height: 160px;
      }

      .feature-icon {
        font-size: 32px;
        color: #1890ff;
        margin-bottom: 16px;
        display: block;
      }

      .feature-card p {
        color: #8c8c8c;
      }

      /* 暗色主题适配 */
      :host-context(.dark) {
        .welcome-section h1 {
          color: #fff;
        }

        .feature-card p {
          color: #a6a6a6;
        }
      }
    `,
  ],
  imports: [NzIconModule, NzCardModule, NzStatisticModule, NzGridModule],
})
export class DashboardComponent {}
