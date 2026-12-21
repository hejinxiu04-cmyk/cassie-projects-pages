(() => {
  document.documentElement.dataset.tone = new URLSearchParams(location.search).get('tone') || 'yellow';
  const card = document.querySelector('.desk .idcard');
  const desk = card.parentElement;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const clamp = (x,a,b) => Math.max(a,Math.min(b,x));
  let x=0,y=0,vx=0,vy=0,angle=0,spin=0,frame=0,last=0;
  let homeX,homeY,scale,height,width,drag=null,block=false;

  function paint(){
    card.style.transform='translate('+(x/scale)+'px,'+(y/scale)+'px) rotate('+(6+angle)+'deg) perspective(900px) rotateY('+clamp(-vx*.018,-21,21)+'deg)';
  }
  function measure(){
    scale=parseFloat(getComputedStyle(card).scale)||1;
    homeX=card.offsetLeft+card.offsetWidth/2;
    homeY=card.offsetTop+card.offsetHeight/2;
    height=card.offsetHeight*scale;
    width=card.offsetWidth*scale;
    paint();
  }
  function tick(now){
    frame=0;
    const dt=clamp((now-last)/1000,.001,.032);
    last=now;
    vx+=(-43*x-5.8*vx)*dt;
    vy+=(-115*y-13*vy)*dt;
    x+=vx*dt; y+=vy*dt;
    spin+=(-85*(angle+clamp(x/height*26,-32,32))-7*spin)*dt;
    angle+=spin*dt;
    if(reduced.matches || Math.abs(x)+Math.abs(y)+Math.abs(vx)+Math.abs(vy)+Math.abs(angle)+Math.abs(spin)<.35){
      x=y=vx=vy=angle=spin=0;
    } else frame=requestAnimationFrame(tick);
    paint();
  }
  function release(e){
    if(!drag || e.pointerId!==drag.id)return;
    if(e.type!=='pointerup'||e.timeStamp-drag.time>90)vx=vy=0;
    drag=null;
    last=performance.now();
    frame=requestAnimationFrame(tick);
  }
  card.addEventListener('pointerdown',e=>{
    if(!e.isPrimary||e.button!==0||drag)return;
    cancelAnimationFrame(frame);
    block=false;
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,startX:x,startY:y,time:e.timeStamp};
    card.setPointerCapture(e.pointerId);
  });
  card.addEventListener('pointermove',e=>{
    if(!drag||drag.id!==e.pointerId)return;
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
    if(!block&&Math.hypot(dx,dy)<6)return;
    block=true;
    const rect=desk.getBoundingClientRect();
    const tx=clamp(drag.startX+dx,width*.48-homeX,rect.width-width*.48-homeX);
    const ty=clamp(drag.startY+dy,height*.52-homeY,rect.height-height*.47-homeY);
    const dt=Math.max(.008,(e.timeStamp-drag.time)/1000);
    vx=clamp(.45*vx+.55*(tx-x)/dt,-width*4,width*4);
    vy=clamp(.45*vy+.55*(ty-y)/dt,-height*3,height*3);
    drag.time=e.timeStamp;
    x=tx;y=ty;
    angle=reduced.matches?0:clamp(-x/height*18-vx*.012,-27,27);
    spin=0;
    paint();
  });
  for(const type of ['pointerup','pointercancel','lostpointercapture'])card.addEventListener(type,release);
  card.addEventListener('click',e=>{
    if(block&&e.detail!==0){e.preventDefault();e.stopImmediatePropagation();}
    block=false;
  },true);
  card.addEventListener('dragstart',e=>e.preventDefault());
  const resize=new ResizeObserver(measure);
  resize.observe(desk);resize.observe(card);
  measure();
  if(!reduced.matches){x=width*.09;angle=-7;last=performance.now();frame=requestAnimationFrame(tick);}
})();
