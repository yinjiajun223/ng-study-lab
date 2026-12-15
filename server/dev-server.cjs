const http = require('node:http');
const { spawn } = require('node:child_process');
const { handler } = require('./html-fetch.cjs');

const server = http.createServer((req, res) => {
  if (req.url === '/api/html-fetch') {
    void handler(req, res);
    return;
  }
  res.writeHead(404).end();
});
server.listen(3211, '127.0.0.1', () => {
  const cli = spawn(
    process.execPath,
    ['node_modules/@angular/cli/bin/ng.js', 'serve', '--port', '3000', '--host', '0.0.0.0', '--proxy-config', 'proxy.conf.json'],
    { stdio: 'inherit' },
  );
  cli.on('exit', (code) => {
    server.close();
    process.exitCode = code ?? 0;
  });
  const stop = () => {
    cli.kill();
    server.close();
  };
  process.on('SIGINT', stop);
  process.on('SIGTERM', stop);
});
server.on('error', (error) => {
  console.error('HTML 地址解析服务启动失败', error.message);
  process.exitCode = 1;
});
