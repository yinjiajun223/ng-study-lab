import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzLayoutModule } from 'ng-zorro-antd/layout';
import { NzMenuModule } from 'ng-zorro-antd/menu';
import { ThemeService, ThemeType } from './theme.serve';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzDropDownModule } from 'ng-zorro-antd/dropdown';
import { CommonModule } from '@angular/common';
import { NzMessageService } from 'ng-zorro-antd/message';

@Component({
  selector: 'app-root',
  imports: [CommonModule, NzIconModule, NzDropDownModule, NzLayoutModule, NzMenuModule, RouterOutlet, NzButtonModule],
  templateUrl: './app.component.html',
  styleUrl: './app.component.less',
})
export class AppComponent {
  isCollapsed = false;

  constructor(
    public themeService: ThemeService,
    private message: NzMessageService,
  ) {
    // 初始化默认主题
    this.themeService.loadTheme(ThemeType.DEFAULT, true);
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
