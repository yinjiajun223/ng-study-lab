import { Injectable } from '@angular/core';
import { BaseService } from '@core/base/_base.service';
import { Pagination } from '../../core/base/types/index.type';
import { ListRes } from './oss.type';

@Injectable({ providedIn: 'root' })
export class OssService extends BaseService {
  getList(params: Pagination) {
    return this.post<ListRes, Pagination>('/oss/fileList', params);
  }
}
