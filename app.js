const $=s=>document.querySelector(s),page=document.body.id
function mode(on){applyTheme(on);themeButton.textContent=on?'☀':'☾'}
try{mode(localStorage.unicornTheme==='dark')}catch{mode(false)}
themeButton.onclick=()=>{mode(!document.body.classList.contains('dark-mode'));try{localStorage.unicornTheme=document.body.classList.contains('dark-mode')?'dark':'light'}catch{}}
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open'))toggle.click()})
const animate=window.gsap&&matchMedia('(prefers-reduced-motion:no-preference)').matches
if(animate){
 gsap.registerPlugin(ScrollTrigger)
 ScrollTrigger.batch('.strip a,footer a',{once:true,start:'top 98%',onEnter:items=>gsap.from(items,{y:12,opacity:0,stagger:.08,duration:.5})})
 if(page!=="members"&&window.Lenis&&matchMedia('(pointer:fine)').matches){
 const scroll=new Lenis({duration:1.05,prevent:node=>node.matches?.(".cards.flow")})
 scroll.on("scroll",ScrollTrigger.update)
 gsap.ticker.add(t=>scroll.raf(t*1000))
 }
 gsap.from('h1,.copy p,.actions',{y:24,opacity:0,stagger:.09,duration:.72,ease:'power3.out'})
 if($('.orb'))gsap.timeline().from('.orb',{scale:.75,opacity:0,duration:.8,ease:'power3.out'}).from('.art img',{opacity:0,y:35,duration:.8},.1)
}
const slug=m=>m.id||m.name.toLowerCase().replace(/[^a-z0-9]+/g,'-')
const roles={'alpesh-shah':'Referral Head','karan-surana':'Referral Lead','deepak-gadiya':'Referral Secretary'}
const el=(tag,txt)=>{let a=document.createElement(tag);a.textContent=txt||'';return a}
const share=message=>'https://wa.me/?text='+encodeURIComponent(message)
if($('form'))$('form').onsubmit=e=>{e.preventDefault();let f=e.target;window.open(share("Hello! I'm "+f.guest.value.trim()+". My business is "+f.work.value.trim()+". May I visit the next JBN Trendsetter Unicorns meeting? Please share the time and venue."),'_blank','noopener')}
const matches=(member,g)=>member.group?member.group===g[0]:g[3].test(member.category)
const params=new URLSearchParams(location.search)
async function startSite(){
 const response=await fetch('/api/members?site=1'+(page==='profile'?'&profile='+encodeURIComponent(params.get('id')||''):''))
 if(!response.ok)throw Error()
 const data=await response.json()
 applySite(data)
 for(const m of data.members)roles[m.id]=m.leadership
 for(const entry of data.categories){
  const g=groups.find(g=>g[0]===entry.id)
  if(g){g[1]=entry.name;g[2]=entry.description}
  else groups.push([entry.id,entry.name,entry.description,/(?!)/,groups[0][4]])
 }
 if(page==='index'){
 const container=$('.categories')
 for(const [key,name,desc,,path] of groups){
 const card=el('a');card.href='members.html?category='+key
 card.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="'+path+'"/></svg><span aria-hidden="true">↗</span>'
 card.append(el('h3',name),el('p',desc));container.append(card)
 }
 if(animate)gsap.from(container.children,{y:20,opacity:0,stagger:.05,duration:.45,scrollTrigger:{trigger:container,start:'top 96%',once:true}})
}

 if(!$('.cards,#person'))return
 const map=await fetch('portraits/map.json').then(r=>r.json()).catch(()=>({}))
 const rows=data.members
 function photo(m){
 const box=el('div',m.name.split(' ').map(n=>n[0]).join(''));box.className='photo'
 if(m.photo||map[slug(m)]){
 const img=new Image();img.alt=m.name;img.src=m.photo||'portraits/'+map[slug(m)]+'.webp';img.loading='lazy'
 img.onerror=()=>img.remove();box.append(img)
 }
 return box
 }
 if(page==='profile'){
 if(params.get('from')==='sponsors'){
 const back=$('main>a');back.href='sponsors.html';back.textContent='← Our sponsors'
 }
 if(params.has('category')){
 const back=$('main>a'),args=new URLSearchParams(params);args.delete('id')
 back.href='members.html?'+args
 back.textContent='← Back to results'
 }
 const m=rows.find(m=>slug(m)===new URLSearchParams(location.search).get('id'))
 if(!m){$('#person').textContent='Profile unavailable.';return}
 document.title=m.name+' | JBN Unicorns'
 const div=el('div'),btn=el('a','Request an introduction ↗')
 btn.className='btn';btn.href=share('Hi, could you introduce me to '+m.name+' from Trendsetter Unicorns? I’m interested in '+m.category+'.')
 const sponsor=data.sponsors.find(s=>s.member===m.id)
 div.append(el('small',roles[m.id]||'Chapter member'),el('h1',m.name),el('h2',sponsor?.name||m.company),el('p',m.category))
 const c=data.profile||{}
 const details=el('dl')
 function add(label,value,href){
  if(!value)return
  const dd=el('dd'),item=el(href?'a':'span',value)
  if(href)item.href=href
  dd.append(item);details.append(el('dt',label),dd)
 }
 if(c.description)div.append(el('p',c.description))
 const digits=(c.phone||'').replace(/\D/g,'')
 const number=digits.length===10?'91'+digits:digits
 const valid=/^91\d{10}$/.test(number)
 if(valid)add('Phone',c.phone,'tel:+'+number)
 if(/^[^@\s]+@[^@\s]+\.[a-z]+$/i.test(c.email||''))add('Email',c.email,'mailto:'+c.email)
 add('Business area',c.area)
 add('1-to-1 meeting',c.meeting)
 if(c.website){
  try{
   const url=new URL(/^https?:\/\//i.test(c.website)?c.website:'https://'+c.website)
   if(url.hostname.includes('.')&&!url.username&&!url.password)add('Website',c.website,url.href)
  }catch{add('Website',c.website)}
 }
 for(const handle of (c.social||'').split(/,\s*/))add('Social',handle,/^@?[\w.]+$/.test(handle)?'https://instagram.com/'+handle.replace(/^@/,''):/^https?:\/\//i.test(handle)?handle:null)
 if(c.role!==roles[m.id])add('Chapter role',c.role)
 if(details.children.length)div.append(details)
 if(valid){
  btn.href='https://wa.me/'+number
  btn.textContent='Message on WhatsApp ↗'
  div.append(btn)
 }else div.append(btn,el('p','Select a chapter contact in WhatsApp to request an introduction.'))

 $('#person').append(photo(m),div);return
 }
 const filter=$('#category')
 if(filter){
 for(const g of groups)filter.add(new Option(g[1]+' ('+rows.filter(m=>matches(m,g)).length+')',g[0]))
 if(groups.some(g=>g[0]===params.get('category')))filter.value=params.get('category')
 $('input').value=params.get('q')||''
 filter.onchange=draw
 }
 let index=history.state?.index||0,asGrid=history.state?.asGrid??!animate
 const stage=$('.cards'),layout=$('#layout'),controls=$('.flowNav')
 // Interpolate a single continuous position so the cards retain their spacing
 // and change stacking order at the midpoint, including across the loop seam.
 let glide,position={value:index}
 function arrange(delta=0){
  const cards=Array.from(stage.children),n=cards.length
  const flow=!asGrid&&n>1
  stage.classList.toggle('flow',flow)
  layout.hidden=n<2
  layout.textContent=asGrid?'Cover flow':'Grid view'
  controls.hidden=!flow
  index=n?(index+n)%n:0
  glide?.kill()
  cards.forEach((a,i)=>{
   a.tabIndex=flow&&i!==index?-1:0
   a.setAttribute('aria-hidden',String(flow&&i!==index))
   if(!flow){a.hidden=false;a.removeAttribute('style')}
  })
  if(!flow)return
  controls.querySelector('span').textContent=(index+1)+' / '+n
  const wrap=x=>x-n*Math.floor(x/n+.5)
  function paint(){
   cards.forEach((a,i)=>{
    const d=wrap(i-position.value),z=Math.abs(d)
    if(z>=3.95){if(!a.hidden)a.hidden=true;return}
    if(a.hidden)a.hidden=false
    const side=Math.tanh(d*1.65)
    const x=53*side+54*d
    const depth=170*(Math.sqrt(1+z*z)-1)+68*side*side
    a.style.zIndex=Math.round(500-z*100)
    a.style.transform='perspective(1050px) translate3d('+x+'%,'+(z*7)+'px,'+(-depth)+'px) rotateY('+(-47*side)+'deg)'
    a.style.opacity=Math.min(1,3.95-z)
    a.style.setProperty('--shade',Math.min(.52,depth/900))
   })
  }
  if(!delta||!animate){position.value=index;paint();return}
  let distance=wrap(index-position.value)
  if(n===2&&delta>0&&distance===-1)distance=1
  glide=gsap.to(position,{value:position.value+distance,duration:.72,ease:'power3.out',onUpdate:paint})
 }
 function move(by){
  if(!stage.classList.contains('flow'))return
  const focused=stage.contains(document.activeElement)
  index+=by;arrange(by)
  if(focused)stage.children[index].focus({preventScroll:true})
 }
 if(filter){
  function frameDirectory(){
   if(!browsing())return
   const bottom=controls.getBoundingClientRect().bottom
   const top=$('.filters').getBoundingClientRect().top
   window.scrollBy(0,Math.min(top-12,Math.max(0,bottom-innerHeight+20)))
  }
  layout.onclick=()=>{asGrid=!asGrid;arrange();frameDirectory()}


  $('#previous').onclick=()=>move(-1)
  $('#next').onclick=()=>move(1)
  $('.directory').onkeydown=e=>{
   if(!asGrid&&['ArrowLeft','ArrowRight'].includes(e.key)){
    e.preventDefault();move(e.key==='ArrowLeft'?-1:1)
   }
  }
  let last=-Infinity,origin,suppress=false,swipe,reverse=0,upTime=0
  const browsing=()=>!asGrid&&!controls.hidden&&!nav.classList.contains('open')
  function previousPage(){
   if(document.referrer&&new URL(document.referrer).origin===location.origin&&history.length>1)history.back()
   else location.assign('about.html')
  }
  function gesture(amount,horizontal=false){
   const now=performance.now()
   if(!horizontal&&amount<0){
    reverse=(now-upTime<300?reverse:0)-amount
    upTime=now
    if(reverse>=64){reverse=0;previousPage()}
    return
   }
   reverse=0
   if(Math.abs(amount)<3||now-last<280)return
   last=now;move(Math.sign(amount))
  }
  // Use the stationary carousel so gaps between moving cards also capture gestures.
  window.addEventListener('wheel',e=>{
   if(!browsing()||e.ctrlKey)return
   if(!e.target.closest('.cards.flow')){
    if(scrollY<=0&&e.deltaY<0)gesture(e.deltaY)
    return
   }
   e.preventDefault()
   e.stopImmediatePropagation()
   const horizontal=Math.abs(e.deltaX)>Math.abs(e.deltaY)
   gesture((horizontal?e.deltaX:e.deltaY)*(e.deltaMode?32:1),true)
  },{capture:true,passive:false})
  window.addEventListener('touchstart',e=>{
   swipe=null
   if(!browsing()||e.touches.length!==1||!e.target.closest('.cards.flow'))return
   swipe=e.touches[0]
  },{passive:true})
  window.addEventListener('touchmove',e=>{
   if(swipe===false&&e.touches.length===1){e.preventDefault();return}
   if(!swipe||e.touches.length!==1||!browsing())return
   const dx=swipe.clientX-e.touches[0].clientX,dy=swipe.clientY-e.touches[0].clientY
   if(Math.abs(dx)>Math.abs(dy))return
   e.preventDefault()
   if(Math.abs(dy)>48){
    swipe=false;suppress=true
    move(Math.sign(dy))
   }
  },{passive:false,capture:true})
  window.addEventListener('keydown',e=>{
   if(!browsing()||e.target.closest('select,input,textarea')||e.altKey||e.ctrlKey)return
   if(['ArrowDown','PageDown','ArrowUp','PageUp'].includes(e.key)){
    e.preventDefault()
    if(e.key.endsWith('Up'))previousPage()
    else gesture(100)
   }
  })
  stage.onpointerdown=e=>{origin=e.clientX;suppress=false}
  stage.onpointercancel=()=>{origin=null}
  stage.onpointerup=e=>{
   if(origin!=null&&!asGrid&&Math.abs(origin-e.clientX)>32){
    suppress=true;move(Math.sign(origin-e.clientX))
   }
   origin=null
  }
  stage.addEventListener('click',e=>{
   const card=e.target.closest('a')
   if(!card||asGrid)return
   const target=Array.prototype.indexOf.call(stage.children,card)
   if((suppress&&e.detail)||target!==index){
    e.preventDefault();e.stopPropagation()
    if(!suppress)move(target-index)
    suppress=false
   }
  },true)
 }
 function draw(event){
 if(event)index=0
 const query=$('input')?.value.trim().toLowerCase()||''
 const group=groups.find(g=>g[0]===filter?.value)
 const found=page==='leadership'?rows.filter(m=>roles[slug(m)]):rows.filter(m=>(!group||matches(m,group))&&[m.name,m.company,m.category,...groups.filter(g=>matches(m,g)).map(g=>g[1])].join(' ').toLowerCase().includes(query))
 if(filter){
 const state=new URLSearchParams()
 if(group)state.set('category',group[0])
 if(query)state.set('q',$('input').value)
 if(location.protocol!=='file:')history.replaceState(history.state,'','members.html'+(state.size?'?'+state:''))
 }
 const grid=$('.cards');grid.replaceChildren()
 for(const m of found){
 const a=el('a');a.href='profile.html?id='+slug(m)
 if(filter){
 const back=new URLSearchParams({category:filter.value,q:$('input').value})
 a.href+='&'+back
 a.onclick=()=>{if(location.protocol!=='file:')history.replaceState({y:scrollY,index,asGrid},'')}
 }
 a.append(photo(m),el('h3',m.name),el('div',page==='leadership'?roles[slug(m)]:m.category),el('p',m.company))
 grid.append(a)
 }
 if(filter)arrange()
 if(filter)$('[role=status]').textContent=found.length?found.length+(found.length===1?' member':' members'):'No matches. Try a different name or category.'
 if(animate&&!filter)gsap.from(grid.children,{opacity:0,y:24,duration:.48,stagger:.045,scrollTrigger:{trigger:grid,start:'top 95%',once:true}})
 }
 if(filter)$('input').oninput=draw
 draw()
 if(filter&&history.state?.y)requestAnimationFrame(()=>window.scrollTo(0,history.state.y))
}
startSite().catch(()=>{if($('.cards,#person'))$('.cards,#person').textContent='Directory temporarily unavailable. Please refresh.'})

document.addEventListener('click',event=>{
 if(nav.classList.contains('open')&&!event.target.closest('header'))toggle.click()
})

// Only continued input at the bottom advances the page. Ordinary scrolling,
// history restoration and jumping to the footer never trigger navigation.
const destination=$('.nextPage'),passage=$('.passage')
if(destination&&animate){
 let amount=0,reset,leaving=false,touchStart
 const bottom=()=>scrollY+innerHeight>=document.documentElement.scrollHeight-3
 function fill(value){
  amount=Math.min(1,Math.max(0,value))
  destination.style.setProperty('--fill',amount)
 }
 function advance(){
  if(leaving)return
  leaving=true;fill(1)
  const mark=passage.querySelector('img')
  gsap.timeline({onComplete:()=>location.assign(destination.href)})
   .set(passage,{display:'grid'})
   .fromTo(passage,{clipPath:'inset(100% 0 0)'},{clipPath:'inset(0% 0 0)',duration:.4,ease:'power3.inOut'})
   .fromTo(mark,{scale:.2,autoAlpha:0},{scale:1,autoAlpha:1,duration:.46,ease:'power3.out'},.2)
   .to(mark,{scale:14,opacity:0,duration:.48,ease:'power3.in'},.74)
 }
 function push(delta){
  if(leaving||!bottom()||delta<=0)return
  fill(amount+delta)
  clearTimeout(reset)
  if(amount>=1)advance()
  else reset=setTimeout(()=>fill(0),1300)
 }
 window.addEventListener('scroll',()=>{if(!bottom()&&amount&&!leaving)fill(0)},{passive:true})
 window.addEventListener('wheel',e=>{
  if(!e.ctrlKey&&!e.target.closest('.cards.flow')&&e.deltaY>0)push(Math.min(.34,e.deltaY*(e.deltaMode?32:1)/360))
 },{passive:true})
 window.addEventListener('touchstart',e=>{touchStart=bottom()&&!e.target.closest(".cards.flow")?e.touches[0].clientY:null},{passive:true})
 window.addEventListener('touchmove',e=>{
  if(touchStart==null)return
  const y=e.touches[0].clientY
  push((touchStart-y)/120);touchStart=y
 },{passive:true})
 destination.onclick=e=>{
  if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return
  e.preventDefault();advance()
 }
 window.addEventListener('pageshow',e=>{
  if(e.persisted){leaving=false;passage.style.display='none';fill(0)}
 })
}

if($('#igPosts')){
 let last=''
 async function refreshPosts(){
  if(document.hidden)return
  try{
   const response=await fetch('/api/members?instagram=1')
   if(!response.ok)return
   const {posts}=await response.json(),box=$('#igPosts')
   if(last===posts.join())return
   last=posts.join()
   box.replaceChildren();box.hidden=!posts.length
   for(const url of posts.slice(0,4)){
    const card=el('article'),quote=el('blockquote')
    quote.className='instagram-media'
    quote.dataset.instgrmPermalink=url;quote.dataset.instgrmVersion='14'
    const link=el('a','View on Instagram ↗')
    link.href=url;link.target='_blank';link.rel='noopener noreferrer'
    card.append(quote,link);box.append(card)
   }
   if(window.instgrm)window.instgrm.Embeds.process()
   else if(posts.length&&!$('#instagramScript')){
    const script=document.createElement('script')
    script.src='https://www.instagram.com/embed.js';script.async=true;script.id='instagramScript'
    script.onload=()=>window.instgrm?.Embeds.process()
    document.head.append(script)
   }
  }catch{}
 }
 refreshPosts()
 document.addEventListener('visibilitychange',refreshPosts)
 setInterval(refreshPosts,300000)
}
