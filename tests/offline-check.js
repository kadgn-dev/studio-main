#!/usr/bin/env node

import http from 'http';

const BASE_URL = process.env.TEST_BASE_URL || 'http://localhost:3000';

function req(path, method = 'GET', headers = {}, body) {
  return new Promise((resolve, reject) => {
    const url = new URL(BASE_URL + path);
    const options = {
      hostname: url.hostname,
      port: url.port || 80,
      path: url.pathname + url.search,
      method,
      headers: { 'Content-Type': 'application/json', ...headers },
      timeout: 8000,
    }; 
    const r = http.request(options, res => {
      let data = '';
      res.on('data', c => (data += c));
      res.on('end', () => {
        let json;
        try { json = data ? JSON.parse(data) : {}; } catch { json = {}; }
        resolve({ status: res.statusCode, headers: res.headers, body: json });
      });
    });
    r.on('error', reject);
    if (body) r.write(JSON.stringify(body));
    r.end();
  });
}

async function main() {
  const endpoints = [
    { path: '/api/bot/status' },
    { path: '/api/bot/status/cached' },
    { path: '/api/bot/status/simple' },
    { path: '/api/analytics/anomalies' },
    { path: '/api/portfolio/summary' },
    { path: '/api/ai-trading/models' },
  ];

  for (const ep of endpoints) {
    try {
      const res = await req(ep.path);
      const offline = res.status === 503 && res.body?.status === 'offline' && res.body?.message === 'Bot Offline / Not Connected';
      console.log(`${ep.path} -> ${res.status}${offline ? ' (offline fallback)' : ''}`);
    } catch (e) {
      console.log(`${ep.path} -> ERROR ${e.message}`);
    }
  }
}

main().catch(e => { console.error(e); process.exit(1); });


