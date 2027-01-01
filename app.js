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
 const scroll=new Lenis({duration:1.05,prevent:node=>node.matches?.(".flow a")})
 scroll.on("scroll",ScrollTrigger.update)
 gsap.ticker.add(t=>scroll.raf(t*1000))
 }
 gsap.from('h1,.copy p,.actions',{y:24,opacity:0,stagger:.09,duration:.72,ease:'power3.out'})
 if($('.orb'))gsap.timeline().from('.orb',{scale:.75,opacity:0,duration:.8,ease:'power3.out'}).from('.art img',{opacity:0,y:35,duration:.8},.1)
}
const slug=m=>m.name.toLowerCase().replace(/[^a-z0-9]+/g,'-')
const roles={'alpesh-shah':'Referral Head','karan-surana':'Referral Lead','deepak-gadiya':'Referral Secretary'}
const el=(tag,txt)=>{let a=document.createElement(tag);a.textContent=txt||'';return a}
const share=message=>'https://wa.me/?text='+encodeURIComponent(message)
if($('form'))$('form').onsubmit=e=>{e.preventDefault();let f=e.target;window.open(share("Hello! I'm "+f.guest.value.trim()+". My business is "+f.work.value.trim()+". May I visit the next JBN Trendsetter Unicorns meeting? Please share the time and venue."),'_blank','noopener')}
const groups=[
 ['services','Services','Legal, travel & consulting',/lawyer|secretary|tax|insurance|loans|financial|wealth|wellness|tours|marketing|ERP|design|architect|construction|planner|creator|choreographer|realtor|decorator|printing|influencer|artist|bespoke/i,'M3 7h18v14H3z M8 7V3h8v4 M3 11l9 3 9-3 M12 12v4'],
 ['manufacturing','Manufacturing','Castings, packaging & apparel',/manufactur|extrusion|corrugated boxes/i,'M2 21V10l7-4v5l7-4v6h1l1-10h3l1 18z M6 17h2m3 0h2m3 0h2'],
 ['import-export','Import & Export','Appliances & ingredients',/import|export/i,'M2 12a10 10 0 1 0 20 0 10 10 0 1 0-20 0 M12 2q-9 10 0 20Q21 12 12 2 M2 12h20'],
 ['trade','Trade & Retail','Jewellery, appliances & supplies',/dealer|pharmacy|plywood|appliances|electronics|distribut|wholesale|jewellery|furniture|pumps|essentials|savouries|wires|accessories|gifting|ingredients|disposable|hardware|mattresses|curtains|trophy|sanitaryware|fans|supplier|stationery|marble|backup|artifacts|spices|retail|glass|tiles|panels|lighting|bullion|safety/i,'M2 10l2-7h16l2 7q-2 5-5 1-2 4-5 0-3 4-5 0-3 4-5-1 M4 13v8h16v-8 M10 21v-5h4v5'],
 ['finance','Finance & Insurance','Tax, loans & investments',/insurance|tax|financial|wealth|loans|secretary/i,'M2 9l10-6 10 6H2z M5 12v6m5-6v6m4-6v6m5-6v6M2 21h20'],
 ['property','Property & Interiors','Real estate, design & construction',/architect|plots|interior|construction|realtor|plywood|furniture|curtains|marble|tiles|glass|sanitaryware/i,'M3 21V4h11v17M14 10h7v11H2 M7 8h3m-3 4h3m-3 4h3m7-2h1m-1 3h1'],
 ['technology','Tech & Electrical','IT, electronics & solar',/electronics|ERP|computer|solar|wires|backup|electrical|motors|remotes|led tv/i,'M6 6h12v12H6z M10 10h4v4h-4z M9 2v4m6-4v4M9 18v4m6-4v4M2 9h4m-4 6h4m12-6h4m-4 6h4'],
 ['creative','Creative & Events','Design, weddings & media',/graphic|artist|social media|wedding|decorator|choreographer|printing|gifting|trophy/i,'M3 7h4l2-3h6l2 3h4v14H3z M16 14a4 4 0 1 1-8 0 4 4 0 1 1 8 0']
]
const matches=(member,g)=>g[3].test(member.category)
const params=new URLSearchParams(location.search)
if(page==='index'){
 const container=$('.categories')
 for(const [key,name,desc,,path] of groups){
 const card=el('a');card.href='members.html?category='+key
 card.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="'+path+'"/></svg><span aria-hidden="true">↗</span>'
 card.append(el('h3',name),el('p',desc));container.append(card)
 }
 if(animate)gsap.from(container.children,{y:20,opacity:0,stagger:.05,duration:.45,scrollTrigger:{trigger:container,start:'top 96%',once:true}})
}

async function render(){
 const [r,map]=await Promise.all([fetch('/api/members'),fetch('portraits/map.json').then(r=>r.json()).catch(()=>({}))])
 if(!r.ok)throw Error()
 const rows=await r.json()
 function photo(m){
 const box=el('div',m.name.split(' ').map(n=>n[0]).join(''));box.className='photo'
 if(map[slug(m)]){
 const img=new Image();img.alt=m.name;img.src='portraits/'+map[slug(m)]+'.webp';img.loading='lazy'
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
 const details=el('dl')
 const add=(title,value,href)=>{
 if(!value)return
 const dd=el('dd'),item=el(href?'a':'span',value)
 if(href)item.href=href
 dd.append(item);details.append(el('dt',title),dd)
 }
 div.append(el('small',roles[slug(m)]||'Chapter member'),el('h1',m.name),el('h2',({'ritesh-jain-d':'RD Events','harish-lunia':'HOSA','kuldeep-jain':'Chhajer Properties'})[slug(m)]||m.company),el('p',m.category))
 const response=await fetch('/api/members?id='+encodeURIComponent(slug(m)),{cache:'no-store'})
 const c=response.ok?await response.json():{}
 const digits=c.phone?.replace(/\D/g,'')||''
 const phone=/^91\d{10}$/.test(digits)
 const mail=/^[^@\s]+@[^@\s]+\.\w+$/.test(c.email||'')
 add('Phone',c.phone&&c.phone+(phone?'':' · verify number'),phone?'tel:+'+digits:null)
 add('Email',c.email&&c.email+(mail?'':' · verify address'),mail?'mailto:'+c.email:null)
 add('Business area',c.area)
 add('1-to-1 meeting',c.meeting)
 add('Website',c.website,c.website?'https://'+c.website:null)
 for(const handle of c.social?.split(/,\s*/)||[])add('Social',handle,/^@?[\w.]+$/.test(handle)?'https://instagram.com/'+handle.replace(/^@/,''):null)
 add('Chapter role',c.role)
 add('Recognition',c.recognition?.join(' · '))
 div.append(details)
 if(!c.phone)div.append(el('p',map[slug(m)]?'Contact details are unavailable in this view.':'The booklet lists this member in the index only.'))
 if(phone){btn.href='https://wa.me/'+digits;btn.textContent='Message on WhatsApp ↗'}
 div.append(btn)
 if(!phone)div.append(el('p','Select a chapter contact in WhatsApp to request an introduction.'))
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
   if(flow&&a.firstElementChild.style.transform){
    a.firstElementChild.style.transform=''
    a.querySelectorAll('h3 span').forEach(span=>span.style.transform='')
   }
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
  // Scope member gestures to the portraits and their captions.
  window.addEventListener('wheel',e=>{
   if(!browsing()||e.ctrlKey)return
   if(!e.target.closest('.flow a')){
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
   if(!browsing()||e.touches.length!==1||!e.target.closest('.flow a'))return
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
 // Only animate visible portraits. The spring returns to neutral when scrolling stops.
 if(filter&&animate){
  let y=scrollY,tilt=0,raf=0,stamp=0,previous=[]
  function updateGrid(now){
   raf=0
   const dt=Math.max(8,Math.min(50,now-stamp))
   stamp=now
   const speed=Math.max(-1,Math.min(1,(scrollY-y)/dt/2))
   y=scrollY
   tilt+=(speed-tilt)*(1-Math.exp(-dt/(speed?45:115)))
   if(Math.abs(tilt)<.005&&!speed)tilt=0
   if(stage.classList.contains('flow'))return
   const visible=Array.from(stage.children).filter(a=>{
    const rect=a.getBoundingClientRect()
    return rect.bottom>-100&&rect.top<innerHeight+100
   })
   const directions=visible.map(card=>card.offsetLeft<innerWidth*.5?1:-1)
   for(const card of previous){
    if(visible.includes(card))continue
    card.firstElementChild.style.transform=''
    card.querySelectorAll('h3 span').forEach(span=>span.style.transform='')
   }
   previous=visible
   for(const [i,card] of visible.entries()){
    const dir=directions[i]
    const photo=card.firstElementChild
    photo.style.transform=tilt?'perspective(900px) rotateX('+tilt*9+'deg) rotateZ('+dir*tilt*3+'deg) scale('+(1-Math.abs(tilt)*.045)+')':''
    const letters=card.querySelectorAll('h3 span')
    letters.forEach((span,i)=>{
     span.style.transform=tilt?'translateY('+Math.sin(i*.48+y*.008)*tilt*.42+'em)':''
    })
   }
   if(tilt)raf=requestAnimationFrame(updateGrid)
  }
  window.addEventListener('scroll',()=>{
   if(!asGrid||!matchMedia('(prefers-reduced-motion:no-preference)').matches){y=scrollY;return}
   if(!raf)raf=requestAnimationFrame(updateGrid)
  },{passive:true})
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
 if(filter){
  const heading=a.querySelector('h3')
  heading.setAttribute('aria-label',m.name)
  heading.replaceChildren()
  for(const part of m.name.split(' ')){
   if(heading.childNodes.length)heading.append(' ')
   const word=el('b')
   for(const char of part)word.append(el('span',char))
   heading.append(word)
  }
 }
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
if($('.cards,#person'))render().catch(()=>($('.cards,#person').textContent='The directory is temporarily unavailable. Please try again later.'))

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
  if(!e.ctrlKey&&!e.target.closest('.flow a')&&e.deltaY>0)push(Math.min(.34,e.deltaY*(e.deltaMode?32:1)/360))
 },{passive:true})
 window.addEventListener('touchstart',e=>{touchStart=bottom()&&!e.target.closest(".flow a")?e.touches[0].clientY:null},{passive:true})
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
