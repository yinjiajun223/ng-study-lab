import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzButtonModule } from 'ng-zorro-antd/button';

interface NavCard {
  title: string;
  description: string;
  icon: string;
  route: string;
  color: string;
  items?: string[];
}

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterModule, NzIconModule, NzButtonModule],
  styleUrls: ['./home.component.less'],
  template: `
    <div class="home-hub">
      <!-- Hero Section -->
      <section class="hero">
        <div class="hero-content">
          <h1 class="hero-title">
            <span class="gradient-text">Angular Study Lab</span>
          </h1>
          <p class="hero-subtitle">探索现代 Angular 19 开发 · 工具集 · 实验空间</p>
          <p class="hero-desc">一个专注于 Angular 学习与实践的个人实验室，整合常用开发工具与功能演示</p>
        </div>
      </section>

      <section class="nav-cards">
        <div class="cards-grid">
          @for (card of navCards; track card.route) {
            <div class="nav-card" [style.--card-color]="card.color" (click)="navigateTo(card.route)">
              <div class="card-icon">
                <nz-icon [nzType]="card.icon" nzTheme="outline" />
              </div>
              <div class="card-content">
                <h3 class="card-title">{{ card.title }}</h3>
                <p class="card-desc">{{ card.description }}</p>
                @if (card.items && card.items.length > 0) {
                  <div class="card-items">
                    @for (item of card.items; track item) {
                      <span class="item-tag">{{ item }}</span>
                    }
                  </div>
                }
              </div>
              <div class="card-arrow">
                <nz-icon nzType="arrow-right" />
              </div>
            </div>
          }
        </div>
      </section>

      <section class="quick-info">
        <div class="info-grid">
          <div class="info-item">
            <nz-icon nzType="rocket" nzTheme="outline" />
            <span>Angular 19 + Standalone</span>
          </div>
          <div class="info-item">
            <nz-icon nzType="thunderbolt" nzTheme="outline" />
            <span>Signals + GSAP 动画</span>
          </div>
          <div class="info-item">
            <nz-icon nzType="tool" nzTheme="outline" />
            <span>实用工具集成</span>
          </div>
          <div class="info-item">
            <nz-icon nzType="experiment" nzTheme="outline" />
            <span>持续实验更新</span>
          </div>
        </div>
      </section>
    </div>
  `,
})
export class HomeComponent {
  navCards: NavCard[] = [
    {
      title: '🛠️ 工具箱',
      description: '实用的开发工具集合，提高效率的小助手',
      icon: 'tool',
      route: '/tools',
      color: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      items: ['SVG 生成', '颜色转换', '更多工具'],
    },
    {
      title: '☁️ OSS 管理',
      description: '对象存储服务演示，文件上传与管理',
      icon: 'cloud-upload',
      route: '/oss',
      color: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
      items: ['文件上传', '列表管理', '批量操作'],
    },
    {
      title: '🧪 实验区',
      description: 'Angular 19 新特性与技术探索（敬请期待）',
      icon: 'experiment',
      route: '/home',
      color: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
      items: ['Signals', '组件演示', '性能优化'],
    },
  ];

  constructor(private router: Router) {}

  navigateTo(route: string): void {
    if (route !== '/home') {
      this.router.navigate([route]);
    }
  }

  goToGithub(): void {
    window.open('https://github.com/ng-study-lab', '_blank');
  }
}
