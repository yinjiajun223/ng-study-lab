import { OResponse, SafeAny } from '../../core/base/types/index.type';

export class TableBox<T> {
  searchValue = '';
  pageNum = 1;
  pageSize = 10;
  pages = 0;
  records: T[] = [];
  total = 0;
  callBack: (searchValue: string) => void = () => {};

  constructor(callBack: (searchValue: string) => void) {
    this.callBack = callBack;
  }

  setValue(data: OResponse<T>, extraKeys: string[] = []): void {
    for (const key in data) {
      if (['searchValue', 'records', 'pageNum', 'pageSize', 'total', 'pages', ...extraKeys].includes(key)) {
        (this as any)[key] = data[key as keyof OResponse<T>];
      }
    }
  }

  pageNumberChange(pageNum: number): void {
    this.pageNum = pageNum;
    this.callBack(this.searchValue);
  }

  pageSizeChange(pageSize: number): void {
    this.pageSize = pageSize;
    this.callBack(this.searchValue);
  }
}
