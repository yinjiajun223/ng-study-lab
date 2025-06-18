export interface InOptions {
  allowEmpty: boolean; // 是否允许空值
}

export interface OResponse<T> {
  pageNum: number;
  pageSize: number;
  total: number;
  records: T[];
  pages: number;
}

export interface IResponseBody<T> {
  code: number;
  data: T;
  message: string;
  success: boolean;
}

export interface Pagination {
  pageNum: number;
  pageSize: number;
}

export type SafeAny = never;
