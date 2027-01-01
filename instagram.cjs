const {get,put}=require('@vercel/blob')
const path='connections/instagram.json',access='private'
const day=86400000
async function graph(endpoint,token){
 const r=await fetch('https://graph.instagram.com/'+endpoint,{headers:{Authorization:'Bearer '+token},signal:AbortSignal.timeout(6500),redirect:'error'})
 if(!r.ok)throw Error('Instagram access unavailable')
 return r.json()
}
async function feed(token){
 const account=await graph('me?fields=username',token)
 if(account.username?.toLowerCase()!=='jbnunicorns')throw Error('Wrong Instagram account')
 const result=await graph('me/media?limit=12&fields=media_type,media_url,thumbnail_url,permalink,caption,timestamp',token)
 return result.data.map(p=>({url:p.permalink,image:p.media_type==='VIDEO'?p.thumbnail_url:p.media_url,caption:(p.caption||'').slice(0,180),date:p.timestamp}))
 .filter(p=>/^https:\/\/(www\.)?instagram\.com\/(p|reel|tv)\//.test(p.url)&&p.image?.startsWith('https://'))
 .sort((a,b)=>Date.parse(b.date)-Date.parse(a.date)).slice(0,4)
}
async function save(token){
 await put(path,JSON.stringify({token,saved:Date.now()}),{access,allowOverwrite:true,contentType:'application/json'})
}
module.exports=async(req,res,admin)=>{
 if(req.method==='POST'&&admin){
  const token=req.body?.token?.trim()
  if(!token)return res.status(400).json({error:'Enter a long-lived Instagram access token.'})
  try{
   const posts=await feed(token)
   await save(token)
   return res.json({count:posts.length})
  }catch{return res.status(400).json({error:'Connection failed. Check the @jbnunicorns token and Instagram media permissions.'})}
 }
 if(req.method!=='GET')return res.status(405).end()
 try{
  const item=await get(path,{access,useCache:false})
  if(!item)return res.json({posts:[]})
  let {token,saved}=await new Response(item.stream).json()
  if(Date.now()-saved>30*day){
   try{
    const r=await fetch('https://graph.instagram.com/refresh_access_token?grant_type=ig_refresh_token&access_token='+encodeURIComponent(token),{redirect:'error',signal:AbortSignal.timeout(4500)})
    const fresh=await r.json()
    if(r.ok&&fresh.access_token){await save(fresh.access_token);token=fresh.access_token}
   }catch{}
  }
  const posts=await feed(token)
  res.setHeader('Cache-Control','public, max-age=30, s-maxage=300')
  return res.json({posts})
 }catch{return res.status(503).json({posts:[]})}
}
