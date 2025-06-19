import { OResponse } from '../../core/base/types/index.type';

export interface FileItem {
  name: string;
  url: string;
}

export interface ListRes extends OResponse<FileItem> {}

export interface OSSPolicy {
  accessId: string;
  policy: string;
  signature: string;
  dir: string;
  host: string;
  expire: number;
}
