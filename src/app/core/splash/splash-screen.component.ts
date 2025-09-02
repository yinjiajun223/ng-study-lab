import {
  Component,
  EventEmitter,
  Output,
  ChangeDetectionStrategy,
  ElementRef,
  inject,
  signal,
  Input,
  AfterViewInit,
  OnChanges,
  SimpleChanges,
} from '@angular/core';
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
          <span class="gradient-text gradient-text--hero">{{ heroTitle }}</span>
        </h1>
        <button class="enter-btn" type="button" (click)="finish()" aria-label="进入应用">进入</button>
      </section>
    </div>
  `,
  styleUrls: ['./splash-screen.component.less'],
})
export class SplashScreenComponent implements AfterViewInit, OnChanges {
  @Output() completed = new EventEmitter<void>();
  @Input() loaderLines: string[] = ['Angular,', 'Study', '&Tools'];
  @Input() heroTitle = 'Welcome to Angular Study Lab';
  /** 自定义渐变颜色数组 (会首尾相接) */
  @Input() gradientColors: string[] | null = null;

  slices = Array.from({ length: 3 });
  private host = inject(ElementRef<HTMLElement>);
  private service = inject(SplashService);
  fading = signal(false);
  loaderDone = signal(false);

  constructor() {}

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['gradientColors']) this.applyGradient();
  }

  ngAfterViewInit(): void {
    this.applyGradient();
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

  private applyGradient() {
    if (this.gradientColors && this.gradientColors.length) {
      const list = [...this.gradientColors];
      // 若首尾不同, 追加首色便于平滑循环
      if (list[0] !== list[list.length - 1]) list.push(list[0]);
      const gradient = `linear-gradient(90deg, ${list.join(',')})`;
      (this.host.nativeElement as HTMLElement).style.setProperty('--app-splash-gradient', gradient);
    }
  }
}
