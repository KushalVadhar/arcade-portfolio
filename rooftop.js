// Optional rooftop interactions. Scene links and section anchors can coexist.
(() => {
  const root = document.documentElement;
  const controls = [...document.querySelectorAll('[data-sky]')];
  const scenes = controls.map(button => button.dataset.sky);
  const status = document.getElementById('sky-message');
  const weather = document.querySelector('.weather');
  const pet = document.getElementById('pet');
  const gift = document.getElementById('gift');
  const wallpaper = gift.querySelector('a');
  let current = document.getElementById('panorama');
  let request = 0;
  let pending = null;

  function closeGift(restoreFocus = false){
    gift.hidden = true;
    pet.setAttribute('aria-expanded','false');
    if(restoreFocus)pet.focus({preventScroll:true});
  }

  function present(scene){
    root.dataset.scene = scene;
    const active = controls[scenes.indexOf(scene)];
    const label = active.getAttribute('aria-label');
    controls.forEach(button => button.setAttribute('aria-pressed',button === active));
    status.textContent = label+' scene';
    wallpaper.href = current.src;
    wallpaper.download = 'Kushal-Vadhar-'+label+'.webp';
    weather.replaceChildren();
    const count = {sunset:0,moonrise:3,sakura:13}[scene];
    for(let i=0;i<count;i++){
      const fleck = document.createElement('i');
      fleck.style.left = (scene==='moonrise' ? 49+i*21 : 55+(i*23)%49)+'%';
      fleck.style.top = (scene==='moonrise' ? 3+i*5 : 9+(i*7)%21)+'%';
      fleck.style.animationDelay = -(i*3.47)+'s';
      if(scene==='sakura')fleck.style.animationDuration = 7+i%5+'s';
      weather.append(fleck);
    }
  }
  present(firstSky);

  function rememberScene(scene){
    const url = new URL(location.href);
    if(scene===defaultSky)url.searchParams.delete('scene');
    else url.searchParams.set('scene',scene);
    try { history.replaceState(history.state,'',url); } catch { /* File previews can disallow query edits. */ }
  }

  async function selectScene(scene,writeUrl=true){
    const id = ++request;
    closeGift();
    pending = null;
    for(const button of controls)button.classList.remove('loading','failed');
    if(scene===root.dataset.scene)return;
    const button = controls[scenes.indexOf(scene)];
    pending = scene;
    const next = new Image(1672,941);
    next.alt = '';
    next.src = 'assets/'+scene+'.webp';
    const timer = setTimeout(()=>{
      if(id===request)button.classList.add('loading');
    },240);
    try {
      // Keep the old artwork untouched until the new bitmap is ready.
      await next.decode();
    } catch {
      if(id!==request)return;
      pending = null;
      button.classList.add('failed');
      status.textContent = 'Scene unavailable. Try again.';
      setTimeout(()=>button.classList.remove('failed'),2400);
      if(!writeUrl)rememberScene(root.dataset.scene);
      return;
    } finally {
      clearTimeout(timer);
      if(id===request)button.classList.remove('loading');
    }
    // Ignore out-of-order downloads when several choices were made quickly.
    if(id!==request)return;
    pending = null;
    const previous = current;
    previous.parentElement.querySelector('.leaving')?.remove();
    previous.removeAttribute('id');
    next.id = 'panorama';
    previous.before(next);
    current = next;
    if(motion.matches)previous.remove();
    else {
      previous.className = 'leaving';
      setTimeout(()=>previous.remove(),480);
    }
    present(scene);
    if(writeUrl){
      rememberScene(scene);
      const note = {sunset:523,moonrise:659,sakura:784}[scene];
      tone(note,.16,.055);
      tone(note*1.5,.16,.13);
    }
  }

  controls.forEach(button=>button.addEventListener('click',()=>selectScene(button.dataset.sky)));
  document.getElementById('sky-switch').onclick=()=>{
    const index = scenes.indexOf(pending || root.dataset.scene);
    selectScene(scenes[(index+1)%scenes.length]);
  };
  window.addEventListener('popstate',()=>{
    selectScene(readSky(),false);
  });

  pet.onclick=()=>{
    if(!gift.hidden){closeGift();return;}
    pet.setAttribute('aria-expanded','true');
    gift.hidden=false;
    tone(740,.13,.04);
    tone(988,.22,.14);
    if(motion.matches)return;
    for(const dx of [-39,0,39]){
      const heart = document.createElement('span');
      heart.className = 'love';
      heart.style.setProperty('--drift',dx+'px');
      heart.innerHTML = '<svg aria-hidden="true"><use href="#heart"/></svg>';
      pet.append(heart);
      setTimeout(()=>heart.remove(),800);
    }
  };
  gift.querySelector('button').onclick=()=>closeGift(true);
  document.addEventListener('keydown',event=>{
    if(event.key==='Escape'&&!gift.hidden)closeGift(true);
  });
  function dismissOutside(event){
    if(!gift.hidden && !gift.contains(event.target) && !pet.contains(event.target))closeGift();
  }
  document.addEventListener('pointerdown',dismissOutside);
  document.addEventListener('focusin',dismissOutside);
})();

// Click fires after a completed tap, so scrolling the page never triggers a burst.
(() => {
  const rooftop = document.getElementById('home');
  const bursts = new Set();
  rooftop.addEventListener('click',event=>{
    if(motion.matches || event.defaultPrevented || event.target.closest('a,button,#gift,.hud'))return;
    if(bursts.size>=3)return;
    const scene = document.documentElement.dataset.scene;
    const box = rooftop.getBoundingClientRect();
    const burst = document.createElement('span');
    burst.className = 'sky-burst';
    burst.dataset.effect = scene;
    burst.setAttribute('aria-hidden','true');
    burst.style.left = event.clientX-box.left+'px';
    burst.style.top = event.clientY-box.top+'px';

    const petals = scene==='sakura';
    const count = scene==='sunset' ? 16 : 10;
    const phase = Math.random()*.6;
    for(let i=0;i<count;i++){
      const spark = document.createElement('i');
      const angle = phase+i*2*Math.PI/count;
      const radius = (i%2 ? 48 : 76)+Math.random()*14;
      const x = Math.cos(angle)*radius;
      const y = Math.sin(angle)*radius*(petals ? .55 : 1);
      spark.style.setProperty('--x',Math.round(x)+'px');
      spark.style.setProperty('--y',Math.round(y)+'px');
      spark.style.setProperty('--angle',Math.round(angle*180/Math.PI)+'deg');
      spark.style.animationDuration = (petals ? 950 : 650)+Math.round(Math.random()*200)+'ms';
      burst.append(spark);
    }
    rooftop.append(burst);
    bursts.add(burst);
    setTimeout(()=>{
      burst.remove();
      bursts.delete(burst);
    },1200);
  });
})();
