const s=require('../lib/server');const M='chithi:meta',B='chithi:body';
module.exports=async(req,res)=>{
  if(!s.authed(req))return res.status(401).json({error:'লগইন প্রয়োজন'});
  try{
    const id=String(req.query.id||''),ok=/^[a-z0-9]{6,32}$/.test(id);
    if(req.method==='GET'){
      if(!id){const [a]=await s.redis([['HGETALL',M]]);const l=[];for(let i=0;i<(a||[]).length;i+=2)l.push(JSON.parse(a[i+1]));return res.json({letters:l})}
      const [m,h]=await s.redis([['HGET',M,id],['HGET',B,id]]);
      if(!m)return res.status(404).json({error:'চিঠি পাওয়া যায়নি'});
      return res.json({letter:{...JSON.parse(m),html:h||''}});
    }
    if(!ok)return res.status(400).json({error:'bad id'});
    if(req.method==='DELETE'){await s.redis([['HDEL',M,id],['HDEL',B,id]]);return res.json({ok:true})}
    if(req.method==='PUT'){
      const b=typeof req.body==='string'?JSON.parse(req.body):req.body||{},html=String(b.html||'');
      if(html.length>900000)return res.status(413).json({error:'চিঠি অনেক বড়'});
      const m={id,title:String(b.title||'').slice(0,200),excerpt:String(b.excerpt||'').slice(0,160),createdAt:+b.createdAt||Date.now(),updatedAt:Date.now(),paper:b.paper==='plain'?'plain':'sky',lh:+b.lh||1.9};
      await s.redis([['HSET',M,id,JSON.stringify(m)],['HSET',B,id,html]]);
      return res.json({meta:m});
    }
    res.status(405).end();
  }catch(e){res.status(500).json({error:e.message})}
};
