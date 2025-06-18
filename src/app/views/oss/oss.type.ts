import { OResponse } from '../../core/base/types/index.type';

export interface FileItem {
  name: string;
  url: string;
}

export interface ListRes extends OResponse<FileItem> {}
