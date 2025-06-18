import { inject, Injectable } from '@angular/core';
import { BaseService } from '@core/base/_base.service';
import { Pagination } from '../../core/base/types/index.type';
import { ListRes, OSSPolicy } from './oss.type';
import { HttpClient } from '@angular/common/http';

@Injectable({ providedIn: 'root' })
export class OssService extends BaseService {
  getList(params: Pagination) {
    return this.post<ListRes, Pagination>('/oss/fileList', params);
  }

  uploadFile(params: OSSPolicy) {
    return this.post<string, OSSPolicy>('/oss/upload', params);
  }

  getOSSPolicy(dir: string) {
    return this.http.get<OSSPolicy>(this.API_HOST + '/oss/signature?dir=' + dir);
  }
}
