// Neon Rush. Project world coordinates into a small pixel buffer and draw
// from back to front. Nothing is rendered while the dialog is closed.
(() => {
  const dialog = $('#arcade');
  const canvas = $('#track');
  const ctx = canvas.getContext('2d', {alpha:false});
  const panel = $('#game-panel');
  const start = $('#start');
  const pauseButton = $('#pause');
  const score = $('#points');
  const bestLabel = $('#best');
  const skyline = document.createElement('canvas');
  skyline.width = 480;
  skyline.height = 300;
  const bg = skyline.getContext('2d');
  const sunset = bg.createLinearGradient(0,0,0,108);
  sunset.addColorStop(0,'#191047');
  sunset.addColorStop(.55,'#973777');
  sunset.addColorStop(1,'#fa7761');
  bg.fillStyle = sunset;
  bg.fillRect(0,0,480,300);
  bg.fillStyle = '#ffda66';
  bg.beginPath();
  bg.arc(240,80,48,0,Math.PI*2);
  bg.fill();
  for(let y=68;y<107;y+=9){
    bg.fillStyle=sunset;
    bg.fillRect(188,y,104,Math.floor((y-50)/10));
  }
  for(let i=0;i<48;i++){
    const x=i*10;
    const y=95-Math.floor((i*139%61)*Math.abs(x-240)/230);
    bg.fillStyle='#29194d';
    bg.fillRect(x,y,10,112-y);
    bg.fillStyle=i%2?'#e15ec6':'#71ffff';
    for(let j=y+5;j<105;j+=6)bg.fillRect(x+3,j,3,2);
  }
  bg.fillStyle='#170e35';
  bg.fillRect(0,110,480,190);

  // Camera faces +Z. A lane is two units wide.
  function polygon(color,...vertices){
    ctx.fillStyle=color;
    ctx.beginPath();
    for(const [x,y,z] of vertices){
      ctx.lineTo(Math.round(240+x*260/z),Math.round(94+(2.45-y)*260/z));
    }
    ctx.closePath();
    ctx.fill();
  }
  function plane(c,x1,x2,z1,z2,y=0){
    polygon(c,[x1,y,z1],[x2,y,z1],[x2,y,z2],[x1,y,z2]);
  }
  function box(x,y,z,w,h,d,front,side,top){
    const l=x-w/2,r=x+w/2,f=z-d/2,b=z+d/2,t=y+h;
    const s=x<0?r:l;
    polygon(side,[s,y,f],[s,y,b],[s,t,b],[s,t,f]);
    plane(top,l,r,f,b,t);
    polygon(front,[l,y,f],[r,y,f],[r,t,f],[l,t,f]);
  }
  function gold(x,z,angle){
    const corners=[];
    for(let i=0;i<4;i++){
      const theta=angle+i*Math.PI/2;
      corners.push([x+.53*Math.sin(theta),z+.53*Math.cos(theta)]);
    }
    const h=.54+.09*Math.sin(angle*1.5);
    plane('#100923',x-.5,x+.5,z-.5,z+.5);
    for(let i=0;i<4;i++){
      const [a,b]=corners[i], [c,d]=corners[(i+1)%4];
      if(a*(d-b)-b*(c-a)<=0)continue;
      polygon(i%2?'#ffad19':'#ffda38',[a,h,b],[c,h,d],[c,h+.76,d],[a,h+.76,b]);
    }
    polygon('#fff4ab',...corners.map(([u,v])=>[u,h+.76,v]));
  }
  let rows, lane, carX, distance, points, last, frame, best=0, state='ready';
  try {best=Number(localStorage.getItem('kv-best'))||0;} catch {}
  const format=n=>String(n).padStart(4,'0');
  function refreshScore(){
    score.textContent=format(points);
    bestLabel.textContent=format(Math.max(best,points));
  }
  function reset(){
    lane=carX=points=distance=0;
    rows=[{z:17,coin:0,wall:1},{z:32,coin:-1,wall:0},{z:47,coin:1,wall:-1}];
    refreshScore();
  }
  function draw(){
    ctx.drawImage(skyline,0,0);
    plane('#221b4a',-3,3,2.8,70);
    for(let i=-11;i<=11;i++){
      plane('#674ca2',i-.012,i+.012,2.8,70);
    }
    for(let i=0;i<25;i++){
      const z=2.8+i*2.5+2.5-distance%2.5;
      plane('#694696',-20,20,z,z+.045);
      for(const x of [-1,1])plane('#9288e9',x-.02,x+.02,z,z+1);
    }
    for(const x of [-3,3])plane('#ff57c8',x-.06,x+.06,2.8,65);
    for(let i=9;i>=0;i--){
      const z=3+i*6+6-distance%6;
      for(const x of [-3.35,3.35]){
        box(x,0,z,.1,2.5,.1,'#9674e7','#403c9b','#ffffff');
        box(x,2.3,z,.2,1,.2,'#7cfff9','#29c0ee','#fff');
      }
    }
    for(let i=rows.length-1;i>=0;i--){
      const {z,coin,wall,collected}=rows[i];
      if(!collected)gold(coin*2,z,distance*.22);
      const x=wall*2;
      box(x,0,z,1.76,1.12,.72,'#db2465','#8c164f','#ff94bb');
      for(const y of [.2,.8])box(x,y,z-.38,1.74,.12,.02,'#ffb7dd','#ff4494','#fff');
    }
    plane('#0d072d',carX-.79,carX+.79,3.8,5.45);
    box(carX,.16,4.62,1.46,.42,1.42,'#5140a8','#2f2675','#b482ff');
    box(carX,.57,4.76,1.08,.32,.81,'#181941','#221e49','#7fe7ff');
    box(carX,.63,4.34,.92,.16,.02,'#57cdec','#2698ea','#adffff');
    for(const x of [carX-.54,carX+.54]){
      box(x,.03,4.04,.29,.28,.4,'#0a0624','#140f30','#231943');
      box(x,.37,3.86,.3,.12,.1,'#ff477b','#cc204b','#ffafa8');
    }
    box(carX,.22,3.86,.53,.08,.1,'#91fffa','#34cbed','#48e9ff');
  }
  function showPanel(mode,title,action){
    state=mode;
    pauseButton.disabled=true;
    pauseButton.textContent='Arrow keys or tap';
    cancelAnimationFrame(frame);
    panel.hidden=false;
    $('#game-state').textContent=title;
    start.textContent=action;
    start.focus({preventScroll:true});
  }
  function tick(time){
    if(state!=='running')return;
    const dt=Math.min(.045,(time-last)/1000);
    last=time;
    const delta=dt*Math.min(21,10+distance*.022);
    distance+=delta;
    carX+=Math.sign(lane*2-carX)*Math.min(Math.abs(lane*2-carX),dt*12);
    for(const row of rows){
      row.z-=delta;
      if(row.z<=5.15&&!row.checked){
        row.checked=true;
        if(Math.abs(row.wall*2-carX)<1.42){
          draw();
          best=Math.max(best,points);
          try {localStorage.setItem('kv-best',String(best));} catch {}
          tone(180,.22);tone(90,.35,.11);
          showPanel('over','Game over','Retry');
          return;
        }
        row.collected=Math.abs(row.coin*2-carX)<1.04;
        points+=row.collected?10:1;
        if(row.collected){tone(800);tone(1200,.14,.065);}
        refreshScore();
      }
    }
    if(rows[0].z<2.8){
      rows.shift();
      const coin=Math.floor(Math.random()*3);
      rows.push({z:rows[1].z+15,coin:coin-1,wall:(coin+1+Math.floor(Math.random()*2))%3-1});
    }
    draw();
    frame=requestAnimationFrame(tick);
  }
  function move(direction){
    if(state!=='running')return;
    lane=Math.max(-1,Math.min(1,lane+direction));
  }
  $('#play').onclick=()=>{
    reset();
    dialog.showModal();
    draw();
    showPanel('ready','Ready?','Start');
  };
  start.onclick=()=>{
    if(state!=='paused')reset();
    state='running';
    pauseButton.disabled=false;
    pauseButton.textContent='Ⅱ Pause';
    panel.hidden=true;
    last=performance.now();
    frame=requestAnimationFrame(tick);
  };
  $('#left').onclick=()=>move(-1);
  $('#right').onclick=()=>move(1);
  canvas.onpointerdown=e=>move(e.offsetX<canvas.clientWidth/2?-1:1);
  document.addEventListener('keydown',e=>{
    if(!dialog.open||e.altKey||e.ctrlKey||e.metaKey)return;
    if(['ArrowLeft','ArrowRight','a','d'].includes(e.key)){
      e.preventDefault();
      if(!e.repeat)move(['ArrowLeft','a'].includes(e.key)?-1:1);
    }
    if(e.code==='Space' && state==='running'){
      e.preventDefault();
      showPanel('paused','Paused','Resume');
    }
  });
  function pause(){if(state==='running')showPanel('paused','Paused','Resume');}
  pauseButton.onclick=pause;
  window.addEventListener('blur',pause);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();});
  dialog.onclose=()=>{state='closed';cancelAnimationFrame(frame);};
})();
