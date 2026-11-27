const c=require('crypto');
const U=(process.env.UPSTASH_REDIS_REST_URL||process.env.KV_REST_API_URL||'').replace(/\/$/,''),T=process.env.UPSTASH_REDIS_REST_TOKEN||process.env.KV_REST_API_TOKEN;
exports.redis=async cmds=>{
  if(!U||!T)throw Error('Redis সেট করা নেই (README দেখুন)');
  const r=await fetch(U+'/pipeline',{method:'POST',headers:{Authorization:'Bearer '+T},body:JSON.stringify(cmds)});
  const j=await r.json();if(!r.ok)throw Error(j.error||'Redis error');
  return j.map(x=>{if(x.error)throw Error(x.error);return x.result});
};
const key=()=>c.createHmac('sha256','chithi').update((process.env.SESSION_SECRET||'')+(process.env.SITE_PASSWORD||'')).digest();
const sign=e=>c.createHmac('sha256',key()).update(String(e)).digest('hex');
exports.token=()=>{const e=Date.now()+30*864e5;return e+'.'+sign(e)};
exports.authed=req=>{
  if(!process.env.SITE_PASSWORD)return false;
  const m=/(?:^|; )chithi=([^;]+)/.exec(req.headers.cookie||'');if(!m)return false;
  const [e,s]=m[1].split('.');if(!e||!s||+e<Date.now()||s.length!==64)return false;
  return c.timingSafeEqual(Buffer.from(s),Buffer.from(sign(e)));
};
exports.same=(a,b)=>c.timingSafeEqual(c.createHash('sha256').update(a).digest(),c.createHash('sha256').update(b).digest());
