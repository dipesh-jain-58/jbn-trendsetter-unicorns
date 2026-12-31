;(()=>{
 const box=document.querySelector('#intro'),canvas=box.querySelector('canvas'),ctx=canvas.getContext('2d')
 const logo=new Image(),motion=matchMedia('(prefers-reduced-motion: reduce)')
 const clamp=x=>Math.max(0,Math.min(1,x)),ease=x=>.5-.5*Math.cos(Math.PI*clamp(x))
 const c=ctx,pi=Math.PI,tau=2*pi,navy='#081a38',cyan='#32d5f4',red='#ff3652'
 let frame,start,timeout,active=false
 function circle(x,y,r,color){
  c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,tau);c.fill()
 }
 function draw(t){
  const W=canvas.width,H=canvas.height,short=Math.min(W,H)
  const step=(a,b)=>ease((t-a)/(b-a)),out=(a,b)=>1-(1-clamp((t-a)/(b-a)))**4
  c.resetTransform();c.globalAlpha=1;c.fillStyle=t<1.46?cyan:navy;c.fillRect(0,0,W,H)
  c.translate(W/2,H/2)
  if(t<1.46){
   const r=short*.115*(1-step(.78,1.18)),turn=tau*1.3*out(0,1.25)
   for(const s of [0,pi]){
    const angle=turn+s
    c.strokeStyle=s?navy:'#e2fdff';c.lineWidth=short*.026*step(0,.24);c.lineCap='round'
    c.beginPath();c.arc(0,0,r,angle-2.45*step(.04,.53),angle);c.stroke()
    circle(r*Math.cos(angle),r*Math.sin(angle),short*.03*step(0,.18),s?navy:'#e2fdff')
   }
   circle(0,0,short*.042*step(.46,1)+Math.hypot(W,H)*.53*clamp((t-.98)/.48)**3,navy)
  }
  if(t>1.21){
   const lock=step(3.05,3.96),vertical=W/H<1.04
   const unit=Math.min(W/(vertical?405:660),H/(vertical?480:340))
   const travel=step(1.34,2.68)
   c.scale(unit,unit)
   const x=vertical?0:-169*lock,y=vertical?-65*lock:0
   const scale=(1.3+.13*(1-lock)-.48*lock)*(1+5.2*(1-travel)**2)
   c.save();c.translate(x,y);c.scale(scale,scale)
   const fade=step(2.96,3.28)
   c.globalAlpha=(1-fade)*step(1.21,1.56)
   const shine=c.createRadialGradient(0,0,0,0,0,133)
   shine.addColorStop(0,'#0fadd628');shine.addColorStop(1,'#0fadd600')
   circle(0,0,133,shine)
   for(let i=0;i<36;i++){
    const f=step(1.48+i*.012,2.18+i*.012),end=step(2.15+i*.009,2.84+i*.009)
    if(!f||end===1)continue
    c.save();c.rotate(i*tau/36+1.6*(1-travel))
    const h=(1-end)*(16+190*(1-f)**2)
    c.fillStyle=i%9===0?'#e2fdff':i<18?'#ff4766':'#42dfff'
    c.globalAlpha*=f*.86;c.fillRect(-1.2,-68-h-12*(1-end),2.4,h);c.restore()
   }
   for(const s of [-1,1]){
    const arc=step(1.90,2.84)
    c.save();c.scale(s,1)
    c.strokeStyle=s===1?red:cyan;c.lineWidth=13;c.lineCap='butt'
    const base=pi/2-.098
    c.beginPath();c.arc(0,0,64,base,base-arc*(base+pi/2),true);c.stroke();c.restore()
   }
   // Anchor each shaft inside its own half of the ring throughout the pullback.
   for(const s of [-1,1]){
    const f=out(1.81,2.88)
    if(!f)continue
    c.save();c.scale(s,1)
    const x=6+24*f,y=69-96*f
    c.fillStyle=s===1?'#48bafa':'#df355a'
    c.beginPath();c.moveTo(6,70);c.lineTo(x-10*f,y+19*f);c.lineTo(x+4*f,y+19*f);c.fill()
    c.translate(x,y);c.scale(f,f);c.rotate(.258)
    c.fillStyle=cyan;c.fill(new Path2D('M0 -2 L15 28 L0 22 L-15 28 Z'))
    c.restore()
   }
   const rise=out(1.25,2.56)
   c.save();c.translate(0,122*(1-rise))
   c.fillStyle=red
   c.beginPath();c.moveTo(-8,-46);c.lineTo(8,-46);c.lineTo(0,58+170*(1-travel)**3);c.fill()
   c.fillStyle=cyan;c.fill(new Path2D('M0 -85 L28 -34 L0 -44 L-28 -34 Z'))
   c.restore()
   c.globalAlpha=fade;c.drawImage(logo,124,36,992,1120,-72,-88,144,162)
   c.restore();c.globalAlpha=1
   const left=vertical?-142:-76,base=vertical?70:12
   function type(text,size,weight,top,delay,width,color){
    c.font=weight+' '+size+'px Manrope, sans-serif'
    const spacing=(width-c.measureText(text).width)/(text.length-1)
    let offset=left
    for(let i=0;i<text.length;i++){
     const f=out(delay+i*.036,delay+i*.036+.54)
     c.save();c.translate(offset,base+top);c.beginPath();c.rect(-3,-size,2*size,size*1.08);c.clip()
     c.globalAlpha=f;c.fillStyle=color;c.fillText(text[i],0,size*(1-f));c.restore()
     offset+=c.measureText(text[i]).width+spacing
    }
   }
   type('JBN TRENDSETTER',19,800,-42,3.52,284,cyan)
   type('UNICORNS',53,800,14,3.77,284,'#ffffff')
   const rule=step(4.12,4.8)
   c.fillStyle=red;c.fillRect(left,base+31,38*rule,2)
   c.globalAlpha=step(4.27,4.94);c.fillStyle='#c2d8e9';c.font='600 14px Manrope, sans-serif'
   c.fillText('JITO Bangalore South Chapter',left+48,base+37)
   c.globalAlpha=1
  }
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
  if(!location.hash&&!motion.matches&&(!sessionStorage.unicornCinemaHD||location.search==='?intro')){
   sessionStorage.unicornCinemaHD='1';play()
  }
 }catch{}
})()
