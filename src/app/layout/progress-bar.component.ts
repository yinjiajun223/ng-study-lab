import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationCancel, NavigationEnd, NavigationError, NavigationStart, Router } from '@angular/router';

@Component({
  selector: 'app-progress-bar',
  template: `@if (loading()) {
    <div class="progress-bar"></div>
  }`,
  changeDetection: ChangeDetectionStrategy.OnPush,
  styles: [
    `
      .progress-bar {
        position: fixed;
        top: 0;
        z-index: 100000;
        width: 100vw;
        height: 4px;
        overflow: hidden;
        background: rgb(221 221 221 / 40%);
      }

      .progress-bar::after {
        display: block;
        width: 33.3vw;
        height: 100%;
        transform-origin: top left;
        animation:
          progress-bar-grad-colours 5s steps(1) infinite,
          progress-bar-load-third 1s infinite linear;
        content: ' ';
      }
    `,
  ],
})
export class ProgressBarComponent {
  readonly loading = signal(false);

  private hideTimer: ReturnType<typeof setTimeout> | undefined;

  constructor() {
    inject(Router)
      .events.pipe(takeUntilDestroyed())
      .subscribe((event) => {
        if (event instanceof NavigationStart) {
          this.show();
          return;
        }

        if (event instanceof NavigationError) {
          console.error('路由跳转失败');
          this.hide();
          return;
        }

        if (event instanceof NavigationCancel || event instanceof NavigationEnd) {
          this.scheduleHide();
        }
      });
  }

  private show(): void {
    this.clearHideTimer();
    this.loading.set(true);
  }

  private hide(): void {
    this.clearHideTimer();
    this.loading.set(false);
  }

  private scheduleHide(): void {
    if (!this.loading()) return;
    // 短暂延迟隐藏，避免快速连续导航时进度条闪烁
    this.hideTimer = setTimeout(() => {
      this.hideTimer = undefined;
      this.loading.set(false);
    }, 600);
  }

  private clearHideTimer(): void {
    if (this.hideTimer) {
      clearTimeout(this.hideTimer);
      this.hideTimer = undefined;
    }
  }
}
