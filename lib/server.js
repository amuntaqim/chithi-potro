const c=require('crypto');
let ready;
exports.db=async()=>{
  const u=process.env.DATABASE_URL||process.env.POSTGRES_URL;
  if(!u)throw Error('ডাটাবেস সেট করা নেই (README দেখুন)');
  const sql=require('@neondatabase/serverless').neon(u);
  ready=ready||sql`create table if not exists letters(id text primary key,meta jsonb not null,html text not null default '')`;
  await ready;return sql;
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
