const c={"music":"assets/music.mp3","guestbookEndpoint":"https://script.google.com/macros/s/AKfycbwZuBh4zuIS2Ddd0RXANc4_lIlUF-Udv97CqEvbNK4sS06-WKFwJj8bm1q_T7qg3LCR2w/exec","guestbookDemo":false,"scrollSpeed":115,"albumAutoplay":5500,"siteUrl":"https://lm-theredteam.github.io/leminh-lethi/"},$=id=>document.getElementById(id),audio=$('audio');
const motionPreference=matchMedia('(prefers-reduced-motion: reduce)');
const main=document.querySelector('main'),header=document.querySelector('header'),bookGate=$('memoryBookGate'),bookButton=$('openBook');
let opened=false, opening=false, autoActive=false, autoFrame=0, autoTimer=0, lastFrame=0, scrollPosition=0;
const autoButton=$('autoScroll');
function setAutoState(on){autoButton.setAttribute('aria-pressed',String(on));autoButton.setAttribute('aria-label',on?'Dừng tự cuộn':'Bật tự cuộn');autoButton.title=on?'Dừng tự cuộn':'Bật tự cuộn';autoButton.textContent=on?'Ⅱ':'↓';}
function stopAuto(){clearTimeout(autoTimer);cancelAnimationFrame(autoFrame);autoActive=false;lastFrame=0;setAutoState(false);}
function frameScroll(now){if(!autoActive)return;if(!lastFrame)lastFrame=now;const dt=Math.min(now-lastFrame,50);lastFrame=now;scrollPosition+=dt*(Number(c.scrollSpeed)||65)/1000;const max=document.documentElement.scrollHeight-innerHeight;window.scrollTo({top:Math.min(scrollPosition,max),behavior:'instant'});if(scrollPosition>=max-1){stopAuto();return;}autoFrame=requestAnimationFrame(frameScroll);}
function startAuto(){if(!opened||motionPreference.matches||document.hidden||document.querySelector('dialog[open]'))return;stopAuto();scrollPosition=scrollY;autoActive=true;setAutoState(true);autoFrame=requestAnimationFrame(frameScroll);}
autoButton.onclick=()=>autoActive?stopAuto():startAuto();
for(const type of ['wheel','touchstart','pointerdown','keydown'])document.addEventListener(type,e=>{if(opened&&(type==='wheel'||!e.target.closest?.('#autoScroll')||(type==='keydown'&&!['Enter',' '].includes(e.key))))stopAuto();},{passive:true,capture:true});
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopAuto();});
motionPreference.addEventListener?.('change',e=>{if(e.matches)stopAuto();});
let musicWanted=false,musicPlaying=false,musicPending=false,musicNoticeTimer=0,playAttempt=0;
const musicButton=$('music'),musicStatus=$('musicStatus');
function musicNotice(message,ttl=0){clearTimeout(musicNoticeTimer);musicStatus.textContent=message;musicStatus.hidden=!message;if(message&&ttl)musicNoticeTimer=setTimeout(()=>{musicStatus.hidden=true;musicStatus.textContent='';},ttl);}
function musicState(){
  const on=musicPlaying&&!audio.paused;
  musicButton.classList.toggle('playing',on);
  musicButton.setAttribute('aria-pressed',String(on));
  musicButton.setAttribute('aria-label',on?'Tắt nhạc':'Bật nhạc');
  musicButton.title=on?'Tắt nhạc':'Bật nhạc';
  musicButton.textContent=on?'♫':'♪';
}
function playMusic(){
  musicWanted=true;
  if(musicPending)return;
  // Keep audio at normal volume before play(), within the visitor's trusted gesture.
  audio.muted=false;audio.defaultMuted=false;try{audio.volume=1;}catch{}
  if(!audio.paused&&audio.readyState>=3){musicPlaying=true;musicState();musicNotice('');return;}
  musicPending=true;musicNotice('Đang tải nhạc…',5000);const attempt=++playAttempt;
  function failed(error){if(attempt!==playAttempt)return;musicPending=false;musicPlaying=false;musicState();if(!musicWanted)return;musicNotice(error?.name==='NotAllowedError'?'Chạm nút ♪ để bật nhạc':'Chưa phát được nhạc. Chạm ♪ để thử lại.',6500);}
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
document.addEventListener('click',e=>{if(opened&&e.isTrusted&&!e.target.closest?.('#music')&&musicWanted&&audio.paused&&!musicPending&&!audio.error)playMusic();},true);
document.addEventListener('visibilitychange',()=>{if(document.hidden){pauseMusic();}else if(opened&&musicWanted)playMusic();});
musicState();
// Open the memory book; this real visitor gesture enables music on mobile.
function openMemoryBook(){
  if(opened||opening)return;
  opening=true;bookButton.disabled=true;playMusic();
  function finish(){document.body.classList.remove('book-pending');document.body.style.overflow='';main.inert=false;header.inert=false;bookGate.hidden=true;bookGate.inert=true;bookGate.setAttribute('aria-hidden','true');window.scrollTo({top:0,behavior:'instant'});main.setAttribute('tabindex','-1');main.focus({preventScroll:true});opened=true;opening=false;autoButton.hidden=motionPreference.matches;if(!motionPreference.matches)autoTimer=setTimeout(startAuto,1000);}
  if(motionPreference.matches){finish();return;}
  bookGate.classList.add('book-opening');setTimeout(()=>bookGate.classList.add('book-opened'),450);setTimeout(finish,910);
}
bookButton.addEventListener('click',openMemoryBook);
main.inert=true;header.inert=true;document.body.classList.add('book-pending');document.body.style.overflow='hidden';bookGate.hidden=false;autoButton.hidden=true;bookButton.focus({preventScroll:true});
try{const url=new URL(location.href);for(const key of ["g","to","guest"])url.searchParams.delete(key);if(url.href!==location.href)history.replaceState(null,"",url.href);}catch{}
async function copyText(text){if(navigator.clipboard&&window.isSecureContext){try{await navigator.clipboard.writeText(text);return true;}catch{}}const t=document.createElement('textarea');t.value=text;t.style.position='fixed';t.style.opacity='0';document.body.append(t);t.select();let ok=false;try{ok=document.execCommand('copy');}catch{}t.remove();return ok;}
// Calendar days in Vietnam, independent of the visitor's local time zone.
function vietnamDay(){const parts=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Ho_Chi_Minh',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date());const p=Object.fromEntries(parts.map(v=>[v.type,v.value]));return Date.UTC(+p.year,+p.month-1,+p.day);}
function tick(){const today=vietnamDay();for(const [id,start] of [['loveDays',Date.UTC(2020,7,12)],['marriedDays',Date.UTC(2026,11,20)]]){$(id).textContent=Math.max(0,Math.floor((today-start)/86400000)).toLocaleString('vi-VN');}}
tick();setInterval(tick,60000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)tick();});
// GitHub Pages builds album-list.json from the album directory. Local preview uses album-list.js.
async function initAlbum(){
  let entries=[...new Set([...(Array.isArray(window.ALBUM_PHOTOS)?window.ALBUM_PHOTOS:[]),"album/07_MIE_9562.JPG"])];
  if(location.protocol==='https:'||location.protocol==='http:'){
    try{const response=await fetch('album-list.json',{cache:'no-cache',signal:typeof AbortSignal.timeout==='function'?AbortSignal.timeout(3500):undefined});if(response.ok){const result=await response.json();if(Array.isArray(result))entries=[...new Set([...entries,...result])];}}catch{/* Offline or local static preview: use the bundled list. */}
  }
  const photos=[...new Set(entries.filter(p=>typeof p==='string'&&p.startsWith('album/')&&!p.split('/').includes('..')&&/\.(jpe?g|png|webp|avif|gif)$/i.test(p)))].map(p=>p.split('/').map(encodeURIComponent).join('/'));
  let current=0,active=0;const gallery=$('gallery');const slides=[];
  if(!photos.length){$('albumCount').textContent='Album đang được cập nhật.';$('albumBack').hidden=true;$('albumForward').hidden=true;return;}
  if(photos.length===1){$('albumBack').hidden=true;$('albumForward').hidden=true;}

function wrap(i){return (i%photos.length+photos.length)%photos.length;}
function show(i){current=wrap(i);stopAuto();$('large').src=photos[current];$('downloadPhoto').href=photos[current];if(!$('lightbox').open)$('lightbox').showModal();}
function drawAlbum(){slides.forEach((slide,i)=>{let offset=wrap(i-active);if(offset>photos.length/2)offset-=photos.length;const d=Math.abs(offset),old=Number(slide.dataset.offset??offset);if(!motionPreference.matches&&Math.abs(old-offset)>photos.length/2){slide.classList.add('teleport');requestAnimationFrame(()=>requestAnimationFrame(()=>slide.classList.remove('teleport')));}slide.dataset.offset=offset;slide.style.setProperty('--offset',offset);slide.style.setProperty('--distance',d);slide.style.setProperty('--angle',offset===0?0:offset>0?-38:38);slide.style.zIndex=10-d;slide.style.opacity=d>2?0:d===0?1:d===1?.72:.33;slide.style.pointerEvents=d>2?'none':'auto';slide.setAttribute('aria-hidden',String(d>2));slide.tabIndex=d===0?0:-1;slide.setAttribute('aria-current',String(d===0));});$('albumCount').textContent=(active+1)+' / '+photos.length;}
let lastAlbumInteraction=0;function moveAlbum(n,automatic=false){if(!automatic)lastAlbumInteraction=Date.now();active=wrap(n);drawAlbum();}
let pointer=null,suppressClick=false;photos.forEach((src,i)=>{const b=document.createElement('button'),im=new Image();b.type='button';b.className='album-slide';b.setAttribute('aria-label','Ảnh cưới '+(i+1));const preview=window.ALBUM_PREVIEWS?.[entries.find(p=>typeof p==='string'&&p.split('/').map(encodeURIComponent).join('/')===src)];im.src=preview?preview.split('/').map(encodeURIComponent).join('/'):src;if(preview)im.onerror=()=>{im.onerror=null;im.src=src;};im.alt='Ảnh cưới '+(i+1);im.draggable=false;im.loading='lazy';b.append(im);b.onclick=()=>{if(suppressClick)return;i===active?show(i):moveAlbum(i);};slides.push(b);gallery.append(b);});drawAlbum();$('albumBack').onclick=()=>moveAlbum(active-1);$('albumForward').onclick=()=>moveAlbum(active+1);gallery.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();moveAlbum(active+(e.key==='ArrowRight'?1:-1));}});
gallery.addEventListener('pointerdown',e=>{lastAlbumInteraction=Date.now();pointer={x:e.clientX,y:e.clientY,id:e.pointerId};suppressClick=false;});gallery.addEventListener('pointerup',e=>{if(!pointer||pointer.id!==e.pointerId)return;const dx=e.clientX-pointer.x,dy=e.clientY-pointer.y;pointer=null;if(Math.abs(dx)>35&&Math.abs(dx)>Math.abs(dy)){suppressClick=true;moveAlbum(active+(dx<0?1:-1));setTimeout(()=>suppressClick=false,300);}});gallery.addEventListener('pointercancel',()=>pointer=null);
if(photos.length>1&&Number(c.albumAutoplay)>0)setInterval(()=>{const r=gallery.getBoundingClientRect();if(opened&&!document.hidden&&!motionPreference.matches&&!document.querySelector('dialog[open]')&&Date.now()-lastAlbumInteraction>Number(c.albumAutoplay)*2&&r.top<innerHeight&&r.bottom>0&&!gallery.matches(':focus-within')&&!gallery.matches(':hover'))moveAlbum(active+1,true);},Number(c.albumAutoplay));
$('close').onclick=()=>$('lightbox').close();$('prev').onclick=()=>show(current-1);$('next').onclick=()=>show(current+1);$('lightbox').addEventListener('keydown',e=>{if(e.key==='ArrowLeft')show(current-1);if(e.key==='ArrowRight')show(current+1);});$('lightbox').addEventListener('close',()=>moveAlbum(current));let x=0;$('large').addEventListener('touchstart',e=>x=e.changedTouches[0].clientX,{passive:true});$('large').addEventListener('touchend',e=>{let dx=e.changedTouches[0].clientX-x;if(Math.abs(dx)>45)show(current+(dx<0?1:-1));},{passive:true});
}
initAlbum().catch(error=>console.warn('Album:',error));
// One-shot viewport reveals: animate content, never whole tall sections or touch controls independently.
function initScrollMotion(){
  if(!('IntersectionObserver' in window)||motionPreference.matches)return;
  const groups=[
    ['.letter-panel > :not([hidden])','up',65],
    ['#story > .center > *','up',70],
    ['#story .pair img','left',0],['#story .pair > div','right',0],['#story > .signature','up',0],
    ['#countdown .count-crown,#countdown .countdown-kicker,#countdown h2,#countdown .countdown-rule','up',65],
    ['#countdown .countdown-label','up',0],['#countdown .count-unit','up',80],['#countdown .wedding-calendar,#countNote','up',70],
    ['#event .ceremony-crest,#event .family-pair,#event .ceremony-divider,#event .announcement,#event .ceremony-names,#event .ceremony-invite,#event .formal-date,#event .formal-times,#event .ceremony-place,#event .stationery-rule,#event .ceremony-card > .soft-button','up',30],
    ['.album-panel > *','up',60],
    ['.venue-copy > *','left',45],['.venue-map-column','right',0],['.venue-farewell','up',0],['#guestbook .wish-card > :not(img),#guestbook .wish-list','up',70],
    ['.gift-panel > *','up',75],['footer > *','up',65]
  ];
  const obs=new IntersectionObserver(entries=>entries.forEach(({target,isIntersecting})=>{if(isIntersecting){target.classList.add('motion-visible');obs.unobserve(target);}}),{threshold:0,rootMargin:'0px 0px -24px 0px'});
  groups.forEach(([selector,direction,step])=>document.querySelectorAll(selector).forEach((el,i)=>{el.classList.add('motion-item','motion-'+direction);el.style.setProperty('--motion-delay',Math.min(i*step,240)+'ms');obs.observe(el);}));
  document.documentElement.classList.add('motion-ready');
  document.addEventListener('focusin',e=>{const el=e.target.closest('.motion-item');if(el){el.classList.add('motion-visible');obs.unobserve(el);}});
  motionPreference.addEventListener?.('change',e=>{if(e.matches){obs.disconnect();document.documentElement.classList.remove('motion-ready');}});
}
initScrollMotion();
function updateProgress(){$('progress').style.width=100*Math.max(0,Math.min(1,scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight)))+'%';}
let progressQueued=false;addEventListener('scroll',()=>{if(!progressQueued){progressQueued=true;requestAnimationFrame(()=>{updateProgress();progressQueued=false;});}},{passive:true});addEventListener('resize',updateProgress);updateProgress();
$('share').onclick=async()=>{const url=new URL(c.siteUrl);try{if(navigator.share)await navigator.share({title:'Lê Minh & Lệ Thi — Our Forever',url:url.href});else{$('shareStatus').textContent=await copyText(url.href)?'Đã sao chép liên kết.':url.href;}}catch(e){if(e.name!=='AbortError')$('shareStatus').textContent='Hãy sao chép đường dẫn trên thanh địa chỉ.';}};

const endpoint=(c.guestbookEndpoint||'').trim();const demoKey='leminh-lethi-wishes-v11';let wishes=[];const status=$('wishStatus');function localRead(){try{const data=JSON.parse(localStorage.getItem(demoKey)||'[]');return Array.isArray(data)?data:[];}catch{return [];}}
function renderWishes(){const list=$('wishList');list.replaceChildren();if(!wishes.length){const p=document.createElement('p');p.className='empty-wishes';p.textContent='Hãy để lại lời chúc cho hai vợ chồng nhé!';list.append(p);return;}wishes.slice(0,100).forEach(w=>{const a=document.createElement('article'),head=document.createElement('div'),name=document.createElement('strong'),time=document.createElement('time'),msg=document.createElement('p');a.className='wish-entry';name.textContent=w.name;const d=new Date(w.date);time.textContent=Number.isNaN(d.getTime())?'':d.toLocaleString('vi-VN',{timeZone:'Asia/Ho_Chi_Minh'});msg.textContent=w.message;head.append(name,time);a.append(head,msg);list.append(a);});}
async function loadWishes(){if(!endpoint){wishes=localRead();renderWishes();status.textContent=c.guestbookDemo?'Chế độ xem thử: lời chúc chỉ lưu trên thiết bị này.':'Sổ lưu bút chung chưa được mở. Mong quý khách thông cảm!';$('wishSend').disabled=!c.guestbookDemo;return;}try{const r=await fetch(endpoint,{cache:'no-store',redirect:'follow'});const j=await r.json();if(!j.ok||!Array.isArray(j.wishes))throw Error();wishes=j.wishes;renderWishes();}catch{status.textContent='Chưa tải được lời chúc chung. Vui lòng thử lại sau.';}}
loadWishes();const suggestions=['Chúc Lê Minh và Lệ Thi trăm năm hạnh phúc, mãi yêu thương và đồng hành cùng nhau!','Chúc Lê Minh và Lệ Thi có một mái ấm ngập tràn tiếng cười và yêu thương.','Chúc hai vợ chồng mãi hạnh phúc, cùng viết nên thật nhiều kỷ niệm đẹp.'];let si=0;$('wishSuggest').onclick=()=>{$('wishText').value=suggestions[si++%suggestions.length];$('wishText').focus();};let sending=false,lastSent=0;$('wishForm').addEventListener('submit',async e=>{e.preventDefault();if(sending||(!endpoint&&!c.guestbookDemo))return;if(e.target.elements.website.value)return;if(Date.now()-lastSent<15000){status.textContent='Lời chúc vừa được gửi. Vui lòng đợi một chút trước khi gửi tiếp.';return;}const name=$('wishName').value.trim(),message=$('wishText').value.trim();if(!name||!message){status.textContent='Vui lòng nhập họ tên và lời chúc.';return;}const w={name,message,date:new Date().toISOString()};sending=true;$('wishSend').disabled=true;try{if(endpoint){status.textContent='Đang gửi lời chúc…';const r=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'text/plain;charset=UTF-8'},body:JSON.stringify({name,message,website:e.target.elements.website.value}),redirect:'follow',signal:typeof AbortSignal.timeout==='function'?AbortSignal.timeout(20000):undefined});const j=await r.json();if(!j.ok)throw Error(j.error||'');await loadWishes();status.textContent=j.pending?'Xin cảm ơn quý khách! Lời chúc đang chờ duyệt.':'Xin cảm ơn quý khách đã gửi lời chúc!';}else{wishes=[w,...localRead()].slice(0,100);localStorage.setItem(demoKey,JSON.stringify(wishes));renderWishes();status.textContent='Đã lưu bản xem thử trên thiết bị này; chưa gửi lên sổ chung.';}lastSent=Date.now();$('wishForm').reset();const card=document.querySelector('.wish-card');card.classList.remove('letter-sent');void card.offsetWidth;card.classList.add('letter-sent');setTimeout(()=>card.classList.remove('letter-sent'),900);}catch(err){status.textContent=err.message==='duplicate'?'Lời chúc này đã được gửi.':err.message==='rate'?'Có nhiều lời chúc đang gửi. Vui lòng thử lại sau.':err.message==='invalid'?'Vui lòng kiểm tra họ tên và lời chúc, không chèn liên kết.':'Chưa gửi được lời chúc. Vui lòng thử lại.';}finally{sending=false;$('wishSend').disabled=!endpoint&&!c.guestbookDemo;}});

// Pause decorative animations off-screen and in background tabs.
if('IntersectionObserver' in window){const io=new IntersectionObserver(entries=>entries.forEach(e=>e.target.classList.toggle('offscreen',!e.isIntersecting)));document.querySelectorAll('.wedding-calendar,.gift-token,.letter-emblem').forEach(el=>io.observe(el));}
document.addEventListener('visibilitychange',()=>document.body.classList.toggle('page-hidden',document.hidden));
