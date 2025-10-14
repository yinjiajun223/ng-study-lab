import { Component } from '@angular/core';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { CommonModule } from '@angular/common';
import { Router, RouterModule, NavigationEnd } from '@angular/router';
import { ThemeService } from '../core/base/theme.serve';
import { trigger, state, style, animate, transition } from '@angular/animations';
import { ProcessBarComponent } from './process-bar.component';
import { NzWaterMarkModule } from 'ng-zorro-antd/water-mark';
import { filter } from 'rxjs/operators';

@Component({
  selector: 'app-layout',
  standalone: true,
  template: `
    <nz-water-mark [nzContent]="['yinjiajun', 'Ng Study Lab']" [nzGap]="[100, 100]">
      <div class="minimal-layout">
        <header class="minimal-header">
          <div class="header-inner">
            <div class="logo" (click)="goHome()">
              <span class="logo-text">NgStudyLab</span>
              <span class="logo-badge">Lab</span>
            </div>
            <div class="header-actions">
              <button
                nz-button
                nzType="text"
                class="action-btn"
                (click)="themeService.toggleTheme()"
                [@iconRotate]="themeState"
                (mouseenter)="themeState = 'hover'"
                (mouseleave)="themeState = 'default'"
              >
                <nz-icon [nzType]="themeService.currentTheme === 'default' ? 'sun' : 'moon'" nzTheme="outline" />
              </button>
              <button
                nz-button
                nzType="text"
                class="action-btn"
                (click)="goToGithub()"
                [@iconRotate]="githubState"
                (mouseenter)="githubState = 'hover'"
                (mouseleave)="githubState = 'default'"
              >
                <nz-icon nzType="github" nzTheme="outline" />
              </button>
            </div>
          </div>
        </header>
        <app-process-bar></app-process-bar>
        <div class="breadcrumb-container" *ngIf="!isHomePage" [@slideDown]>
          <div class="breadcrumb-inner">
            <button nz-button nzType="text" class="back-btn" (click)="goHome()"><nz-icon nzType="arrow-left" /><span>返回首页</span></button>
            <div class="breadcrumb-path">
              <span class="crumb-item home" (click)="goHome()"><nz-icon nzType="home" /></span>
              <nz-icon nzType="right" class="separator" />
              <span class="crumb-item current">{{ currentPageTitle }}</span>
            </div>
          </div>
        </div>
        <main class="main-container" [class.is-home]="isHomePage"><router-outlet /></main>
        <footer class="minimal-footer" *ngIf="!isHomePage">
          <div class="footer-inner">
            <span>© {{ year }} NgStudyLab</span><span class="dot"></span><span>Angular 学习实验室</span>
          </div>
        </footer>
      </div>
    </nz-water-mark>
  `,
  styleUrls: ['./layout.component.less'],
  imports: [CommonModule, NzIconModule, NzButtonModule, RouterModule, ProcessBarComponent, NzWaterMarkModule],
  animations: [
    trigger('iconRotate', [
      state('default', style({ transform: 'rotate(0deg)' })),
      state('hover', style({ transform: `rotate(${36000 * 50}deg)` })),
      transition('default => hover', [animate('59s cubic-bezier(0.9, 0, 0.84, 1)')]),
    ]),
    trigger('slideDown', [
      transition(':enter', [
        style({ opacity: 0, transform: 'translateY(-10px)' }),
        animate('0.3s ease-out', style({ opacity: 1, transform: 'translateY(0)' })),
      ]),
    ]),
  ],
})
export class LayoutComponent {
  themeState: 'default' | 'hover' = 'default';
  githubState: 'default' | 'hover' = 'default';
  year = new Date().getFullYear();
  isHomePage = true;
  currentPageTitle = '';
  private routeTitles: Record<string, string> = {
    '/tools': '工具',
    '/tools/svg-generate': 'SVG生成器',
    '/tools/color-translate': '颜色转换器',
    '/oss': 'OSS',
    '/oss/upload': 'OSS上传',
    '/oss/list': 'OSS列表',
  };
  constructor(
    public themeService: ThemeService,
    private router: Router,
  ) {
    this.updatePageState();
    this.router.events.pipe(filter((e): e is NavigationEnd => e instanceof NavigationEnd)).subscribe(() => this.updatePageState());
  }
  goHome(): void {
    this.router.navigate(['/home']);
  }
  goToGithub(): void {
    window.open('https://github.com/yinjiajun223', '_blank');
  }
  private updatePageState(): void {
    const url = this.router.url;
    this.isHomePage = url === '/' || url === '/home';
    this.currentPageTitle = this.routeTitles[url] || '页面';
  }
}
