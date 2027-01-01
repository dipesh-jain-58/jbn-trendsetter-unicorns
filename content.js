function editable(doc){
 const fields={}
 for(const [area,selector] of Object.entries({shared:'header,footer', [doc.body.id]:'main'})){
  let i=0
  for(const parent of doc.querySelectorAll(selector)){
   const walker=doc.createTreeWalker(parent,NodeFilter.SHOW_TEXT)
   while(walker.nextNode()){
    const n=walker.currentNode
    if(!n.textContent.trim()||n.parentElement.closest('.theme-toggle,.menu-toggle,.sponsor-list,.founder-pair,.directory,.categories,.cards,script,#person,.filters'))continue
    fields[area+'-'+i++]=n
   }
  }
 }
 return fields
}
function applySite(data){
 const fields=editable(document)
 for(const [k,v] of Object.entries(data.copy))if(Object.hasOwn(fields,k))fields[k].textContent=v
 const {brand}=data
 document.querySelectorAll('.brand img,.passage img,link[rel=icon]').forEach(n=>n[n.tagName==='LINK'?'href':'src']=brand.logo)
 if($('#memberCount'))$('#memberCount').textContent=data.members.length
 const team=document.querySelector('.teamPhoto img')
 if(team){team.src=brand.team;team.alt=brand.alt}
 function img(src,name){
  const node=new Image();node.src=src||brand.logo;node.alt=name;return node
 }
 const founders=$('.founder-pair')
 if(founders){
  founders.replaceChildren()
  founders.parentElement.hidden=!data.founders.length
  for(const f of data.founders){
   const figure=el('figure'),box=el('div'),caption=el('figcaption')
   if(f.photo==='portraits/f226.webp')figure.className='booklet-crop'
   box.append(img(f.photo,f.name));caption.append(el('h3',f.name),f.role||'')
   figure.append(box,caption);founders.append(figure)
  }
 }
 const bar=$('.partners'),list=$('.sponsor-list')
 bar.replaceChildren();bar.hidden=!data.sponsors.length
 list?.replaceChildren()
 for(const s of data.sponsors){
  const a=el('a');a.href='profile.html?id='+encodeURIComponent(s.member)+'&from=sponsors'
  a.append(el('span',s.role),img(s.photo,s.name));bar.append(a)
  if(list){
   const article=el('article'),link=el('a'),box=el('div')
   link.href=a.href;box.append(img(s.photo,s.name))
   link.append(box,el('small',s.role),el('h2',s.name),el('p',s.person),el('span','View profile →'))
   article.append(link);list.append(article)
  }
 }
 const events=$('#chapterEvents')
 if(events&&data.events?.length){
  events.replaceChildren()
  for(const event of data.events){
   const article=el('article'),copy=el('div')
   if(event.photo)article.append(img(event.photo,event.name))
   if(event.when)copy.append(el('small',event.when))
   copy.append(el('h2',event.name))
   if(event.venue)copy.append(el('strong',event.venue))
   if(event.description)copy.append(el('p',event.description))
   article.append(copy);events.append(article)
  }
 }
 for(const item of data.sections.filter(x=>x.page===page)){
  const section=el('section');section.className='extra'
  if(item.photo)section.append(img(item.photo,item.title))
  section.append(el('h2',item.title),el('p',item.text))
  $('main').append(section)
 }
 if(window.ScrollTrigger)requestAnimationFrame(()=>ScrollTrigger.refresh())
}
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
