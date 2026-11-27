const s=require('../lib/server');
module.exports=async(req,res)=>{
  if(!s.authed(req))return res.status(401).json({error:'লগইন প্রয়োজন'});
  try{
    const sql=await s.db(),id=String(req.query.id||''),ok=/^[a-z0-9]{6,32}$/.test(id);
    if(req.method==='GET'){
      if(!id)return res.json({letters:(await sql`select meta from letters`).map(r=>r.meta)});
      const r=await sql`select meta,html from letters where id=${id}`;
      if(!r.length)return res.status(404).json({error:'চিঠি পাওয়া যায়নি'});
      return res.json({letter:{...r[0].meta,html:r[0].html}});
    }
    if(!ok)return res.status(400).json({error:'bad id'});
    if(req.method==='DELETE'){await sql`delete from letters where id=${id}`;return res.json({ok:true})}
    if(req.method==='PUT'){
      const b=typeof req.body==='string'?JSON.parse(req.body):req.body||{},html=String(b.html||'');
      if(html.length>900000)return res.status(413).json({error:'চিঠি অনেক বড়'});
      const m={id,title:String(b.title||'').slice(0,200),excerpt:String(b.excerpt||'').slice(0,160),createdAt:+b.createdAt||Date.now(),updatedAt:Date.now(),paper:['plain','ruled','torn','vintage'].includes(b.paper)?b.paper:'sky',lh:+b.lh||1.9};
      await sql`insert into letters(id,meta,html) values(${id},${JSON.stringify(m)}::jsonb,${html}) on conflict(id) do update set meta=excluded.meta,html=excluded.html`;
      return res.json({meta:m});
    }
    res.status(405).end();
  }catch(e){res.status(500).json({error:e.message})}
};
