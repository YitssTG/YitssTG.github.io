import assert from 'node:assert/strict';
import { readFile, unlink, readdir } from 'node:fs/promises';
import { join, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '../..');
const port = 43000 + Math.floor(Math.random() * 1000);
process.env.PORTFOLIO_ADMIN_PORT = String(port);
await import('./server.mjs');
const base = `http://127.0.0.1:${port}`;
const request = (path, options = {}) => fetch(base + path, { ...options, signal:AbortSignal.timeout(60000) });
let uploadedPath = '', token = '', original;

try {
  const home = await request('/');
  assert.equal(home.status,200);
  const html = await home.text();
  token = html.match(/name="portfolio-token" content="([^"]+)"/)?.[1];
  assert.ok(token);
  const headers = { 'X-Portfolio-Token':token };

  const contentResponse = await request('/api/content');
  assert.equal(contentResponse.status,200);
  original = await contentResponse.json();
  assert.equal(original.projects.length,5);
  assert.equal(original.projects.at(-1).title,'Gatibara: Time To Hunt');

  const noToken = await request('/api/content',{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify(original)});
  assert.equal(noToken.status,403);
  const badOrigin = await request('/api/content',{method:'PUT',headers:{...headers,Origin:'https://example.com','Content-Type':'application/json'},body:JSON.stringify(original)});
  assert.equal(badOrigin.status,403);

  const fakeImage = await request('/api/upload?kind=image&name=fake.png',{method:'POST',headers:{...headers,'Content-Type':'image/png'},body:Buffer.from('not a png')});
  assert.equal(fakeImage.status,400);
  const sample = await readFile(join(root,'public/media/cyber-defense.webp'));
  const imageUpload = await request('/api/upload?kind=image&name=qa-sample.webp',{method:'POST',headers:{...headers,'Content-Type':'image/webp'},body:sample});
  assert.equal(imageUpload.status,200);
  uploadedPath = (await imageUpload.json()).path;
  assert.match(uploadedPath,/^\/media\/qa-sample-webp-[a-f0-9]+\.webp$/);
  assert.equal((await request(uploadedPath)).status,200);

  const edited = structuredClone(original);
  edited.projects[0].description.es += ' QA temporal.';
  const saved = await request('/api/content',{method:'PUT',headers:{...headers,'Content-Type':'application/json'},body:JSON.stringify(edited)});
  assert.equal(saved.status,200);
  assert.match((await saved.json()).projects[0].description.es,/QA temporal/);
  const restored = await request('/api/content',{method:'PUT',headers:{...headers,'Content-Type':'application/json'},body:JSON.stringify(original)});
  assert.equal(restored.status,200);

  const preview = await request('/api/preview',{method:'POST',headers});
  assert.equal(preview.status,200);
  const events = (await preview.text()).trim().split('\n').map(JSON.parse);
  assert.ok(events.some(event => event.stage === 'check' && event.status === 'success'));
  assert.ok(events.some(event => event.stage === 'build' && event.status === 'success'));
  assert.equal(events.at(-1).status,'success');
  assert.equal((await request('/preview/')).status,200);

  const deployedFiles = await readdir(join(root,'dist'));
  assert.ok(!deployedFiles.includes('admin.js'));
  assert.ok(!deployedFiles.includes('tools'));
  console.log('Portfolio Manager QA: 10 checks passed (read, auth, origin, upload validation, upload, media GET, edit, restore, preview, public bundle isolation).');
} catch (error) {
  console.error(error);
  process.exitCode = 1;
} finally {
  if (original && token) {
    await request('/api/content',{method:'PUT',headers:{'X-Portfolio-Token':token,'Content-Type':'application/json'},body:JSON.stringify(original)}).catch(() => {});
  }
  if (uploadedPath) await unlink(join(root,'public',uploadedPath.slice(1))).catch(() => {});
  if (uploadedPath) await unlink(join(root,'dist',uploadedPath.slice(1))).catch(() => {});
  process.exit();
}
