import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { SearchOutline } from '@ant-design/icons-angular/icons';
import { NzIconModule, provideNzIconsPatch } from 'ng-zorro-antd/icon';

export type ToolCategoryFilter = 'all' | 'ai' | 'data' | 'graphics';

export interface ToolCategoryOption {
  key: ToolCategoryFilter;
  label: string;
  count: number;
}

@Component({
  selector: 'app-tools-filter',
  standalone: true,
  imports: [NzIconModule],
  providers: [provideNzIconsPatch([SearchOutline])],
  template: `
    <section class="tools-toolbar" aria-label="工具筛选">
      <div class="category-tabs" role="group" aria-label="工具分类">
        @for (category of categories(); track category.key) {
          <button
            class="category-tab"
            type="button"
            [class.active]="selectedCategory() === category.key"
            [attr.aria-pressed]="selectedCategory() === category.key"
            (click)="categoryChanged.emit(category.key)"
          >
            <span>{{ category.label }}</span>
            <small>{{ category.count }}</small>
          </button>
        }
      </div>

      <label class="search-box">
        <nz-icon nzType="search" />
        <input
          type="search"
          [value]="searchTerm()"
          (input)="updateSearch($event)"
          placeholder="搜索工具或功能"
          aria-label="搜索工具"
        />
      </label>
    </section>

    @if (!hasResults()) {
      <div class="empty-state" aria-live="polite">
        <strong>没有找到匹配的工具</strong>
        <span>换一个关键词，或选择“全部”分类后再试。</span>
        <button type="button" (click)="filtersReset.emit()">清除筛选</button>
      </div>
    }
  `,
  styleUrls: ['./tools-filter.component.less'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ToolsFilterComponent {
  readonly categories = input.required<ToolCategoryOption[]>();
  readonly selectedCategory = input.required<ToolCategoryFilter>();
  readonly searchTerm = input.required<string>();
  readonly hasResults = input.required<boolean>();

  readonly categoryChanged = output<ToolCategoryFilter>();
  readonly searchChanged = output<string>();
  readonly filtersReset = output<void>();

  updateSearch(event: Event): void {
    this.searchChanged.emit((event.target as HTMLInputElement).value);
  }
}
