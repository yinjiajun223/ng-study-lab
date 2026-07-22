import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-home',
  standalone: true,
  styleUrls: ['./home.component.less', './home-hero.component.less'],
  template: `
    <main class="home-page">
      <section class="hero-section">
        <div class="hero-copy">
          <p class="eyebrow"><span></span>Personal Angular Lab</p>
          <h1>Build small.<br /><em>Learn deeply.</em></h1>
          <p class="hero-description">一个用于探索 Angular、沉淀前端实践和打造日常开发工具的个人实验室。</p>
          <div class="hero-actions">
            <button class="primary-action" type="button" (click)="openTools()">
              打开工具箱
              <span aria-hidden="true">→</span>
            </button>
            <a class="secondary-action" href="https://github.com/yinjiajun223/ng-study-lab" target="_blank" rel="noopener noreferrer">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="currentColor"
                  d="M12 2a10 10 0 0 0-3.16 19.49c.5.09.68-.22.68-.48v-1.86c-2.78.6-3.37-1.18-3.37-1.18-.45-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.61.07-.61 1 .07 1.53 1.03 1.53 1.03.9 1.53 2.35 1.09 2.92.83.09-.65.35-1.09.64-1.34-2.22-.25-4.55-1.11-4.55-4.94 0-1.09.39-1.98 1.03-2.68-.1-.25-.45-1.27.1-2.64 0 0 .84-.27 2.75 1.02A9.6 9.6 0 0 1 12 6.84a9.6 9.6 0 0 1 2.5.34c1.91-1.3 2.75-1.02 2.75-1.02.55 1.37.2 2.39.1 2.64.64.7 1.03 1.59 1.03 2.68 0 3.84-2.34 4.68-4.57 4.93.36.31.68.92.68 1.85v2.75c0 .27.18.58.69.48A10 10 0 0 0 12 2Z"
                />
              </svg>
              GitHub
            </a>
          </div>
        </div>

        <div class="code-panel" aria-label="项目技术栈示例">
          <div class="panel-header">
            <div class="window-dots" aria-hidden="true"><span></span><span></span><span></span></div>
            <span>lab.config.ts</span>
            <span class="panel-status">ready</span>
          </div>
          <div class="code-content" aria-hidden="true">
            <div><span class="line-number">01</span><span class="code-keyword">const</span> lab = &#123;</div>
            <div><span class="line-number">02</span>&nbsp;&nbsp;framework: <span class="code-string">'Angular 19'</span>,</div>
            <div><span class="line-number">03</span>&nbsp;&nbsp;architecture: <span class="code-string">'Standalone'</span>,</div>
            <div><span class="line-number">04</span>&nbsp;&nbsp;changeDetection: <span class="code-string">'Zoneless'</span>,</div>
            <div><span class="line-number">05</span>&nbsp;&nbsp;status: <span class="code-value">'always learning'</span>,</div>
            <div><span class="line-number">06</span>&#125;;</div>
          </div>
          <div class="panel-footer">
            <span><i></i>Production build ready</span>
            <span>TypeScript 5.7</span>
          </div>
        </div>
      </section>
    </main>
  `,
})
export class HomeComponent {
  private readonly router = inject(Router);

  openTools(): void {
    void this.router.navigate(['/tools']);
  }
}
