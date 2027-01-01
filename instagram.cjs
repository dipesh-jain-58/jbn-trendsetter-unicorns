const {get,put,head,BlobNotFoundError,BlobPreconditionFailedError}=require('@vercel/blob')
const path='chapter/instagram-posts.json',access='private'
function canonical(raw){
 if(typeof raw!=='string'||raw.length>2048)return
 try{
  const u=new URL(raw.trim())
  if(u.protocol!=='https:'||!['instagram.com','www.instagram.com','m.instagram.com'].includes(u.host))return
  const match=u.pathname.match(/^\/(?:jbnunicorns\/)?(p|reel|reels|tv)\/([a-zA-Z0-9_-]{5,64})\/?$/)
  if(match)return 'https://www.instagram.com/'+(match[1]==='reels'?'reel':match[1])+'/'+match[2]+'/'
 }catch{}
}
module.exports=async(req,res,admin)=>{
 if(req.method!=='GET'&&(!admin||req.method!=='POST'))return res.status(403).json({error:'Sign in to edit posts.'})
 const conflict=()=>res.status(409).json({error:'The posts changed. Reopen Instagram and try again.'})
 try{
  const meta=req.method==='POST'?await head(path).catch(e=>{if(e instanceof BlobNotFoundError)return null;throw e}):null
  const item=await get(path,{access,useCache:false})
  const posts=item?await new Response(item.stream).json():[]
  if(req.method==='GET')return res.json({posts})
  if(!!meta!==!!item||JSON.stringify(req.body.previous)!==JSON.stringify(posts))return conflict()
  const url=canonical(req.body.url)
  if(!url)return res.status(400).json({error:'Paste a direct Instagram post or Reel link, such as https://www.instagram.com/p/POST_ID/'})
  const updated=posts.filter(link=>link.split('/')[4]!==url.split('/')[4])
  if(!req.body.remove)updated.unshift(url)
  updated.length=Math.min(updated.length,4)
  await put(path,JSON.stringify(updated),{access,contentType:'application/json',allowOverwrite:!!meta,...(meta?{ifMatch:meta.etag}:{})})
  return res.json({posts:updated})
 }catch(e){if(e instanceof BlobPreconditionFailedError||e.name==='BlobAlreadyExistsError')return conflict();throw e}
}
