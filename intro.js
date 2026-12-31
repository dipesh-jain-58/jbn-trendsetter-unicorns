;(()=>{
 const box=document.querySelector('#intro'),canvas=box.querySelector('canvas'),ctx=canvas.getContext('2d')
 const logo=new Image(),motion=matchMedia('(prefers-reduced-motion: reduce)')
 const clamp=x=>Math.max(0,Math.min(1,x)),ease=x=>.5-.5*Math.cos(Math.PI*clamp(x))
 const c=ctx
 let frame,start,timeout,active=false
 // Sample a moving reflection map across a rippled surface.
 const film=document.createElement('canvas'),surface=film.getContext('2d')
 const palette=new Uint8ClampedArray(1024*4)
 for(let i=0;i<1024;i++){
  const l=i/1024,band=(x,w)=>Math.exp(-(((l-x)/w)**2))
  const blue=band(.47,.102)+band(.76,.022),silver=band(.52,.047)+band(.68,.008)+band(.72,.004)
  palette.set([39*blue+196*silver,126*blue+145*silver,224*blue+114*silver,255],4*i)
 }
 let pixels
 function liquid(t,W,H){
  const scale=720/Math.max(W,H),w=Math.round(W*scale),h=Math.round(H*scale)
  if(w!==film.width||h!==film.height){
   film.width=w;film.height=h;pixels=surface.createImageData(w,h)
  }
  const data=new Uint32Array(pixels.data.buffer),colors=new Uint32Array(palette.buffer)
  const k=2/Math.min(w,h),sin=Math.sin
  for(let j=0,p=0;j<h;j++){
   const y=(j-h/2)*k,a=sin(y*2+t),b=sin(y*3.4-t*.82)
   for(let i=0;i<w;i++){
    const x=(i-w/2)*k+.24*y
    const u=x+.26*a+.13*sin(4*x+y*2+t)
    const v=sin(3*u+.65*b-t*.56)+.43*sin(6*u+y+t*.7)
    const light=.38+.36*sin(v*3.1+y*.84+t)+.21*sin(u*4-y+t*.62)+.18*v
    data[p++]=colors[Math.max(0,Math.min(1023,light*1024|0))]
   }
  }
  surface.putImageData(pixels,0,0)
  c.drawImage(film,0,0,W,H)
 }
 function draw(t){
  const W=canvas.width,H=canvas.height,S=Math.min(W,H)
  const step=(a,b)=>ease((t-a)/(b-a))
  c.fillStyle='#010308';c.fillRect(0,0,W,H)
  c.save()
  if(t<4){
   c.globalAlpha=(.49+.32*step(0,1.6))*(1-step(1.38,4))
   liquid(t*.68,W,H)
  }
  c.globalAlpha=1
  c.translate(W/2,H/2-S*.09*step(2.7,4))
  const size=S*(.43+1.15*(1-step(.62,3.49))+.04*(1-step(3.49,5.56)))
  const glow=c.createRadialGradient(0,0,0,0,0,size*.88)
  glow.addColorStop(0,'#113361');glow.addColorStop(1,'#00193c00')
  c.globalAlpha=step(1.7,3.7);c.fillStyle=glow;c.fillRect(-size,-size,size*2,size*2)
  c.save()
  c.scale(size/1120,size/1120)
  c.globalAlpha=step(.73,2.48)
  c.drawImage(logo,124,36,992,1120,-496,-560,992,1120)
  c.restore()
  c.globalAlpha=1
  const type=Math.min(W/800,H/530)
  c.scale(type,type);c.translate(0,size*.5/type+62)
  c.textAlign='center'
  function line(label,y,font,color,at,spacing){
   const f=step(at,at+.9)
   c.globalAlpha=f;c.fillStyle=color;c.font=font+'px Manrope, sans-serif'
   c.letterSpacing=(spacing+4*(1-f))+'px'
   c.fillText(label, y===0?1:2,y+14*(1-f),729)
  }
  line('JBN TRENDSETTER UNICORNS',0,'800 39','#f1faff',3.04,1.5)
  line('JITO BANGALORE SOUTH CHAPTER',37,'600 14','#83defc',3.47,4)
  c.restore()
  box.style.opacity=1-step(5.56,6.12)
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
  if(t>=6.12)return finish()
  draw(t);frame=requestAnimationFrame(tick)
 }
 function play(){
  if(active)return
  active=true;box.style.opacity=1;box.showModal()
  document.documentElement.classList.add('playing')
  resize();addEventListener('resize',resize)
  timeout=setTimeout(finish,8500)
  Promise.all([logo.decode(),document.fonts.load("800 53px Manrope")]).then(()=>{if(active){start=performance.now();tick(start)}}).catch(finish)
 }
 logo.src='emblem.webp'
 box.querySelector('button').onclick=finish
 box.oncancel=finish
 window.addEventListener('pagehide',finish)
 motion.addEventListener('change',finish)
 document.querySelector('#replay').onclick=play
 try{
  if(!location.hash&&!motion.matches&&(!sessionStorage.unicornLiquid||location.search==='?intro')){
   sessionStorage.unicornLiquid='1';play()
  }
 }catch{}
})()
