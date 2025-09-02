import { Injectable, signal } from '@angular/core';

/**
 * SplashService 负责控制开屏动画是否展示与状态管理。
 * 规则：应用启动时一直展示，直到用户点击“进入”或手动调用 markCompleted。
 */
@Injectable({ providedIn: 'root' })
export class SplashService {
  readonly showing = signal(false); // 是否展示开屏
  readonly completed = signal(false); // 动画是否已经完成（用于外层可等待）

  constructor() {
    this.showing.set(true);
  }

  markCompleted() {
    this.completed.set(true);

    // 延时移除展示 flag 触发淡出动画
    setTimeout(() => this.showing.set(false), 400); // 需与淡出动画时长保持一致
  }

  /** 重新显示（调试或需要再次进入着陆页） */
  reset() {
    this.completed.set(false);
    this.showing.set(true);
  }
}
