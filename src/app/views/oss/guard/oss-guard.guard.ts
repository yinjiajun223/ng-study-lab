import { Component, inject } from '@angular/core';
import { CanActivateChildFn, Router } from '@angular/router';
import { NzInputModule } from 'ng-zorro-antd/input';
import { NzModalRef, NzModalService } from 'ng-zorro-antd/modal';
import { Observable } from 'rxjs';
import { FormsModule } from '@angular/forms';
import { NzMessageService } from 'ng-zorro-antd/message';
import { NzIconModule } from 'ng-zorro-antd/icon';

export const OssGuard: CanActivateChildFn = (): Observable<boolean> => {
  const modal = inject(NzModalService);
  const router = inject(Router);
  const previousUrl = router.url;
  const message = inject(NzMessageService);
  return new Observable<boolean>((observer) => {
    const modalRef = modal.create({
      nzTitle: '请输入暗号',
      nzContent: OssModalComponent,
      nzClosable: false,
      nzMaskClosable: false,
      nzOnOk: (component: OssModalComponent) => {
        const isValid = component.password === 'Yinjiajun223';
        modalRef.close({
          isValid,
          isCancel: false,
        });
        return isValid;
      },
      nzOnCancel: () => {
        // 如果previousUrl是/ 说明在授权页刷新了页面 但是有输错了或者取消了 这个时候回到首页
        if (previousUrl === '/') {
          router.navigate(['/home']);
        }
        modalRef.close({
          isValid: false,
          isCancel: true,
        });
        return false;
      },
    });

    modalRef.afterClose.subscribe((result: { isValid: boolean; isCancel?: boolean } | undefined) => {
      if (result) {
        if (!result.isValid && !result.isCancel) {
          message.error('暗号错误');
        }
        observer.next(result.isValid);
      } else {
        observer.next(false);
      }
      observer.complete();
    });
  });
};

@Component({
  selector: 'oss-modal-component',
  standalone: true,
  imports: [NzInputModule, FormsModule, NzIconModule],
  template: `
    <div class="py-4">
      <nz-input-group [nzSuffix]="suffixTemplate">
        <input
          [type]="passwordVisible ? 'text' : 'password'"
          nz-input
          placeholder="请输入暗号"
          [(ngModel)]="password"
          (keyup.enter)="verifyPassword()"
        />
      </nz-input-group>
      <ng-template #suffixTemplate>
        <nz-icon class="ant-input-password-icon" [nzType]="passwordVisible ? 'eye-invisible' : 'eye'" (click)="passwordVisible = !passwordVisible" />
      </ng-template>
    </div>
  `,
})
export class OssModalComponent {
  password = '';
  passwordVisible = false;
  private modalRef = inject(NzModalRef);

  verifyPassword(): void {
    const isValid = this.password === 'Yinjiajun223';
    this.modalRef.close({
      isValid,
    });
  }
}
