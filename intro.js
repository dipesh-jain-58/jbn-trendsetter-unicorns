;(()=>{
 const box=document.querySelector('#intro'),canvas=box.querySelector('canvas'),ctx=canvas.getContext('2d')
 const logo=new Image(),motion=matchMedia('(prefers-reduced-motion: reduce)')
 const clamp=x=>Math.max(0,Math.min(1,x)),ease=x=>.5-.5*Math.cos(Math.PI*clamp(x))
 const layer=document.createElement('canvas');layer.width=layer.height=1000
 const ink=layer.getContext('2d')
 const blue='#00acd7',red='#e12940'
 let frame,start,timeout,active=false
 function brush(x,y,angle,color,size,opacity){
  ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.scale(size,size);ctx.globalAlpha=opacity
  ctx.shadowColor='#14243b50';ctx.shadowOffsetX=4;ctx.shadowOffsetY=9;ctx.shadowBlur=9
  function shape(path,stops,width){
   const fill=ctx.createLinearGradient(0,-width,0,width)
   stops.forEach((v,i)=>fill.addColorStop(i/(stops.length-1),v))
   ctx.fillStyle=fill;ctx.fill(new Path2D(path))
  }
  shape('M19 -5 Q45 -6 88 -1.6 Q94 0 88 1.6 Q45 6 19 5Z',['#392113','#b06425','#ffe3a2','#ab5623','#4c2110'],5)
  shape('M0 -8 Q7 -9 19 -6 L19 6 Q7 9 0 8Z',[color,'#8c512f','#dfa760','#59301a'],8)
  ctx.shadowColor='transparent'
  for(let i=-8;i<=8;i++){
   ctx.strokeStyle=i%2?'#ffedc640':'#49291660';ctx.lineWidth=.48;ctx.beginPath();ctx.moveTo(0,i);ctx.lineTo(18,i*.72);ctx.stroke()
   ctx.strokeStyle=color;ctx.lineWidth=1.2;ctx.beginPath();ctx.moveTo(-1,i);ctx.lineTo(5+3*Math.cos(i*7),i*.95);ctx.stroke()
  }
  shape('M15 -7L33 -4V4L15 7Z',['#314459','#fefefe','#7890a9','#e4edf2','#344256'],6)
  for(const n of [16,18,30,32]){ctx.fillStyle='#23364899';ctx.fillRect(n,-(8-n*.12),.65,16-n*.24)}
  ctx.restore()
 }
 function draw(t){
  const W=canvas.width,H=canvas.height,unit=Math.min(W/265,H/270,3.1*devicePixelRatio)
  ctx.resetTransform();ctx.clearRect(0,0,W,H);ctx.translate(W/2,H/2);ctx.scale(unit,unit);ctx.translate(-200,-201)
  ink.setTransform(2.5,0,0,2.5,0,0);ink.clearRect(0,0,400,400)
  const tools=[]
  function paint(path,w,start,end,angle,color,size=1){
   const f=ease((t-start)/(end-start))
   if(t<start-.28)return
   const enter=1-ease((t-start+.28)/.28),leave=ease((t-end)/.4)
   if(f>0){
    ink.lineWidth=w;ink.lineCap='round';ink.strokeStyle='white';ink.beginPath()
    for(let i=0;i<=80;i++)ink.lineTo(...path(i/80*f))
    ink.stroke()
   }
   if(leave<1){
    const [x,y]=path(f),a=angle(f),drift=enter*48+leave*85
    tools.push([x+Math.cos(a)*drift,y+Math.sin(a)*drift,a,color,size,1-enter-leave])
   }
  }
  for(const s of [-1,1]){
   const a=u=>Math.PI/2-s*(.16+u*2.91)
   paint(u=>[201+64*Math.cos(a(u)),187+64*Math.sin(a(u))],17,.24,1.55,u=>a(u)+s*.38,s<0?blue:red)
  }
  for(const s of [-1,1])paint(u=>[200+s*(9+20*u),247-83*u],22,1.13,2.08,()=>s<0?-2.62:-.52,blue,1.15)
  paint(u=>[200,242-124*u],16,1.44,2.33,()=>-1.16,red,.85)
  paint(u=>[179+42*u,139-21*Math.sin(Math.PI*u)],26,2.06,2.48,()=>-.85,blue,1.2)
  paint(u=>[105+190*u,273],16,2.22,3.02,()=>-.46,blue)
  paint(u=>[254-108*u,295],15,2.52,3.21,()=>2.74,blue)
  ink.globalCompositeOperation='source-in';ink.drawImage(logo,0,0,400,400);ink.globalCompositeOperation='source-over'
  ctx.drawImage(layer,0,0,400,400)
  ctx.globalAlpha=ease((t-3.05)/.25);ctx.drawImage(logo,0,0,400,400);ctx.globalAlpha=1
  for(const args of tools)brush(...args)
  if(t>3.76){
   ctx.resetTransform()
   for(let i=0;i<3;i++){
    const y=H*(1.15-1.4*ease((t-3.76-i*.055)/.49))
    ctx.fillStyle=[red,blue,'#faf9f5'][i]
    ctx.beginPath();ctx.moveTo(0,y)
    for(let x=0;x<=W+8;x+=6)ctx.lineTo(x,y+.09*H*(x/W)+Math.sin(x*91)*5+Math.sin(x*.02)*3)
    ctx.lineTo(W,H+20);ctx.lineTo(0,H+20);ctx.fill()
   }
  }
  box.style.opacity=1-ease((t-4.32)/.38)
 }
 function resize(){
  const ratio=Math.min(2,devicePixelRatio,1920/innerWidth)
  canvas.width=innerWidth*ratio;canvas.height=innerHeight*ratio
 }
 function finish(){
  if(!active)return
  active=false;clearTimeout(timeout);cancelAnimationFrame(frame);box.close()
  document.documentElement.classList.remove('playing')
  removeEventListener('resize',resize)
 }
 function tick(now){
  if(!active)return
  const t=(now-start)/1000
  if(t>=4.7)return finish()
  draw(t);frame=requestAnimationFrame(tick)
 }
 function play(){
  if(active)return
  active=true;box.style.opacity=1;box.showModal()
  document.documentElement.classList.add('playing')
  resize();addEventListener('resize',resize)
  timeout=setTimeout(finish,6500)
  logo.decode().then(()=>{if(active){start=performance.now();tick(start)}}).catch(finish)
 }
 logo.src='logo.png'
 box.querySelector('button').onclick=finish
 box.oncancel=finish
 window.addEventListener('pagehide',finish)
 motion.addEventListener('change',finish)
 document.querySelector('#replay').onclick=play
 try{
  if(!location.hash&&!motion.matches&&(!sessionStorage.unicornOpening||location.search==='?intro')){
   sessionStorage.unicornOpening='1';play()
  }
 }catch{}
})()
