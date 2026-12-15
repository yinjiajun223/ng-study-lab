import { Component, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { filter } from 'rxjs/operators';
import { ThemeService } from '../core/base/theme.service';
import { ProgressBarComponent } from './progress-bar.component';

const GITHUB_URL = 'https://github.com/yinjiajun223/ng-study-lab';

@Component({
  selector: 'app-layout',
  template: `
    <div class="minimal-layout">
      <header class="minimal-header">
        <div class="header-inner">
          <button type="button" class="logo" (click)="goHome()" aria-label="返回首页">
            <span class="logo-mark">N</span>
            <span class="logo-copy"><strong>NgStudyLab</strong><small>Angular playground</small></span>
          </button>
          <nav class="primary-nav" aria-label="主导航">
            <a routerLink="/home" routerLinkActive="active" [routerLinkActiveOptions]="{ exact: true }">首页</a>
            <a routerLink="/tools" routerLinkActive="active">工具</a>
          </nav>
          <div class="header-actions">
            <label class="theme-select">
              <span class="theme-label">主题</span>
              <select aria-label="主题" [value]="theme.preference()" (change)="theme.setPreference($any($event.target).value)">
                <option value="system">跟随系统</option>
                <option value="default">浅色</option>
                <option value="dark">深色</option>
              </select>
            </label>
            <button type="button" class="action-btn" (click)="goToGithub()" aria-label="访问 GitHub" title="访问 GitHub">
              <nz-icon nzType="github" nzTheme="outline" />
            </button>
          </div>
        </div>
      </header>
      <app-progress-bar />
      @if (!isHomePage()) {
        <div class="breadcrumb-container">
          <div class="breadcrumb-inner">
            <button type="button" class="back-btn" (click)="goBack()">
              <nz-icon nzType="arrow-left" /><span>{{ backButtonLabel() }}</span>
            </button>
            <div class="breadcrumb-path">
              <span>NgStudyLab</span>
              <nz-icon nzType="right" class="separator" />
              <span class="crumb-item current">{{ currentPageTitle() }}</span>
            </div>
          </div>
        </div>
      }
      <main class="main-container" [class.is-home]="isHomePage()"><router-outlet /></main>
      @if (!isHomePage()) {
        <footer class="minimal-footer">
          <div class="footer-inner">
            <span>© {{ year }} NgStudyLab</span><span>Built with Angular 19</span>
          </div>
        </footer>
      }
    </div>
  `,
  styleUrls: ['./layout.component.less'],
  imports: [NzIconModule, RouterLink, RouterLinkActive, RouterOutlet, ProgressBarComponent],
})
export class LayoutComponent {
  readonly year = new Date().getFullYear();
  readonly theme = inject(ThemeService);

  readonly isHomePage = computed(() => {
    const path = this.currentPath();
    return path === '/' || path === '/home';
  });
  readonly isToolDetailPage = computed(() => this.currentPath().startsWith('/tools/'));
  readonly backButtonLabel = computed(() => (this.isToolDetailPage() ? '返回工具列表' : '返回首页'));
  readonly currentPageTitle = computed(() => {
    // 依赖 currentPath 以便导航后重新读取面包屑
    this.currentPath();
    return this.readBreadcrumb() || '页面';
  });

  private readonly router = inject(Router);
  private readonly currentPath = signal(this.router.url.split(/[?#]/, 1)[0]);

  constructor() {
    this.router.events
      .pipe(
        filter((event): event is NavigationEnd => event instanceof NavigationEnd),
        takeUntilDestroyed(),
      )
      .subscribe(() => this.currentPath.set(this.router.url.split(/[?#]/, 1)[0]));
  }

  goHome(): void {
    void this.router.navigate(['/home']);
  }

  goBack(): void {
    void this.router.navigate([this.isToolDetailPage() ? '/tools' : '/home']);
  }

  goToGithub(): void {
    window.open(GITHUB_URL, '_blank', 'noopener,noreferrer');
  }

  private readBreadcrumb(): string {
    let currentRoute = this.router.routerState.snapshot.root.firstChild;
    let title = '';

    while (currentRoute) {
      title = currentRoute.data['breadcrumb'] ?? title;
      currentRoute = currentRoute.firstChild;
    }

    return title;
  }
}
