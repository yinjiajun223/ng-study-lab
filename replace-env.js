// replace-env.js
const fs = require('fs');
const path = require('path');

const envFile = path.join(__dirname, 'src', 'environments', 'environment.prod.ts');
let content = fs.readFileSync(envFile, 'utf8');

// 从环境变量中获取真实值
const API_HOST = process.env.API_HOST || '';

// 替换占位符
content = content.replace(/\${API_HOST}/g, API_HOST);

fs.writeFileSync(envFile, content, 'utf8');
console.log('环境变量替换完成！');
