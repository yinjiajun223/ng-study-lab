import { Component, inject, OnInit } from '@angular/core';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzImageModule } from 'ng-zorro-antd/image';
import { NzUploadChangeParam, NzUploadFile, NzUploadModule } from 'ng-zorro-antd/upload';
import { OssService } from '../oss/oss.service';
import { ToolUtil } from '../../share/utils/tool-util';
import { of, Subscription, tap } from 'rxjs';
import { OSSPolicy } from '../oss/oss.type';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'y-oss-upload',
  template: ` <nz-upload
    nzType="drag"
    [(nzFileList)]="files"
    [nzMultiple]="true"
    [nzData]="getExtraData"
    [nzAction]="uploadUrl"
    [nzShowUploadList]="false"
    (nzChange)="onChange($event)"
  >
    <p class="ant-upload-drag-icon">
      <nz-icon nzType="inbox" />
    </p>
    <p class="ant-upload-text">点击或拖拽文件到此区域上传</p>
    <p class="ant-upload-hint">支持单个或批量上传。禁止上传公司数据或其他敏感文件</p>
  </nz-upload>`,
  imports: [NzUploadModule, NzIconModule],
})
export class UploadComponent {
  uploadUrl = environment.API_HOST + '/oss/upload';
  mockOSSData: OSSPolicy | null = null;
  private ossDir = 'ng';

  ossService = inject(OssService);

  files: NzUploadFile[] = [];

  getExtraData = (file: NzUploadFile) => {
    console.log('file getExtraData', file);
    return this.ossService.getOSSPolicy(this.ossDir).pipe(
      tap((res) => {
        this.mockOSSData = res;
        return res;
      }),
    );
  };

  customRequest = (item: any): Subscription => {
    return of(item).subscribe();
  };

  onChange(e: NzUploadChangeParam): void {}
}
