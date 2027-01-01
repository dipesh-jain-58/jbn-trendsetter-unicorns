const $=s=>document.querySelector(s),el=(tag,text='')=>Object.assign(document.createElement(tag),{textContent:text})
const tabs={
 members:['Members','member','Edit profiles, portraits and leadership roles. Choose which details visitors can see on each profile.'],
 founders:['Founders','founder','These profiles appear on Home and Leadership.'],
 sponsors:['Sponsors','sponsor','Each logo links to a member. Add the person in Members first.'],
 events:['Events','event','Add an event photo and details. Saved events appear on the Events page, newest additions first.'],
 categories:['Categories','category','Assign a category in Members or use automatic matching.'],
}
let key='',data,revision,map,tab='members',saving=false,timer
const dialog=$('dialog'),fields=$('#fields')
async function request(method='GET',body){
 const res=await fetch('/api/members?admin=1',{method,headers:{Authorization:'Bearer '+key,'Content-Type':'application/json'},body:JSON.stringify(body),cache:'no-store'})
 const json=await res.json()
 if(!res.ok)throw Error(json.error||'Could not save changes.')
 return json
}
$('#login').onsubmit=async e=>{
 e.preventDefault()
 $('#login button').disabled=true
 $('#error').textContent='Signing in…'
 try{
  const response=await fetch('/api/members?login=1',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({username:$('#username').value.trim(),password:$('#password').value})})
  const auth=await response.json()
  if(!response.ok||!auth.token)throw Error(auth.error||'Sign-in failed.')
  key=auth.token
  const result=await request()
  map=await fetch('portraits/map.json').then(r=>r.json())
  data=result.data;data.events??=[];revision=result.revision
  for(const [id,name,description] of groups)if(!data.categories.some(g=>g.id===id))data.categories.push({id,name,description})
  $('#error').textContent=''
  $('#gate').hidden=true;$('#studio').hidden=false
  show('members')
 }catch(e){key='';$('#error').textContent=e.message}
 finally{$('#password').value='';$('#login button').disabled=false}
}
$('#logout').onclick=()=>location.reload()
window.addEventListener('pagehide',()=>{key='';data=null;$('#studio').hidden=true;fields.replaceChildren()})
window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()})
for(const [id,[name]] of Object.entries(tabs)){
 const button=el('button',name);button.dataset.tab=id
 button.onclick=()=>show(id);$('nav').append(button)
}
function show(id){
 tab=id
 const [name,singular,help]=tabs[id]
 document.querySelectorAll('nav button').forEach(b=>b.classList.toggle('active',b.dataset.tab===id))
 $('#title').textContent=name;$('#desc').textContent=help
 $('#add').hidden=!singular;$('#add').textContent='+ Add '+singular
 $('#search').value='';$('#search').placeholder='Search '+name.toLowerCase()
 list()
}
function imageFor(o){
 return o.photo||o.logo||(tab==='members'&&map[o.id]?'portraits/'+map[o.id]+'.webp':'')
}
function list(){
 const query=$('#search').value.trim().toLowerCase(),box=$('#items')
 box.replaceChildren()
 const records=data[tab];box.dataset.kind=tab
 records.forEach((o,i)=>{
  const name=o.name||o.title
  const desc=[o.leadership,o.category,o.company,o.role,o.person,o.when,o.venue,o.description].filter(Boolean).join(' · ')
  if(!(name+' '+desc).toLowerCase().includes(query))return
  const row=el('button'),label=el('span',name),src=imageFor(o)
  row.className='entry'
  if(src){const img=new Image();img.src=src;img.alt='';img.loading='lazy';row.append(img)}
  else{const icon=el('div',name.slice(0,1));icon.className='thumb';row.append(icon)}
  if(desc)label.append(el('em',desc))
  row.append(label,el('strong','Edit ↗'))
  row.onclick=()=>edit(i,o);box.append(row)
 })
 $('#count').textContent=box.childElementCount+' / '+records.length
 if(!box.childElementCount){const msg=el('p','No entries here yet.');msg.style.padding='16px';box.append(msg)}
}
$('#search').oninput=list
$('#add').onclick=()=>edit(-1,{})
for(const id of ['close','cancel'])$('#'+id).onclick=()=>{if(!saving)dialog.close()}
dialog.oncancel=e=>{if(saving)e.preventDefault()}
function field(obj,k,label,options={}){
 const l=el('label',label)
 const input=el(options.choices?'select':options.long?'textarea':'input')
 if(options.choices){
  for(const [v,text] of options.choices)input.add(new Option(text,v))
 }else input.maxLength=options.long?5000:200
 input.required=!!options.required
 input.value=obj[k]??options.choices?.[0]?.[0]??''
 if(options.choices)obj[k]=input.value
 input.oninput=()=>{obj[k]=input.value}
 l.append(input);fields.append(l)
}
let images=[]
function upload(o,k,label,src){
 const wrap=el('div'),img=new Image(),l=el('label',label),input=el('input')
 wrap.className='upload';img.src=src||data.brand.logo;img.alt=label
 input.type='file';input.accept='image/jpeg,image/png,image/webp'
 input.onchange=async()=>{
  const file=input.files[0]
  if(!file)return
  $('#save').disabled=true
  try{
   const bitmap=await createImageBitmap(file)
   const canvas=el('canvas'),scale=Math.min(1,1400/Math.max(bitmap.width,bitmap.height))
   canvas.width=Math.max(1,Math.round(bitmap.width*scale));canvas.height=Math.max(1,Math.round(bitmap.height*scale))
   canvas.getContext('2d').drawImage(bitmap,0,0,canvas.width,canvas.height);bitmap.close()
   const url=canvas.toDataURL('image/webp',.89)
   if(!url.startsWith('data:image/webp')||url.length>2000000)throw Error('Please use a smaller JPEG, PNG or WebP.')
   img.src=url;images=images.filter(i=>i.k!==k);images.push({o,k,image:url.split(',')[1]})
   $('#problem').textContent=''
  }catch(e){$('#problem').textContent=e.message}
  finally{$('#save').disabled=false}
 }
 l.append(input);wrap.append(img,l);fields.append(wrap)
}
async function edit(i,source){
 const kind=tab,draft=structuredClone(data),o=structuredClone(source)
 const fresh=i<0,required={required:true}
 images=[];fields.replaceChildren();$('#problem').textContent=''
 $('dialog h2').textContent=(fresh?'Add ':'Edit ')+(tabs[kind][1]||source.name)
 $('#remove').hidden=fresh||!tabs[kind][1]||(kind==='categories'&&groups.some(g=>g[0]===o.id))
 $('#save').disabled=true
 dialog.showModal();dialog.scrollTop=0
 if(fresh&&['members','categories'].includes(kind))o.id=crypto.randomUUID()
  if(kind!=='categories')upload(o,'photo',kind==='sponsors'?'Sponsor logo':'Photo',imageFor(o))
  field(o,'name',kind==='events'?'Event title':kind==='sponsors'?'Business name':'Name',required)
  if(kind==='events'){
   field(o,'when','Date and time')
   field(o,'venue','Venue')
   field(o,'description','Event description',{long:true})
   const clear=el('button','Remove picture')
   clear.type='button'
   clear.onclick=()=>{
    images=[];delete o.photo
    fields.querySelector('input[type=file]').value=''
    fields.querySelector('img').src=data.brand.logo
   }
   fields.querySelector('.upload').after(clear)
  }
  if(kind==='members'){
   field(o,'company','Company');field(o,'category','Business specialty',required)
   field(o,'group','Business category',{choices:[['','Automatic'],...data.categories.map(g=>[g.id,g.name])]})
   field(o,'leadership','Leadership title · leave empty for regular members')
   fields.append(el('h3','Profile details'),el('p','Checked fields appear on the visitor website after saving. Uncheck any field to keep it private.'))
   const contact=o.contact??={}
   const visibility=o.visibility??={}
   for(const [k,label] of Object.entries({phone:'Phone and WhatsApp',email:'Email',area:'Business area',meeting:'Meeting location',website:'Website',social:'Social accounts',description:'Business description',role:'Chapter role'})){
    field(contact,k,label,{long:k==='description'})
    const line=el('label',' Show on website'),check=el('input')
    line.className='visibility';check.type='checkbox'
    check.checked=visibility[k]!==false
    check.onchange=()=>{visibility[k]=check.checked}
    line.prepend(check);fields.append(line)
   }
   fields.append(el('h3','Private notes'))
   o.notes=(contact.recognition||[]).join('\n')
   field(o,'notes','Recognition · one per line',{long:true})
  }
  if(kind==='founders'||kind==='sponsors')field(o,'role',kind==='sponsors'?'Sponsorship title':'Role',required)
  if(kind==='sponsors'){
   field(o,'person','Display name',required)
   field(o,'member','Linked profile',{choices:[['','Choose a member'],...data.members.map(m=>[m.id,m.name])],required:true})
  }
  if(kind==='categories')field(o,'description','Description')
 $('#save').disabled=false
 async function commit(remove){
  if(saving)return
  saving=true;$('#save').disabled=true;$('#remove').disabled=true;$('#problem').textContent='Saving…'
  try{
   if(remove){
    if(kind==='members'&&draft.sponsors.some(s=>s.member===o.id))throw Error('Reassign the sponsor link before deleting this member.')
    if(kind==='categories'&&draft.members.some(m=>m.group===o.id))throw Error('Reassign the members in this category first.')
   }else{
    for(const f of images)f.o[f.k]=(await request('POST',{image:f.image})).photo
    if(kind==='members'){
     if(o.contact.phone&&o.visibility.phone!==false&&!/^(91)?\d{10}$/.test(o.contact.phone.replace(/\D/g,'')))throw Error('Correct the phone number or uncheck Show on website for phone.')
     o.contact.recognition=o.notes.split('\n').filter(Boolean);delete o.notes}
   }
   if(Array.isArray(draft[kind])){
    draft[kind]=[...data[kind]]
    if(remove)draft[kind]=data[kind].filter((_,idx)=>idx!==i)
    else if(fresh&&kind==='events')draft.events.unshift(o)
    else if(fresh)draft[kind].push(o)
    else draft[kind][i]=o
   }
   const result=await request('PUT',{revision,data:draft})
   revision=result.revision;data=draft;dialog.close();list()
   $('#toast').textContent='Saved to the chapter website';$('#toast').hidden=false
   clearTimeout(timer);timer=setTimeout(()=>$('#toast').hidden=true,3500)
  }catch(e){$('#problem').textContent=e.message;}
  finally{saving=false;$('#save').disabled=false;$('#remove').disabled=false}
 }
 $('#editor').onsubmit=e=>{e.preventDefault();commit(false)}
 $('#remove').onclick=()=>{if(confirm('Delete '+(source.name||source.title)+' from the website?'))commit(true)}
}
$('#instagram').onclick=async()=>{
 const input=el('input'),label=el('label','Instagram post or Reel link'),list=el('div')
 let posts=[]
 input.type='url';input.required=true;input.placeholder='https://www.instagram.com/reel/…'
 label.append(input)
 $('dialog h2').textContent='Instagram · @jbnunicorns'
 fields.replaceChildren(el('p','Copy a public post link from Instagram and paste it here. The four most recently added links appear on Home, newest first. Adding a fifth replaces the oldest.'),label,list)
 $('#remove').hidden=true;$('#save').textContent='Add post';$('#problem').textContent=''
 dialog.showModal();dialog.scrollTop=0
 dialog.addEventListener('close',()=>{$('#save').textContent='Save changes'},{once:true})
 async function sync(url,remove=false){
  if(saving)return
  saving=true;$('#save').disabled=true;$('#problem').textContent=''
  try{
   const response=await fetch('/api/members?instagram=1',{method:url?'POST':'GET',headers:{Authorization:'Bearer '+key,'Content-Type':'application/json'},body:url?JSON.stringify({url,remove,previous:posts}):undefined})
   const result=await response.json()
   if(!response.ok)throw Error(result.error||'Could not load posts.')
   posts=result.posts
   if(!remove)input.value=''
   list.replaceChildren(el('h3','On the homepage · '+posts.length+' / 4'))
   for(const link of posts){
    const row=el('div'),a=el('a',link.replace('https://www.instagram.com/','')),del=el('button','Remove')
    row.className='postRow';a.href=link;a.target='_blank';a.rel='noopener noreferrer'
    del.type='button';del.onclick=()=>{if(confirm('Remove this link from the homepage?'))sync(link,true)}
    row.append(a,del);list.append(row)
   }
   if(url){$('#toast').textContent=remove?'Post removed':'Homepage updated';$('#toast').hidden=false;clearTimeout(timer);timer=setTimeout(()=>$('#toast').hidden=true,2500)}
  }catch(e){$('#problem').textContent=e.message}
  finally{saving=false;$('#save').disabled=false}
 }
 $('#editor').onsubmit=e=>{e.preventDefault();sync(input.value.trim())}
 await sync()
}
