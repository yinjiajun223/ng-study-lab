import { Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { SplashService } from './core/splash/splash.service';
import { SplashScreenComponent } from './core/splash/splash-screen.component';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, SplashScreenComponent],
  template: `
    @if (showSplash()) {
      <app-splash-screen />
    } @else {
      <router-outlet />
    }
  `,
  host: {
    '[class.no-scroll]': 'showSplash()',
  },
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
  protected readonly showSplash = inject(SplashService).showing;
}
