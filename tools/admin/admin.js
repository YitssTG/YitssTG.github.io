const token = document.querySelector('meta[name="portfolio-token"]').content;
const $ = (selector) => document.querySelector(selector);
const escapeHtml = (value = '') => String(value).replace(/[&<>"']/g, char => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' })[char]);
let state, selected = 0, dirty = false, busy = false;

function toast(message, error = false) {
  const element = $('#toast'); element.textContent = message; element.classList.toggle('error',error); element.hidden = false;
  window.clearTimeout(toast.timer); toast.timer = window.setTimeout(() => { element.hidden = true; }, 4500);
}
function markDirty() { dirty = true; $('#dirty-state').textContent = 'Cambios sin guardar'; $('#dirty-state').classList.add('dirty'); }
function markSaved() { dirty = false; $('#dirty-state').textContent = 'Guardado'; $('#dirty-state').classList.remove('dirty'); }
async function api(path, options = {}) {
  const response = await fetch(path, { ...options, headers:{ 'X-Portfolio-Token':token, ...(options.headers || {}) } });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || `HTTP ${response.status}`);
  return data;
}
async function saveChanges() {
  const saved = await api('/api/content',{ method:'PUT', headers:{'Content-Type':'application/json'}, body:JSON.stringify(state) });
  state = saved; markSaved(); toast('Cambios guardados'); renderAll();
}
function switchTab(tab) {
  document.querySelectorAll('.nav').forEach(button => button.classList.toggle('active',button.dataset.tab === tab));
  document.querySelectorAll('.panel').forEach(panel => { panel.hidden = panel.id !== `${tab}-panel`; });
  $('#page-title').textContent = ({ projects:'Proyectos', profile:'Perfil y enlaces', music:'Música y sonido', publish:'Vista previa y publicación' })[tab];
}
document.querySelectorAll('.nav').forEach(button => button.addEventListener('click',() => switchTab(button.dataset.tab)));
$('#save-button').addEventListener('click',async () => { try { await saveChanges(); } catch(error) { toast(error.message,true); } });

function field(label, key, value, options = {}) {
  const id = `field-${key.replace(/[^a-z0-9]/gi,'-')}`;
  const control = options.multiline ? `<textarea id="${id}" data-key="${escapeHtml(key)}" rows="4">${escapeHtml(value)}</textarea>` : `<input id="${id}" data-key="${escapeHtml(key)}" type="${options.type || 'text'}" value="${escapeHtml(value)}" placeholder="${escapeHtml(options.placeholder || '')}">`;
  return `<div class="field ${options.full ? 'full' : ''}"><label for="${id}">${escapeHtml(label)}</label>${control}</div>`;
}
function mediaRows(items, target) {
  if (!items.length) return '<p class="empty">Aún no hay archivos.</p>';
  return items.map((path,index) => `<div class="media-row" draggable="true" data-media-target="${target}" data-index="${index}"><span class="media-name" title="${escapeHtml(path)}">${escapeHtml(path.split('/').at(-1))}</span><span class="row-actions"><button type="button" class="icon-button" data-media-action="up" data-target="${target}" data-index="${index}" aria-label="Mover arriba">↑</button><button type="button" class="icon-button" data-media-action="down" data-target="${target}" data-index="${index}" aria-label="Mover abajo">↓</button><button type="button" class="icon-button danger" data-media-action="remove" data-target="${target}" data-index="${index}" aria-label="Quitar archivo">×</button></span></div>`).join('');
}
function dropzone(kind, target, label) { const accept = {image:'image/png,image/jpeg,image/webp',audio:'.mp3,.wav,.ogg,audio/mpeg,audio/wav,audio/ogg',video:'video/mp4,video/webm',cv:'application/pdf'}[kind]; return `<label class="dropzone" data-upload-kind="${kind}" data-upload-target="${target}">${escapeHtml(label)}<input type="file" accept="${accept}" ${['gallery','videos','audio','heroImages'].includes(target) ? 'multiple' : ''}></label>`; }
function renderProjectList() {
  $('#project-list').innerHTML = state.projects.map((project,index) => `<button type="button" class="project-item ${index === selected ? 'active' : ''}" data-select="${index}"><span>${String(index + 1).padStart(2,'0')}</span><strong>${escapeHtml(project.title)}</strong></button>`).join('');
}
function renderProjectEditor() {
  const project = state.projects[selected];
  if (!project) { $('#project-editor').innerHTML = '<p class="empty">Crea un proyecto para comenzar.</p>'; return; }
  $('#project-editor').innerHTML = `<div class="row-title"><h3>${escapeHtml(project.title)}</h3><button type="button" class="danger-text" id="delete-project">Eliminar proyecto</button></div><div class="form-grid">${field('Nombre del proyecto','title',project.title)}${field('Identificador URL','id',project.id,{placeholder:'mi-proyecto'})}${field('Subtítulo en español','subtitle.es',project.subtitle.es)}${field('Subtítulo en inglés','subtitle.en',project.subtitle.en)}${field('Descripción en español','description.es',project.description.es,{multiline:true})}${field('Descripción en inglés','description.en',project.description.en,{multiline:true})}${field('Enlace del proyecto','url',project.url || '',{type:'url',full:true})}</div><h4>Portada</h4>${project.cover ? `<img class="media-preview" src="${escapeHtml(project.cover)}" alt="Portada actual"><button type="button" class="danger-text" data-clear="cover">Quitar portada</button>` : '<div class="media-placeholder">Sin portada · se mostrará arte generado con CSS</div>'}${dropzone('image','cover','Arrastra una imagen o haz clic para cambiar la portada')}<h4>Galería de imágenes</h4><p class="help">Arrastra las filas o usa ↑ ↓ para cambiar el orden.</p><div class="media-list">${mediaRows(project.gallery,'gallery')}</div>${dropzone('image','gallery','Añadir imágenes a la galería')}<h4>Videos</h4><div class="media-list">${mediaRows(project.videos,'videos')}</div>${dropzone('video','videos','Añadir MP4 o WebM')}<h4>Enlaces de YouTube</h4><div class="media-list">${mediaRows(project.youtube,'youtube')}</div><div class="inline-add"><input id="youtube-input" class="text-input" type="url" placeholder="https://www.youtube.com/watch?v=..."><button id="add-youtube" class="button" type="button">Añadir</button></div><h4>Audio del proyecto</h4><div class="media-list">${mediaRows(project.audio,'audio')}</div>${dropzone('audio','audio','Añadir MP3, WAV u OGG')}<hr class="section-divider"><p class="help">Los archivos retirados de una galería no se borran del disco automáticamente. El administrador conserva copias de seguridad locales del contenido.</p>`;
}
function renderProfile() {
  const profile = state.profile;
  $('#profile-editor').innerHTML = `<h3>Identidad</h3><div class="form-grid">${field('Nombre completo','name',profile.name)}${field('Marca profesional','brand',profile.brand)}${field('Título profesional','title',profile.title,{full:true})}${field('Biografía en español','bio.es',profile.bio.es,{multiline:true})}${field('Biografía en inglés','bio.en',profile.bio.en,{multiline:true})}</div><h4>Fondos de portada</h4><p class="help">Estas imágenes cambian automáticamente detrás del título. Arrastra las filas o usa ↑ ↓ para ordenar.</p><div class="media-list">${mediaRows(profile.heroImages || [],'heroImages')}</div>${dropzone('image','heroImages','Añadir fondos PNG, JPG o WebP')}<h4>Fotografía</h4>${profile.photo ? `<img class="media-preview" src="${escapeHtml(profile.photo)}" alt="Foto actual"><button class="danger-text" type="button" data-profile-clear="photo">Quitar foto</button>` : '<p class="empty">No hay fotografía todavía.</p>'}${dropzone('image','photo','Subir fotografía en PNG, JPG o WebP')}<h4>CV</h4>${profile.cv ? `<div class="media-row"><span class="media-name">${escapeHtml(profile.cv)}</span><button class="icon-button danger" type="button" data-profile-clear="cv">×</button></div>` : '<p class="empty">No hay CV todavía.</p>'}${dropzone('cv','cv','Subir CV en PDF')}<h4>Enlaces personales</h4><div class="form-grid">${field('GitHub','links.github',profile.links.github,{type:'url'})}${field('LinkedIn','links.linkedin',profile.links.linkedin,{type:'url'})}${field('itch.io','links.itch',profile.links.itch || '',{type:'url'})}${field('Correo electrónico','links.email',profile.links.email,{type:'email'})}${field('Sitio web','links.website',profile.links.website,{type:'url'})}</div>`;
}
function renderMusic() {
  $('#music-editor').innerHTML = `<h3>Presentación</h3><div class="form-grid">${field('Descripción en español','description.es',state.music.description.es,{multiline:true})}${field('Descripción en inglés','description.en',state.music.description.en,{multiline:true})}</div><h4>Pistas publicadas</h4><div id="music-tracks">${state.music.tracks.length ? state.music.tracks.map((track,index) => `<div class="music-track-card" data-track="${index}"><div class="row-title"><strong>${escapeHtml(track.title)}</strong><button type="button" class="danger-text" data-remove-track="${index}">Quitar</button></div><div class="field"><label for="track-${index}">Título</label><input id="track-${index}" data-track-title="${index}" value="${escapeHtml(track.title)}"></div><audio src="${escapeHtml(track.file)}" controls preload="none"></audio></div>`).join('') : '<p class="empty">Aún no hay pistas. Sube archivos MP3, WAV u OGG.</p>'}</div>${dropzone('audio','music-track','Añadir pista de audio')}`;
}
function renderAll() { renderProjectList(); renderProjectEditor(); renderProfile(); renderMusic(); }

$('#project-list').addEventListener('click',event => { const button = event.target.closest('[data-select]'); if (button) { selected = Number(button.dataset.select); renderProjectList(); renderProjectEditor(); } });
$('#add-project').addEventListener('click',() => { const id = `project-${Date.now().toString(36)}`; state.projects.push({id,title:'Nuevo proyecto',subtitle:{en:'',es:''},description:{en:'',es:''},cover:'',gallery:[],videos:[],youtube:[],audio:[],url:''}); selected = state.projects.length - 1; markDirty(); renderAll(); });
function updateNested(object,path,value) { const parts = path.split('.'); let node = object; for (const part of parts.slice(0,-1)) node = node[part]; node[parts.at(-1)] = value; markDirty(); }
$('#project-editor').addEventListener('input',event => { const input = event.target.closest('[data-key]'); if (!input) return; updateNested(state.projects[selected],input.dataset.key,input.value); if (input.dataset.key === 'title') renderProjectList(); });
$('#profile-editor').addEventListener('input',event => { const input = event.target.closest('[data-key]'); if (input) updateNested(state.profile,input.dataset.key,input.value); });
$('#music-editor').addEventListener('input',event => { const input = event.target; if (input.matches('[data-key]')) updateNested(state.music,input.dataset.key,input.value); if (input.matches('[data-track-title]')) { state.music.tracks[Number(input.dataset.trackTitle)].title = input.value; markDirty(); } });
$('#project-editor').addEventListener('click',event => {
  const target = event.target;
  if (target.id === 'delete-project') { const project = state.projects[selected]; if (confirm(`¿Eliminar "${project.title}" del portafolio?`)) { state.projects.splice(selected,1); selected = Math.max(0,Math.min(selected,state.projects.length-1)); markDirty(); renderAll(); } return; }
  if (target.dataset.clear === 'cover') { state.projects[selected].cover = ''; markDirty(); renderProjectEditor(); return; }
  const action = target.closest('[data-media-action]');
  if (action) { const list = state.projects[selected][action.dataset.target], index = Number(action.dataset.index); if (action.dataset.mediaAction === 'remove') list.splice(index,1); if (action.dataset.mediaAction === 'up' && index > 0) [list[index-1],list[index]] = [list[index],list[index-1]]; if (action.dataset.mediaAction === 'down' && index < list.length-1) [list[index+1],list[index]] = [list[index],list[index+1]]; markDirty(); renderProjectEditor(); return; }
  if (target.id === 'add-youtube') { const value = $('#youtube-input').value.trim(); if (value) { state.projects[selected].youtube.push(value); markDirty(); renderProjectEditor(); } }
});
let dragIndex = -1;
$('#project-editor').addEventListener('dragstart',event => { const row = event.target.closest('.media-row[draggable]'); if (row) { dragIndex = Number(row.dataset.index); event.dataTransfer.effectAllowed = 'move'; event.dataTransfer.setData('text/plain',row.dataset.mediaTarget); } });
$('#project-editor').addEventListener('dragover',event => { if (event.target.closest('.media-row[draggable]')) event.preventDefault(); });
$('#project-editor').addEventListener('drop',event => { const row = event.target.closest('.media-row[draggable]'); if (!row || dragIndex < 0 || event.dataTransfer.getData('text/plain') !== row.dataset.mediaTarget) return; event.preventDefault(); const list = state.projects[selected][row.dataset.mediaTarget], [item] = list.splice(dragIndex,1); list.splice(Number(row.dataset.index),0,item); dragIndex = -1; markDirty(); renderProjectEditor(); });
$('#profile-editor').addEventListener('click',event => {
  const field = event.target.dataset.profileClear;
  if (field) { state.profile[field] = ''; markDirty(); renderProfile(); return; }
  const action = event.target.closest('[data-media-action]');
  if (!action || action.dataset.target !== 'heroImages') return;
  const list = state.profile.heroImages, index = Number(action.dataset.index);
  if (action.dataset.mediaAction === 'remove') list.splice(index,1);
  if (action.dataset.mediaAction === 'up' && index > 0) [list[index-1],list[index]] = [list[index],list[index-1]];
  if (action.dataset.mediaAction === 'down' && index < list.length-1) [list[index+1],list[index]] = [list[index],list[index+1]];
  markDirty(); renderProfile();
});
$('#profile-editor').addEventListener('dragstart',event => { const row = event.target.closest('.media-row[data-media-target="heroImages"]'); if (row) { dragIndex = Number(row.dataset.index); event.dataTransfer.effectAllowed = 'move'; event.dataTransfer.setData('text/plain','heroImages'); } });
$('#profile-editor').addEventListener('dragover',event => { if (event.target.closest('.media-row[data-media-target="heroImages"]')) event.preventDefault(); });
$('#profile-editor').addEventListener('drop',event => { const row = event.target.closest('.media-row[data-media-target="heroImages"]'); if (!row || dragIndex < 0 || event.dataTransfer.getData('text/plain') !== 'heroImages') return; event.preventDefault(); const list = state.profile.heroImages, [item] = list.splice(dragIndex,1); list.splice(Number(row.dataset.index),0,item); dragIndex = -1; markDirty(); renderProfile(); });
$('#music-editor').addEventListener('click',event => { const index = event.target.dataset.removeTrack; if (index !== undefined) { state.music.tracks.splice(Number(index),1); markDirty(); renderMusic(); } });

async function webpIfImage(file) {
  if (!['image/png','image/jpeg','image/webp'].includes(file.type)) throw new Error('Imagen no compatible. Usa PNG, JPG o WebP.');
  if (file.type === 'image/webp') return file;
  const image = await createImageBitmap(file);
  const scale = Math.min(1,2400 / Math.max(image.width,image.height));
  const canvas = document.createElement('canvas'); canvas.width = Math.max(1,Math.round(image.width*scale)); canvas.height = Math.max(1,Math.round(image.height*scale));
  canvas.getContext('2d').drawImage(image,0,0,canvas.width,canvas.height); image.close();
  const blob = await new Promise(resolve => canvas.toBlob(resolve,'image/webp',.84));
  if (!blob || blob.type !== 'image/webp') return file;
  return new File([blob],`${file.name.replace(/\.[^.]+$/,'')}.webp`,{type:'image/webp'});
}
async function uploadFile(file, kind) {
  const converted = kind === 'image' ? await webpIfImage(file) : file;
  const response = await fetch(`/api/upload?kind=${encodeURIComponent(kind)}&name=${encodeURIComponent(converted.name)}`,{method:'POST',headers:{'X-Portfolio-Token':token,'Content-Type':converted.type},body:converted});
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || 'Error al subir archivo');
  return data.path;
}
async function handleFiles(dropzone,files) {
  const kind = dropzone.dataset.uploadKind, target = dropzone.dataset.uploadTarget;
  const chosenProject = selected;
  for (const file of files) {
    const path = await uploadFile(file,kind);
    if (target === 'photo' || target === 'cv') state.profile[target] = path;
    else if (target === 'heroImages') state.profile.heroImages.push(path);
    else if (target === 'music-track') state.music.tracks.push({title:file.name.replace(/\.[^.]+$/,''),file:path});
    else if (target === 'cover') state.projects[chosenProject].cover = path;
    else state.projects[chosenProject][target].push(path);
  }
  markDirty(); renderAll(); toast(`${files.length} archivo(s) subido(s). Guarda los cambios.`);
}
document.addEventListener('change',async event => { const input = event.target; if (!input.matches('.dropzone input')) return; try { await handleFiles(input.closest('.dropzone'),Array.from(input.files)); } catch(error) { toast(error.message,true); } });
document.addEventListener('dragover',event => { const zone = event.target.closest('.dropzone'); if (zone) { event.preventDefault(); zone.classList.add('dragging'); } });
document.addEventListener('dragleave',event => { const zone = event.target.closest('.dropzone'); if (zone) zone.classList.remove('dragging'); });
document.addEventListener('drop',async event => { const zone = event.target.closest('.dropzone'); if (!zone) return; event.preventDefault(); zone.classList.remove('dragging'); try { await handleFiles(zone,Array.from(event.dataTransfer.files)); } catch(error) { toast(error.message,true); } });

function logLine(stage,status,message) { const log = $('#operation-log'); if (log.dataset.empty !== 'false') { log.innerHTML = ''; log.dataset.empty = 'false'; } const line = document.createElement('p'); line.className = status; line.textContent = `[${stage}] ${message}`; log.append(line); log.scrollTop = log.scrollHeight; }
async function operation(path) {
  if (busy) return;
  busy = true; $('#preview-button').disabled = true; $('#publish-button').disabled = true; $('#save-button').disabled = true;
  $('#operation-log').innerHTML = ''; $('#operation-log').dataset.empty = 'false';
  try {
    await saveChanges();
    logLine('save','success','Contenido guardado');
    const response = await fetch(path,{method:'POST',headers:{'X-Portfolio-Token':token}});
    if (!response.ok) { const data = await response.json(); throw new Error(data.error || `HTTP ${response.status}`); }
    const reader = response.body.getReader(), decoder = new TextDecoder(); let pending = '', failed = false;
    while (true) { const {done,value} = await reader.read(); if (done) break; pending += decoder.decode(value,{stream:true}); let split; while ((split = pending.indexOf('\n')) >= 0) { const line = pending.slice(0,split); pending = pending.slice(split+1); if (!line) continue; const event = JSON.parse(line); logLine(event.stage,event.status,event.message); if (event.status === 'error') failed = true; } }
    if (failed) throw new Error('La operación terminó con errores. Revisa el registro.');
    if (path === '/api/preview') { $('#preview-link').hidden = false; window.open('/preview/','_blank','noopener'); }
    toast(path === '/api/preview' ? 'Vista previa lista' : 'Sitio publicado y verificado.');
  } catch(error) { logLine('error','error',error.message); toast(error.message,true); }
  finally { busy = false; $('#preview-button').disabled = false; $('#publish-button').disabled = false; $('#save-button').disabled = false; }
}
$('#preview-button').addEventListener('click',() => operation('/api/preview'));
$('#publish-button').addEventListener('click',() => operation('/api/publish'));
$('#clear-log').addEventListener('click',() => { $('#operation-log').innerHTML = '<p>Esperando una operación.</p>'; $('#operation-log').dataset.empty = 'true'; });
window.addEventListener('beforeunload',event => { if (dirty) { event.preventDefault(); event.returnValue = ''; } });

api('/api/content').then(data => { state = data; renderAll(); }).catch(error => toast(`No se pudo cargar el contenido: ${error.message}`,true));
