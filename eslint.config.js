// @ts-check
// 启用TypeScript检查，确保配置文件本身的类型安全

// 导入ESLint相关依赖
const eslint = require('@eslint/js'); // ESLint核心JavaScript规则
const tseslint = require('typescript-eslint'); // TypeScript专用ESLint规则
const angular = require('angular-eslint'); // Angular框架专用ESLint规则

module.exports = tseslint.config(
  // 配置忽略文件 - 这些文件不会被ESLint检查
  {
    ignores: [
      '.eslintrc.js', // 旧版ESLint配置文件
      '.prettierrc.js', // Prettier代码格式化配置文件
      'babel.config.js', // Babel转译配置文件
      'vue.config.js', // Vue配置文件（如果项目中存在）
      '/node_modules/', // 第三方依赖包目录
    ],
  },

  // TypeScript文件配置 (.ts文件)
  {
    files: ['**/*.ts'], // 匹配所有.ts文件

    // 继承预设的规则集
    extends: [
      eslint.configs.recommended, // ESLint推荐的JavaScript基础规则
      ...tseslint.configs.recommended, // TypeScript推荐规则（类型安全相关）
      ...tseslint.configs.stylistic, // TypeScript样式规则（代码风格一致性）
      ...angular.configs.tsRecommended, // Angular TypeScript推荐规则
    ],

    // 处理器：用于处理Angular组件中的内联模板
    processor: angular.processInlineTemplates,

    // 自定义规则配置
    rules: {
      // Angular指令选择器规则
      '@angular-eslint/directive-selector': [
        'error', // 违反此规则将报错
        {
          type: 'attribute', // 指令必须是属性形式 [appDirective]
          prefix: 'app', // 指令必须以"app"为前缀
          style: 'camelCase', // 使用驼峰命名法: appMyDirective
        },
      ],

      // Angular组件选择器规则
      '@angular-eslint/component-selector': [
        'error', // 违反此规则将报错
        {
          type: 'element', // 组件必须是元素形式 <app-component>
          style: 'kebab-case', // 使用短横线命名法: app-my-component
        },
      ],

      // TypeScript代码质量规则
      '@typescript-eslint/no-explicit-any': 'off', // 使用any类型
      '@typescript-eslint/no-empty-function': 'off', // 允许空函数（关闭此规则）
      '@typescript-eslint/no-unused-expressions': 'off', // 允许未使用的变量（关闭此规则）
      '@typescript-eslint/no-unused-vars': 'off', // 允许未使用的变量（关闭此规则）
      '@typescript-eslint/no-empty-object-type': 'off', // 允许空对象类型（关闭此规则）
      '@typescript-eslint/no-empty-interface': 'off', // 允许空接口（关闭此规则）
      '@angular-eslint/no-empty-lifecycle-method': 'off',
    },
  },

  // HTML模板文件配置 (.html文件)
  {
    files: ['**/*.html'], // 匹配所有.html文件

    // 继承Angular模板相关规则集
    extends: [
      ...angular.configs.templateRecommended, // Angular模板推荐规则
      ...angular.configs.templateAccessibility, // Angular模板无障碍访问规则
    ],

    // HTML模板特定规则
    rules: {
      '@angular-eslint/template/click-events-have-key-events': 'off', // 点击事件应配备键盘事件
      '@angular-eslint/template/interactive-supports-focus': 'off', // 交互元素应支持焦点
    },
  },
);
