import { Injectable, signal } from '@angular/core';

/**
 * SplashService 负责控制开屏动画是否展示与状态管理。
 * 规则：应用启动时一直展示，直到用户点击“进入”或手动调用 markCompleted。
 */
@Injectable({ providedIn: 'root' })
export class SplashService {
  private readonly sessionKey = 'ng-study-lab:splash-completed';
  readonly showing = signal(false); // 是否展示开屏

  constructor() {
    this.showing.set(!this.hasCompletedInSession());
  }

  markCompleted(): void {
    this.saveSessionState();
    // 延时移除展示 flag 触发淡出动画
    setTimeout(() => this.showing.set(false), 400); // 需与淡出动画时长保持一致
  }

  /** 重新显示（调试或需要再次进入着陆页） */
  reset(): void {
    this.clearSessionState();
    this.showing.set(true);
  }

  private hasCompletedInSession(): boolean {
    try {
      return sessionStorage.getItem(this.sessionKey) === 'true';
    } catch {
      return false;
    }
  }

  private saveSessionState(): void {
    try {
      sessionStorage.setItem(this.sessionKey, 'true');
    } catch {
      // 浏览器禁用存储时仍允许正常进入应用。
    }
  }

  private clearSessionState(): void {
    try {
      sessionStorage.removeItem(this.sessionKey);
    } catch {
      // 浏览器禁用存储时无需额外处理。
    }
  }
}
