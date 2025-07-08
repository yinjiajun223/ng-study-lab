export const ROUTES: MenuItem[] = [
  { title: '首页', icon: 'home', path: '/home', level: 0 },
  {
    title: '工具',
    path: '/tools',
    icon: 'tool',
    level: 1,
    children: [
      { title: 'svg生成', path: '/tools/svg-generate', level: 2 },
      { title: '颜色转换器', path: '/tools/color-translate', level: 2 },
    ],
  },
  {
    title: 'OSS',
    path: '/oss',
    icon: 'cloud-upload',
    level: 1,
    children: [
      { title: 'OSS上传', path: '/oss/upload', level: 2 },
      { title: 'OSS列表', path: '/oss/list', level: 2 },
    ],
  },
];

export interface MenuItem {
  title: string;
  icon?: string;
  path?: string;
  level?: number;
  children?: MenuItem[];
}
