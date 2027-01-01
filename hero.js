;(()=>{
 const intro=document.querySelector('#intro')
 if(!window.gsap||!window.ScrollTrigger)return
 gsap.matchMedia().add('(prefers-reduced-motion: no-preference)',()=>{
  const reveal=gsap.timeline({paused:true,defaults:{ease:'power3.out',duration:.85}})
   .from('.mastLabel',{autoAlpha:0,y:10,duration:.45})
   .from('.mast h1 span',{yPercent:105,stagger:.1},.04)
   .from('.teamPhoto img',{y:42,autoAlpha:0},.2)
   .from('.mastBody p,.mastBody a',{y:12,autoAlpha:0,stagger:.08},.34)
  const start=()=>reveal.play(0)
  if(intro?.open)intro.addEventListener('close',start,{once:true})
  else start()
  return ()=>intro?.removeEventListener('close',start)
 }).add('(min-width:901px) and (prefers-reduced-motion:no-preference)',()=>{
  gsap.to('.teamPhoto',{yPercent:5,ease:'none',scrollTrigger:{trigger:'.mast',start:'top top',end:'bottom top',scrub:true}})
 })
})()
