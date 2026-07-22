import { ChangeDetectionStrategy, ChangeDetectorRef, Component, DestroyRef, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationCancel, NavigationEnd, NavigationError, NavigationStart, RouteConfigLoadEnd, RouteConfigLoadStart, Router } from '@angular/router';
@Component({
  selector: 'app-process-bar',
  template: `@if (isFetching) {
    <div class="progress-bar"></div>
  } `,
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
export class ProcessBarComponent {
  isFetching = false;

  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);
  private destroyRef = inject(DestroyRef);

  constructor() {
    this.router.events.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((evt) => {
      // 表示在惰性加载某个路由配置前触发的事件。
      if (!this.isFetching && evt instanceof RouteConfigLoadStart) {
        this.isFetching = true;
        this.cdr.markForCheck();
      }
      if (!this.isFetching && evt instanceof NavigationStart) {
        this.isFetching = true;
        this.cdr.markForCheck();
      }
      if (evt instanceof NavigationError || evt instanceof NavigationCancel) {
        this.isFetching = false;
        if (evt instanceof NavigationError) {
          console.error('路由跳转失败');
        }
        this.cdr.markForCheck();
        return;
      }
      if (!(evt instanceof NavigationEnd || evt instanceof RouteConfigLoadEnd)) {
        return;
      }
      if (this.isFetching) {
        setTimeout(() => {
          this.isFetching = false;
          this.cdr.markForCheck();
        }, 600);
      }
    });
  }
}
