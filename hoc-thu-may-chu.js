// Máy chủ web học thử (Supabase Edge Function "hoc-thu"). Nghiệp vụ nằm ở loi.js, tệp này chỉ đọc/ghi kho, băm mật khẩu và cấp link video.
import{scryptSync,randomBytes}from'node:crypto';import{Buffer}from'node:buffer';
export function mayChu(HT,{url,khoa,goi=fetch}){
const H={apikey:khoa,Authorization:'Bearer '+khoa,'Content-Type':'application/json'};
const nho=new Map();
const vn=()=>{const p=Object.fromEntries(new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Ho_Chi_Minh',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(new Date()).map(x=>[x.type,x.value]));return{d:`${p.year}-${p.month}-${p.day}`,t:`${p.hour}:${p.minute}`}};
const api=async(duong,body,method='POST')=>{const r=await goi(url+duong,{method,headers:H,body:JSON.stringify(body)});if(!r.ok)throw new Error(duong+' '+r.status+' '+(await r.text()).slice(0,300));return r.json()};
const HET=new Set(['cotoi','qt','lichchung','qtxoabe','xemvideo','qtxoavideo']),THEO_BE=new Set(['cobe','qtbe','cobai','qtbai']),PHIEN=new Set(['qtxoabe','qtco']);
async function lam(viec,p){for(let lan=0;lan<8;lan++){const{d:hom,t:gio}=vn(),k=await api('/rest/v1/rpc/doc_kho',{p_the:String(p.the||''),p_het:HET.has(viec),p_be:THEO_BE.has(viec)?String(p.be||''):null,p_phien:PHIEN.has(viec),p_hom:hom});
 const R=k.rows||{},them=new Map(),xoa=new Map(),tep=[];const B=b=>R[b]=R[b]||[];
 const db={rows:B,them:(b,o)=>{B(b).push(o);them.set(b+'\n'+o.id,[b,o.id,o]);xoa.delete(b+'\n'+o.id)},sua:(b,id,o)=>{const x=B(b).find(r=>r.id===id);if(x){Object.assign(x,o);them.set(b+'\n'+id,[b,id,x])}},xoa:(b,id)=>{const i=B(b).findIndex(r=>r.id===id);if(i>=0)B(b).splice(i,1);them.delete(b+'\n'+id);xoa.set(b+'\n'+id,[b,id])}};
 if(!B('caidat').length)db.them('caidat',{id:'cd',mk:'',maXem:'',muoi:randomBytes(24).toString('hex')});
 const muoi=B('caidat')[0].muoi,luc=Date.now();
 const ctx={hom:()=>hom,gio:()=>gio,ma:()=>randomBytes(16).toString('hex'),bam:s=>{const q=muoi+'|'+s;if(!nho.has(q)){if(nho.size>500)nho.clear();nho.set(q,scryptSync(String(s),muoi,32).toString('hex'))}return nho.get(q)},xoaTep:id=>tep.push(id),
  han:(k,ok)=>{const c=B('han').find(x=>x.id===k);if(ok){if(c)db.xoa('han',k);return true}const t=(c?.t||[]).filter(x=>luc-x<3e5);if(t.length>=8)return false;t.push(luc);c?db.sua('han',k,{t}):db.them('han',{id:k,t});return true}};
 let kq,loi=null;try{kq=HT.loi(db,viec,p,ctx)}catch(e){if(!e.vi)throw e;loi=e;for(const M of[them,xoa])for(const[q,x]of M)if(!['han','caidat'].includes(x[0]))M.delete(q);tep.length=0}
 if(them.size||xoa.size){if(!await api('/rest/v1/rpc/ghi_kho',{p_ban:k.ban,p_them:[...them.values()],p_xoa:[...xoa.values()]})){await new Promise(r=>setTimeout(r,30+Math.random()*120*(lan+1)));continue}}
 if(tep.length)await api('/storage/v1/object/video',{prefixes:tep},'DELETE').catch(e=>console.error('xoa tep',e.message));
 if(loi)throw loi;
 if(viec==='video')kq.tai=url+'/storage/v1'+(await api('/storage/v1/object/upload/sign/video/'+kq.id,{})).url;
 if(viec==='xemvideo')kq.xem=url+'/storage/v1'+(await api('/storage/v1/object/sign/video/'+kq.id,{expiresIn:7200})).signedURL;
 return kq}
 throw Object.assign(new Error('ban'),{vi:'Đang có nhiều người dùng cùng lúc. Vui lòng thử lại.'})}
const C={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'content-type,apikey,authorization','Access-Control-Allow-Methods':'POST,OPTIONS','Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'};
return async q=>{if(q.method==='OPTIONS')return new Response('ok',{headers:C});if(q.method!=='POST')return new Response('{}',{status:405,headers:C});
 try{const s=await q.text();if(s.length>2e5)throw Object.assign(new Error(),{vi:'Dữ liệu gửi lên quá lớn.'});const b=JSON.parse(s||'{}');return new Response(JSON.stringify({kq:await lam(String(b.viec||''),b.p&&typeof b.p==='object'?b.p:{})}),{headers:C})}
 catch(e){if(!e.vi)console.error(e);return new Response(JSON.stringify({loi:e.vi||'Máy chủ đang bận, vui lòng thử lại sau ít phút.',ra:!!e.ra}),{status:e.vi?400:500,headers:C})}}}
