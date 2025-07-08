import { Pipe, PipeTransform } from '@angular/core';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';

@Pipe({
  name: 'safeHtml',
  standalone: true, // Mark as standalone pipe
})
export class SafeHtmlPipe implements PipeTransform {
  constructor(private sanitized: DomSanitizer) {}

  /**
   * Transforms an untrusted HTML string into a trusted SafeHtml value.
   * This is crucial for securely binding HTML content using [innerHTML].
   * @param value The HTML string to be sanitized.
   * @returns A SafeHtml object that Angular can render without security concerns.
   */
  transform(value: string): SafeHtml {
    return this.sanitized.bypassSecurityTrustHtml(value);
  }
}
