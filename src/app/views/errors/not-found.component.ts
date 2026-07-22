import { Component } from '@angular/core';
import { FrownTwoTone } from '@ant-design/icons-angular/icons';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzIconModule, provideNzIconsPatch } from 'ng-zorro-antd/icon';
import { NzResultModule } from 'ng-zorro-antd/result';

@Component({
  template: `
    <nz-result
      class="h-full flex flex-col items-center justify-center"
      [nzIcon]="iconTemplate"
      nzTitle="您的页面找不到啦~"
      nzSubTitle="请检查您的输入或返回首页"
    >
      <div nz-result-extra>
        <button nz-button nzType="primary" (click)="back()">返回上一页</button>
      </div>
    </nz-result>
    <ng-template #iconTemplate>
      <nz-icon nzType="frown" nzTheme="twotone" nzTwotoneColor="#ff4d4f" />
    </ng-template>
  `,
  imports: [NzResultModule, NzButtonModule, NzIconModule],
  providers: [provideNzIconsPatch([FrownTwoTone])],
})
export class NotFoundComponent {
  back() {
    history.back();
  }
}
