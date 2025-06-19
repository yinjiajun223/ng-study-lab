import { Component, OnInit } from '@angular/core';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzImageModule } from 'ng-zorro-antd/image';
import { NzUploadChangeParam, NzUploadFile, NzUploadModule } from 'ng-zorro-antd/upload';
import { UploadComponent } from '../components/oss-upload.component';

@Component({
  template: `<y-oss-upload></y-oss-upload>`,
  imports: [UploadComponent],
})
export class OssUploadComponent {}
