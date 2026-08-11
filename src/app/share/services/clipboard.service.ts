import { Injectable, inject } from '@angular/core';
import { NzMessageService } from 'ng-zorro-antd/message';
import { copyTextToClipboard } from '@share/utils';

export interface CopyOptions {
  /** 内容为空时的提示文案；未提供时空内容静默跳过 */
  emptyHint?: string;
}

@Injectable({ providedIn: 'root' })
export class ClipboardService {
  private readonly message = inject(NzMessageService);

  async copy(value: string, label: string, options: CopyOptions = {}): Promise<boolean> {
    if (!value) {
      if (options.emptyHint) this.message.warning(options.emptyHint);
      return false;
    }

    try {
      await copyTextToClipboard(value);
      this.message.success(`${label}已复制`);
      return true;
    } catch {
      this.message.error('复制失败，请检查浏览器权限');
      return false;
    }
  }
}
