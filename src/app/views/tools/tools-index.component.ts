import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { RouterModule } from '@angular/router';
import {
  ApiOutline,
  ClockCircleOutline,
  CodeOutline,
  FileImageOutline,
  FileMarkdownOutline,
  SafetyCertificateOutline,
} from '@ant-design/icons-angular/icons';
import { NzIconModule, provideNzIconsPatch } from 'ng-zorro-antd/icon';
import { ToolCategoryFilter, ToolCategoryOption, ToolsFilterComponent } from './tools-index/tools-filter.component';

type ToolCategory = 'ai' | 'data' | 'graphics';

interface ToolItem {
  index: string;
  route: string;
  icon: string;
  category: ToolCategory;
  eyebrow: string;
  title: string;
  name: string;
  description: string;
  keywords: string[];
}

const TOOLS: ToolItem[] = [
  {
    index: '01',
    route: '/tools/svg-generate',
    icon: 'file-image',
    category: 'graphics',
    eyebrow: 'Graphics',
    title: 'SVG Studio',
    name: 'SVG 编辑器',
    description: '上传、编辑、预览和复制 SVG 代码。',
    keywords: ['矢量图', '图标', '图片', '预览'],
  },
  {
    index: '02',
    route: '/tools/stream-response',
    icon: 'api',
    category: 'ai',
    eyebrow: 'AI Debugging',
    title: 'Stream Inspector',
    name: '流式响应分析器',
    description: '拆解 SSE 事件、合并流式文本并查看耗时与 Token。',
    keywords: ['流式数据', 'SSE', 'NDJSON', '响应', 'Token'],
  },
  {
    index: '03',
    route: '/tools/jwt-inspector',
    icon: 'safety-certificate',
    category: 'data',
    eyebrow: 'Data & Encoding',
    title: 'JWT Inspector',
    name: 'JWT 解析器',
    description: '解析 Token 声明、时间字段与过期状态。',
    keywords: ['鉴权', '认证', 'Payload', 'Header', '过期时间'],
  },
  {
    index: '04',
    route: '/tools/timestamp-converter',
    icon: 'clock-circle',
    category: 'data',
    eyebrow: 'Data & Encoding',
    title: 'Timestamp',
    name: '时间戳转换器',
    description: '转换秒、毫秒、ISO 时间与常用时区。',
    keywords: ['日期', '时间', '时区', 'Unix'],
  },
  {
    index: '05',
    route: '/tools/codec-workbench',
    icon: 'code',
    category: 'data',
    eyebrow: 'Data & Encoding',
    title: 'Codec Workbench',
    name: '编码解码工作台',
    description: '处理 Base64、URL、Unicode、Hex 与常用摘要。',
    keywords: ['编码', '解码', '哈希', '摘要'],
  },
  {
    index: '06',
    route: '/tools/markdown-preview',
    icon: 'file-markdown',
    category: 'ai',
    eyebrow: 'AI Debugging',
    title: 'Markdown Viewer',
    name: 'Markdown 实时预览',
    description: '还原转义长字符串，实时查看 Markdown 最终排版。',
    keywords: ['MD', '格式化', '源码', 'AI 输出', '富文本'],
  },
  {
    index: '07',
    route: '/tools/html-preview',
    icon: 'code',
    category: 'data',
    eyebrow: 'Data & Encoding',
    title: 'HTML Preview',
    name: 'HTML 页面预览',
    description: '粘贴代码或读取本地 HTML 文件，直接预览页面。',
    keywords: ['网页', '渲染', '源码', '文件', 'HTML'],
  },
];

const TOOL_CATEGORIES: ToolCategoryOption[] = [
  { key: 'all', label: '全部', count: TOOLS.length },
  { key: 'ai', label: 'AI 调试', count: TOOLS.filter((tool) => tool.category === 'ai').length },
  { key: 'data', label: '编码与数据', count: TOOLS.filter((tool) => tool.category === 'data').length },
  { key: 'graphics', label: '图形处理', count: TOOLS.filter((tool) => tool.category === 'graphics').length },
];

@Component({
  selector: 'app-tools-index',
  imports: [RouterModule, NzIconModule, ToolsFilterComponent],
  providers: [
    provideNzIconsPatch([
      ApiOutline,
      ClockCircleOutline,
      CodeOutline,
      FileImageOutline,
      FileMarkdownOutline,
      SafetyCertificateOutline,
    ]),
  ],
  styleUrls: ['./tools-index.component.less'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <main class="tools-page">
      <header class="page-header">
        <p class="eyebrow">Utility collection</p>
        <h1>为日常开发准备的工具。</h1>
        <p class="page-description">没有复杂配置，打开即可使用。</p>
      </header>

      <app-tools-filter
        [categories]="categories"
        [selectedCategory]="selectedCategory()"
        [searchTerm]="searchTerm()"
        [hasResults]="filteredTools().length > 0"
        (categoryChanged)="selectCategory($event)"
        (searchChanged)="updateSearch($event)"
        (filtersReset)="resetFilters()"
      />

      @if (filteredTools().length > 0) {
        <div class="tools-grid" aria-live="polite">
          @for (tool of filteredTools(); track tool.route) {
            <a [routerLink]="tool.route" class="tool-card">
              <div class="card-meta"><span>{{ tool.index }}</span><nz-icon nzType="arrow-up" /></div>
              <div class="tool-icon"><nz-icon [nzType]="tool.icon" /></div>
              <div class="card-copy">
                <p>{{ tool.eyebrow }}</p>
                <h2>{{ tool.title }}</h2>
                <span>{{ tool.description }}</span>
              </div>
            </a>
          }
        </div>
      }
    </main>
  `,
})
export class ToolsIndexComponent {
  readonly categories = TOOL_CATEGORIES;
  readonly selectedCategory = signal<ToolCategoryFilter>('all');
  readonly searchTerm = signal('');
  readonly filteredTools = computed(() => {
    const category = this.selectedCategory();
    const searchTerm = this.searchTerm().trim().toLowerCase();

    return TOOLS.filter((tool) => {
      const matchesCategory = category === 'all' || tool.category === category;
      if (!matchesCategory || !searchTerm) return matchesCategory;

      const searchableText = [tool.title, tool.name, tool.eyebrow, tool.description, ...tool.keywords].join(' ').toLowerCase();
      return searchableText.includes(searchTerm);
    });
  });

  selectCategory(category: ToolCategoryFilter): void {
    this.selectedCategory.set(category);
  }

  updateSearch(searchTerm: string): void {
    this.searchTerm.set(searchTerm);
  }

  resetFilters(): void {
    this.selectedCategory.set('all');
    this.searchTerm.set('');
  }
}
