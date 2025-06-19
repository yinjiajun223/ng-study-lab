import { Component, OnInit, ChangeDetectorRef, inject, ChangeDetectionStrategy } from '@angular/core';

@Component({
  selector: 'app-home',
  template: `
    <div class="home-container">
      <div class="hero-section">
        <div class="content">
          <h1 class="main-title">
            <span class="typewriter" [innerHTML]="displayText"></span>
          </h1>
          <div class="subtitle">
            <span class="fade-in-text" [style.opacity]="subtitleOpacity"> 一个Angular19学习实验室 </span>
          </div>
          <div class="description">
            <p class="fade-in-text delay-1" [style.opacity]="descriptionOpacity">探索最新的Angular技术栈，体验Angular开发的乐趣</p>
            <p class="fade-in-text delay-2" [style.opacity]="descriptionOpacity">包含组件开发、状态管理、路由导航等完整功能演示</p>
            <p class="fade-in-text delay-3" [style.opacity]="descriptionOpacity">Angular学习demo、个人常用工具集合</p>
          </div>
        </div>
      </div>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  styles: [
    `
      .hero-section {
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 2rem;
        position: relative;
        z-index: 1;
      }

      .content {
        text-align: center;
        max-width: 800px;
        color: #2c3e50;
      }

      .main-title {
        font-size: 3.5rem;
        font-weight: 700;
        margin-bottom: 1rem;
        line-height: 1.2;
        position: relative;
      }

      .typewriter {
        display: inline-block;
      }

      @keyframes blink {
        0%,
        50% {
          opacity: 1;
        }
        51%,
        100% {
          opacity: 0;
        }
      }

      .subtitle {
        font-size: 1.5rem;
        margin-bottom: 2rem;
      }

      .description {
        margin-bottom: 3rem;
      }

      .description p {
        font-size: 1.1rem;
        margin-bottom: 1rem;
        line-height: 1.6;
      }

      .fade-in-text {
        transition: opacity 0.8s ease-in-out;
        opacity: 0;
      }

      .fade-in-text.delay-1 {
        transition-delay: 0.5s;
      }

      .fade-in-text.delay-2 {
        transition-delay: 1s;
      }

      .fade-in-text.delay-3 {
        transition-delay: 1.5s;
      }

      @media (max-width: 768px) {
        .main-title {
          font-size: 2.5rem;
        }

        .subtitle {
          font-size: 1.2rem;
        }
      }
    `,
  ],
})
export class HomeComponent implements OnInit {
  displayText = '';
  subtitleOpacity = 0;
  descriptionOpacity = 0;

  private fullText = 'Angular Study Lab';
  private currentIndex = 0;
  private isErasing = false;
  private cdr = inject(ChangeDetectorRef);

  constructor() {}

  ngOnInit() {
    this.startTypewriterEffect();
  }

  private startTypewriterEffect() {
    const typeSpeed = 150;
    const eraseSpeed = 100;
    const pauseTime = 2000;

    const type = () => {
      if (!this.isErasing && this.currentIndex < this.fullText.length) {
        this.displayText += this.fullText.charAt(this.currentIndex);
        this.currentIndex++;
        this.cdr.markForCheck();
        setTimeout(type, typeSpeed);
      } else if (!this.isErasing && this.currentIndex === this.fullText.length) {
        this.fadeInOtherElements();
        setTimeout(() => {
          this.isErasing = true;
          type();
        }, pauseTime);
      } else if (this.isErasing && this.currentIndex > 0) {
        this.displayText = this.fullText.substring(0, this.currentIndex - 1);
        this.currentIndex--;
        this.cdr.markForCheck();
        setTimeout(type, eraseSpeed);
      } else if (this.isErasing && this.currentIndex === 0) {
        this.isErasing = false;
        setTimeout(type, typeSpeed);
      }
    };

    setTimeout(() => {
      type();
    }, 500);
  }

  private fadeInOtherElements() {
    setTimeout(() => {
      this.subtitleOpacity = 1;
      this.cdr.markForCheck();
    }, 500);

    setTimeout(() => {
      this.descriptionOpacity = 1;
      this.cdr.markForCheck();
    }, 1000);
  }
}
