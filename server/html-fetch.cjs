const dns = require('node:dns').promises;
const http = require('node:http');
const https = require('node:https');
const net = require('node:net');

const MAX_BYTES = 2 * 1024 * 1024;
const TIMEOUT_MS = 10000;

function isPublicIPv4(address) {
  if (net.isIP(address) !== 4) return false;
  const [a, b, c] = address.split('.').map(Number);
  return !(
    a === 0 ||
    a === 10 ||
    a === 127 ||
    a >= 224 ||
    (a === 100 && b >= 64 && b <= 127) ||
    (a === 169 && b === 254) ||
    (a === 172 && b >= 16 && b <= 31) ||
    (a === 192 && (b === 168 || (b === 0 && (c === 0 || c === 2)) || (b === 88 && c === 99))) ||
    (a === 198 && (b === 18 || b === 19 || (b === 51 && c === 100))) ||
    (a === 203 && b === 0 && c === 113)
  );
}

async function readPage(rawUrl, redirects = 0) {
  let url;
  try {
    url = new URL(rawUrl);
  } catch {
    throw new Error('请输入有效的网页地址');
  }
  if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password) throw new Error('只支持不含账号密码的 HTTP 或 HTTPS 地址');
  if (url.port && !['80', '443'].includes(url.port)) throw new Error('仅支持 80 和 443 端口');
  const host = url.hostname;
  let addresses;
  try {
    addresses = net.isIP(host) ? [host] : await dns.resolve4(host);
  } catch {
    throw new Error('无法解析网页地址');
  }
  if (!addresses.length || addresses.some((address) => !isPublicIPv4(address))) throw new Error('无法访问内网、保留地址或不支持的网络地址');

  const result = await new Promise((resolve, reject) => {
    const transport = url.protocol === 'https:' ? https : http;
    const req = transport.get(
      url,
      {
        headers: { Accept: 'text/html,application/xhtml+xml,text/plain;q=0.9' },
        family: 4,
        autoSelectFamily: false,
        lookup: (_hostname, _options, callback) => callback(null, addresses[0], 4),
        timeout: TIMEOUT_MS,
      },
      (response) => {
        if (response.statusCode >= 300 && response.statusCode < 400 && response.headers.location) {
          response.resume();
          try {
            resolve({ redirect: new URL(response.headers.location, url).href });
          } catch {
            reject(new Error('目标网站返回了无效的重定向地址'));
          }
          return;
        }
        if (response.statusCode < 200 || response.statusCode >= 300) {
          response.resume();
          reject(new Error('目标网站返回 HTTP ' + response.statusCode));
          return;
        }
        const contentType = response.headers['content-type'] || '';
        if (contentType && !/^(text\/|application\/(?:xhtml\+xml|xml))/i.test(contentType)) {
          response.resume();
          reject(new Error('目标地址返回的不是文本或 HTML'));
          return;
        }
        let size = 0;
        const chunks = [];
        response.on('data', (chunk) => {
          size += chunk.length;
          if (size > MAX_BYTES) {
            response.destroy();
            reject(new Error('网页内容超过 2 MB'));
            return;
          }
          chunks.push(chunk);
        });
        response.on('end', () => resolve({ html: Buffer.concat(chunks).toString('utf8'), url: url.href }));
        response.on('error', () => reject(new Error('读取网页内容失败')));
      },
    );
    req.on('timeout', () => req.destroy(new Error('读取网页超时')));
    req.on('error', () => reject(new Error('无法连接目标网站或连接超时')));
  });
  if (result.redirect) {
    if (redirects >= 3) throw new Error('网页重定向次数过多');
    return readPage(result.redirect, redirects + 1);
  }
  return result;
}

async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  if (req.method !== 'POST') {
    res.statusCode = 405;
    res.end(JSON.stringify({ error: '请求方式不支持' }));
    return;
  }
  if (!/^application\/json(?:;|$)/i.test(req.headers['content-type'] || '')) {
    res.statusCode = 415;
    res.end(JSON.stringify({ error: '请求格式不支持' }));
    return;
  }
  try {
    let body = req.body;
    if (!body) {
      const chunks = [];
      let size = 0;
      for await (const chunk of req) {
        size += chunk.length;
        if (size > 16384) throw new Error('地址过长');
        chunks.push(chunk);
      }
      body = JSON.parse(Buffer.concat(chunks).toString('utf8'));
    }
    if (typeof body.url !== 'string' || body.url.length > 8192) throw new Error('请输入有效的网页地址');
    const result = await readPage(body.url);
    res.end(JSON.stringify(result));
  } catch (error) {
    res.statusCode = 400;
    res.end(JSON.stringify({ error: error instanceof Error ? error.message : '读取失败' }));
  }
}

module.exports = { handler, isPublicIPv4, readPage };
