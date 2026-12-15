'use strict';

const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

const publicDir = path.join(__dirname, '..', 'public');

function sendJson(res, statusCode, payload) {
  res.writeHead(statusCode, {
    'content-type': 'application/json; charset=utf-8',
    'cache-control': 'no-store'
  });
  res.end(JSON.stringify(payload));
}

function sendStatic(res, filename, contentType) {
  const fullPath = path.join(publicDir, filename);
  fs.readFile(fullPath, (error, content) => {
    if (error) {
      sendJson(res, 500, { error: 'Unable to load application asset' });
      return;
    }
    res.writeHead(200, {
      'content-type': contentType,
      'cache-control': 'no-cache'
    });
    res.end(content);
  });
}

function createAppServer(options = {}) {
  const logger = typeof options.logger === 'function' ? options.logger : (line) => console.log(line);

  return http.createServer((req, res) => {
    const startedAt = process.hrtime.bigint();
    const requestUrl = new URL(req.url || '/', 'http://localhost');
    let statusCode = 200;

    const finish = (code) => {
      statusCode = code;
      const durationMs = Number(process.hrtime.bigint() - startedAt) / 1e6;
      logger(JSON.stringify({
        timestamp: new Date().toISOString(),
        level: code >= 500 ? 'error' : 'info',
        method: req.method,
        path: requestUrl.pathname,
        status: code,
        durationMs: Number(durationMs.toFixed(2))
      }));
    };

    res.on('finish', () => finish(res.statusCode || statusCode));

    if (req.method === 'GET' && requestUrl.pathname === '/health') {
      sendJson(res, 200, {
        status: 'ok',
        service: 'codomax-devops-monitor',
        environment: process.env.NODE_ENV || 'development',
        uptimeSeconds: Math.floor(process.uptime()),
        timestamp: new Date().toISOString()
      });
      return;
    }

    if (req.method === 'GET' && requestUrl.pathname === '/api/info') {
      sendJson(res, 200, {
        name: 'Codomax DevOps Monitor',
        version: '1.0.0',
        runtime: `Node.js ${process.versions.node}`,
        environment: process.env.NODE_ENV || 'development',
        pipeline: ['GitHub', 'Build', 'Test', 'Docker', 'Deploy', 'Monitor']
      });
      return;
    }

    if (req.method === 'GET' && requestUrl.pathname === '/') {
      sendStatic(res, 'index.html', 'text/html; charset=utf-8');
      return;
    }

    if (req.method === 'GET' && requestUrl.pathname === '/styles.css') {
      sendStatic(res, 'styles.css', 'text/css; charset=utf-8');
      return;
    }

    if (req.method === 'GET' && requestUrl.pathname === '/app.js') {
      sendStatic(res, 'app.js', 'text/javascript; charset=utf-8');
      return;
    }

    sendJson(res, 404, { error: 'Not found', path: requestUrl.pathname });
  });
}

module.exports = { createAppServer };
