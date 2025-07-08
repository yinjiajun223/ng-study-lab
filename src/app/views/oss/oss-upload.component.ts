import { Component } from '@angular/core';
import { UploadComponent } from '../components/oss-upload.component';

@Component({
  template: `<y-oss-upload></y-oss-upload>`,
  imports: [UploadComponent],
})
export class OssUploadComponent {}
