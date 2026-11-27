const s=require('../lib/server');
module.exports=async(req,res)=>{
  if(req.method==='GET')return res.json({ok:s.authed(req)});
  if(req.method==='DELETE'){res.setHeader('Set-Cookie','chithi=; Path=/; Max-Age=0');return res.json({ok:true})}
  const p=process.env.SITE_PASSWORD;
  if(!p)return res.status(500).json({error:'SITE_PASSWORD সেট করা নেই'});
  const b=typeof req.body==='string'?JSON.parse(req.body||'{}'):req.body||{};
  await new Promise(r=>setTimeout(r,600));
  if(!s.same(String(b.password||''),p))return res.status(401).json({error:'পাসওয়ার্ড মেলেনি'});
  res.setHeader('Set-Cookie','chithi='+s.token()+'; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=2592000');
  res.json({ok:true});
};
