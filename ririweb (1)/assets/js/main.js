import {initialState} from './content.js';
import {loadState, saveState, downloadBackup, readBackup} from './storage.js';

let state = await loadState(initialState);
if (['Do teu amigo, Junior. ♥', 'Do teu amigo, Juh (não Junior). ♥', 'Do teu amigo, Juh. ♥'].includes(state.finalSignature)) state.finalSignature = initialState.finalSignature;
let currentAlbum = 'Todos';
let visibleGallery = [];
let lightboxIndex = 0;
let unlocked = false;
let ambientAudio = null;
let toastTimer;
const $ = (selector, root=document) => root.querySelector(selector);
const $$ = (selector, root=document) => [...root.querySelectorAll(selector)];
const uid = () => globalThis.crypto?.randomUUID?.() || `rj-${Date.now()}-${Math.random().toString(16).slice(2)}`;

function toast(message) {
  const node = $('#toast');
  node.textContent = message;
  node.classList.add('is-visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => node.classList.remove('is-visible'), 3200);
}

async function persist(message='Alterações guardadas neste navegador.') {
  try {
    await saveState(state);
    if (message) toast(message);
    return true;
  } catch (error) {
    toast(error.message || 'Não foi possível guardar. Descarrega uma cópia de segurança.');
    return false;
  }
}

function fileSource(item) { return item.src || ''; }
function imageFor(id) {
  const item = state.gallery.find(entry => entry.id === id && entry.type === 'image') || state.gallery.find(entry => entry.type === 'image');
  return item;
}
function putImage(node, item) {
  if (!node || !item) return;
  node.src = fileSource(item);
  node.alt = item.alt || item.caption || 'Uma memória de Riri e Junior';
}

function applyTextOverrides() {
  $('#heroSubtitle').textContent = state.heroSubtitle || initialState.heroSubtitle;
  $('#heroQuote').textContent = state.heroQuote || initialState.heroQuote;
  const signature = $('#finalSignature');
  signature.textContent = state.finalSignature || initialState.finalSignature;
  if ((state.finalSignature || '').includes('♥')) {
    signature.innerHTML = '';
    const text = (state.finalSignature || initialState.finalSignature).replace(/\s*♥\s*$/, '');
    signature.append(document.createTextNode(`${text} `));
    const heart = document.createElement('span');
    heart.setAttribute('aria-hidden','true'); heart.textContent = '♥'; signature.append(heart);
  }
  const cover = imageFor(state.heroCover);
  if (cover) putImage($('.hero-image'), cover);
}

function renderTimeline() {
  const root = $('#timeline');
  root.replaceChildren();
  state.timeline.forEach((moment, index) => {
    const article = document.createElement('article');
    article.className = 'timeline-item reveal';
    const image = document.createElement('img');
    image.className = 'timeline-photo';
    image.loading = 'lazy';
    putImage(image, imageFor(moment.photoId));
    const content = document.createElement('div');
    content.className = 'timeline-copy';
    const label = document.createElement('span'); label.className='timeline-date'; label.textContent=moment.label || `Memória ${String(index+1).padStart(2,'0')}`;
    const title = document.createElement('h3'); title.textContent=moment.title;
    const description = document.createElement('p'); description.textContent=moment.description;
    content.append(label,title,description); article.append(image,content); root.append(article);
  });
  observeReveals(root);
}

function renderAdmiration() {
  const root = $('#admirationCards'); root.replaceChildren();
  state.admiration.forEach((card,index) => {
    const number=String(index+1).padStart(2,'0');
    const button=document.createElement('button');button.type='button';button.className='admiration-card';button.setAttribute('aria-expanded','false');button.setAttribute('aria-label',`Envelope ${number}. Toca para revelar uma mensagem.`);
    const inner=document.createElement('span');inner.className='admiration-card-inner';
    const front=document.createElement('span');front.className='admiration-card-front';
    const frontNumber=document.createElement('span');frontNumber.className='card-number';frontNumber.textContent=number;
    const mark=document.createElement('span');mark.className='card-envelope-mark';mark.setAttribute('aria-hidden','true');mark.textContent='♡';
    const face=document.createElement('span');face.className='card-face';face.textContent='Uma palavra para ti';
    const hint=document.createElement('span');hint.className='card-opening-label';hint.textContent='Toca para abrir';
    front.append(frontNumber,mark,face,hint);
    const back=document.createElement('span');back.className='admiration-card-back';
    const backNumber=document.createElement('span');backNumber.className='card-number';backNumber.textContent=number;
    const salutation=document.createElement('span');salutation.className='card-back-label';salutation.textContent='Riri, quero que saibas…';
    const reveal=document.createElement('span');reveal.className='card-reveal';reveal.textContent=card.text;
    back.append(backNumber,salutation,reveal);inner.append(front,back);button.append(inner);
    button.addEventListener('click',()=>{const open=button.classList.toggle('is-open');button.setAttribute('aria-expanded',String(open));button.setAttribute('aria-label',open?`Mensagem ${number}: ${card.text}`:`Envelope ${number}. Toca para revelar uma mensagem.`);if(open)floatHearts(2);});
    root.append(button);
  });
}

function renderAlbums() {
  const root=$('#albumFilters'); root.replaceChildren();
  const albums=['Todos',...new Set([...state.albums,...state.gallery.map(item=>item.album).filter(Boolean)])];
  albums.forEach(album=>{
    const button=document.createElement('button');button.type='button';button.className=`album-filter${album===currentAlbum?' is-active':''}`;button.textContent=album;button.setAttribute('aria-pressed',String(album===currentAlbum));
    button.addEventListener('click',()=>{currentAlbum=album;renderAlbums();renderGallery();});root.append(button);
  });
}

function renderGallery() {
  const root=$('#galleryGrid');root.replaceChildren();
  visibleGallery=state.gallery.filter(item=>currentAlbum==='Todos'||item.album===currentAlbum);
  visibleGallery.forEach(item=>{
    const button=document.createElement('button');button.type='button';button.className='gallery-card';button.setAttribute('aria-label',`${item.type==='video'?'Abrir vídeo':'Ver fotografia'}: ${item.caption||'memória'}`);
    if(item.type==='video'){
      const badge=document.createElement('span');badge.className='play-badge';badge.setAttribute('aria-hidden','true');badge.textContent='▶';button.append(badge);
      const poster=item.poster||imageFor(state.heroCover)?.src||imageFor('mem-0449')?.src;
      const image=document.createElement('img');image.src=poster;image.alt=item.caption||'Vídeo de uma memória';image.loading='lazy';button.append(image);
    } else {
      const image=document.createElement('img');putImage(image,item);image.loading='lazy';button.append(image);
    }
    const caption=document.createElement('span');caption.className='gallery-card-caption';caption.append(document.createTextNode(item.caption||'Uma memória'));
    const album=document.createElement('small');album.textContent=item.album||'Memórias';caption.append(album);button.append(caption);
    button.addEventListener('click',()=>openLightbox(item.id));root.append(button);
  });
  if(!visibleGallery.length){const empty=document.createElement('p');empty.textContent='Este álbum ainda não tem memórias.';root.append(empty);}
}

function renderLetters() {
  const root=$('#letterGrid');root.replaceChildren();
  state.letters.forEach((letter,index)=>{
    const button=document.createElement('button');button.type='button';button.className='envelope-card';
    const envelope=document.createElement('span');envelope.className='envelope';envelope.setAttribute('aria-hidden','true');
    const title=document.createElement('span');title.textContent=letter.title;
    const note=document.createElement('small');note.textContent='Abrir com calma';
    button.append(envelope,title,note);
    button.addEventListener('click',()=>{
      $('#letterDialogTitle').textContent=letter.title;
      $('#letterDialogBody').textContent=letter.body;
      $('#letterDialog').showModal();
      floatHearts(3);
    });
    root.append(button);
  });
}

function renderSurprise() {
  if(!state.comfort.length) return;
  const index=Math.floor(Math.random()*state.comfort.length);
  const node=$('#surpriseMessage');node.style.opacity='0';
  setTimeout(()=>{node.textContent=state.comfort[index];node.style.opacity='1';},180);
}

function renderAll() {
  applyChapterOrder();applyTextOverrides();renderTimeline();renderAdmiration();renderAlbums();renderGallery();renderLetters();setupAudio();
}

const numberedChapters=['origem','linha-tempo','admiracao','declaracao','memorias','cartas','carinho'];
const chapterNames={origem:'A escola', 'linha-tempo':'A amizade ao longo do tempo', admiracao:'O que Junior admira', declaracao:'A declaração', filme:'O vídeo das memórias', memorias:'A galeria', cartas:'As cartas', carinho:'Um pedacinho de felicidade'};
function applyChapterOrder(){
  const main=$('main');let previous=$('.quote-opening');
  const sequence=(state.chapterOrder||initialState.chapterOrder).filter(id=>document.getElementById(id));
  for(const id of sequence){const section=document.getElementById(id);previous.after(section);previous=section;}
  let number=0;
  for(const id of sequence){if(!numberedChapters.includes(id))continue;number++;const marker=document.querySelector(`#${id} .chapter-number span:first-child`);if(marker)marker.textContent=String(number).padStart(2,'0');}
}

function openLightbox(id) {
  visibleGallery=state.gallery.filter(item=>currentAlbum==='Todos'||item.album===currentAlbum);
  lightboxIndex=Math.max(0,visibleGallery.findIndex(item=>item.id===id));
  renderLightboxItem();$('#lightbox').showModal();
}
function renderLightboxItem() {
  if(!visibleGallery.length)return;
  const item=visibleGallery[(lightboxIndex+visibleGallery.length)%visibleGallery.length];
  const stage=$('#lightboxStage');stage.replaceChildren();
  if(item.type==='video'){
    const video=document.createElement('video');video.controls=true;video.autoplay=true;video.playsInline=true;video.src=item.src;video.setAttribute('aria-label',item.caption||'Vídeo de uma memória');stage.append(video);
    video.play().catch(()=>{});
  }else{
    const image=document.createElement('img');image.src=item.src;image.alt=item.alt||item.caption||'Memória';stage.append(image);
  }
  $('#lightboxCaption').textContent=item.caption||'Uma memória';
}
$('#lightboxPrev').addEventListener('click',()=>{lightboxIndex=(lightboxIndex-1+visibleGallery.length)%visibleGallery.length;renderLightboxItem();});
$('#lightboxNext').addEventListener('click',()=>{lightboxIndex=(lightboxIndex+1)%visibleGallery.length;renderLightboxItem();});

function observeReveals(root=document) {
  const targets=$$('.reveal:not(.is-observed)',root);
  if(!('IntersectionObserver'in window)){targets.forEach(node=>node.classList.add('is-visible'));return;}
  const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{
    if(entry.isIntersecting){entry.target.classList.add('is-visible');observer.unobserve(entry.target);}
  }),{threshold:.12,rootMargin:'0px 0px -35px 0px'});
  targets.forEach(node=>{node.classList.add('is-observed');observer.observe(node);});
}

function floatHearts(count=7) {
  const symbols=['♥','♡','✦'];
  for(let index=0;index<count;index++){
    const heart=document.createElement('span');heart.className='floating-heart';heart.textContent=symbols[Math.floor(Math.random()*symbols.length)];
    heart.style.left=`${28+Math.random()*44}%`;heart.style.bottom=`${18+Math.random()*16}px`;heart.style.setProperty('--drift',`${Math.round(Math.random()*100-50)}px`);heart.style.animationDelay=`${Math.random()*.25}s`;document.body.append(heart);setTimeout(()=>heart.remove(),2300);
  }
}

function setupAudio() {
  if(ambientAudio){ambientAudio.pause();ambientAudio=null;}
  const button=$('#soundToggle');button.disabled=!state.audioUrl;button.setAttribute('aria-pressed','false');
  if(state.audioUrl){ambientAudio=new Audio(state.audioUrl);ambientAudio.loop=true;ambientAudio.volume=.34;}
}
$('#soundToggle').addEventListener('click',async()=>{
  if(!ambientAudio)return;
  const button=$('#soundToggle');
  if(ambientAudio.paused){try{await ambientAudio.play();button.setAttribute('aria-pressed','true');button.setAttribute('aria-label','Desligar música de fundo');}catch{toast('Não foi possível iniciar o áudio neste navegador.');}}
  else{ambientAudio.pause();button.setAttribute('aria-pressed','false');button.setAttribute('aria-label','Ativar música de fundo opcional');}
});

// Abertura cinematográfica; reduz o tempo quando o visitante pede menos movimento.
const openingLines=['Algumas pessoas entram na nossa vida por acaso...','Outras chegam nos tempos da escola e permanecem na nossa história.','Mas algumas amizades escondem sentimentos que nem sempre conseguimos explicar...'];
let openingTimer;
function leaveOpening(){clearInterval(openingTimer);$('#opening').classList.add('is-leaving');setTimeout(()=>$('#opening').remove(),1100);}
$('#enterStory').addEventListener('click',leaveOpening);$('#skipOpening').addEventListener('click',leaveOpening);
function startOpening(){
  const line=$('#openingLine');const dedication=$('#openingDedication');const enter=$('#enterStory');let index=0;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const revealFinal=()=>{line.textContent=openingLines.at(-1);dedication.classList.add('is-visible');enter.hidden=false;};
  if(reduced){revealFinal();return;}
  openingTimer=setInterval(()=>{
    index++;
    if(index<openingLines.length){line.style.opacity='0';setTimeout(()=>{line.textContent=openingLines[index];line.style.animation='none';void line.offsetWidth;line.style.animation='fadeUp 1s forwards';},420);}
    else{clearInterval(openingTimer);dedication.classList.add('is-visible');enter.hidden=false;}
  },2100);
}
startOpening();

$('#revealConfession').addEventListener('click',event=>{
  const button=event.currentTarget;const letter=$('#confessionLetter');const opening=letter.hidden;letter.hidden=!opening;button.setAttribute('aria-expanded',String(opening));button.innerHTML=opening?'Fechar a carta <span aria-hidden="true">↑</span>':'Abrir a carta <span aria-hidden="true">↓</span>';
  if(opening){setTimeout(()=>letter.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'}),50);}
});
$('#surpriseButton').addEventListener('click',()=>{renderSurprise();floatHearts(5);});
$('#hugButton').addEventListener('click',()=>{const node=$('#surpriseMessage');node.textContent='Um abraço apertado, sem pressa e sem precisar de dizer nada. ♥';floatHearts(12);});
$('#joyGarden').addEventListener('click',()=>floatHearts(4));

const menu=$('.main-nav');$('#menuToggle').addEventListener('click',()=>{const open=menu.classList.toggle('is-open');$('#menuToggle').setAttribute('aria-expanded',String(open));});
$$('.main-nav a').forEach(link=>link.addEventListener('click',()=>{menu.classList.remove('is-open');$('#menuToggle').setAttribute('aria-expanded','false');}));
$$('[data-close-dialog]').forEach(button=>button.addEventListener('click',()=>button.closest('dialog').close()));
$$('dialog').forEach(dialog=>dialog.addEventListener('click',event=>{if(event.target===dialog)dialog.close();}));
$('#lightbox').addEventListener('keydown',event=>{if(event.key==='ArrowRight')$('#lightboxNext').click();if(event.key==='ArrowLeft')$('#lightboxPrev').click();});
$('#lightbox').addEventListener('close',()=>$('#lightboxStage').replaceChildren());
$('#adminDialog').addEventListener('close',()=>{unlocked=false;$('#adminEditor').hidden=true;$('#adminLogin').hidden=false;$('#adminPin').value='';$('#adminPinConfirm').value='';$('#adminError').textContent='';});

// Partículas discretas, desenhadas localmente e desligadas quando a página não está visível.
function initStars(){
  const canvas=$('#starlight');const context=canvas.getContext('2d');if(!context)return;
  let stars=[];let raf;
  const resize=()=>{const ratio=Math.min(devicePixelRatio||1,1.6);canvas.width=innerWidth*ratio;canvas.height=innerHeight*ratio;canvas.style.width=`${innerWidth}px`;canvas.style.height=`${innerHeight}px`;context.setTransform(ratio,0,0,ratio,0,0);stars=Array.from({length:Math.min(52,Math.floor(innerWidth/22))},()=>({x:Math.random()*innerWidth,y:Math.random()*innerHeight,r:.35+Math.random()*1.15,a:.15+Math.random()*.5,p:Math.random()*6}));};
  const draw=()=>{context.clearRect(0,0,innerWidth,innerHeight);for(const star of stars){star.p+=.012;const opacity=star.a*(.65+.35*Math.sin(star.p));context.fillStyle=`rgba(246,226,232,${opacity})`;context.beginPath();context.arc(star.x,star.y,star.r,0,Math.PI*2);context.fill();}raf=requestAnimationFrame(draw);};
  resize();draw();addEventListener('resize',resize,{passive:true});document.addEventListener('visibilitychange',()=>{if(document.hidden)cancelAnimationFrame(raf);else draw();});
}
initStars();
addEventListener('scroll',()=>{const max=document.documentElement.scrollHeight-innerHeight;$('#readingProgress').style.width=`${max>0?scrollY/max*100:0}%`;if(scrollY<innerHeight*1.1&&!matchMedia('(prefers-reduced-motion: reduce)').matches) $('.hero-image').style.setProperty('--hero-parallax',`${Math.min(44,scrollY*.075)}px`);},{passive:true});
observeReveals();

// Editor local: palavra-passe de conveniência, guardada como hash com sal; não é autenticação de servidor.
function encodeBytes(bytes){return [...new Uint8Array(bytes)].map(byte=>byte.toString(16).padStart(2,'0')).join('');}
async function hashPin(pin,salt){
  if(!crypto?.subtle)throw new Error('A palavra-passe local requer um contexto seguro. Abre o site através de HTTPS ou localhost.');
  const bytes=new TextEncoder().encode(`${salt}:${pin}`);
  return encodeBytes(await crypto.subtle.digest('SHA-256',bytes));
}
function storedPin(){try{return localStorage.getItem('riri-junior-pin-v1');}catch{return null;}}
function prepareLogin(){const exists=Boolean(storedPin());$('#pinPrompt').textContent=exists?'Introduz a palavra-passe':'Cria uma palavra-passe local (mínimo 4 caracteres)';$('#pinConfirmWrap').hidden=exists;$('#adminLoginButton').textContent=exists?'Entrar':'Criar palavra-passe';$('#adminPin').autocomplete=exists?'current-password':'new-password';}
function openAdmin(){prepareLogin();$('#adminDialog').showModal();if(unlocked){$('#adminLogin').hidden=true;$('#adminEditor').hidden=false;renderAdmin();}}
$$('.admin-open').forEach(button=>button.addEventListener('click',openAdmin));
$('#adminLogin').addEventListener('submit',async event=>{
  event.preventDefault();const error=$('#adminError');error.textContent='';const pin=$('#adminPin').value;const record=storedPin();
  try{
    if(!record){if(pin.length<4)throw new Error('Escolhe uma palavra-passe com pelo menos 4 caracteres.');if(pin!==$('#adminPinConfirm').value)throw new Error('As palavras-passe não coincidem.');const salt=encodeBytes(crypto.getRandomValues(new Uint8Array(16)));localStorage.setItem('riri-junior-pin-v1',`${salt}:${await hashPin(pin,salt)}`);}
    else{const [salt,expected]=record.split(':');if(await hashPin(pin,salt)!==expected)throw new Error('A palavra-passe não está correcta.');}
    unlocked=true;$('#adminLogin').hidden=true;$('#adminEditor').hidden=false;$('#adminPin').value='';$('#adminPinConfirm').value='';renderAdmin();
  }catch(problem){error.textContent=problem.message||'Não foi possível validar a palavra-passe.';}
});
$('#lockAdmin').addEventListener('click',()=>$('#adminDialog').close());

function textInput(label,key,value,tag='textarea'){
  const fieldId=`field-${key||'entry'}-${uid()}`;const wrapper=document.createElement('div');wrapper.className='admin-field';const lab=document.createElement('label');lab.htmlFor=fieldId;lab.textContent=label;
  const input=document.createElement(tag);input.id=fieldId;input.dataset.textKey=key;input.value=value||'';wrapper.append(lab,input);return wrapper;
}
function renderAdmin(){
  if(!unlocked)return;
  renderAdminTexts();renderCoverOptions();renderAdminGallery();renderAdminTimeline();renderAdminLetters();renderAdminMessages();renderAdminChapterOrder();
}
function renderAdminChapterOrder(){
  const root=$('#adminChapterOrder');root.replaceChildren();
  state.chapterOrder=(state.chapterOrder||initialState.chapterOrder).filter(id=>chapterNames[id]);
  state.chapterOrder.forEach((id,index)=>{
    const row=document.createElement('div');row.className='admin-order-row';
    const title=document.createElement('span');title.textContent=chapterNames[id];
    const controls=document.createElement('div');controls.className='admin-order-controls';
    for(const [direction,label] of [[-1,'Mover para cima'],[1,'Mover para baixo']]){
      const button=document.createElement('button');button.type='button';button.className='button button--outline-dark button--small';button.textContent=direction<0?'↑':'↓';button.setAttribute('aria-label',`${label}: ${chapterNames[id]}`);button.disabled=index+direction<0||index+direction>=state.chapterOrder.length;
      button.addEventListener('click',async()=>{const next=index+direction;[state.chapterOrder[index],state.chapterOrder[next]]=[state.chapterOrder[next],state.chapterOrder[index]];applyChapterOrder();await persist('Ordem dos capítulos guardada.');renderAdminChapterOrder();});controls.append(button);
    }
    row.append(title,controls);root.append(row);
  });
}
function renderAdminTexts(){
  const root=$('#adminTexts');root.replaceChildren();
  root.append(textInput('Subtítulo da capa','heroSubtitle',state.heroSubtitle));
  root.append(textInput('Frase em destaque','heroQuote',state.heroQuote));
  root.append(textInput('Assinatura final','finalSignature',state.finalSignature));
  const save=document.createElement('button');save.type='button';save.className='button button--dark button--small';save.textContent='Guardar textos';save.addEventListener('click',async()=>{
    $$('[data-text-key]',root).forEach(input=>state[input.dataset.textKey]=input.value.trim());applyTextOverrides();await persist();
  });root.append(save);
}
function renderCoverOptions(){
  const select=$('#coverSelect');select.replaceChildren();
  state.gallery.filter(item=>item.type==='image').forEach(item=>{const option=document.createElement('option');option.value=item.id;option.textContent=item.caption||item.alt||item.id;select.append(option);});
  select.value=state.heroCover;
  select.onchange=async()=>{state.heroCover=select.value;applyTextOverrides();renderGallery();await persist('A fotografia de capa foi actualizada.');};
}
function renderAdminGallery(){
  const root=$('#adminGallery');root.replaceChildren();
  state.gallery.forEach(item=>{
    const row=document.createElement('div');row.className='admin-media-row';
    const thumb=item.type==='image'?document.createElement('img'):document.createElement('video');thumb.src=item.type==='image'?item.src:(item.poster||imageFor(state.heroCover)?.src||'');if(item.type==='video'){thumb.muted=true;thumb.playsInline=true;}thumb.alt=item.caption||'Miniatura';
    const caption=document.createElement('input');caption.value=item.caption||'';caption.placeholder='Legenda';caption.setAttribute('aria-label','Legenda');
    const album=document.createElement('input');album.value=item.album||'';album.placeholder='Álbum';album.setAttribute('aria-label','Álbum');
    const remove=document.createElement('button');remove.type='button';remove.className='admin-remove';remove.textContent='Apagar';remove.addEventListener('click',async()=>{if(!confirm('Remover esta memória da galeria?'))return;state.gallery=state.gallery.filter(entry=>entry.id!==item.id);if(state.heroCover===item.id)state.heroCover=state.gallery.find(entry=>entry.type==='image')?.id||'';state.timeline.forEach(moment=>{if(moment.photoId===item.id)moment.photoId=state.heroCover;});await persist('A memória foi removida da galeria.');renderAll();renderAdmin();});
    const save=document.createElement('button');save.type='button';save.className='text-link';save.textContent='Guardar';save.addEventListener('click',async()=>{item.caption=caption.value.trim();item.album=album.value.trim()||'Memórias';if(!state.albums.includes(item.album))state.albums.push(item.album);await persist();renderAll();renderAdmin();});
    const tools=document.createElement('div');tools.style.display='grid';tools.append(save,remove);row.append(thumb,caption,album,tools);root.append(row);
  });
}
function renderAdminTimeline(){
  const root=$('#adminTimeline');root.replaceChildren();
  state.timeline.forEach((moment,index)=>{
    const card=document.createElement('div');card.className='admin-record';const heading=document.createElement('div');heading.className='admin-record-heading';const name=document.createElement('strong');name.textContent=`Momento ${index+1}`;const remove=document.createElement('button');remove.type='button';remove.className='admin-remove';remove.textContent='Apagar';remove.addEventListener('click',async()=>{state.timeline=state.timeline.filter(entry=>entry.id!==moment.id);await persist('Momento removido.');renderTimeline();renderAdminTimeline();});heading.append(name,remove);
    const grid=document.createElement('div');grid.className='admin-record-grid';
    const label=textInput('Data ou indicação de tempo','',moment.label,'input');const title=textInput('Título','',moment.title,'input');const description=textInput('Descrição','',moment.description);const photoWrap=document.createElement('div');photoWrap.className='admin-field';const photoLabel=document.createElement('label');photoLabel.textContent='Fotografia';const select=document.createElement('select');state.gallery.filter(item=>item.type==='image').forEach(item=>{const option=document.createElement('option');option.value=item.id;option.textContent=item.caption||item.id;select.append(option);});select.value=moment.photoId;photoWrap.append(photoLabel,select);
    const [labelInput,titleInput,descriptionInput]=[label.querySelector('input'),title.querySelector('input'),description.querySelector('textarea')];grid.append(label,title);card.append(heading,grid,description,photoWrap);
    const save=document.createElement('button');save.type='button';save.className='button button--outline-dark button--small';save.textContent='Guardar momento';save.addEventListener('click',async()=>{moment.label=labelInput.value.trim();moment.title=titleInput.value.trim();moment.description=descriptionInput.value.trim();moment.photoId=select.value;await persist('Momento actualizado.');renderTimeline();renderAdminTimeline();});card.append(save);root.append(card);
  });
}
$('#addMoment').addEventListener('click',async()=>{state.timeline.push({id:uid(),label:'Uma nova memória',title:'Novo momento',description:'Escreve aqui uma lembrança.',photoId:state.gallery.find(item=>item.type==='image')?.id});await persist('Podes editar o novo momento.');renderTimeline();renderAdminTimeline();});
function renderAdminLetters(){
  const root=$('#adminLetters');root.replaceChildren();
  state.letters.forEach((letter,index)=>{
    const card=document.createElement('div');card.className='admin-record';const heading=document.createElement('div');heading.className='admin-record-heading';const name=document.createElement('strong');name.textContent=`Carta ${index+1}`;const remove=document.createElement('button');remove.type='button';remove.className='admin-remove';remove.textContent='Apagar';remove.addEventListener('click',async()=>{state.letters=state.letters.filter(item=>item.id!==letter.id);await persist('Carta removida.');renderLetters();renderAdminLetters();});heading.append(name,remove);
    const title=textInput('Título','',letter.title,'input');const body=textInput('Mensagem','',letter.body);const save=document.createElement('button');save.type='button';save.className='button button--outline-dark button--small';save.textContent='Guardar carta';save.addEventListener('click',async()=>{letter.title=title.querySelector('input').value.trim();letter.body=body.querySelector('textarea').value.trim();await persist('Carta guardada.');renderLetters();renderAdminLetters();});card.append(heading,title,body,save);root.append(card);
  });
}
$('#addLetter').addEventListener('click',async()=>{state.letters.push({id:uid(),title:'Uma carta nova',body:'Escreve aqui as palavras que queres partilhar.'});await persist('Podes editar a nova carta.');renderLetters();renderAdminLetters();});
function renderAdminMessages(){
  const admiration=$('#adminAdmiration');admiration.replaceChildren();
  state.admiration.forEach((entry,index)=>{const card=document.createElement('div');card.className='admin-record';const area=textInput(`Cartão ${index+1}`,'',entry.text);const remove=document.createElement('button');remove.type='button';remove.className='admin-remove';remove.textContent='Apagar cartão';remove.addEventListener('click',async()=>{state.admiration=state.admiration.filter(item=>item.id!==entry.id);await persist('Cartão removido.');renderAdmiration();renderAdminMessages();});const save=document.createElement('button');save.type='button';save.className='button button--outline-dark button--small';save.textContent='Guardar';save.addEventListener('click',async()=>{entry.text=area.querySelector('textarea').value.trim();await persist('Mensagem guardada.');renderAdmiration();});card.append(area,save,remove);admiration.append(card);});
  const comfort=$('#adminComfort');comfort.replaceChildren();
  state.comfort.forEach((message,index)=>{const card=document.createElement('div');card.className='admin-record';const area=textInput(`Mensagem ${index+1}`,'',message);const remove=document.createElement('button');remove.type='button';remove.className='admin-remove';remove.textContent='Apagar mensagem';remove.addEventListener('click',async()=>{state.comfort.splice(index,1);await persist('Mensagem removida.');renderAdminMessages();});const save=document.createElement('button');save.type='button';save.className='button button--outline-dark button--small';save.textContent='Guardar';save.addEventListener('click',async()=>{state.comfort[index]=area.querySelector('textarea').value.trim();await persist('Mensagem guardada.');});card.append(area,save,remove);comfort.append(card);});
  const add=document.createElement('button');add.type='button';add.className='button button--outline-dark button--small';add.textContent='+ Adicionar mensagem';add.addEventListener('click',async()=>{state.comfort.push('Uma mensagem de carinho.');await persist('Podes editar a nova mensagem.');renderAdminMessages();});comfort.append(add);
  const addAdmire=document.createElement('button');addAdmire.type='button';addAdmire.className='button button--outline-dark button--small';addAdmire.textContent='+ Adicionar cartão';addAdmire.addEventListener('click',async()=>{state.admiration.push({id:uid(),text:'Uma qualidade que admiro em ti.'});await persist('Podes editar o novo cartão.');renderAdmiration();renderAdminMessages();});admiration.append(addAdmire);
}

$('#addAlbum').addEventListener('click',async()=>{const name=prompt('Nome do novo álbum:');if(!name?.trim())return;const clean=name.trim();if(!state.albums.includes(clean))state.albums.push(clean);await persist('Álbum criado. Escolhe-o ao adicionar uma memória.');renderAlbums();});
function readAsDataUrl(file){return new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=()=>reject(new Error(`Não foi possível ler ${file.name}.`));reader.readAsDataURL(file);});}
$('#mediaUpload').addEventListener('change',async event=>{
  const files=[...event.target.files];if(!files.length)return;const status=$('#uploadStatus');let added=0;
  for(const file of files){
    if(file.size>15*1024*1024){status.textContent=`${file.name} ultrapassa 15 MB e foi ignorado.`;continue;}
    const type=file.type.startsWith('video/')?'video':file.type.startsWith('image/')?'image':null;if(!type){status.textContent=`Formato não suportado: ${file.name}`;continue;}
    try{const src=await readAsDataUrl(file);state.gallery.push({id:uid(),type,src,caption:file.name.replace(/\.[^.]+$/,'').replace(/[-_]/g,' '),alt:file.name,album:'Novas memórias'});if(!state.albums.includes('Novas memórias'))state.albums.push('Novas memórias');added++;}
    catch(error){status.textContent=error.message;}
  }
  event.target.value='';if(added){const success=await persist(`${added} ficheiro(s) adicionado(s) à galeria.`);if(success){renderAll();renderAdmin();}}else if(!status.textContent){status.textContent='Não foram adicionados ficheiros.';}
});
$('#audioUpload').addEventListener('change',async event=>{const file=event.target.files?.[0];if(!file)return;if(file.size>20*1024*1024){toast('O ficheiro de áudio ultrapassa 20 MB.');event.target.value='';return;}state.audioUrl=await readAsDataUrl(file);setupAudio();await persist('Música opcional adicionada. O controlo “Som” já está disponível.');event.target.value='';});
$('#removeAudio').addEventListener('click',async()=>{state.audioUrl='';setupAudio();await persist('Música removida.');});

$('#exportBackup').addEventListener('click',()=>{downloadBackup(state);$('#backupStatus').textContent='Cópia descarregada. Guarda-a noutro local.';});
$('#importBackup').addEventListener('change',async event=>{
  const file=event.target.files?.[0];if(!file)return;const status=$('#backupStatus');
  try{if(!confirm('A cópia importada substituirá as alterações guardadas neste navegador. Queres continuar?'))return;state=await readBackup(file,initialState);await saveState(state);renderAll();renderAdmin();status.textContent='Cópia restaurada com sucesso neste navegador.';}
  catch(error){status.textContent=error.message||'Não foi possível restaurar a cópia.';}
  finally{event.target.value='';}
});

renderAll();
