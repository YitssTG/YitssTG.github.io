import assert from 'node:assert/strict';
import { readFile, stat } from 'node:fs/promises';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const content = JSON.parse(await readFile(resolve(root,'src/data/portfolio.json'),'utf8'));
assert.ok(content.projects.length > 0,'At least one project is required');
assert.equal(new Set(content.projects.map(project => project.id)).size,content.projects.length);
for (const [key,value] of Object.entries(content.profile.links)) {
  if (!value) continue;
  if (key === 'email') assert.match(value,/^[^\s@]+@[^\s@]+\.[^\s@]+$/);
  else assert.match(value,/^https:\/\//);
}
assert.ok(content.music.description.en && content.music.description.es,'Missing music translation');

const media = new Set();
function add(path) { if (path) media.add(path); }
add(content.profile.photo); add(content.profile.cv);
for (const image of content.profile.heroImages || []) add(image);
assert.equal(content.profile.heroImages.length,5,'Expected five hero images');
for (const project of content.projects) {
  assert.ok(project.subtitle.en && project.subtitle.es, `${project.title}: missing subtitle translation`);
  assert.ok(project.description.en && project.description.es, `${project.title}: missing description translation`);
  add(project.cover);
  for (const key of ['gallery','videos','audio']) for (const path of project[key]) add(path);
  for (const url of project.youtube) assert.match(url,/^https:\/\/www\.youtube-nocookie\.com\/embed\/[a-zA-Z0-9_-]{11}$/);
  if (project.url) assert.match(project.url,/^https:\/\//);
}
for (const track of content.music.tracks) add(track.file);
assert.equal(content.music.tracks.length,5,'Expected five playable music tracks');
for (const path of media) {
  assert.match(path,/^\/media\/[a-zA-Z0-9._-]+$/);
  const file = resolve(root,'public',path.slice(1));
  const info = await stat(file);
  assert.ok(info.isFile() && info.size > 0,`Missing or empty media: ${path}`);
  if (path.endsWith('.webp')) {
    const head = Buffer.alloc(12);
    const data = await readFile(file);
    data.copy(head,0,0,12);
    assert.equal(head.toString('ascii',0,4),'RIFF');
    assert.equal(head.toString('ascii',8,12),'WEBP');
  }
  if (path.endsWith('.mp3')) {
    const data = await readFile(file);
    assert.ok(data.toString('ascii',0,3) === 'ID3' || (data[0] === 255 && (data[1] & 224) === 224),`Invalid MP3: ${path}`);
  }
}
console.log(`Content QA: ${content.projects.length} projects, ${content.music.tracks.length} playable tracks, ${media.size} local media files, bilingual descriptions and links verified.`);
