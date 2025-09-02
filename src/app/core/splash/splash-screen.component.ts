import { Component, EventEmitter, Output, ChangeDetectionStrategy, ElementRef, inject, effect, signal, Input, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SplashService } from './splash.service';

@Component({
  selector: 'app-splash-screen',
  standalone: true,
  imports: [CommonModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="intro-root" [class.fade-out]="fading()" role="dialog" aria-label="启动动画" aria-live="polite">
      <section class="loader" [class.loader--hidden]="loaderDone()">
        <span class="loader__text" *ngFor="let line of loaderLines">
          <span>{{ line }}</span>
        </span>
        <div class="loader__slice" *ngFor="let s of slices; let i = index"></div>
      </section>
      <section class="hero" [class.hero--visible]="loaderDone()" *ngIf="!fading()">
        <h1 class="hero__title">
          <span>{{ heroTitle }}</span>
        </h1>
        <button class="enter-btn" type="button" (click)="finish()" aria-label="进入应用">进入</button>
      </section>
    </div>
  `,
  styles: [
    `
      :host {
        position: fixed;
        inset: 0;
        z-index: 9999;
        font-family: 'Poppins', system-ui, sans-serif;
        --c-darkest: #1d1d1d;
        --c-lightest: #ffffff;
      }
      .intro-root {
        position: absolute;
        inset: 0;
        background: var(--c-lightest);
        overflow: hidden;
      }
      .intro-root.fade-out {
        animation: fadeOut 0.55s ease forwards;
      }
      .loader {
        position: absolute;
        inset: 0;
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 0.8rem;
        font-size: 2.8rem;
        z-index: 20;
      }
      .loader__text {
        position: relative;
        overflow: hidden;
        color: var(--c-lightest);
        padding: 1rem 0;
        line-height: 1;
        z-index: 2;
      }
      .loader__text:not(:first-of-type) {
        // padding-left: 0.8rem;
      }
      .loader__text span {
        display: inline-block;
        opacity: 0;
        visibility: hidden;
        transform: translateY(150%);
      }
      .loader--hidden {
        pointer-events: none;
      }
      .loader__slice {
        position: absolute;
        top: 0;
        left: 0;
        width: calc(33.33vw + 0.1rem);
        height: 100vh;
        background: var(--c-darkest);
        z-index: 0;
      }
      .loader__slice:nth-of-type(2) {
        left: 33.33vw;
      }
      .loader__slice:nth-of-type(3) {
        left: 66.66vw;
      }
      .hero {
        position: absolute;
        inset: 0;
        display: flex;
        flex-direction: column;
        justify-content: center;
        align-items: center;
        text-align: center;
        background: var(--c-lightest);
        padding: 5%;
        opacity: 0;
      }
      .hero--visible {
        opacity: 1;
        transition: opacity 0.6s ease 0.1s;
      }
      .hero__title {
        font-size: 5.2rem;
        overflow: hidden;
        margin: 0;
        font-weight: 500;
        color: var(--c-darkest);
      }
      .hero__title span {
        display: inline-block;
      }
      .enter-btn {
        margin-top: 2.2rem;
        background: var(--c-darkest);
        color: var(--c-lightest);
        border: none;
        padding: 0.95rem 2.6rem;
        border-radius: 48px;
        font-size: 0.7rem;
        letter-spacing: 0.32em;
        text-transform: uppercase;
        font-weight: 600;
        cursor: pointer;
        position: relative;
        overflow: hidden;
        transition: 0.45s ease;
      }
      .enter-btn::after {
        content: '';
        position: absolute;
        inset: 0;
        background: linear-gradient(120deg, rgba(255, 255, 255, 0.6), rgba(255, 255, 255, 0) 55%);
        transform: translateX(-120%);
        transition: 1s cubic-bezier(0.19, 0.7, 0.3, 1);
      }
      .enter-btn:hover {
        transform: translateY(-4px);
      }
      .enter-btn:hover::after {
        transform: translateX(0);
      }
      @keyframes fadeOut {
        to {
          opacity: 0;
        }
      }

      @media (max-width: 640px) {
        .hero__title {
          font-size: 3.6rem;
        }
        .loader {
          font-size: 2.2rem;
        }
      }
    `,
  ],
})
export class SplashScreenComponent implements AfterViewInit {
  @Output() completed = new EventEmitter<void>();
  @Input() loaderLines: string[] = ['Angular,', 'Study', '&Tools'];
  @Input() heroTitle = 'Welcome to Angular Study Lab';

  slices = Array.from({ length: 3 });
  private host = inject(ElementRef<HTMLElement>);
  private service = inject(SplashService);
  fading = signal(false);
  loaderDone = signal(false);

  constructor() {}

  ngAfterViewInit(): void {
    this.runIntro();
  }

  finish() {
    if (this.fading()) return;
    this.fading.set(true);
    this.service.markCompleted();
    setTimeout(() => this.completed.emit(), 380);
  }

  private async runIntro() {
    // 动态引入 gsap (可减小首屏主包)；如需预打包可直接 import { gsap } from 'gsap'
    const { gsap } = await import('gsap');
    const tl = gsap.timeline();
    const root = this.host.nativeElement as HTMLElement;

    const textSel = () => root.querySelectorAll('.loader__text span');
    textSel().forEach((el) => {
      const h = el as HTMLElement;
      h.style.opacity = '1';
      h.style.visibility = 'visible';
      h.style.transform = 'translateY(0)';
    });
    const sliceSel = () => root.querySelectorAll('.loader__slice');
    tl.to(textSel(), { autoAlpha: 1 });
    tl.from(textSel(), { yPercent: 150, stagger: 0.125, duration: 0.325, ease: 'Power3.inOut' });
    tl.to(textSel(), { yPercent: 150, stagger: 0.125, duration: 0.325, ease: 'Power3.inOut' }, '+=0.9');
    tl.to(sliceSel(), { yPercent: 100, stagger: 0.125, duration: 0.6, ease: 'Power3.inOut' }, '<0.125');
    tl.call(() => this.loaderDone.set(true));
    tl.from(root.querySelectorAll('.hero__title span'), { yPercent: -100, duration: 0.6, ease: 'Power3.inOut' }, '<0.45');
  }
}
