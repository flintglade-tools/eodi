// Serves the built worker on this machine with a throwaway table in memory: node test/serve.mjs [port]
import http from 'node:http';
import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
export const db = new DatabaseSync(':memory:');
db.exec(fs.readFileSync(new URL('../schema.sql', import.meta.url), 'utf8'));
const DB = { prepare: sql => { let args = []; const o = { bind: (...a) => (args = a, o), all: async () => ({ results: db.prepare(sql).all(...args) }), run: async () => db.prepare(sql).run(...args) }; return o; } };
export async function serve(port = 0) {
  const { default: worker } = await import('../dist/worker.js');
  const s = http.createServer(async (q, r) => {
    const body = q.method === 'POST' ? await new Promise(ok => { let t = ''; q.on('data', d => (t += d)); q.on('end', () => ok(t)); }) : undefined;
    const res = await worker.fetch(new Request(`http://${q.headers.host}${q.url}`, { method: q.method, headers: q.headers, body }), { DB }, { waitUntil() {} });
    r.writeHead(res.status, Object.fromEntries(res.headers)); r.end(Buffer.from(await res.arrayBuffer()));
  });
  await new Promise(ok => s.listen(port, '127.0.0.1', ok));
  return s;
}
if (process.argv[1] === import.meta.filename) { const s = await serve(+process.argv[2] || 0); console.log('http://127.0.0.1:' + s.address().port); }
