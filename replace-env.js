const fs = require('fs');
const path = require('path');

// 环境文件路径
const envDir = path.join(__dirname, 'src', 'environments');
const templateFile = path.join(envDir, 'environment.prod.template.ts');
const prodFile = path.join(envDir, 'environment.prod.ts');

// 确保环境目录存在
if (!fs.existsSync(envDir)) {
  fs.mkdirSync(envDir, { recursive: true });
}

// 读取模板文件内容
const templateContent = fs.readFileSync(templateFile, 'utf8');

// 从Vercel环境变量中获取实际值
const API_HOST = process.env['API_HOST'] || '';

// 替换占位符
const finalContent = templateContent.replace(/\$\{API_HOST\}/g, API_HOST);

// 创建生产环境文件
fs.writeFileSync(prodFile, finalContent, 'utf8');

console.log('✅ 生产环境文件动态创建完成！');
console.log(`📁 文件路径: ${prodFile}`);
