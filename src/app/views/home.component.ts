import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { NzIconModule } from 'ng-zorro-antd/icon';

@Component({
  selector: 'app-home-hero',
  standalone: true,
  imports: [RouterLink, NzIconModule],
  styleUrls: ['./home-hero.component.less'],
  template: `
    <section class="hero-section">
      <div class="hero-copy">
        <p class="eyebrow"><span></span>Personal Angular Lab</p>
        <h1>Build small.<br /><em>Learn deeply.</em></h1>
        <p class="hero-description">一个用于探索 Angular、沉淀前端实践和打造日常开发工具的个人实验室。</p>
        <div class="hero-actions">
          <a class="primary-action" routerLink="/tools">
            打开工具箱
            <nz-icon nzType="arrow-right" />
          </a>
          <a class="secondary-action" href="https://github.com/yinjiajun223" target="_blank" rel="noopener noreferrer">
            <nz-icon nzType="github" />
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
  `,
})
class HomeHeroComponent {}

@Component({
  selector: 'app-home-workspace',
  standalone: true,
  imports: [RouterLink, NzIconModule],
  styleUrls: ['./home-workspace.component.less'],
  template: `
    <section class="workspace-section">
      <div class="section-heading">
        <div>
          <p class="section-label">Workspace</p>
          <h2>这里有什么</h2>
        </div>
        <p>保持工具简单，让每一次练习都有结果。</p>
      </div>

      <div class="bento-grid">
        <a class="feature-card tools-card" routerLink="/tools">
          <div class="feature-topline"><span>01 / Tools</span><nz-icon nzType="arrow-up" class="diagonal-arrow" /></div>
          <div class="feature-icon"><nz-icon nzType="tool" /></div>
          <div class="feature-copy">
            <h3>日常开发工具</h3>
            <p>分析 AI 流式响应、合并 SSE 文本，以及编辑与预览 SVG。</p>
            <div class="feature-tags"><span>SSE</span><span>SVG</span><span>Debug</span></div>
          </div>
        </a>

        <article class="feature-card experiment-card">
          <div class="feature-topline"><span>02 / Experiments</span><span class="coming-soon">In progress</span></div>
          <div class="experiment-visual" aria-hidden="true">
            <span class="orbit orbit-one"></span><span class="orbit orbit-two"></span><span class="orbit-core">ng</span>
          </div>
          <div class="feature-copy">
            <h3>Angular 实验区</h3>
            <p>Signals、组件模式、动画和性能实践。</p>
          </div>
        </article>
      </div>
    </section>

    <section class="stack-strip" aria-label="项目能力">
      <div><span>01</span><strong>Standalone</strong><small>模块更轻，边界更清晰</small></div>
      <div><span>02</span><strong>Signals</strong><small>现代响应式状态管理</small></div>
      <div><span>03</span><strong>Zoneless</strong><small>更明确的变更检测</small></div>
      <div><span>04</span><strong>Tooling</strong><small>面向真实场景的小工具</small></div>
    </section>
  `,
})
class HomeWorkspaceComponent {}

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [HomeHeroComponent, HomeWorkspaceComponent],
  styleUrls: ['./home.component.less'],
  template: `
    <main class="home-page">
      <app-home-hero />
      <app-home-workspace />
    </main>
  `,
})
export class HomeComponent {}
