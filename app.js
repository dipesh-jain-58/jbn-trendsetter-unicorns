const $=s=>document.querySelector(s),page=document.body.id
function mode(on){applyTheme(on);themeButton.textContent=on?'☀':'☾'}
try{mode(localStorage.unicornTheme==='dark')}catch{mode(false)}
themeButton.onclick=()=>{mode(!document.body.classList.contains('dark-mode'));try{localStorage.unicornTheme=document.body.classList.contains('dark-mode')?'dark':'light'}catch{}}
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open'))toggle.click()})
const animate=window.gsap&&matchMedia('(prefers-reduced-motion:no-preference)').matches
if(animate){
 gsap.registerPlugin(ScrollTrigger)
 ScrollTrigger.batch('.strip a,footer a',{once:true,start:'top 98%',onEnter:items=>gsap.from(items,{y:12,opacity:0,stagger:.08,duration:.5})})
 if(window.Lenis&&matchMedia('(pointer:fine)').matches){
 const scroll=new Lenis({duration:1.05})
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
 div.append(el('small',roles[slug(m)]||'Chapter member'),el('h1',m.name),el('h2',m.company),el('p',m.category))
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
 let limit=12
 function draw(){
 const query=$('input')?.value.trim().toLowerCase()||''
 const found=page==='index'?rows.slice(0,4):page==='leadership'?rows.filter(m=>roles[slug(m)]):rows.filter(m=>[m.name,m.company,m.category].join(' ').toLowerCase().includes(query))
 const grid=$('.cards');grid.replaceChildren()
 for(const m of found.slice(0,limit)){
 const a=el('a');a.href='profile.html?id='+slug(m)
 a.append(photo(m),el('h3',m.name),el('div',page==='leadership'?roles[slug(m)]:m.category),el('p',m.company))
 grid.append(a)
 }
 if($('#more')){$('#more').hidden=found.length<=limit;$('[role=status]').textContent=found.length?'Showing '+grid.children.length+' of '+found.length+' members':'No matches. Try a different name or category.'}
 if(animate&&!query&&limit===12)gsap.from(grid.children,{opacity:0,y:24,duration:.48,stagger:.045,scrollTrigger:{trigger:grid,start:'top 95%',once:true}})
 }
 if($('#more')){$('#more').onclick=()=>{limit+=12;draw()};$('input').oninput=()=>{limit=12;draw()}}
 draw()
}
if($('.cards,#person'))render().catch(()=>($('.cards,#person').textContent='The directory is temporarily unavailable. Please try again later.'))

document.addEventListener('click',event=>{
 if(nav.classList.contains('open')&&!event.target.closest('header'))toggle.click()
})
