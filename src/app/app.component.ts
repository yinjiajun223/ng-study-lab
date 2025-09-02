import { Component, computed, effect, inject } from '@angular/core';
import { NgIf } from '@angular/common';
import { RouterOutlet } from '@angular/router';
import { SplashService } from './core/splash/splash.service';
import { SplashScreenComponent } from './core/splash/splash-screen.component';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, SplashScreenComponent, NgIf],
  template: `
    <app-splash-screen *ngIf="showSplash()" (completed)="onSplashDone()"></app-splash-screen>
    <router-outlet *ngIf="!showSplash()"></router-outlet>
  `,
  styles: [
    `
      :host {
        display: block;
        height: 100vh;
      }
      :host(.no-scroll) {
        overflow: hidden;
      }
    `,
  ],
})
export class AppComponent {
  private splash = inject(SplashService);
  showSplash = computed(() => this.splash.showing());

  constructor() {
    // 在 splash 存在时禁止滚动
    effect(() => {
      const host = (document?.querySelector('app-root') as HTMLElement) || null;
      if (!host) return;
      if (this.showSplash()) host.classList.add('no-scroll');
      else host.classList.remove('no-scroll');
    });
  }

  onSplashDone() {
    // 钩子：可在此触发埋点
  }
}
