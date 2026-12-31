module.exports = async function handler(req,res){
  if(req.method!=='GET')return res.status(405).end()
  try{
    const url=new URL(process.env.EDGE_CONFIG)
    url.pathname+='/item/members'
    const response=await fetch(url,{signal:AbortSignal.timeout(5000)})
    if(!response.ok)throw Error()
    const rows=await response.json()
    if(req.query.id){
      res.setHeader('Cache-Control','private, no-store')
      res.setHeader('X-Robots-Tag','noindex')
      const id=req.query.id
      if(process.env.VERCEL_ENV!=='preview'||!process.env.CHAPTER_DETAILS||
        !rows.some(m=>m.published===true&&m.name.toLowerCase().replace(/[^a-z0-9]+/g,'-')===id))return res.status(404).json({})
      const contacts=JSON.parse(require('node:zlib').gunzipSync(Buffer.from(process.env.CHAPTER_DETAILS,'base64')))
      return res.json(Object.hasOwn(contacts,id)?contacts[id]:{})
    }
    res.json(rows.filter(m=>m.published===true && m.name).map(({name,company,category})=>({name,company,category})))
  }catch{res.status(503).json({error:'Directory unavailable'})}
}
