import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { ThemeService, ThemeType } from './theme.serve';
import { NzMessageService } from 'ng-zorro-antd/message';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet],
  template: `<router-outlet></router-outlet>`,
  styles: [
    `
      :host {
        display: block;
        height: 100vh;
      }
    `,
  ],
})
export class AppComponent {
  constructor(
    public themeService: ThemeService,
    private message: NzMessageService,
  ) {
    // 初始化默认主题
    // this.themeService.loadTheme(ThemeType.DEFAULT, true);
  }

  loadTheme(theme: ThemeType, firstLoad: boolean) {
    this.themeService
      .loadTheme(theme, firstLoad)
      .then(() => {
        this.message.success('切换主题成功');
      })
      .catch(() => {
        this.message.error('切换主题失败');
      });
  }
}
