import { Component } from '@angular/core';
import { NzLayoutModule } from 'ng-zorro-antd/layout';
import { NzMenuModule } from 'ng-zorro-antd/menu';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzDropDownModule } from 'ng-zorro-antd/dropdown';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { ThemeService } from '../theme.serve';
import { NzBreadCrumbModule } from 'ng-zorro-antd/breadcrumb';
import {
  trigger,
  state,
  style,
  animate,
  transition,
  // ...
} from '@angular/animations';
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
    <nz-layout class="app-layout">
      <nz-header class="header">
        <div class="flex justify-between items-center h-full py-0">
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
            <div class="border-box">
              <nz-icon
                [@rotateAnimation]="themeState"
                (mouseenter)="themeState = 'rotated'"
                (mouseleave)="themeState = 'default'"
                [nzType]="themeService.currentTheme === 'default' ? 'sun' : 'moon'"
                nzTheme="outline"
                class="text-[20px] cursor-pointer"
                (click)="themeService.toggleTheme()"
              />
            </div>
            <div class="border-box">
              <nz-icon
                nzType="github"
                nzTheme="outline"
                [@rotateAnimation]="hoverState"
                (mouseenter)="hoverState = 'rotated'"
                (mouseleave)="hoverState = 'default'"
                class="text-[20px] cursor-pointer"
              />
            </div>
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
          <nz-breadcrumb class="!px-[24px] !py-[16px] !pb-[0]">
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

          <nz-footer>
            <div class="footer-content">
              <span>NgStudyLab ©2024 - 简约设计</span>
              <span class="version">v1.0.0</span>
            </div>
          </nz-footer>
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
  styleUrls: ['./layout.component.less'],
  imports: [CommonModule, NzLayoutModule, NzMenuModule, NzIconModule, NzButtonModule, NzBreadCrumbModule, NzDropDownModule, RouterModule],

  animations: [
    trigger('rotateAnimation', [
      state('default', style({ transform: 'rotate(0deg)' })),
      state('rotated', style({ transform: `rotate(${36000 * 50}deg)` })),
      transition('default => rotated', [animate('59s cubic-bezier(0.9, 0, 0.84, 1)')]),
    ]),
  ],
})
export class LayoutComponent {
  isCollapsed = false;
  selectedKey = 'dashboard';
  hoverState: 'default' | 'rotated' = 'default';
  themeState: 'default' | 'rotated' = 'default';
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
    private router: Router,
  ) {}

  selectMenu(item: MenuItem): void {
    this.selectedKey = item.key;
    this.router.navigate([item.route]);
  }

  goToGithub(): void {
    window.open('https://github.com/ng-study-lab', '_blank');
  }
}
