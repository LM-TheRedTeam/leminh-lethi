const c={"music":"assets/music.mp3","guestbookEndpoint":"https://script.google.com/macros/s/AKfycbwZuBh4zuIS2Ddd0RXANc4_lIlUF-Udv97CqEvbNK4sS06-WKFwJj8bm1q_T7qg3LCR2w/exec","guestbookDemo":false,"scrollSpeed":52,"albumAutoplay":5500,"siteUrl":"https://lm-theredteam.github.io/leminh-lethi/"};

const $=id=>document.getElementById(id),audio=$('audio'), config=window.JOURNAL_CONFIG||{};
const motionPreference=matchMedia('(prefers-reduced-motion: reduce)');
const main=document.querySelector('main'),header=document.querySelector('header'),bookGate=$('memoryBookGate'),bookButton=$('openBook');
let opened=false, opening=false, autoActive=false;
let autoFrame=0, autoTimer=0, lastFrame=0, scrollPosition=0, stopAtGuestbook=true;
const autoButton=$('autoScroll'), guestbook=$('guestbook'), progressBar=$('progress');
const sections=[...document.querySelectorAll('main>section,main>footer')];
const ornamentSections=sections.filter(section=>section.hasAttribute('data-scroll-ornament'));
const navLinks=[...header.querySelectorAll('nav a')];
const clamp=(value,min,max)=>Math.max(min,Math.min(value,max));

function visibleSection(){
  const readingLine=innerHeight*.42;
  return sections.find(section=>{
    if(section.hidden)return false;
    const {top,bottom}=section.getBoundingClientRect();
    return top<=readingLine&&bottom>readingLine;
  })||sections.find(section=>!section.hidden&&section.getBoundingClientRect().bottom>0)||sections[0];
}

function setAutoState(on){
  const label=on?'Dừng tự cuộn':'Bật tự cuộn';
  autoButton.setAttribute('aria-pressed',String(on));
  autoButton.setAttribute('aria-label',label);
  autoButton.title=label;
  autoButton.firstElementChild.textContent=on?'Ⅱ':'↓';
}

function stopAuto(){
  clearTimeout(autoTimer);
  cancelAnimationFrame(autoFrame);
  if(!autoActive)return;
  autoActive=false;
  lastFrame=0;
  setAutoState(false);
}

function guestbookOffset(){
  return guestbook.getBoundingClientRect().top-header.offsetHeight-8;
}

function frameScroll(now){
  if(!autoActive)return;
  const elapsed=Math.min(now-(lastFrame||now),50)/1000;
  lastFrame=now;
  const pageEnd=Math.max(0,document.documentElement.scrollHeight-innerHeight);
  const limit=stopAtGuestbook?clamp(scrollY+guestbookOffset(),0,pageEnd):pageEnd;
  const speed=c.scrollSpeed*clamp(innerHeight/780,.8,1.2);
  // Keep fractional pixels between frames, including on high-refresh displays.
  scrollPosition=Math.min(scrollPosition+elapsed*speed,limit);
  window.scrollTo({top:scrollPosition,behavior:'instant'});
  if(scrollPosition>=limit){
    stopAuto();
    return;
  }
  autoFrame=requestAnimationFrame(frameScroll);
}

function startAuto(){
  if(!opened||motionPreference.matches||document.hidden||document.querySelector('dialog[open]'))return;
  stopAuto();
  scrollPosition=scrollY;
  stopAtGuestbook=guestbookOffset()>2;
  autoActive=true;
  setAutoState(true);
  autoFrame=requestAnimationFrame(frameScroll);
}

autoButton.onclick=()=>autoActive?stopAuto():startAuto();
for(const type of ['wheel','touchstart','pointerdown','keydown']){
  document.addEventListener(type,event=>{
    if(!opened)return;
    const onControls=event.target.closest?.('#playerControls');
    const scrollKey=['ArrowDown','ArrowUp','PageDown','PageUp','Home','End','Tab',' '].includes(event.key);
    if(type==='keydown'&&(!scrollKey||(onControls&&event.key===' ')))return;
    if(onControls&&(type==='touchstart'||type==='pointerdown'))return;
    stopAuto();
  },{passive:true,capture:true});
}
main.addEventListener('click',event=>{if(event.target.closest?.('a[href^="#"]'))stopAuto();});
header.addEventListener('click',stopAuto);
document.addEventListener('visibilitychange',()=>{if(document.hidden){stopAuto();savePosition();}});
motionPreference.addEventListener?.('change',e=>{autoButton.hidden=e.matches;if(e.matches)stopAuto();});
let musicWanted=false,musicPlaying=false,musicPending=false,musicNoticeTimer=0,playAttempt=0;
const musicButton=$('music'),musicStatus=$('musicStatus');
function musicNotice(message,ttl=0){clearTimeout(musicNoticeTimer);musicStatus.textContent=message;musicStatus.hidden=!message;if(message&&ttl)musicNoticeTimer=setTimeout(()=>{musicStatus.hidden=true;musicStatus.textContent='';},ttl);}
function musicState(){
  const on=musicPlaying&&!audio.paused;
  musicButton.classList.toggle('playing',on);
  musicButton.setAttribute('aria-pressed',String(on));
  musicButton.setAttribute('aria-label',on?'Tắt nhạc':'Bật nhạc');
  musicButton.title=on?'Tắt nhạc':'Bật nhạc';
  musicButton.innerHTML=on?'<span aria-hidden="true">♫</span>':'<span aria-hidden="true">♪</span>';
}
function playMusic(){
  musicWanted=true;
  if(musicPending)return;
  // Keep audio at normal volume before play(), within the visitor's trusted gesture.
  audio.muted=false;audio.defaultMuted=false;try{audio.volume=1;}catch{}
  if(!audio.paused&&audio.readyState>=3){musicPlaying=true;musicState();musicNotice('');return;}
  musicPending=true;musicNotice('Đang tải nhạc…',5000);const attempt=++playAttempt;
  function failed(error){if(attempt!==playAttempt)return;musicPending=false;musicPlaying=false;musicState();if(!musicWanted)return;if(error?.name==='NotAllowedError'){musicNotice('');return;}musicNotice('Chưa phát được nhạc. Chạm ♪ để thử lại.',6500);}
  try{
    const p=audio.play();
    if(p&&typeof p.then==='function')p.then(()=>{if(attempt!==playAttempt)return;musicPending=false;musicPlaying=!audio.paused;musicState();if(musicPlaying)musicNotice('');}).catch(failed);
  }catch(error){failed(error);}
}
function pauseMusic(){++playAttempt;musicPending=false;musicPlaying=false;audio.pause();musicState();musicNotice('');}
audio.src=c.music||'assets/music.mp3';
audio.addEventListener('playing',()=>{musicPending=false;musicPlaying=true;musicState();musicNotice('');});
audio.addEventListener('pause',()=>{musicPlaying=false;musicState();});
audio.addEventListener('waiting',()=>{if(musicWanted&&!audio.paused){musicPlaying=false;musicState();musicNotice('Đang tải nhạc…',5000);}});
audio.addEventListener('error',()=>{musicPending=false;musicPlaying=false;musicState();if(musicWanted)musicNotice('Không tải được nhạc. Chạm ♪ để thử lại.',6500);});
musicButton.onclick=()=>{if(musicPending||!audio.paused){musicWanted=false;pauseMusic();}else{if(audio.error){audio.load();}playMusic();}};
// If a mobile browser blocks the book gesture, another trusted tap can retry.
document.addEventListener('click',e=>{if(opened&&e.isTrusted&&!e.target.closest?.('#music,#weddingVideo')&&($('weddingVideo').paused||$('film').hidden)&&musicWanted&&audio.paused&&!musicPending&&!audio.error)playMusic();},true);
document.addEventListener('visibilitychange',()=>{if(document.hidden){pauseMusic();}else if(opened&&musicWanted)playMusic();});
musicState();

const RESUME_KEY='wedding-journal-position-v1';
let saved=null;try{saved=JSON.parse(localStorage.getItem(RESUME_KEY)||'null');}catch{}
function savePosition(){if(!opened)return;const last=visibleSection();if(!last?.id)return;try{if(last.id==='home'&&scrollY<120)localStorage.removeItem(RESUME_KEY);else localStorage.setItem(RESUME_KEY,JSON.stringify({id:last.id,ratio:Math.max(0,Math.min(1,(scrollY+header.offsetHeight-last.offsetTop)/Math.max(1,last.offsetHeight)))}));}catch{}}
if(saved?.id==='event')saved={id:'album',ratio:0};
if(saved&&saved.id!=='home'&&$(saved.id)&&!$(saved.id).hidden)$('resumeBook').hidden=false;
function openMemoryBook(resume=false){
 if(opened||opening)return;opening=true;bookButton.disabled=true;$('openBookAction').disabled=true;$('resumeBook').disabled=true;playMusic();
 function finish(){document.body.classList.remove('book-pending');main.inert=false;header.inert=false;bookGate.hidden=true;bookGate.inert=true;bookGate.setAttribute('aria-hidden','true');opened=true;opening=false;$('playerControls').hidden=false;autoButton.hidden=motionPreference.matches;
 const hash=location.hash.slice(1),target=resume&&saved?$(saved.id):hash?$(hash==='event'?'album':hash):null;
 if(target&&!target.hidden){const pos=target.getBoundingClientRect().top+scrollY-header.offsetHeight+(resume?Math.min(1,Math.max(0,Number(saved.ratio)||0))*target.offsetHeight:0);window.scrollTo({top:Math.max(0,pos),behavior:'instant'});}
 else{window.scrollTo({top:0,behavior:'instant'});if(!motionPreference.matches)autoTimer=setTimeout(startAuto,1000);}
 main.setAttribute('tabindex','-1');main.focus({preventScroll:true});}
 if(motionPreference.matches){finish();return;}bookGate.classList.add('book-opening');setTimeout(()=>bookGate.classList.add('book-opened'),430);setTimeout(finish,820);
}
bookButton.addEventListener('click',()=>openMemoryBook());$('openBookAction').onclick=()=>openMemoryBook();$('resumeBook').onclick=()=>openMemoryBook(true);
main.inert=true;header.inert=true;document.body.classList.add('book-pending');bookGate.hidden=false;
try{const url=new URL(location.href);for(const key of ['g','to','guest'])url.searchParams.delete(key);if(url.href!==location.href)history.replaceState(null,'',url.href);}catch{}
async function copyText(text){if(navigator.clipboard&&window.isSecureContext){try{await navigator.clipboard.writeText(text);return true;}catch{}}const t=document.createElement('textarea');t.value=text;t.style.position='fixed';t.style.opacity='0';document.body.append(t);t.select();let ok=false;try{ok=document.execCommand('copy');}catch{}t.remove();return ok;}
function vietnamDay(){const parts=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Ho_Chi_Minh',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date());const p=Object.fromEntries(parts.map(v=>[v.type,v.value]));return Date.UTC(+p.year,+p.month-1,+p.day);}
function tick(){const today=vietnamDay();for(const [id,start] of [['loveDays',Date.UTC(2020,7,12)],['marriedDays',Date.UTC(2026,11,20)]]){$(id).textContent=Math.max(0,Math.floor((today-start)/86400000)).toLocaleString('vi-VN');}const year=new Date(today).getUTCFullYear();const next=Date.UTC(Math.max(2027,year),11,20);const upcoming=next<today?Date.UTC(year+1,11,20):next;const n=Math.round((upcoming-today)/86400000);$('anniversary').textContent=n===0?'Hôm nay là kỷ niệm ngày cưới ♥':('Kỷ niệm ngày cưới tiếp theo · 20.12.'+new Date(upcoming).getUTCFullYear());}
tick();setInterval(tick,60000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)tick();});
const albumNames={
  studio:'Ảnh cưới','vu-quy':'Lễ Vu Quy','thanh-hon':'Lễ Thành Hôn',
  proposal:'Cầu hôn',family:'Gia đình & bạn bè','behind-the-scenes':'Hậu trường'
};
function categoryFor(path){
  const [,folder,file]=path.split('/');
  if(file&&Object.hasOwn(albumNames,folder))return folder;
  return /proposal|ninh.van/i.test(path)?'proposal':'studio';
}
const encodePath=p=>p.split('/').map(encodeURIComponent).join('/');
function validPath(p){
  return typeof p==='string'&&p.startsWith('album/')&&!p.split('/').some(s=>s==='..'||s==='.')&&/\.(jpe?g|png|webp|avif|gif)$/i.test(p);
}
async function initAlbum(){
  let paths=Array.isArray(window.ALBUM_PHOTOS)?window.ALBUM_PHOTOS:[];
  try{
    const response=await fetch('album-list.json',{cache:'no-cache',signal:AbortSignal.timeout?.(3500)});
    if(response.ok){
      const list=await response.json();
      if(Array.isArray(list)){
        // Keep the curated order for known photos and append newly published files.
        const livePaths=new Set(list);
        paths=[...paths.filter(path=>livePaths.has(path)),...list];
      }
    }
  }catch{}
  const albums=new Map(Object.keys(albumNames).map(key=>[key,[]]));
  const seen=new Set();
  for(const path of paths.filter(validPath)){
    const normalized=path.toLowerCase();
    if(seen.has(normalized))continue;
    seen.add(normalized);
    const category=categoryFor(path);
    albums.get(category).push({path,src:encodePath(path),preview:window.ALBUM_PREVIEWS?.[path]});
  }

  const gallery=$('gallery'),lightbox=$('lightbox'),grid=$('albumGrid'),more=$('albumMore');
  const gridPageSize=24;
  const coverButtons=[...$('albumCovers').querySelectorAll('button')];
  const filters=$('albumFilters');
  for(const category of ['proposal','family','behind-the-scenes']){
    if(!albums.get(category).length)continue;
    const button=document.createElement('button');
    button.type='button';
    button.dataset.category=category;
    button.textContent=albumNames[category];
    button.setAttribute('aria-controls','albumViewer');
    filters.append(button);
    coverButtons.push(button);
  }
  filters.hidden=!filters.childElementCount;

  let photos=[],selected='studio',active=0,current=0,gridMode=false;
  let lastInteraction=0,pointer=null,suppressClick=false,suppressTimer;
  let lightboxRequest=0;
  const slides=new Map();
  const wrap=index=>photos.length?(index%photos.length+photos.length)%photos.length:0;
  const gridLoader=typeof IntersectionObserver==='function'?new IntersectionObserver((entries,observer)=>{
    for(const {target,isIntersecting} of entries){
      if(!isIntersecting)continue;
      target.loading='eager';
      observer.unobserve(target);
    }
  },{rootMargin:'800px 0px'}):null;

  function setPhotoSource(img,photo){
    img.onerror=photo.preview?()=>{
      img.onerror=null;
      img.src=photo.src;
    }:null;
    img.src=photo.preview?encodePath(photo.preview):photo.src;
  }

  function photoButton(index,onClick,offset){
    const button=document.createElement('button'),img=new Image();
    button.type='button';
    button.setAttribute('aria-label','Xem ảnh '+(index+1));
    img.alt='';
    img.loading=offset===undefined?'lazy':'eager';
    if(offset!==undefined)img.fetchPriority=offset===0?'high':Math.abs(offset)===1?'auto':'low';
    img.decoding='async';
    img.draggable=false;
    setPhotoSource(img,photos[index]);
    button.append(img);
    button.onclick=onClick;
    return button;
  }

  function show(index){
    if(!photos.length)return;
    current=wrap(index);
    const photo=photos[current];
    const position=(current+1)+' / '+photos.length;
    stopAuto();
    const large=$('large'),request=++lightboxRequest;
    large.alt=albumNames[selected]+' · '+position;
    setPhotoSource(large,photo);
    if(photo.preview){
      const full=new Image();
      full.src=photo.src;
      // Keep the preview visible until the full-size image can be painted.
      full.decode().then(()=>{
        if(request!==lightboxRequest||!lightbox.open)return;
        large.onerror=null;
        large.src=photo.src;
      }).catch(()=>{});
    }
    $('downloadPhoto').href=photo.src;
    $('downloadPhoto').download=photo.path.split('/').pop();
    $('lightboxCount').textContent=position;
    if(!lightbox.open)lightbox.showModal();
  }

  function draw(){
    if(!photos.length){
      $('albumCount').textContent='';
      return;
    }
    // Keep the next few images mounted so a fast swipe does not start their downloads.
    const offsets=[0,1,-1,2,-2,3,-3].slice(0,photos.length);
    const nearby=new Map(offsets.map(offset=>[wrap(active+offset),offset]));
    for(const [index,slide] of slides){
      if(nearby.has(index))continue;
      slide.remove();
      slides.delete(index);
    }
    for(const [index,offset] of nearby){
      let slide=slides.get(index);
      if(!slide){
        slide=photoButton(index,()=>{
          if(!suppressClick)(index===active?show(index):move(index));
        },offset);
        slide.className='album-slide';
        slides.set(index,slide);
        gallery.append(slide);
      }
      const distance=Math.abs(offset);
      slide.hidden=distance>1;
      slide.firstElementChild.fetchPriority=distance===0?'high':distance===1?'auto':'low';
      const previousOffset=Number(slide.dataset.offset??offset);
      if(Math.abs(previousOffset-offset)>1){
        slide.classList.add('teleport');
        requestAnimationFrame(()=>requestAnimationFrame(()=>slide.classList.remove('teleport')));
      }
      slide.dataset.offset=offset;
      slide.style.setProperty('--offset',offset);
      slide.style.setProperty('--distance',distance);
      slide.style.setProperty('--angle',offset===0?0:offset>0?-19:19);
      slide.style.zIndex=10-distance;
      slide.style.opacity=distance ? .75 : 1;
      slide.tabIndex=offset===0?0:-1;
      slide.setAttribute('aria-current',String(offset===0));
    }
    $('albumCount').textContent=(active+1)+' / '+photos.length;
  }

  function move(index,automatic=false){
    if(!automatic)lastInteraction=Date.now();
    active=wrap(index);
    draw();
  }

  function appendGridPage(focus=false){
    const start=grid.childElementCount;
    const end=Math.min(start+gridPageSize,photos.length);
    const entries=document.createDocumentFragment();
    for(let i=start;i<end;i++){
      const button=photoButton(i,()=>show(i));
      gridLoader?.observe(button.firstElementChild);
      entries.append(button);
    }
    grid.append(entries);
    more.hidden=end>=photos.length;
    if(focus)grid.children[start]?.focus();
  }

  function setGridMode(enabled){
    gridMode=enabled;
    const view=$('albumView');
    $('albumCarousel').hidden=gridMode||!photos.length;
    $('albumResults').hidden=!gridMode;
    view.hidden=!photos.length;
    view.textContent=gridMode?'Về trình chiếu':'Xem tất cả ảnh';
    view.setAttribute('aria-expanded',String(gridMode));
    $('albumHint').textContent=!photos.length?'Album sẽ được bổ sung khi có ảnh.':gridMode
      ?'Chạm ảnh để xem toàn màn hình'
      :photos.length>1?'Vuốt để xem ảnh khác · Chạm ảnh để xem toàn màn hình':'Chạm ảnh để xem toàn màn hình';
    gridLoader?.disconnect();
    grid.replaceChildren();
    more.hidden=true;
    if(gridMode)appendGridPage();
  }

  function select(category){
    selected=category;
    photos=albums.get(category);
    active=0;
    lastInteraction=Date.now();
    gallery.replaceChildren();
    slides.clear();
    $('albumHeading').textContent=albumNames[category];
    $('albumTotal').textContent=photos.length+' ảnh';
    $('albumBack').hidden=photos.length<2;
    $('albumForward').hidden=photos.length<2;
    for(const button of coverButtons){
      button.setAttribute('aria-pressed',String(button.dataset.category===category));
    }
    setGridMode(false);
    draw();
  }

  for(const button of coverButtons)button.onclick=()=>{
    stopAuto();
    select(button.dataset.category);
  };
  $('albumView').onclick=()=>{
    stopAuto();
    setGridMode(!gridMode);
  };
  more.onclick=()=>appendGridPage(true);

  select('studio');
  $('albumBack').onclick=()=>move(active-1);
  $('albumForward').onclick=()=>move(active+1);
  gallery.addEventListener('keydown',event=>{
    if(event.key!=='ArrowLeft'&&event.key!=='ArrowRight')return;
    event.preventDefault();
    move(active+(event.key==='ArrowRight'?1:-1));
    if(event.target!==gallery)slides.get(active)?.focus({preventScroll:true});
  });
  gallery.addEventListener('pointerdown',event=>{
    lastInteraction=Date.now();
    pointer={x:event.clientX,y:event.clientY,id:event.pointerId};
    suppressClick=false;
    clearTimeout(suppressTimer);
  });
  gallery.addEventListener('pointerup',event=>{
    if(!pointer||pointer.id!==event.pointerId)return;
    const dx=event.clientX-pointer.x,dy=event.clientY-pointer.y;
    pointer=null;
    if(Math.abs(dx)<=35||Math.abs(dx)<=Math.abs(dy))return;
    suppressClick=true;
    move(active+(dx<0?1:-1));
    suppressTimer=setTimeout(()=>{suppressClick=false;},300);
  });
  gallery.addEventListener('pointercancel',()=>{pointer=null;});
  setInterval(()=>{
    if(photos.length<2||gridMode||!opened||document.hidden||motionPreference.matches||lightbox.open||Date.now()-lastInteraction<11000)return;
    const {top,bottom}=gallery.getBoundingClientRect();
    if(top<innerHeight&&bottom>0&&!gallery.matches(':focus-within, :hover'))move(active+1,true);
  },c.albumAutoplay);

  $('close').onclick=()=>lightbox.close();
  $('prev').onclick=()=>show(current-1);
  $('next').onclick=()=>show(current+1);
  lightbox.addEventListener('keydown',event=>{
    if(event.key==='ArrowLeft'||event.key==='ArrowRight'){
      event.preventDefault();
      show(current+(event.key==='ArrowRight'?1:-1));
    }
  });
  lightbox.addEventListener('close',()=>{
    lightboxRequest++;
    if(!gridMode){
      move(current);
      slides.get(active)?.focus({preventScroll:true});
    }
  });
  let touchStart=0;
  $('large').addEventListener('touchstart',event=>{touchStart=event.touches[0].clientX;},{passive:true});
  $('large').addEventListener('touchend',event=>{
    const distance=event.changedTouches[0].clientX-touchStart;
    if(Math.abs(distance)>45)show(current+(distance<0?1:-1));
  },{passive:true});
}
initAlbum().catch(e=>console.warn('Album:',e));
if(typeof config.video==='string'&&config.video){const v=$('weddingVideo');v.src=config.video;if(config.videoPoster)v.poster=config.videoPoster;$('film').hidden=false;v.addEventListener('play',()=>{stopAuto();pauseMusic();});v.addEventListener('ended',()=>{if(musicWanted)playMusic();});}
if(typeof config.photoUploadUrl==='string'&&/^https:\/\//i.test(config.photoUploadUrl)){$('contribute').href=config.photoUploadUrl;$('contribute').hidden=false;}
let scrollQueued=false,saveTimer=0,activeSection;
function updateProgress(){
  const pageEnd=Math.max(1,document.documentElement.scrollHeight-innerHeight);
  const fraction=clamp(scrollY/pageEnd,0,1);
  const current=visibleSection();
  const ornaments=motionPreference.matches?[]:ornamentSections.flatMap(section=>{
    const {top,bottom,height}=section.getBoundingClientRect();
    if(bottom<=0||top>=innerHeight)return [];
    const position=clamp((innerHeight-top)/(innerHeight+height),0,1);
    return [[section,(position-.5)*42]];
  });

  progressBar.style.transform='scaleX('+fraction+')';
  for(const [section,offset] of ornaments){
    section.style.setProperty('--ornament-y',offset.toFixed(1)+'px');
  }
  if(current===activeSection)return;
  activeSection=current;
  for(const link of navLinks){
    const active=link.hash==='#'+current.id;
    link.classList.toggle('active',active);
    if(active)link.setAttribute('aria-current','location');
    else link.removeAttribute('aria-current');
  }
}

function queueProgress(){
  if(scrollQueued)return;
  scrollQueued=true;
  requestAnimationFrame(()=>{
    scrollQueued=false;
    updateProgress();
  });
}

addEventListener('scroll',()=>{
  queueProgress();
  clearTimeout(saveTimer);
  saveTimer=setTimeout(savePosition,450);
},{passive:true});
addEventListener('resize',queueProgress);
motionPreference.addEventListener?.('change',queueProgress);
if(typeof ResizeObserver==='function')new ResizeObserver(queueProgress).observe(main);
addEventListener('pagehide',savePosition);
updateProgress();
async function shareCopy(){const url=c.siteUrl;$('shareStatus').textContent=await copyText(url)?'Đã sao chép liên kết.':url;}
$('copyLink').onclick=shareCopy;$('share').onclick=async()=>{try{if(navigator.share)await navigator.share({title:'Lê Minh & Lệ Thi — Our Forever',url:c.siteUrl});else await shareCopy();}catch(e){if(e.name!=='AbortError')await shareCopy();}};

const endpoint=(c.guestbookEndpoint||'').trim();const demoKey='leminh-lethi-wishes-v11';let wishes=[];const status=$('wishStatus');function localRead(){try{const data=JSON.parse(localStorage.getItem(demoKey)||'[]');return Array.isArray(data)?data:[];}catch{return [];}}
let expandedWishes=false;
function renderWishes(){const list=$('wishList');list.replaceChildren();$('wishMore').hidden=wishes.length<=6;$('wishMore').setAttribute('aria-expanded',String(expandedWishes));$('wishMore').textContent=expandedWishes?'Thu gọn':'Xem hết';if(!wishes.length){const p=document.createElement('p');p.className='empty-wishes';p.textContent='Hãy để lại lời chúc cho hai vợ chồng nhé!';list.append(p);return;}(expandedWishes?wishes:wishes.slice(0,6)).forEach(w=>{const a=document.createElement('article'),head=document.createElement('div'),name=document.createElement('strong'),time=document.createElement('time'),msg=document.createElement('p');a.className='wish-entry';name.textContent=w.name;const d=new Date(w.date);time.textContent=Number.isNaN(d.getTime())?'':d.toLocaleDateString('vi-VN',{timeZone:'Asia/Ho_Chi_Minh',day:'2-digit',month:'2-digit',year:'numeric'});msg.textContent=w.message;head.append(name,time);a.append(head,msg);list.append(a);});}
async function loadWishes(){if(!endpoint){wishes=localRead();renderWishes();status.textContent=c.guestbookDemo?'Chế độ xem thử: lời chúc chỉ lưu trên thiết bị này.':'Sổ lưu bút chung chưa được mở. Mong quý khách thông cảm!';$('wishSend').disabled=!c.guestbookDemo;return;}try{const r=await fetch(endpoint,{cache:'no-store',redirect:'follow'});const j=await r.json();if(!j.ok||!Array.isArray(j.wishes))throw Error();wishes=j.wishes;renderWishes();}catch{status.textContent='Chưa tải được lời chúc chung. Vui lòng thử lại sau.';}}
$('wishMore').onclick=()=>{expandedWishes=!expandedWishes;renderWishes();if(!expandedWishes)$('wishList').scrollIntoView({block:'start',behavior:'auto'});};
loadWishes();const suggestions=['Chúc Lê Minh và Lệ Thi trăm năm hạnh phúc, mãi yêu thương và đồng hành cùng nhau!','Chúc Lê Minh và Lệ Thi có một mái ấm ngập tràn tiếng cười và yêu thương.','Chúc hai vợ chồng mãi hạnh phúc, cùng viết nên thật nhiều kỷ niệm đẹp.'];let si=0;$('wishSuggest').onclick=()=>{$('wishText').value=suggestions[si++%suggestions.length];$('wishText').focus();};let sending=false,lastSent=0;$('wishForm').addEventListener('submit',async e=>{e.preventDefault();if(sending||(!endpoint&&!c.guestbookDemo))return;if(e.target.elements.website.value)return;if(Date.now()-lastSent<15000){status.textContent='Lời chúc vừa được gửi. Vui lòng đợi một chút trước khi gửi tiếp.';return;}const name=$('wishName').value.trim(),message=$('wishText').value.trim();if(!name||!message){status.textContent='Vui lòng nhập họ tên và lời chúc.';return;}const w={name,message,date:new Date().toISOString()};sending=true;$('wishSend').disabled=true;try{if(endpoint){status.textContent='Đang gửi lời chúc…';const r=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'text/plain;charset=UTF-8'},body:JSON.stringify({name,message,website:e.target.elements.website.value}),redirect:'follow',signal:typeof AbortSignal.timeout==='function'?AbortSignal.timeout(20000):undefined});const j=await r.json();if(!j.ok)throw Error(j.error||'');await loadWishes();status.textContent=j.pending?'Xin cảm ơn quý khách! Lời chúc đang chờ duyệt.':'Xin cảm ơn quý khách đã gửi lời chúc!';}else{wishes=[w,...localRead()].slice(0,100);localStorage.setItem(demoKey,JSON.stringify(wishes));renderWishes();status.textContent='Đã lưu bản xem thử trên thiết bị này; chưa gửi lên sổ chung.';}lastSent=Date.now();$('wishForm').reset();const card=document.querySelector('.wish-card');card.classList.remove('letter-sent');void card.offsetWidth;card.classList.add('letter-sent');setTimeout(()=>card.classList.remove('letter-sent'),900);}catch(err){status.textContent=err.message==='duplicate'?'Lời chúc này đã được gửi.':err.message==='rate'?'Có nhiều lời chúc đang gửi. Vui lòng thử lại sau.':err.message==='invalid'?'Vui lòng kiểm tra họ tên và lời chúc, không chèn liên kết.':'Chưa gửi được lời chúc. Vui lòng thử lại.';}finally{sending=false;$('wishSend').disabled=!endpoint&&!c.guestbookDemo;}});

