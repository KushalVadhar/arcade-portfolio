'use strict';
const $ = selector => document.querySelector(selector);
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const home = $('#home');

// A custom block alphabet on an 8 x 9 grid. The front and back of the sign
// share the same geometry so the text stays crisp at any viewport size.
const letters = {
  K:'M0 0H2.5V3.5H4V2.5H5V1H6V0H8V2H7V3.5H6V5H7V6.5H8V9H5.5V7.5H4.5V6H2.5V9H0Z',
  U:'M0 0H2.5V7H5.5V0H8V8H7V9H1V8H0Z',
  S:'M1 0H8V2H2.5V3.5H7V4.5H8V8H7V9H0V7H5.5V5.5H1V4.5H0V1H1Z',
  H:'M0 0H2.5V3.5H5.5V0H8V9H5.5V5.5H2.5V9H0Z',
  A:'M0 2H1V1H2V0H6V1H7V2H8V9H5.5V6.5H2.5V9H0ZM2.5 2.5V4.5H5.5V2.5Z',
  L:'M0 0H2.5V7H8V9H0Z',
  V:'M0 0H2.5V5H3.5V6.5H4.5V5H5.5V0H8V6H7V7.5H6V9H2V7.5H1V6H0Z',
  D:'M0 0H6V1H7V2H8V7H7V8H6V9H0ZM2.5 2V7H5.5V2Z',
  R:'M0 0H7V1H8V5H6.5V6.5H8V9H5.5V7.5H4V6H2.5V9H0ZM2.5 2V4H5.5V2Z'
};
function lettering(word, y, colors) {
  const glyphs = [...word].map((l,i) => `<path transform="translate(${i*9.2} 0)" d="${letters[l]}"/>`).join('');
  return `<g transform="translate(0 ${y})" fill-rule="evenodd">
    <defs><g id="${word}">${glyphs}</g></defs>
    <use href="#${word}" stroke="#130b27" fill="#130b27" stroke-width=".95" y="1.55"/>
    <use href="#${word}" stroke="#130b27" stroke-width=".95" y="1"/>
    <use href="#${word}" stroke="#130b27" stroke-width=".95"/>
    <use href="#${word}" y="1" fill="${colors[2]}"/>
    <use class="rim" href="#${word}" y=".55" fill="${colors[1]}"/>
    <use class="face" href="#${word}" fill="${colors[0]}"/>
    </g>`;
}
$('.wordmark').innerHTML = `<svg viewBox="0 0 54 21.6">${lettering('KUSHAL',0,['#fff9e8','#d9c7e2','#9181b1'])}${lettering('VADHAR',11.6,['var(--title-face)','var(--title-rim)','var(--title-base)'])}</svg>`;
for (let i=0; i<28; i++) {
  const star = document.createElement('i');
  const size = i%4 ? 2 : 3;
  star.style.cssText = `left:${(i*37+4)%99}%;top:${(i*23+3)%29}%;width:${size}px;height:${size}px;animation-delay:-${i*.37}s`;
  $('.sparkles').append(star);
}
new IntersectionObserver(([entry])=>{
  home.classList.toggle('asleep', !entry.isIntersecting);
}).observe(home);
let nextFrame = 0;
const faces = document.querySelectorAll('.face');
const rims = document.querySelectorAll('.rim');
function shift(x,y) {
  cancelAnimationFrame(nextFrame);
  nextFrame = requestAnimationFrame(() => {
    home.style.setProperty('--mx', x);
    home.style.setProperty('--my', y);
    home.style.setProperty('--title-x', Math.round(x*6)+'px');
    home.style.setProperty('--title-y', Math.round(y*4)+'px');
    // Shift successive pixel layers in proportion to their distance from the sky.
    for(const face of faces) face.setAttribute('x', x*.34);
    for(const rim of rims) rim.setAttribute('x', x*.17);
  });
}
home.addEventListener('pointermove', e => {
  if (!motion.matches && e.pointerType==='mouse') shift(2*e.clientX/innerWidth-1,2*e.clientY/innerHeight-1);
});
home.addEventListener('pointerleave',()=>shift(0,0));
motion.addEventListener('change',()=>{shift(0,0);updateNav();});

const nav = $('#nav');
const menu = $('#menu');
function setMenu(open){
  menu.setAttribute('aria-expanded',open);
  nav.classList.toggle('open',open);
}
menu.onclick = () => setMenu(!nav.classList.contains('open'));
document.addEventListener('click', e => { if (!menu.contains(e.target)) setMenu(false); });
document.addEventListener('keydown',e=>{
  if(e.key==='Escape' && nav.classList.contains('open')) {setMenu(false);menu.focus();}
});
const links = [...document.querySelectorAll('#nav a:not([href="#profile"]), .contact-link')];
const sections = links.map(a=>$(a.hash));
const rail = $('.rail');
const skyline = $('.sky');
const stars = $('.sparkles');
const night = $('.night');
const loadNight = new IntersectionObserver(([entry],observer)=>{
  if(!entry.isIntersecting)return;
  const scene=night.querySelector('img');
  scene.src=scene.dataset.src;
  observer.disconnect();
},{rootMargin:'750px 0px'});
loadNight.observe(night);
const progress = $('.progress span');
// Rasterize two pixel panoramas once. Only their transforms change on scroll.
function paintCity(canvas,near){
  const ctx=canvas.getContext('2d');
  const fill=(x,y,w,h,color)=>{
    ctx.fillStyle=color;
    ctx.fillRect(x,y,w,h);
  };
  let seed=near?117:38;
  const roll=limit=>{
    seed=seed*16807%2147483647;
    return seed%limit;
  };
  if(!near){
    for(let i=0;i<180;i++)fill(roll(900),roll(68),1,1,'#fff4ccbb');
    for(let i=0;i<40;i++)fill(roll(900),29+roll(33),roll(60),1,'#ff65a94d');
  }
  const windows=near?['#6eeeff','#a47aff','#ff878b','#ffcf65']:['#dd76be','#8a67cc'];
  for(let x=-2;x<900;){
    const width=near?12+roll(19):5+roll(12);
    const y=near?53+roll(41):43+roll(32);
    const color=near?'#151238':'#492370';
    fill(x,y,width,115-y,color);
    fill(x,y,2,115-y,near?'#372862':'#70367e');
    fill(x+3,y-3,width-5,3,color);
    if(!roll(4)){
      fill(x+4,y-16,1,13,color);
      fill(x+4,y-16,1,1,'#ff8275');
    }
    const tint=windows[roll(windows.length)];
    for(let row=y+3;row<106;row+=4){
      for(let col=x+3;col<x+width-2;col+=4){
        if(!roll(3))fill(col,row,2,1,tint);
      }
    }
    x+=width+roll(near?13:3);
  }
}
paintCity($('.horizon'),false);
paintCity($('.blocks'),true);
const clamp = n=>Math.max(0, Math.min(1,n));
let activeIndex = -1;
let scheduled = false;
// Read geometry before updating transforms. Keep normal native scrolling and
// skip offscreen scenes. The train travels once per crossing, in either direction.
function updateNav(){
  scheduled = false;
  const distance = document.documentElement.scrollHeight-innerHeight;
  const atEnd = scrollY >= distance-3;
  const index = atEnd ? links.length-1 : sections.findLastIndex(el=>el.getBoundingClientRect().top<=innerHeight*.3);
  const crossing = rail.getBoundingClientRect();
  const height = home.offsetHeight;
  const remaining = Math.max(0,distance-scrollY);
  $('#top').classList.toggle('opaque', scrollY>28);
  progress.style.transform='scaleX('+clamp(scrollY/Math.max(1,distance))+')';
  if(index!==activeIndex){
    links[activeIndex]?.removeAttribute('aria-current');
    links[index]?.setAttribute('aria-current','location');
    activeIndex=index;
  }
  if(motion.matches){
    for(const layer of [skyline,stars,night,...rail.children])layer.style.removeProperty('translate');
    return;
  }
  if(scrollY<=height){
    const offset = Math.max(0,scrollY);
    skyline.style.translate='0 '+Math.round(offset*(innerWidth>740 ? .24 : .13))+'px';
    stars.style.translate='0 '+Math.round(offset*.15)+'px';
  }
  if(crossing.top<innerHeight && crossing.bottom>0){
    const t = clamp((innerHeight-crossing.top)/(innerHeight+crossing.height))-.5;
    rail.children[0].style.translate= (t*-3)+'% '+(t*8)+'%';
    rail.children[1].style.translate= (t*-10)+'% '+(t*3)+'%';
    rail.children[3].style.translate= Math.round(t*(innerWidth+crossing.height*2.5)*1.3)+'px 0';
  }
  if(remaining<=innerHeight)night.style.translate='0 '+Math.round(-remaining*.13)+'px';
}
addEventListener('scroll',()=>{
  if(!scheduled) {scheduled=true;requestAnimationFrame(updateNav);}
},{passive:true});
addEventListener('resize',updateNav);
updateNav();
$('footer').insertBefore($('.social').cloneNode(true),$('footer').lastElementChild);
const address = $('.email a').textContent;
async function copyText(value, message, success){
  clearTimeout(message.timeout);
  message.replaceChildren();
  try {
    await navigator.clipboard.writeText(value);
    message.textContent=success;
    message.timeout=setTimeout(()=>message.textContent='',2600);
  } catch {
    const field=document.createElement('textarea');
    field.readOnly=true;
    field.rows=1;
    field.value=value;
    field.setAttribute('aria-label','Select and copy');
    message.replaceChildren(field);
    field.focus();
    field.select();
  }
}
$('#copy').onclick=()=>copyText(address,$('#message'),'Email copied');
const composer=$('#compose');
const draft=$('#draft');
$('#write').onclick=$('.mailbox').onclick=()=>{
  composer.showModal();
  composer.scrollTop=0;
};
function draftData(){
  const values = new FormData(draft);
  const subject=values.get('subject').trim();
  const body=values.get('body').trim();
  if(!subject||!body){
    draft.querySelector('.feedback').textContent='Please enter a subject and message.';
    draft.elements[subject?'body':'subject'].focus();
    return;
  }
  return {subject,body};
}
draft.onsubmit=e=>{
  e.preventDefault();
  const data=draftData();
  if(!data)return;
  location.href='mailto:'+address+'?subject='+encodeURIComponent(data.subject)+'&body='+encodeURIComponent(data.body);
  draft.querySelector('.feedback').textContent='No email app? Copy your draft to paste into webmail.';
};
$('#copy-draft').onclick=()=>{
  if(!draft.reportValidity())return;
  const data=draftData();
  if(data)copyText('To: '+address+'\nSubject: '+data.subject+'\n\n'+data.body,draft.querySelector('.feedback'),'Draft copied');
};

let audio;
const sound = $('#sound-switch');
function tone(frequency, length=.09, delay=0){
  if(!audio || sound.getAttribute('aria-pressed')!=='true') return;
  const osc = audio.createOscillator(), gain = audio.createGain();
  const t = audio.currentTime+delay;
  osc.type='square';
  osc.frequency.value=frequency;
  gain.gain.setValueAtTime(.025,t);
  gain.gain.exponentialRampToValueAtTime(.0001,t+length);
  osc.connect(gain).connect(audio.destination);
  osc.start(t);
  osc.stop(t+length);
}
sound.onclick = () => {
  const on = sound.getAttribute('aria-pressed')!=='true';
  sound.setAttribute('aria-pressed',on);
  sound.title = on?'Turn sound off':'Turn sound on';
  if(on){
    audio ||= new AudioContext();
    audio.resume();
    tone(440); tone(660,.12,.08); tone(880,.14,.16);
  }
};
document.addEventListener('click',e=>{
  if(e.target.closest('a,button:not(#sound-switch)')) tone(590);
});

const projects = [
  {
    name:'Nexus AI', repo:'nexus-ai', stack:'Flutter · FastAPI · SQLite', color:'#64f3f4',
    summary:'A visual editor for tracing an AI response back to the step that changed it.',
    story:'I built a visual editor for web and Android that lets you trace an unexpected AI answer back to the step that changed it.',
    build:'FastAPI streams events to Flutter. SQLite saves each run alongside the workflow version, so you can rewind, branch from a checkpoint and compare results.',
    image:'assets/nexus.webp',
    icon:['.......ww.......','.....wwaaww.....','...wwaaaabbww...','.wwaaaabbbbbww.','wwaaabbbbbbbbbww','wawbbbbbbbbbbwcw','waaawbbbbbbwcccw','waaaaawbbwcccccw','waaaaaawwccccccw','waaaaabwwccccccw','waaabbbwwccccccw','.wwbbbbwwccccww.','...wwbbwwccww...','.....wwwwww.....','.......ww.......']
  },
  {
    name:'Research Assistant', repo:'AI-Powered-Research-Assistant-', stack:'Flutter · Gemini · pgvector', color:'#cb9cff',
    summary:'Ask a question across papers and check the exact page and quote behind the answer.',
    story:'A research tool needs to show its sources. I built a document pipeline for PDF, DOCX and TXT files that preserves page numbers as it breaks text into searchable chunks.',
    build:'The FastAPI service retrieves relevant passages with pgvector. Gemini uses them to answer follow-up questions and compare documents. The project includes 79 automated tests.',
    icon:['.......w........','......www....w..','.......w........','.wwwww....wwwww.','.waaaaw..waaaaw.','wwbbaaawwaaabbww','wwaabaawwaabaaww','wwbbbaawwaabbbww','wwaaaaawwaaaaaww','wwbbbaawwaabbbww','wwaaaaawwaaaaaww','w.wwwwawwawwww.w','bbbbbbwwwwbbbbbb','cccccccbbccccccc']
  },
  {
    name:'LinguaVision AI', repo:'LinguaVision-AI-', stack:'Flutter · ML Kit · Firebase', color:'#ff97b4',
    summary:'Point a camera at everyday objects to turn them into vocabulary and quizzes.',
    story:'I wanted a way to practice a new language using the things around me. The app detects objects on the device with Google ML Kit and asks Gemini for context-specific words and questions.',
    build:'I built spaced repetition into the flashcards so learners can revisit words over time. Firebase keeps their learning progress in sync.',
    icon:['.....wwwwww.....','..ww.wbbbbw.....','.wwwwwwwwwwwwww.','waaaaawwwwaaaaaw','waaaawbbbbwaaaww','wbbbwbbccbbwbbbw','wbbbwccwwccwbbbw','wbbbwccwcccwbbbw','wbbbwccccccwbbbw','wbbbbwccccwbbbbw','waaaaawwwwaaaaaw','.wwwwwwwwwwwwww.']
  },
  {
    name:'QuestPulse', repo:'flutter-geotagged-questionnaire-app', stack:'Flutter · Dart · Hive', color:'#61efb5',
    summary:'GPS-tagged surveys for field teams working beyond reliable network coverage.',
    story:'What happens when a surveyor loses signal during a visit? I built QuestPulse to capture responses and their GPS coordinates in the field.',
    build:'The Flutter client uses Hive to keep survey data on the device. The team can review collected answers even while offline.',
    icon:['.....wwwwww.....','...wwaaaaaaww...','..waaaaabbbbbw..','..waaaawwwbbbw..','..waaawcccwbbw..','..waaawcccwbbw..','..wbaabwwwbbbw..','...wbaabbbbbw...','....wbbbbbbw....','.....wbbbbw.....','......wbbw......','.......ww.......','................','....cccccccc....']
  },
  {
    name:'Live Streaming', repo:'Video-Streaming-App', stack:'Flutter · Go · Agora', color:'#ffd277',
    summary:'Host live video sessions or join a stream from a Flutter app.',
    story:'I built a mobile video player with recorded content and live rooms. Viewers can sign in using their phone number or email.',
    build:'I connected Flutter to Agora for live video and used Firebase Authentication for sign-in. A Go service issues session tokens for authenticated users.',
    icon:['....w......w....','.....w....w.....','......w..w......','.wwwwwwwwwwwwww.','waaaaaaaaaaaaaaw','wacccccccccabbaw','waccwccccccaccaw','waccwwwccccaaaaw','waccwwwwwccabbaw','waccwwwccccaccaw','waccwccccccaaaaw','wacccccccccabbaw','.wwwwwwwwwwwwww.','..bb........bb..']
  },
  {
    name:'Offline Sync Queue', repo:'-OfflineFirst-Flutter-App', stack:'Flutter · Dart · Offline sync', color:'#91b2ff',
    summary:'Read cached articles and save changes that sync when the connection returns.',
    story:'When someone taps retry twice, the app should still save a change only once. I built a reading app around that constraint.',
    build:'The client displays locally cached articles right away. Changes made offline wait in a queue that retries work when the device reconnects and avoids repeating completed actions.',
    icon:['..........w.....','....wwwwwwww....','..wwaaaaaaaaw...','.waaabbbbbaw....','.waab.....w.....','waab............','waab........baaw','waab........baaw','............baaw','.....w.....baaw.','....wabbbbbaaaw.','...waaaaaaaaww..','....wwwwwwww....','.....w..........']
  }
];

// Cartridge covers are tiny static pixel scenes, drawn once at native resolution.
function drawCover(canvas, project, seed) {
  const ctx = canvas.getContext('2d');
  const color = project.color;
  const rect=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h);};
  const sky = ctx.createLinearGradient(0,0,0,72);
  sky.addColorStop(0,'#100e32'); sky.addColorStop(1,color);
  rect(0,0,200,112,sky);
  for(let i=0;i<48;i++) rect((i*37+seed*51)%200,(i*i*23+seed*7)%55,1,1,'#fff9');
  for(let i=0;i<40;i++){
    const h = 4+((i+seed)*61%23);
    rect(i*5,75-h,5,h,'#16113cd9');
    for(let j=4;j<h;j+=4)rect(i*5+2,75-j,1,2,color+'88');
  }
  rect(0,75,200,37,'#100d2c');
  for(let y=76;y<112;y+=Math.ceil((y-71)/3)) rect(0,y,200,1,color+'60');
  for(let x=-250;x<500;x+=35){
    ctx.beginPath();ctx.moveTo(100+(x-100)*.21,75);ctx.lineTo(x,112);
    ctx.strokeStyle=color+'55';ctx.stroke();
  }
  rect(73,91,54,3,'#090720');
  const paint={w:'#fff9eb',a:color,b:color+'97',c:'#241743'};
  const top=Math.round(51-project.icon.length*2);
  for(const outline of [true,false]){
    project.icon.forEach((row,y)=>[...row].forEach((p,x)=>{
      if(p==='.'){return;}
      const u=68+x*4,v=top+y*4;
      if(outline)rect(u-2,v-2,8,10,'#120e32');
      else rect(u,v,4,4,paint[p]);
    }));
  }
}
const projectDialog = $('#project');
const recruiter = $('#recruiter');
const playerCard = $('#player-card');
const flip = $('#flip');
function setCardSide(back){
  flip.classList.toggle('flipped',back);
  flip.setAttribute('aria-label',back ? 'Portfolio QR code. Flip to portrait' : 'Flip player card to show portfolio QR code');
  flip.style.removeProperty('--tilt');
  flip.style.removeProperty('--glint');
}
function openPlayerCard(){
  // Leave collectible artwork off the initial page load.
  for(const image of playerCard.querySelectorAll('img[data-src]')){
    image.src=image.dataset.src;
    image.removeAttribute('data-src');
  }
  setCardSide(false);
  playerCard.showModal();
  playerCard.scrollTop=0;
}
flip.onclick=()=>{
  setCardSide(!flip.classList.contains('flipped'));
  tone(880,.12,.06);
};
flip.onpointermove=event=>{
  // Keep the QR code flat to help phone cameras read it.
  if(motion.matches || event.pointerType!=='mouse' || flip.classList.contains('flipped'))return;
  const box=flip.getBoundingClientRect();
  const x=clamp((event.clientX-box.left)/box.width);
  const y=clamp((event.clientY-box.top)/box.height);
  flip.style.setProperty('--tilt',`rotateX(${(0.5-y)*16}deg) rotateY(${(x-0.5)*22}deg)`);
  flip.style.setProperty('--glint', (x*75+y*25)+'%');
};
flip.onpointerleave=()=>{
  flip.style.removeProperty('--tilt');
  flip.style.removeProperty('--glint');
};
const projectRoute = p=>'#work/'+p.name.toLowerCase().replaceAll(' ','-');
function openProject(p,index){
  $('#details').innerHTML = `<div class="kicker pixel" style="color:${p.color}">Project 0${index+1}</div>
    <h2 id="project-title">${p.name}</h2>
    <div class="stack" style="--accent:${p.color}">${p.stack}</div>
    <p>${p.story}</p>
    ${p.image?`<div id="replay"></div><a class="screenshot" href="${p.image}" target="_blank" rel="noopener">Open the full Nexus AI screenshot <svg><use href="#arrow"/></svg></a>`:''}
    <p>${p.build}</p>
    <div class="dialog-actions">
      <a class="btn pixel" href="https://github.com/KushalVadhar/${p.repo}" target="_blank" rel="noopener"><svg><use href="#github"/></svg>View on GitHub</a>
      <button class="copy-link" data-share><svg><use href="#link-icon"/></svg>Copy project link</button>
    </div>
    <div class="feedback" role="status"></div>`;
  if(p.image)window.renderNexusPreview($('#replay'));
  projectDialog.showModal();
  projectDialog.scrollTop=0;
}
// Standalone links open the same panels as clicks. Back restores the prior
// panel or the page, including the reader's original scroll position.
function syncPanel(){
  const hash=location.hash;
  const index=projects.findIndex(p=>projectRoute(p)===hash);
  if(projectDialog.open)projectDialog.close();
  if(recruiter.open)recruiter.close();
  if(playerCard.open)playerCard.close();
  if(hash==='#card')openPlayerCard();
  else if(hash==='#profile'){
    recruiter.showModal();
    recruiter.scrollTop=0;
  }else if(index!==-1) openProject(projects[index],index);
}
function showPanel(hash){
  setMenu(false);
  history.pushState({panel:true},'',hash);
  syncPanel();
}
function dismiss(dialog){
  if(dialog!==recruiter && dialog!==projectDialog && dialog!==playerCard){
    dialog.close();
    return;
  }
  if(history.state?.panel){
    history.back();
  }else{
    const target=dialog===projectDialog ? '#projects' : '#home';
    history.replaceState(null,'',target);
    dialog.close();
    $(target).scrollIntoView({behavior:'instant'});
  }
}
document.addEventListener('click',event=>{
  const share=event.target.closest('[data-share]');
  if(share){
    copyText(location.href,share.closest('dialog').querySelector('.feedback'),'Link copied');
  }
  const a=event.target.closest('a[href="#profile"], a[href="#card"], #samples a');
  if(a && !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey){
    event.preventDefault();
    showPanel(a.hash);
  }
});
window.addEventListener('hashchange',syncPanel);
projects.forEach((project,i)=>{
  const cart = document.createElement('button');
  cart.className='cart';
  cart.setAttribute('aria-haspopup','dialog');
  cart.style.setProperty('--accent',project.color);
  cart.innerHTML=`<span class="case">
    <span class="cover" aria-hidden="true"><canvas width="200" height="112"></canvas><span class="pixel">0${i+1}</span>${i===0?'<b class="pixel">▶ Try demo</b>':''}</span>
    <span class="cart-info"><span class="cart-title">${project.name}<svg><use href="#arrow"/></svg></span>
    <span class="summary">${project.summary}</span><span class="stack">${project.stack}</span></span></span>`;
  drawCover(cart.querySelector('canvas'),project,i);
  cart.onpointermove=e=>{
    if(motion.matches || e.pointerType!=='mouse')return;
    const r = cart.getBoundingClientRect();
    cart.style.setProperty('--rx', (0.5-(e.clientY-r.top)/r.height)*14+'deg');
    cart.style.setProperty('--ry', ((e.clientX-r.left)/r.width-.5)*16+'deg');
  };
  cart.onclick=()=>showPanel(projectRoute(project));
  $('#collection').append(cart);
});
document.querySelectorAll('dialog').forEach(dialog=>{
  dialog.querySelector('.close').onclick=()=>dismiss(dialog);
  dialog.addEventListener('cancel',e=>{e.preventDefault();dismiss(dialog);});
  dialog.addEventListener('click',event=>{
    if(event.target!==dialog) return;
    const r=dialog.getBoundingClientRect();
    if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)dismiss(dialog);
  });
});
syncPanel();
