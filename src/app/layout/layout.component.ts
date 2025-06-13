import { Component } from '@angular/core';
import { NzLayoutModule } from 'ng-zorro-antd/layout';
import { NzMenuModule } from 'ng-zorro-antd/menu';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzDropDownModule } from 'ng-zorro-antd/dropdown';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { ThemeService, ThemeType } from '../theme.serve';
import { NzMessageService } from 'ng-zorro-antd/message';
import { NzBreadCrumbModule } from 'ng-zorro-antd/breadcrumb';

interface MenuItem {
  key: string;
  title: string;
  icon: string;
  route?: string;
  children?: MenuItem[];
}

@Component({
  selector: 'app-layout',
  template: `
    <nz-layout>
      <nz-header class="header">
        <div class="flex justify-between items-center h-full py-0 px-[24px]">
          <div class="flex items-center gap-4">
            <button
              nz-button
              nzType="text"
              nzSize="large"
              (click)="isCollapsed = !isCollapsed"
              class="flex items-center justify-center w-[40px] h-[40px] rounded-[6px] transition-all duration-300"
            >
              <i nz-icon [nzType]="isCollapsed ? 'menu-unfold' : 'menu-fold'"></i>
            </button>
            <h1 class="m-0 text-[20px] font-[600] text-[#1890ff]">{{ isCollapsed ? 'NS' : 'NgStudyLab' }}</h1>
          </div>

          <div class="flex items-center gap-4">
            <a nz-dropdown [nzDropdownMenu]="themeMenu" nzTrigger="click">
              <button nz-button nzType="text">
                <i nz-icon nzType="bg-colors"></i>
                <span class="ml-[8px]">主题</span>
              </button>
            </a>
            <nz-dropdown-menu #themeMenu="nzDropdownMenu">
              <ul nz-menu nzSelectable class="theme-menu">
                <li
                  nz-menu-item
                  *ngFor="let theme of themeService.themeList"
                  [class.active]="themeService.currentTheme === theme.value"
                  (click)="switchTheme(theme.value)"
                >
                  {{ theme.name }}
                </li>
              </ul>
            </nz-dropdown-menu>
          </div>
        </div>
      </nz-header>

      <nz-layout>
        <!-- 顶部导航栏 -->
        <nz-sider class="sidebar" nzCollapsible [(nzCollapsed)]="isCollapsed" [nzTrigger]="null" [nzWidth]="240" [nzCollapsedWidth]="64">
          <ul nz-menu nzMode="inline" [nzInlineCollapsed]="isCollapsed" nzSelectable class="nav-menu">
            <li nz-menu-item *ngFor="let item of menuItems" (click)="selectMenu(item)" [class.ant-menu-item-selected]="selectedKey === item.key">
              <i nz-icon [nzType]="item.icon"></i>
              <span>{{ item.title }}</span>
            </li>
          </ul>
        </nz-sider>

        <nz-layout class="bg-[#f5f5f5]">
          <nz-breadcrumb>
            <nz-breadcrumb-item>Home</nz-breadcrumb-item>
            <nz-breadcrumb-item>List</nz-breadcrumb-item>
            <nz-breadcrumb-item>App</nz-breadcrumb-item>
          </nz-breadcrumb>
          <nz-content class="content">
            <div class="content-wrapper">
              <!-- 路由出口 -->
              <router-outlet></router-outlet>
            </div>
          </nz-content>
          <!-- 底部状态栏 -->
          <!-- <nz-footer class="footer">
          <div class="footer-content">
            <span>NgStudyLab ©2024 - 简约设计</span>
            <span class="version">v1.0.0</span>
          </div>
        </nz-footer> -->
        </nz-layout>
      </nz-layout>
    </nz-layout>
  `,
  styles: [
    `
      .app-layout {
        min-height: 100vh;
      }

      .header {
        background: #fff;
        padding: 0;
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
        position: relative;
        z-index: 10;
      }

      .theme-menu {
        min-width: 120px;
      }

      .theme-menu .active {
        background-color: #e6f7ff;
        color: #1890ff;
      }

      .sidebar {
        background: #fff;
        box-shadow: 2px 0 8px rgba(0, 0, 0, 0.06);
      }

      .nav-menu .ant-menu-item:hover {
        background-color: rgba(24, 144, 255, 0.08);
      }

      .content {
        margin: 0;
        padding: 24px;
        min-height: calc(100vh - 64px - 48px);
      }

      .content-wrapper {
        height: 100%;
        background: #fff;
        padding: 24px;
        border-radius: 8px;
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
      }
    `,
  ],
  imports: [CommonModule, NzLayoutModule, NzMenuModule, NzIconModule, NzButtonModule, NzBreadCrumbModule, NzDropDownModule, RouterModule],
})
export class LayoutComponent {
  isCollapsed = false;
  selectedKey = 'dashboard';

  // 导航菜单数据
  menuItems: MenuItem[] = [
    { key: 'dashboard', title: '仪表板', icon: 'dashboard', route: '/dashboard' },
    { key: 'components', title: '组件', icon: 'appstore', route: '/components' },
    { key: 'forms', title: '表单', icon: 'form', route: '/forms' },
    { key: 'charts', title: '图表', icon: 'bar-chart', route: '/charts' },
    { key: 'tables', title: '表格', icon: 'table', route: '/tables' },
    { key: 'settings', title: '设置', icon: 'setting', route: '/settings' },
  ];

  constructor(
    public themeService: ThemeService,
    private message: NzMessageService,
    private router: Router,
  ) {}

  selectMenu(item: MenuItem): void {
    this.selectedKey = item.key;
    this.router.navigate([item.route]);
  }

  switchTheme(theme: ThemeType): void {
    this.themeService
      .loadTheme(theme)
      .then(() => {
        this.message.success(`已切换到${this.getThemeName(theme)}`);
      })
      .catch(() => {
        this.message.error('主题切换失败');
      });
  }

  private getThemeName(theme: ThemeType): string {
    const themeMap = {
      [ThemeType.DEFAULT]: '默认主题',
      [ThemeType.DARK]: '暗色主题',
      [ThemeType.COMPACT]: '紧凑主题',
      [ThemeType.ALI]: '阿里主题',
    };
    return themeMap[theme] || '未知主题';
  }
}
