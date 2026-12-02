import { createServer } from 'node:http';
import { readFile, writeFile, mkdir, copyFile, rename, stat } from 'node:fs/promises';
import { createReadStream } from 'node:fs';
import { resolve, dirname, extname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { randomBytes } from 'node:crypto';
import { spawn } from 'node:child_process';

const adminDir = dirname(fileURLToPath(import.meta.url));
const root = resolve(adminDir, '../..');
const contentPath = join(root, 'src/data/portfolio.json');
const mediaDir = join(root, 'public/media');
const distDir = join(root, 'dist');
const backupDir = join(root, '.local-backups');
const port = Number(process.env.PORTFOLIO_ADMIN_PORT || 4177);
const token = randomBytes(24).toString('hex');
const expectedRemote = 'https://github.com/yitsstg/yitsstg.github.io.git';

const mime = { '.html':'text/html; charset=utf-8', '.css':'text/css; charset=utf-8', '.js':'text/javascript; charset=utf-8', '.svg':'image/svg+xml', '.webp':'image/webp', '.png':'image/png', '.jpg':'image/jpeg', '.jpeg':'image/jpeg', '.mp3':'audio/mpeg', '.wav':'audio/wav', '.ogg':'audio/ogg', '.mp4':'video/mp4', '.webm':'video/webm', '.pdf':'application/pdf', '.json':'application/json' };
const uploadTypes = {
  image: { 'image/webp':'.webp', 'image/png':'.png', 'image/jpeg':'.jpg' },
  audio: { 'audio/mpeg':'.mp3', 'audio/mp3':'.mp3', 'audio/wav':'.wav', 'audio/x-wav':'.wav', 'audio/ogg':'.ogg', 'application/ogg':'.ogg' },
  video: { 'video/mp4':'.mp4', 'video/webm':'.webm' },
  cv: { 'application/pdf':'.pdf' }
};
const limits = { image: 25 * 1024 * 1024, audio: 50 * 1024 * 1024, video: 250 * 1024 * 1024, cv: 20 * 1024 * 1024 };

function json(res, code, body) { res.writeHead(code, { 'Content-Type':'application/json; charset=utf-8', 'Cache-Control':'no-store' }); res.end(JSON.stringify(body)); }
function readBody(req, max) { return new Promise((resolveBody, reject) => { const parts = []; let size = 0; req.on('data', chunk => { size += chunk.length; if (size > max) { reject(new Error('El archivo o la solicitud es demasiado grande')); req.destroy(); } else parts.push(chunk); }); req.on('end', () => resolveBody(Buffer.concat(parts))); req.on('error', reject); }); }
function cleanText(value, max = 5000) { return typeof value === 'string' ? value.trim().slice(0, max) : ''; }
function cleanMedia(value) { const text = cleanText(value, 400); return /^\/media\/[a-zA-Z0-9][a-zA-Z0-9._-]*$/.test(text) ? text : ''; }
function cleanList(value) { return Array.isArray(value) ? value.slice(0, 80).map(cleanMedia).filter(Boolean) : []; }
function cleanUrl(value) { const text = cleanText(value, 500); try { const url = new URL(text); return ['https:', 'http:'].includes(url.protocol) ? url.toString() : ''; } catch { return ''; } }
function youtubeEmbed(value) {
  try {
    const url = new URL(value);
    let id = '';
    if (['youtube.com','www.youtube.com','m.youtube.com','www.youtube-nocookie.com'].includes(url.hostname)) id = url.searchParams.get('v') || url.pathname.split('/').filter(Boolean).at(-1) || '';
    else if (url.hostname === 'youtu.be') id = url.pathname.slice(1);
    return /^[a-zA-Z0-9_-]{11}$/.test(id) ? `https://www.youtube-nocookie.com/embed/${id}` : '';
  } catch { return ''; }
}
function matchesSignature(data, type) {
  if (type === 'image/webp') return data.toString('ascii',0,4) === 'RIFF' && data.toString('ascii',8,12) === 'WEBP';
  if (type === 'image/png') return data.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10]));
  if (type === 'image/jpeg') return data[0] === 255 && data[1] === 216 && data[2] === 255;
  if (type === 'audio/mpeg' || type === 'audio/mp3') return data.toString('ascii',0,3) === 'ID3' || (data[0] === 255 && (data[1] & 224) === 224);
  if (type === 'audio/wav' || type === 'audio/x-wav') return data.toString('ascii',0,4) === 'RIFF' && data.toString('ascii',8,12) === 'WAVE';
  if (type === 'audio/ogg' || type === 'application/ogg') return data.toString('ascii',0,4) === 'OggS';
  if (type === 'video/mp4') return data.toString('ascii',4,8) === 'ftyp';
  if (type === 'video/webm') return data.subarray(0,4).equals(Buffer.from([26,69,223,163]));
  if (type === 'application/pdf') return data.toString('ascii',0,5) === '%PDF-';
  return false;
}
function localized(value) { return { en: cleanText(value?.en), es: cleanText(value?.es) }; }
function validateContent(input) {
  if (!input || typeof input !== 'object' || !Array.isArray(input.projects)) throw new Error('Datos del portafolio no válidos');
  const ids = new Set();
  const projects = input.projects.slice(0, 50).map((item, index) => {
    const title = cleanText(item?.title, 120);
    if (!title) throw new Error(`Project ${index + 1} necesita un título`);
    const rawId = cleanText(item?.id, 80).toLowerCase();
    const id = /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(rawId) ? rawId : `project-${index + 1}`;
    if (ids.has(id)) throw new Error(`Identificador de proyecto duplicado: ${id}`);
    ids.add(id);
    return { id, title, subtitle:localized(item?.subtitle), description:localized(item?.description), cover:cleanMedia(item?.cover), gallery:cleanList(item?.gallery), videos:cleanList(item?.videos), youtube:Array.isArray(item?.youtube) ? item.youtube.slice(0, 30).map(youtubeEmbed).filter(Boolean) : [], audio:cleanList(item?.audio), url:cleanUrl(item?.url) };
  });
  const links = input.profile?.links || {};
  const email = cleanText(links.email, 200);
  return {
    profile: { name:cleanText(input.profile?.name, 120), brand:cleanText(input.profile?.brand, 120), title:cleanText(input.profile?.title, 150), bio:localized(input.profile?.bio), photo:cleanMedia(input.profile?.photo), cv:cleanMedia(input.profile?.cv), heroImages:cleanList(input.profile?.heroImages), links:{ github:cleanUrl(links.github), linkedin:cleanUrl(links.linkedin), itch:cleanUrl(links.itch), email:/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? email : '', website:cleanUrl(links.website) } },
    projects,
    music:{ description:localized(input.music?.description), tracks:Array.isArray(input.music?.tracks) ? input.music.tracks.slice(0, 50).map(track => ({ title:cleanText(track?.title, 120), file:cleanMedia(track?.file) })).filter(track => track.title && track.file) : [] }
  };
}
async function saveContent(input) {
  const clean = validateContent(input);
  await mkdir(backupDir, { recursive:true });
  await copyFile(contentPath, join(backupDir, `portfolio-${Date.now()}.json`));
  const temp = `${contentPath}.tmp`;
  await writeFile(temp, `${JSON.stringify(clean, null, 2)}\n`, 'utf8');
  await rename(temp, contentPath);
  return clean;
}
function command(bin, args, onLine) {
  return new Promise((resolveCommand, reject) => {
    const npmOnWindows = process.platform === 'win32' && bin === 'npm';
    const executable = npmOnWindows ? process.execPath : bin;
    const commandArgs = npmOnWindows ? [process.env.npm_execpath || join(dirname(process.execPath),'node_modules/npm/bin/npm-cli.js'),...args] : args;
    const child = spawn(executable, commandArgs, { cwd:root, windowsHide:true, env:{ ...process.env, FORCE_COLOR:'0' } });
    let output = '';
    const receive = chunk => { const text = chunk.toString(); output += text; for (const line of text.split(/\r?\n/)) if (line.trim()) onLine(line.slice(0, 500)); };
    child.stdout.on('data', receive); child.stderr.on('data', receive);
    child.on('error', reject); child.on('close', code => code === 0 ? resolveCommand(output.trim()) : reject(new Error(`${bin} ${args.join(' ')} failed (${code})`)));
  });
}
function githubCredential() {
  return new Promise((resolveCredential,reject) => {
    const child = spawn('git',['credential','fill'],{cwd:root,windowsHide:true,env:{...process.env,GCM_INTERACTIVE:'Never',GIT_TERMINAL_PROMPT:'0'}});
    let output = '';
    child.stdout.on('data',chunk => { output += chunk.toString(); if (output.length > 20000) child.kill(); });
    child.stderr.on('data',() => {});
    child.on('error',reject);
    child.on('close',code => {
      const credential = output.match(/^password=(.*)$/m)?.[1];
      if (code !== 0 || !credential) reject(new Error('GitHub authentication is unavailable in Git Credential Manager'));
      else resolveCredential(credential);
    });
    child.stdin.end('protocol=https\nhost=github.com\n\n');
  });
}
const githubBase = 'https://api.github.com/repos/YitssTG/YitssTG.github.io';
function githubHeaders(credential) { return { Accept:'application/vnd.github+json', Authorization:`Bearer ${credential}`, 'X-GitHub-Api-Version':'2026-03-10', 'User-Agent':'IsmaelPortfolioManager' }; }
async function dispatchAndWait(send, sha) {
  const credential = await githubCredential();
  send('github-pages','running','Iniciando el despliegue de GitHub Actions');
  const dispatchedAt = Date.now();
  const dispatched = await fetch(`${githubBase}/actions/workflows/deploy.yml/dispatches`,{method:'POST',headers:{...githubHeaders(credential),'Content-Type':'application/json'},body:JSON.stringify({ref:'main'}),signal:AbortSignal.timeout(20000)});
  if (!dispatched.ok) throw new Error(`GitHub Actions dispatch failed (HTTP ${dispatched.status})`);
  let lastState = '';
  for (let attempt = 0; attempt < 60; attempt++) {
    await new Promise(resolveWait => setTimeout(resolveWait,5000));
    const response = await fetch(`${githubBase}/actions/workflows/deploy.yml/runs?per_page=10`,{headers:githubHeaders(credential),signal:AbortSignal.timeout(20000)});
    if (!response.ok) throw new Error(`No se pudo leer el estado de GitHub Actions (HTTP ${response.status})`);
    const data = await response.json();
    const run = data.workflow_runs?.find(item => item.head_sha === sha && item.event === 'workflow_dispatch' && Date.parse(item.created_at) >= dispatchedAt - 5000);
    if (!run) continue;
    const state = `${run.status}/${run.conclusion || '-'}`;
    if (state !== lastState) { send('github-pages','running',`${state} · ${run.html_url}`); lastState = state; }
    if (run.status !== 'completed') continue;
    if (run.conclusion !== 'success') throw new Error(`GitHub Actions terminó con ${run.conclusion}: ${run.html_url}`);
    const page = await fetch('https://yitsstg.github.io/',{signal:AbortSignal.timeout(20000)});
    if (!page.ok) throw new Error(`El despliegue terminó, pero la URL pública respondió HTTP ${page.status}`);
    send('github-pages','success',`Sitio público HTTP ${page.status}: https://yitsstg.github.io/`);
    return;
  }
  throw new Error('Se agotó el tiempo de espera de GitHub Actions');
}
function stream(res, operation) {
  res.writeHead(200, { 'Content-Type':'application/x-ndjson; charset=utf-8', 'Cache-Control':'no-store', 'X-Content-Type-Options':'nosniff' });
  const send = (stage, status, message) => res.write(`${JSON.stringify({ stage, status, message })}\n`);
  operation(send).then(() => { send('complete','success','Operación completada'); res.end(); }).catch(error => { send('complete','error',error.message); res.end(); });
}
let operationBusy = false;
async function withLock(task) { if (operationBusy) throw new Error('Ya hay otra operación en curso'); operationBusy = true; try { await task(); } finally { operationBusy = false; } }
async function runStep(send, stage, bin, args) {
  send(stage,'running',`${bin} ${args.join(' ')}`);
  const output = await command(bin, args, line => send(stage,'log',line));
  send(stage,'success',`${stage} completado`);
  return output;
}
async function buildPreview(send) { await withLock(async () => { await runStep(send,'check','npm',['run','check']); await runStep(send,'content','npm',['run','test:content']); await runStep(send,'build','npm',['run','build']); send('preview','success',`http://127.0.0.1:${port}/preview/`); }); }
async function publish(send) {
  await withLock(async () => {
    const remote = await runStep(send,'remote','git',['remote','get-url','origin']);
    if (remote.toLowerCase().replace(/\/$/,'').replace(/\.git$/,'') !== expectedRemote.replace(/\.git$/,'')) throw new Error('El repositorio remoto no coincide con YitssTG/YitssTG.github.io');
    const branch = await runStep(send,'branch','git',['branch','--show-current']);
    if (!['main','master'].includes(branch.trim())) throw new Error('Solo se puede publicar desde main o master');
    await runStep(send,'check','npm',['run','check']);
    await runStep(send,'content','npm',['run','test:content']);
    await runStep(send,'build','npm',['run','build']);
    await runStep(send,'stage','git',['add','-A','--','src/data/portfolio.json','public/media']);
    const staged = await command('git',['diff','--cached','--name-only'],() => {});
    const unexpected = staged.split(/\r?\n/).filter(Boolean).filter(name => name !== 'src/data/portfolio.json' && !name.startsWith('public/media/'));
    if (unexpected.length) throw new Error(`Hay cambios ajenos en el índice que requieren revisión: ${unexpected.join(', ')}`);
    if (staged.trim()) await runStep(send,'commit','git',['-c','user.name=YitssTG','-c','user.email=YitssTG@users.noreply.github.com','commit','-m','Update portfolio content']);
    else send('commit','success','No hay cambios de contenido para confirmar');
    await runStep(send,'push','git',['push','origin','HEAD']);
    const sha = (await command('git',['rev-parse','HEAD'],() => {})).trim();
    await dispatchAndWait(send,sha);
  });
}
async function sendFile(res, file) {
  const info = await stat(file);
  if (!info.isFile()) throw new Error('No es un archivo');
  res.writeHead(200, { 'Content-Type':mime[extname(file).toLowerCase()] || 'application/octet-stream', 'Content-Length':info.size, 'Cache-Control':'no-store', 'X-Content-Type-Options':'nosniff' });
  createReadStream(file).pipe(res);
}
function safePath(base, path) { const file = resolve(base, `.${path}`); if (relative(base,file).startsWith('..') || !file.startsWith(base)) throw new Error('Ruta no válida'); return file; }
const server = createServer(async (req,res) => {
  try {
    const host = req.headers.host || '';
    if (!new RegExp(`^(127\\.0\\.0\\.1|localhost):${port}$`).test(host)) return json(res,403,{error:'Localhost only'});
    const url = new URL(req.url || '/', `http://${host}`);
    if (url.pathname === '/' && req.method === 'GET') {
      const html = (await readFile(join(adminDir,'index.html'),'utf8')).replace('__ADMIN_TOKEN__',token);
      res.writeHead(200,{ 'Content-Type':'text/html; charset=utf-8', 'Cache-Control':'no-store', 'Content-Security-Policy':"default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data: blob:; media-src 'self' blob:; connect-src 'self'; object-src 'none'; frame-ancestors 'none'", 'X-Frame-Options':'DENY' }); res.end(html); return;
    }
    if (url.pathname === '/admin.css' || url.pathname === '/admin.js') return await sendFile(res, join(adminDir,url.pathname.slice(1)));
    if (url.pathname === '/preview') { res.writeHead(302,{Location:'/preview/'}); res.end(); return; }
    if (url.pathname.startsWith('/preview/') && req.method === 'GET') return await sendFile(res,safePath(distDir,url.pathname.slice('/preview'.length) === '/' ? '/index.html' : url.pathname.slice('/preview'.length)));
    if (url.pathname.startsWith('/_astro/') && req.method === 'GET') return await sendFile(res,safePath(distDir,url.pathname));
    if (['/favicon.svg','/og-card.svg'].includes(url.pathname) && req.method === 'GET') return await sendFile(res,safePath(distDir,url.pathname));
    if (url.pathname.startsWith('/media/') && req.method === 'GET') return await sendFile(res,safePath(join(root,'public'),url.pathname));
    if (url.pathname === '/api/content' && req.method === 'GET') return json(res,200,JSON.parse(await readFile(contentPath,'utf8')));
    if (!url.pathname.startsWith('/api/')) return json(res,404,{error:'Not found'});
    if (req.method !== 'POST' && req.method !== 'PUT') return json(res,405,{error:'Method not allowed'});
    const origin = req.headers.origin;
    if (origin && origin !== `http://${host}`) return json(res,403,{error:'Invalid origin'});
    if (req.headers['x-portfolio-token'] !== token) return json(res,403,{error:'Invalid local session'});
    if (url.pathname === '/api/content' && req.method === 'PUT') return json(res,200,await saveContent(JSON.parse((await readBody(req,1024*1024)).toString('utf8'))));
    if (url.pathname === '/api/upload' && req.method === 'POST') {
      const kind = url.searchParams.get('kind');
      if (!Object.hasOwn(uploadTypes,kind)) throw new Error('Tipo de medio no válido');
      const type = (req.headers['content-type'] || '').split(';')[0];
      const ext = uploadTypes[kind][type];
      if (!ext) throw new Error('Tipo de archivo no admitido');
      const data = await readBody(req,limits[kind]);
      if (!data.length) throw new Error('El archivo está vacío');
      if (!matchesSignature(data,type)) throw new Error('El contenido del archivo no coincide con el tipo declarado');
      const slug = (url.searchParams.get('name') || kind).normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,45) || kind;
      const filename = `${slug}-${randomBytes(5).toString('hex')}${ext}`;
      await mkdir(mediaDir,{recursive:true});
      await writeFile(join(mediaDir,filename),data,{flag:'wx'});
      return json(res,200,{path:`/media/${filename}`,bytes:data.length});
    }
    if (url.pathname === '/api/preview' && req.method === 'POST') return stream(res,buildPreview);
    if (url.pathname === '/api/publish' && req.method === 'POST') return stream(res,publish);
    return json(res,404,{error:'Not found'});
  } catch (error) { if (!res.headersSent) json(res,400,{error:error.message}); else res.end(); }
});
server.listen(port,'127.0.0.1',() => console.log(`Portfolio Manager: http://127.0.0.1:${port}/`));
