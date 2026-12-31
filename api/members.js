module.exports = async function handler(req,res){
  if(req.method!=='GET')return res.status(405).end()
  try{
    const url=new URL(process.env.EDGE_CONFIG)
    url.pathname+='/item/members'
    const response=await fetch(url,{signal:AbortSignal.timeout(5000)})
    if(!response.ok)throw Error()
    const rows=await response.json()
    res.json(rows.filter(m=>m.published===true && m.name).map(({name,company,category})=>({name,company,category})))
  }catch{res.status(503).json({error:'Directory unavailable'})}
}
