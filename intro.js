;(()=>{
 const box=document.querySelector('#intro'),canvas=box.querySelector('canvas'),ctx=canvas.getContext('2d')
 const motion=matchMedia('(prefers-reduced-motion: reduce)')
 const clamp=x=>Math.max(0,Math.min(1,x)),ease=x=>.5-.5*Math.cos(Math.PI*clamp(x))
 const c=ctx
 let frame,start,timeout,active=false
 // Roll each column only during the last unit before it changes.
 function draw(t){
  const W=canvas.width,H=canvas.height
  const phase=(a,b)=>ease((t-a)/(b-a))
  const progress=100*phase(0,2.38)
  const fold=phase(2.42,2.96),zoom=clamp((t-3.14)/.54)
  c.fillStyle=background;c.fillRect(0,0,W,H)
  c.save()
  c.fillStyle='#fff'
  c.globalAlpha=1-phase(3.15,3.47)
  const size=Math.min(H*.16,Math.max(W*.079,52*W/innerWidth))
  c.font='400 '+size+'px Arial, sans-serif'
  c.textAlign='center';c.textBaseline='middle'
  const row=size*.97
  c.translate(size*.42,H-row*.56)
  c.beginPath();c.rect(-size,-row/2,W,row);c.clip()
  for(const place of [100,10,1]){
   const n=Math.floor(progress/place)
   const offset=ease(progress-(n+1)*place+1)*row
   c.fillText(n%10,0,-offset)
   c.fillText((n+1)%10,0,row-offset)
   c.translate(size*.59,0)
  }
  c.restore()
  c.save()
  const unit=Math.min(W*.045,H*.048,Math.max(W*.014,H*.024))
  const scale=unit*Math.pow(2.2*Math.max(W,H)/unit,zoom**3)
  c.translate(W/2,H/2+unit*fold*(1-zoom))
  c.scale(scale,scale)
  if(t<2.42){
   c.fillStyle='#ffffff44';c.fillRect(-4,-.5,8,1)
   c.fillStyle='#fff';c.fillRect(-4,-.5,8*progress/100,1)
  }else{
   c.fillStyle='#fff';c.fillRect(-1,-.5,2,1)
   for(const side of [-1,1]){
    c.save();c.scale(side,1);c.translate(1-.5*fold,-.5+.5*fold)
    c.rotate(-Math.PI/2*fold)
    c.fillRect(0,0,3,1);c.restore()
   }
  }
  c.restore()
  box.style.opacity=1-phase(3.65,3.99)
 }
 let background
 function resize(){
  const ratio=Math.min(2,devicePixelRatio,1920/innerWidth)
  canvas.width=innerWidth*ratio;canvas.height=innerHeight*ratio
  background=c.createLinearGradient(0,0,canvas.width,canvas.height)
  background.addColorStop(0,'#009edb')
  background.addColorStop(.27,'#064cb5')
  background.addColorStop(.52,'#281346')
  background.addColorStop(.79,'#af073c')
  background.addColorStop(1,'#fa1636')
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
  if(t>=3.99)return finish()
  draw(t);frame=requestAnimationFrame(tick)
 }
 function play(){
  if(active)return
  active=true;box.style.opacity=1;box.showModal()
  document.documentElement.classList.add('playing')
  resize();addEventListener('resize',resize)
  timeout=setTimeout(finish,5500)
  start=performance.now();tick(start)
 }
 box.querySelector('button').onclick=finish
 box.oncancel=finish
 window.addEventListener('pagehide',finish)
 motion.addEventListener('change',finish)
 document.querySelector('#replay').onclick=play
 try{
  if(!location.hash&&!motion.matches&&(!sessionStorage.unicornGradient||location.search==='?intro')){
   sessionStorage.unicornGradient='1';play()
  }
 }catch{}
})()
