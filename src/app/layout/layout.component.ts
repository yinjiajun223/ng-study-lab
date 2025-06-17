import { Component, OnInit } from '@angular/core';
import { NzLayoutModule } from 'ng-zorro-antd/layout';
import { NzMenuModule } from 'ng-zorro-antd/menu';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzDropDownModule } from 'ng-zorro-antd/dropdown';
import { CommonModule } from '@angular/common';
import { Router, RouterModule, RouterState } from '@angular/router';
import { ThemeService } from '../core/base/theme.serve';
import { NzBreadCrumbModule } from 'ng-zorro-antd/breadcrumb';
import { trigger, state, style, animate, transition } from '@angular/animations';
import { ProcessBarComponent } from './process-bar.component';
import { NzWaterMarkModule } from 'ng-zorro-antd/water-mark';
import { MenuItem, ROUTES } from '../share/constant/routes.constant';

@Component({
  selector: 'app-layout',
  template: `
    <nz-water-mark [nzContent]="['yinjiajun', 'Ng Study Lab']" [nzGap]="[100, 100]">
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

        <app-process-bar></app-process-bar>

        <nz-layout>
          <nz-sider class="sidebar" nzCollapsible [(nzCollapsed)]="isCollapsed" [nzTrigger]="null" [nzWidth]="240" [nzCollapsedWidth]="64">
            <ul nz-menu nzMode="inline">
              <ng-container *ngTemplateOutlet="menuTpl; context: { $implicit: menuItems }"></ng-container>
              <ng-template #menuTpl let-menuItems>
                @for (menu of menuItems; track menu) {
                  @if (!menu.children) {
                    <li nz-menu-item [nzPaddingLeft]="menu.level * 24" [routerLink]="menu.path" [nzSelected]="menu.path === selectedKey">
                      @if (menu.icon) {
                        <nz-icon [nzType]="menu.icon" />
                      }
                      <span>{{ menu.title }}</span>
                    </li>
                  } @else {
                    <li
                      nz-submenu
                      [nzPaddingLeft]="menu.level * 24"
                      [nzTitle]="menu.title"
                      [nzIcon]="menu.icon"
                      [nzOpen]="selectedKey.includes(menu.path)"
                    >
                      <ul>
                        <ng-container *ngTemplateOutlet="menuTpl; context: { $implicit: menu.children }"></ng-container>
                      </ul>
                    </li>
                  }
                }
              </ng-template>
            </ul>
          </nz-sider>

          <nz-layout class="bg-[#f5f5f5]">
            <nz-breadcrumb class="!px-[24px] !py-[16px] !pb-[0]" [nzAutoGenerate]="true"> </nz-breadcrumb>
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
          </nz-layout>
        </nz-layout>
      </nz-layout>
    </nz-water-mark>
  `,
  styleUrls: ['./layout.component.less'],
  imports: [
    CommonModule,
    NzLayoutModule,
    NzMenuModule,
    NzIconModule,
    NzButtonModule,
    NzBreadCrumbModule,
    NzDropDownModule,
    RouterModule,
    ProcessBarComponent,
    NzWaterMarkModule,
  ],

  animations: [
    trigger('rotateAnimation', [
      state('default', style({ transform: 'rotate(0deg)' })),
      state('rotated', style({ transform: `rotate(${36000 * 50}deg)` })),
      transition('default => rotated', [animate('59s cubic-bezier(0.9, 0, 0.84, 1)')]),
    ]),
  ],
})
export class LayoutComponent implements OnInit {
  isCollapsed = false;
  selectedKey = 'home';
  hoverState: 'default' | 'rotated' = 'default';
  themeState: 'default' | 'rotated' = 'default';
  // 导航菜单数据
  menuItems: MenuItem[] = ROUTES;

  constructor(
    public themeService: ThemeService,
    private router: Router,
  ) {}

  ngOnInit(): void {
    // 获取路由器状态
    const routerState: RouterState = this.router.routerState;
    this.selectedKey = routerState.snapshot.url || 'home';
  }

  selectMenu(item: MenuItem): void {
    this.selectedKey = item.path || '';
    this.router.navigate([item.path]);
  }

  goToGithub(): void {
    window.open('https://github.com/ng-study-lab', '_blank');
  }
}
