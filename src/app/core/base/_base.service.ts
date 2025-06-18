import { inject, Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse, HttpResponse } from '@angular/common/http';
import { API_HOST } from './config';
import { catchError, Observable, of, switchMap, throwError } from 'rxjs';
import { InOptions, IResponseBody, SafeAny } from './types/index.type';
import { ToolUtil } from '../../share/utils/tool-util';

@Injectable({ providedIn: 'root' })
export class BaseService {
  protected http = inject(HttpClient);
  private toolUtil = inject(ToolUtil);

  protected API_HOST = API_HOST;

  get<OUT, IN = SafeAny>(url: string, params?: IN, options?: InOptions): Observable<OUT> {
    return this.http
      .get<IResponseBody<OUT>>(this.API_HOST + url, {
        params: options?.allowEmpty ? (params as SafeAny) : (this.toolUtil.filterEmptyValue(params || {}) as SafeAny),
        observe: 'response',
        ...(options || {}),
      })
      .pipe(switchMap(this.successHandle), catchError(this.errorHandle));
  }

  post<OUT, IN = SafeAny>(url: string, params?: IN, options?: InOptions): Observable<OUT> {
    return this.http
      .post<IResponseBody<OUT>>(this.API_HOST + url, options?.allowEmpty ? params : (this.toolUtil.filterEmptyValue(params || {}) as SafeAny), {
        observe: 'response',
        ...(options || {}),
      })
      .pipe(switchMap(this.successHandle), catchError(this.errorHandle));
  }

  successHandle<Out>(response: HttpResponse<IResponseBody<Out>>): Observable<Out> {
    console.log('response', response);

    const { code, data, message, success } = response.body as IResponseBody<Out>;
    return success && code === 200 ? of(data) : throwError(() => new Error(message));
  }

  errorHandle(response: HttpErrorResponse): Observable<never> {
    return throwError(() => new Error((response.status && `${response.status}，服务器响应错误`) || response.statusText));
  }
}
