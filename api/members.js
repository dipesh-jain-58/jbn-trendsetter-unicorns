const {get,put,head,BlobNotFoundError,BlobPreconditionFailedError}=require('@vercel/blob')
const {createHmac,scrypt,timingSafeEqual,randomUUID}=require('node:crypto')
const path='chapter/site-v1.json'
const access='private'
const idPattern=/^[a-z0-9-]{1,100}$/
const photoPattern=/^(?:portraits\/[\w-]+|team|emblem|rd|hosa|chhajer)\.webp$|^\/api\/members\?image=[a-f0-9-]{36}$/
const config=JSON.parse(process.env.CHAPTER_LOGIN||'{}')
const derive=require('node:util').promisify(scrypt)
function sign(payload){
 return createHmac('sha256',config.secret).update(payload).digest('base64url')
}
async function login(req,res){
 const {username,password}=req.body||{}
 const invalid=()=>res.status(401).json({error:'Incorrect username or password.'})
 if(!config.secret||typeof password!=='string'||password.length>256)return invalid()
 const hash=await derive(password,config.salt,64,{N:32768,maxmem:67108864})
 if(!timingSafeEqual(hash,Buffer.from(config.hash,'hex'))||username!=='unicorn')return invalid()
 const payload=(Date.now()+4*3600000)+'.'+randomUUID()
 return res.json({token:payload+'.'+sign(payload)})
}
function authorized(req){
 const match=req.headers.authorization?.match(/^Bearer ((\d{13})\.[a-f0-9-]{36})\.([a-zA-Z0-9_-]{43})$/)
 return !!(config.secret&&match&&Number(match[2])>Date.now()&&timingSafeEqual(Buffer.from(match[3]),Buffer.from(sign(match[1]))))
}
async function initial(){
 const url=new URL(process.env.EDGE_CONFIG)
 url.pathname+='/item/members'
 const response=await fetch(url,{signal:AbortSignal.timeout(6000)})
 if(!response.ok)throw Error()
 const roles={'alpesh-shah':'Referral Head','karan-surana':'Referral Lead','deepak-gadiya':'Referral Secretary'}
 const members=(await response.json()).filter(m=>m.published).map(({name,company,category})=>{
  const id=name.toLowerCase().replace(/[^a-z0-9]+/g,'-')
  return {id,name,company,category,leadership:roles[id]||''}
 })
 return {members,founders:[{name:'Vikas Nagori',role:'Convener (JBN)',photo:'portraits/f219.webp'},{name:'Ashwin Jain',role:'Co-convener (JBN)',photo:'portraits/f226.webp'}],
 sponsors:[['RD Events','Ritesh Dhoka','Powered by','rd','ritesh-jain-d'],['HOSA','Harish Lunia','Co-powered by','hosa','harish-lunia'],['Chhajer Properties','Kuldeep Chhajer','Media sponsor','chhajer','kuldeep-jain']].map(([name,person,role,file,member])=>({name,person,role,member,photo:file+'.webp'})),
 brand:{logo:'emblem.webp',team:'team.webp',alt:'Karan Surana, Alpesh Shah and Deepak Gadiya'},copy:{},categories:[],sections:[]}
}
function validate(data){
 if(!Array.isArray(data.events)||data.events.some(e=>typeof e?.name!=='string'||!e.name.trim()||e.name.length>200||['when','venue','description'].some(k=>e[k]!=null&&(typeof e[k]!=='string'||e[k].length>5000))))return false
 const ids=new Set()
 for(const m of data.members){
  if(!m.name?.trim()||!idPattern.test(m.id)||ids.has(m.id))return false
  ids.add(m.id)
 }
 for(const a of data.sponsors)if(!ids.has(a.member))return false
 for(const a of [...data.founders,...data.sponsors,...data.categories])if(!a.name?.trim())return false
 for(const img of [data.brand.logo,data.brand.team,...[...data.members,...data.sponsors,...data.founders,...data.sections,...data.events].map(a=>a.photo)])if(img&&!photoPattern.test(img))return false
 return true
}
function publicData(data){
 const {members,founders,sponsors,brand,copy,categories,sections}=data
 return {events:(data.events||[]).map(({name,photo,when,venue,description})=>({name,photo,when,venue,description})),members:members.map(({id,name,company,category,leadership,photo,group})=>({id,name,company,category,leadership,photo,group})),founders,sponsors,brand,copy,categories,sections}
}
module.exports=async(req,res)=>{
 res.setHeader('Cache-Control','private, no-store')
 res.setHeader('X-Robots-Tag','noindex')
 if(req.method==='POST'&&req.query.login==='1')return login(req,res)
 const admin=authorized(req)
 if((req.method!=='GET'||req.query.admin||req.headers.authorization)&&!admin)return res.status(401).json({error:'Please sign in again.'})
 try{
  if(req.query.instagram==='1')return await require('../instagram.cjs')(req,res,admin)
  if(req.method==='GET'&&req.query.image){
   if(!/^[0-9a-f-]{36}$/.test(req.query.image))return res.status(404).end()
   const img=await get('chapter/'+req.query.image+'.webp',{access})
   if(!img)return res.status(404).end()
   res.setHeader('Content-Type','image/webp')
   res.setHeader('X-Content-Type-Options','nosniff')
   res.setHeader('Cache-Control','private, max-age=86400')
   return res.end(Buffer.from(await new Response(img.stream).arrayBuffer()))
  }
  if(req.method==='POST'){
   const bytes=Buffer.from(req.body.image||'','base64')
   if(bytes.length>1500000||bytes.toString('ascii',0,4)!=='RIFF'||bytes.toString('ascii',8,12)!=='WEBP')return res.status(400).json({error:'Choose a smaller image.'})
   const id=randomUUID()
   await put('chapter/'+id+'.webp',bytes,{access,contentType:'image/webp'})
   return res.json({photo:'/api/members?image='+id})
  }
  // Read the storage precondition first so racing writes cannot slip through.
  const meta=req.method==='PUT'?await head(path).catch(e=>{if(e instanceof BlobNotFoundError)return null;throw e}):null
  const blob=await get(path,{access,useCache:false})
  const current=blob?await new Response(blob.stream).json():null
  const version=current?(current._revision||'original'):'new'
  if(req.method==='PUT'){
   const {data,revision}=req.body
   if(version!==revision||!!meta!==!!blob)return res.status(409).json({error:'A newer version exists. Reload before editing.'})
   data.events??=current?.events||[]
   if(!validate(data))return res.status(400).json({error:'Check names, images and sponsor member links.'})
   data._revision=randomUUID()
   await put(path,JSON.stringify(data),{access,contentType:'application/json',allowOverwrite:!!blob,...(blob?{ifMatch:meta.etag}:{})})
   return res.json({revision:data._revision})
  }
  if(req.method!=='GET')return res.status(405).end()
  const data=current||await initial()
  if(admin){
   if(!blob){
    if(!process.env.CHAPTER_DETAILS)throw Error()
    const details=JSON.parse(require('node:zlib').gunzipSync(Buffer.from(process.env.CHAPTER_DETAILS,'base64')))
    for(const m of data.members)m.contact=details[m.id]||{}
   }
   return res.json({data,revision:version})
  }
  const site=publicData(data)
  if(!req.query.site)return res.json(site.members)
  // Expose only the selected profile, never the contact collection.
  const member=data.members.find(m=>m.id===req.query.profile)
  if(member){
   site.profile={}
   for(const field of ['phone','email','area','meeting','website','social','description','role']){
    const value=member.contact?.[field]
    if(typeof value!=='string'||!value.trim()||member.visibility?.[field]===false)continue
    if(field==='phone'&&!/^(91)?\d{10}$/.test(value.replace(/\D/g,'')))continue
    site.profile[field]=value.trim()
   }
  }
  return res.json(site)
 }catch(e){
  if(e instanceof BlobPreconditionFailedError)return res.status(409).json({error:'A newer version exists. Reload before editing.'})
  console.error('Chapter storage:',e.name)
  return res.status(503).json({error:'Chapter storage unavailable. Please retry.'})
 }
}
