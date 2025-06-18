import { Injectable } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class ToolUtil {
  createLock() {
    const lock = new Map<string, boolean>();
    return {
      get: (key: string) => !!lock.get(key),
      set: (key: string, value: boolean) => lock.set(key, value),
      reverse: (key: string) => lock.set(key, !lock.get(key)),
    };
  }

  filterEmptyValue(obj: Record<string, any>): Record<string, any> {
    for (const key in obj) {
      if ([undefined, null, ''].includes(obj[key])) {
        delete obj[key];
      }
    }
    return obj;
  }
}
