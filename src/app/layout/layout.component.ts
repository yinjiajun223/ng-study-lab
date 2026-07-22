import { Component } from '@angular/core';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { DestroyRef, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink, RouterLinkActive, RouterOutlet, NavigationEnd } from '@angular/router';
import { ThemeService } from '../core/base/theme.serve';
import { ProcessBarComponent } from './process-bar.component';
import { filter } from 'rxjs/operators';

@Component({
  selector: 'app-layout',
  standalone: true,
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
            <button type="button" class="action-btn" (click)="themeService.toggleTheme()" aria-label="切换主题" title="切换主题">
              <nz-icon [nzType]="themeService.currentTheme() === 'default' ? 'sun' : 'moon'" nzTheme="outline" />
            </button>
            <button type="button" class="action-btn" (click)="goToGithub()" aria-label="访问 GitHub" title="访问 GitHub">
              <nz-icon nzType="github" nzTheme="outline" />
            </button>
          </div>
        </div>
      </header>
      <app-process-bar></app-process-bar>
      @if (!isHomePage) {
        <div class="breadcrumb-container">
          <div class="breadcrumb-inner">
            <button type="button" class="back-btn" (click)="goHome()"><nz-icon nzType="arrow-left" /><span>返回首页</span></button>
            <div class="breadcrumb-path">
              <span>NgStudyLab</span>
              <nz-icon nzType="right" class="separator" />
              <span class="crumb-item current">{{ currentPageTitle }}</span>
            </div>
          </div>
        </div>
      }
      <main class="main-container" [class.is-home]="isHomePage"><router-outlet /></main>
      @if (!isHomePage) {
        <footer class="minimal-footer">
          <div class="footer-inner">
            <span>© {{ year }} NgStudyLab</span><span>Built with Angular 19</span>
          </div>
        </footer>
      }
    </div>
  `,
  styleUrls: ['./layout.component.less'],
  imports: [NzIconModule, RouterLink, RouterLinkActive, RouterOutlet, ProcessBarComponent],
})
export class LayoutComponent {
  year = new Date().getFullYear();
  isHomePage = true;
  currentPageTitle = '';
  private readonly destroyRef = inject(DestroyRef);

  constructor(
    public themeService: ThemeService,
    private router: Router,
    private activatedRoute: ActivatedRoute,
  ) {
    this.updatePageState();
    this.router.events
      .pipe(
        filter((event): event is NavigationEnd => event instanceof NavigationEnd),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe(() => this.updatePageState());
  }
  goHome(): void {
    this.router.navigate(['/home']);
  }
  goToGithub(): void {
    window.open('https://github.com/yinjiajun223', '_blank', 'noopener,noreferrer');
  }
  private updatePageState(): void {
    const url = this.router.url;
    this.isHomePage = url === '/' || url === '/home';
    this.currentPageTitle = this.getCurrentPageTitle();
  }

  private getCurrentPageTitle(): string {
    let currentRoute = this.activatedRoute.firstChild;
    let title = '';

    while (currentRoute) {
      title = currentRoute.snapshot.data['breadcrumb'] ?? title;
      currentRoute = currentRoute.firstChild;
    }

    return title || '页面';
  }
}
