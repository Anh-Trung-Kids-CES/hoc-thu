/* Lõi nghiệp vụ web học thử: không đụng giao diện, dùng chung cho bản demo (bộ nhớ máy) và máy chủ thật.
   loi(db, việc, tham số, ctx) → trả kết quả hoặc ném lỗi có .vi (câu báo cho người dùng). */
(function(g){'use strict';
const CHU_DE=[
['ls1','ls','Chào hỏi','Hello!','你好！'],['ls2','ls','Tên và tuổi','My name is…','我叫…'],['ls3','ls','Gia đình','My family','我的家人'],['ls4','ls','Màu sắc','Colours','颜色'],['ls5','ls','Con vật','Animals','动物'],['ls6','ls','Đồ ăn','Food','吃的'],['ls7','ls','Cơ thể','My body','身体'],['ls8','ls','Cảm xúc','I am happy!','我很开心！'],['ls9','ls','Trường lớp','What is this?','这是什么？'],['ls10','ls','Thời tiết','It is sunny!','今天是晴天！'],
['cn1','cn','Sở thích','I like…','我喜欢…'],['cn2','cn','Thứ và giờ','It’s … now.','现在是…'],['cn3','cn','Ngày tháng, sinh nhật','My present','我的礼物'],['cn4','cn','Nơi chốn trong thành phố','I go to…','我去…'],['cn5','cn','Vị trí đồ vật','Where is it?','在哪儿？'],['cn6','cn','Một ngày của em','Every day, I…','每天，我…'],['cn7','cn','Sở thú','At the zoo','在动物园'],['cn8','cn','Nhà hàng','I would like…','我想要…'],['cn9','cn','Nghề nghiệp','I am a…','我是…'],['cn10','cn','Phương tiện','I go by…','我坐…去']
].map(([id,nhom,ten,en,zh])=>({id,nhom,ten,en,zh}));
const DAI={mot:20,nhom:45},CHO={mot:1,nhom:6},GIU_VIDEO=30,SO_NGAY=7;
const loiVi=m=>Object.assign(new Error(m),{vi:m});
const phut=t=>+t.slice(0,2)*60+ +t.slice(3);
const che=s=>s?'09•• ••• '+s.slice(-3):'';
const cong=(d,n)=>{const x=new Date(d+'T12:00:00Z');x.setUTCDate(x.getUTCDate()+n);return x.toISOString().slice(0,10)};
const chuan=s=>String(s||'').replace(/[\s.\-]/g,'').replace(/^\+?84/,'0');
const locHoi=h=>{const o={};if(h&&typeof h==='object')for(const k of Object.keys(h).slice(0,30)){if(!/^[a-z]{2,12}$/.test(k))continue;const v=h[k];if(Array.isArray(v)){const a=v.filter(x=>/^[a-z_]{1,20}$/.test(x)).slice(0,8);if(a.length)o[k]=a}else if(typeof v==='string'&&v.trim())o[k]=gon(v,400)}return o};
const CO_XEM=['mong','thaydoi','tinh','thich','hoccung','dan'];
const gon=(s,n)=>String(s||'').trim().replace(/\s+/g,' ').slice(0,n);

function loi(db,viec,p,ctx){p=p||{};
 const {rows,them,sua,xoa}=db,hom=ctx.hom(),gio=ctx.gio();
 // dọn video quá hạn
 rows('video').filter(v=>v.han<hom).forEach(v=>{xoa('video',v.id);ctx.xoaTep&&ctx.xoaTep(v.id)});
 const bay=id=>rows(id),co=(b,id)=>rows(b).find(x=>x.id===id);
 const cd=()=>rows('caidat')[0];
 const phien=loai=>{const s=rows('phien').find(x=>x.id===p.the&&x.loai===loai);if(!s)throw Object.assign(loiVi('Phiên đã hết, vui lòng đăng nhập lại.'),{ra:true});return s.ai};
 const nhaCu=(sdt,pin)=>{const n=rows('be').filter(k=>k.sdt===sdt);if(!n.length)return n;if(!ctx.han('be'+sdt))throw loiVi('Nhập sai nhiều lần. Ba mẹ đợi vài phút rồi thử lại.');if(n[0].pin!==ctx.bam(String(pin||'')))throw loiVi('Số này đã đăng ký rồi. Muốn thêm bé, ba mẹ nhập đúng mã 4 số đã đặt lần trước nhé.');ctx.han('be'+sdt,true);return n};
 const moPhien=(loai,ai)=>{const id=ctx.ma();them('phien',{id,loai,ai,luc:hom});return id};
 const datCua=sid=>rows('dat').filter(d=>d.ca===sid);
 const caTen=c=>co('co',c.co);
 const qua=c=>c.ngay<hom||(c.ngay===hom&&c.gio<=gio);
 const xepCa=(a,b)=>(a.ngay+a.gio).localeCompare(b.ngay+b.gio);
 const caRa=c=>({id:c.id,co:c.co,ngay:c.ngay,gio:c.gio,kieu:c.kieu,dai:DAI[c.kieu],cho:CHO[c.kieu],co_be:datCua(c.id).length,chude:c.chude||null});
 const tienDo=k=>{const s=rows('hoc').filter(h=>h.be===k.id),ng=Array.from({length:SO_NGAY},(_,i)=>{const t=s.filter(h=>h.ngay===i+1);return{ngay:i+1,xong:t.some(h=>h.viec==='xongngay'),bai:t.filter(h=>h.viec!=='xongngay').length}});
  return{ngay:ng,soNgay:ng.filter(n=>n.xong).length,soBai:s.filter(h=>h.viec!=='xongngay').length,gan:s.reduce((m,h)=>h.luc>m?h.luc:m,''),video:rows('video').filter(v=>v.be===k.id).length}};
 // chưa có cô chọn thì để trống, bài chưa mở; ngày con đã học từ trước thì giữ chủ đề cũ
 const baiNgay=(k,n,td)=>k.bai?.[n]||(td[n-1].xong||td[n-1].bai?k.chude:null);
 // cô hoặc quản trị soạn chủ đề cho từng ngày; ngay=0 là mọi ngày chưa xong
 const soanBai=(k,q)=>{if(!CHU_DE.some(c=>c.id===q.chude))throw loiVi('Chủ đề không đúng.');const n=+q.ngay,td=tienDo(k).ngay;if(!(n>=0&&n<=SO_NGAY))throw loiVi('Ngày học không đúng.');if(n&&(td[n-1].xong||td[n-1].bai))throw loiVi('Con đã học ngày này rồi nên không đổi chủ đề được.');const b={...(k.bai||{})};td.forEach(x=>{if(n?x.ngay===n:!x.xong&&!x.bai)b[x.ngay]=q.chude});sua('be',k.id,{bai:b});return{}};
 const lichBe=k=>{const d=rows('dat').find(d=>d.be===k.id);if(!d)return null;const c=co('ca',d.ca);return c?{...caRa(c),tenCo:caTen(c)?.ten||'',zoom:caTen(c)?.zoom||''}:null};
 const beRa=(k,full)=>({id:k.id,ten:k.ten,tuoi:k.tuoi,nhom:k.nhom,thich:k.thich,bai:Array.from({length:SO_NGAY},(_,i)=>baiNgay(k,i+1,tienDo(k).ngay)),phieu:k.phieu,anh:k.anh,trung:k.trung,tt:k.tt,batdau:k.batdau||null,taoLuc:k.taoLuc,sdt:full?k.sdt:che(k.sdt),phuhuynh:full?k.phuhuynh:'',hoi:full?k.hoi||{}:Object.fromEntries(CO_XEM.filter(x=>k.hoi?.[x]).map(x=>[x,k.hoi[x]])),lich:lichBe(k),td:tienDo(k)});
 const chiTiet=k=>({...beRa(k,false),hoc:rows('hoc').filter(h=>h.be===k.id&&h.viec!=='xongngay').sort((a,b)=>b.luc.localeCompare(a.luc)),video:rows('video').filter(v=>v.be===k.id).sort((a,b)=>b.luc.localeCompare(a.luc))});
 const caNgay=(ngay,coId)=>rows('ca').filter(c=>c.ngay===ngay&&(!coId||c.co===coId)).sort(xepCa).map(c=>({...caRa(c),be:datCua(c.id).map(d=>co('be',d.be)).filter(Boolean)}));
 const dat=(k,sid)=>{const c=co('ca',sid);if(!c||qua(c))throw loiVi('Giờ này không còn nữa. Ba mẹ chọn giờ khác nhé.');
  if(datCua(sid).filter(d=>d.be!==k.id).length>=CHO[c.kieu])throw loiVi('Giờ này vừa có người đặt mất rồi. Ba mẹ chọn giờ khác nhé.');
  bo(k);them('dat',{id:ctx.ma(),be:k.id,ca:sid})};
 const kipDoi=k=>{const l=lichBe(k);if(l&&(l.ngay<hom||(l.ngay===hom&&phut(l.gio)-phut(gio)<120)))throw loiVi('Chỉ đổi được lịch trước giờ học ít nhất 2 tiếng. Ba mẹ nhắn trung tâm giúp nhé.')};
 const bo=k=>rows('dat').filter(d=>d.be===k.id).forEach(d=>xoa('dat',d.id));

 switch(viec){
  case'qtdatmk':{if(cd().mk)throw loiVi('Mật khẩu đã được đặt rồi.');if(String(p.mk||'').length<8)throw loiVi('Mật khẩu cần ít nhất 8 ký tự.');sua('caidat',cd().id,{mk:ctx.bam(p.mk)});return{the:moPhien('qt','qt')}}
 case'qtdoimk':{phien('qt');if(ctx.bam(p.cu||'')!==cd().mk)throw loiVi('Mật khẩu cũ chưa đúng.');if(String(p.mk||'').length<8)throw loiVi('Mật khẩu mới cần ít nhất 8 ký tự.');sua('caidat',cd().id,{mk:ctx.bam(p.mk)});return{}}
 case'xemvideo':{const s=rows('phien').find(x=>x.id===p.the),v=co('video',p.id);if(!s||!v||v.han<hom)throw loiVi('Video không còn nữa.');if(s.loai==='co'?!rows('dat').some(d=>d.be===v.be&&co('ca',d.ca)?.co===s.ai):s.loai!=='qt')throw loiVi('Cô chưa xem được video này.');return{id:v.id,loai:v.loai}}
 case'videohuy':{const k=co('be',phien('be')),v=co('video',p.id);if(v&&v.be===k.id){xoa('video',v.id);ctx.xoaTep&&ctx.xoaTep(v.id)}return{}}
 case'chung':{const mo=!cd().maXem||p.ma===cd().maXem;return{hom,chuaDat:!cd().mk,co:rows('co').filter(c=>c.bat).map(c=>({id:c.id,ten:c.ten,gt:c.gt,mau:c.mau})),ca:rows('ca').filter(c=>!qua(c)&&co('co',c.co)?.bat).sort(xepCa).map(caRa),khoa:!mo}}
 case'lichchung':{if(cd().maXem&&p.ma!==cd().maXem)throw loiVi('Mã xem chưa đúng.');const n=p.ngay||hom;return caNgay(n).map(c=>({...c,tenCo:caTen(c)?.ten,be:c.be.map(k=>({ten:k.ten,sdt:che(k.sdt),soNgay:tienDo(k).soNgay}))}))}
 // một số điện thoại đăng ký được nhiều bé, cả nhà dùng chung một mã 4 số; thêm bé phải nhập đúng mã đã đặt
 case'kiemso':{const n=nhaCu(chuan(p.sdt),p.pin);return{nha:n.map(k=>k.ten)}}
 case'dangky':{const ten=gon(p.ten,30),sdt=chuan(p.sdt),ch=[...new Set(Array.isArray(p.thich)?p.thich:[])].filter(i=>CHU_DE.some(c=>c.id===i)),t=CHU_DE.find(c=>c.id===ch[0]);
  if(!ten)throw loiVi('Ba mẹ điền tên ở nhà của con nhé.');if(!/^0\d{9}$/.test(sdt))throw loiVi('Số điện thoại cần đủ 10 số.');if(!/^\d{4}$/.test(p.pin||''))throw loiVi('Mã vào học gồm 4 chữ số.');if(!t)throw loiVi('Ba mẹ chọn ít nhất một chủ đề con thích nhé.');
  const nha=nhaCu(sdt,p.pin);if(nha.some(k=>k.ten.toLowerCase()===ten.toLowerCase()))throw loiVi(`Bé ${ten} đã đăng ký bằng số này rồi. Ba mẹ bấm Vào học nhé.`);if(nha.length>=6)throw loiVi('Số này đã đăng ký 6 bé. Ba mẹ nhắn trung tâm để thêm nhé.');
  const k={id:ctx.ma(),ten,tuoi:+p.tuoi||null,phuhuynh:gon(p.phuhuynh,40),sdt,pin:ctx.bam(p.pin),anh:+p.anh||0,trung:+p.trung||0,nhom:t.nhom,chude:t.id,thich:ch,bai:{},hoi:locHoi(p.hoi),phieu:'HT'+String(rows('be').reduce((m,x)=>Math.max(m,+String(x.phieu||'').slice(2)||0),100)+1).padStart(4,'0'),tt:'cho',taoLuc:hom+' '+gio};
  them('be',k);try{if(p.ca)dat(k,p.ca)}catch(e){xoa('be',k.id);throw e}return{the:moPhien('be',k.id)}}
 case'vao':{const sdt=chuan(p.sdt);if(!ctx.han('be'+sdt))throw loiVi('Nhập sai nhiều lần. Ba mẹ đợi vài phút rồi thử lại.');const bm=ctx.bam(p.pin||''),n=rows('be').filter(x=>x.sdt===sdt&&x.pin===bm),k=n[0];if(!k)throw loiVi('Số điện thoại hoặc mã vào học chưa đúng.');ctx.han('be'+sdt,true);return{the:moPhien('be',k.id),nhieu:n.length>1}}
 case'doibe':{const k=co('be',phien('be')),m=co('be',p.be);if(!k||!m||m.sdt!==k.sdt)throw loiVi('Không tìm thấy bé.');xoa('phien',p.the);return{the:moPhien('be',m.id)}}
 case'toi':{const k=co('be',phien('be'));if(!k)throw Object.assign(loiVi('Tài khoản không còn.'),{ra:true});const r=beRa(k,true);if(k.tt!=='hoc'&&r.lich)r.lich.zoom='';r.xong=rows('hoc').filter(h=>h.be===k.id).map(h=>h.ngay+':'+h.viec);r.hom=hom;r.nha=rows('be').filter(x=>x.sdt===k.sdt).sort((a,b)=>String(a.phieu).localeCompare(String(b.phieu))).map(x=>({id:x.id,ten:x.ten,tuoi:x.tuoi,tt:x.tt}));return r}
 case'datlich':{const k=co('be',phien('be'));kipDoi(k);dat(k,p.ca);return{}}
 case'bolich':{const k=co('be',phien('be'));kipDoi(k);bo(k);return{}}
 case'ghi':{const k=co('be',phien('be'));if(k.tt!=='hoc')throw loiVi('Tài khoản của con chưa được kích hoạt.');const n=+p.ngay;if(!(n>=1&&n<=SO_NGAY))throw loiVi('Ngày học không đúng.');
  if(cong(k.batdau,n-1)>hom)throw loiVi('Ngày này chưa mở.');const cu=rows('hoc').find(h=>h.be===k.id&&h.ngay===n&&h.viec===p.viec);const v={sai:p.sai==null?null:+p.sai,luc:hom+' '+gio};
  if(cu)sua('hoc',cu.id,{lan:(cu.lan||1)+1,sai:cu.sai==null?v.sai:v.sai==null?cu.sai:Math.min(cu.sai,v.sai),luc:v.luc});else them('hoc',{id:ctx.ma(),be:k.id,ngay:n,viec:gon(p.viec,20),ten:gon(p.ten,40),lan:1,...v});return{}}
 case'video':{const k=co('be',phien('be'));if(k.tt!=='hoc')throw loiVi('Tài khoản của con chưa được kích hoạt.');const id=ctx.ma();them('video',{id,be:k.id,ngay:+p.ngay,ten:gon(p.ten,40),co:+p.co||0,loai:gon(p.loai,40),luc:hom+' '+gio,han:cong(hom,GIU_VIDEO)});return{id}}
 case'covao':{if(!ctx.han('co'))throw loiVi('Nhập sai nhiều lần. Cô đợi vài phút rồi thử lại.');const m=gon(p.ma,20).toUpperCase(),c=rows('co').find(x=>x.ma===m&&x.bat);if(!c)throw loiVi('Mã giáo viên chưa đúng.');ctx.han('co',true);return{the:moPhien('co',c.id)}}
 case'cotoi':{const c=co('co',phien('co')),ca=rows('ca').filter(x=>x.co===c.id).sort(xepCa),ids=new Set(ca.flatMap(x=>datCua(x.id).map(d=>d.be)));
  return{hom,gio,co:{id:c.id,ten:c.ten,gt:c.gt,zoom:c.zoom,mau:c.mau},ca:ca.filter(x=>x.ngay>=cong(hom,-7)).map(x=>({...caRa(x),be:datCua(x.id).map(d=>co('be',d.be)).filter(Boolean).map(k=>({id:k.id,ten:k.ten,tuoi:k.tuoi,thich:k.thich,tt:k.tt}))})),be:rows('be').filter(k=>ids.has(k.id)).map(k=>beRa(k,false))}}
 case'como':{const c=co('co',phien('co')),cu=rows('ca').filter(x=>x.co===c.id).map(x=>({n:x.ngay,a:phut(x.gio),b:phut(x.gio)+DAI[x.kieu]}));let mo=0,trung=0;
  for(const s of (p.ca||[]).slice(0,600)){if(!DAI[s.kieu]||!/^\d{4}-\d\d-\d\d$/.test(s.ngay)||!/^\d\d:\d\d$/.test(s.gio)||qua(s))continue;const a=phut(s.gio),b=a+DAI[s.kieu];if(cu.some(x=>x.n===s.ngay&&a<x.b&&b>x.a)){trung++;continue}cu.push({n:s.ngay,a,b});them('ca',{id:ctx.ma(),co:c.id,ngay:s.ngay,gio:s.gio,kieu:s.kieu,chude:null});mo++}return{mo,trung}}
 case'coxoa':{const id=phien('co'),x=co('ca',p.ca);if(!x||x.co!==id)throw loiVi('Không tìm thấy ca này.');if(datCua(x.id).length)throw loiVi('Ca này đã có bé đặt. Cô báo quản trị để đổi lịch cho bé trước nhé.');xoa('ca',x.id);return{}}
 case'cohoso':{const id=phien('co'),z=gon(p.zoom,300);if(z&&!/^https:\/\//.test(z))throw loiVi('Link Zoom cần bắt đầu bằng https://');sua('co',id,{zoom:z,gt:gon(p.gt,120)});return{}}
 case'cocachude':{const id=phien('co'),x=co('ca',p.ca);if(!x||x.co!==id)throw loiVi('Không tìm thấy ca này.');if(p.chude&&!CHU_DE.some(c=>c.id===p.chude))throw loiVi('Chủ đề không đúng.');const cu=x.chude;sua('ca',x.id,{chude:p.chude||null});
  // chủ đề cô dạy cũng là chủ đề con học trên web: điền vào những ngày chưa có chủ đề (hoặc còn theo chủ đề cũ của buổi này) mà con chưa học
  let so=0;if(p.chude)datCua(x.id).forEach(d=>{const k=co('be',d.be);if(!k)return;const b={...(k.bai||{})};let doi=false;tienDo(k).ngay.forEach(n=>{if(!n.xong&&!n.bai&&(!b[n.ngay]||(cu&&b[n.ngay]===cu))){b[n.ngay]=p.chude;doi=true}});if(doi){sua('be',k.id,{bai:b});so++}});return{so}}
 case'cobai':{const id=phien('co'),k=co('be',p.be);if(!k||!rows('dat').some(d=>d.be===k.id&&co('ca',d.ca)?.co===id))throw loiVi('Bé này không thuộc lớp của cô.');return soanBai(k,p)}
 case'qtbai':{phien('qt');const k=co('be',p.be);if(!k)throw loiVi('Không tìm thấy bé.');return soanBai(k,p)}
 case'cobe':{const id=phien('co'),k=co('be',p.be);if(!k||!rows('dat').some(d=>d.be===k.id&&co('ca',d.ca)?.co===id))throw loiVi('Bé này không thuộc lớp của cô.');return chiTiet(k)}
 case'qtvao':{if(!ctx.han('qt'))throw loiVi('Nhập sai nhiều lần. Đợi vài phút rồi thử lại.');if(ctx.bam(p.mk||'')!==cd().mk)throw loiVi('Mật khẩu chưa đúng.');ctx.han('qt',true);return{the:moPhien('qt','qt')}}
 case'qt':{phien('qt');return{hom,gio,maXem:cd().maXem||'',co:rows('co').map(c=>({...c,soCa:rows('ca').filter(x=>x.co===c.id&&x.ngay>=hom).length})),be:rows('be').map(k=>beRa(k,true)).sort((a,b)=>b.taoLuc.localeCompare(a.taoLuc)),video:rows('video').map(v=>({...v,tenBe:co('be',v.be)?.ten||''})).sort((a,b)=>b.luc.localeCompare(a.luc))}}
 case'qtngay':{phien('qt');return caNgay(p.ngay||hom).map(c=>({...c,be:c.be.map(k=>({id:k.id,ten:k.ten,tuoi:k.tuoi,sdt:k.sdt,thich:k.thich,tt:k.tt}))}))}
 case'qtbe':{phien('qt');const k=co('be',p.be);if(!k)throw loiVi('Không tìm thấy bé.');return{...chiTiet(k),sdt:k.sdt,phuhuynh:k.phuhuynh,hoi:k.hoi||{}}}
 case'qtkichhoat':{phien('qt');const k=co('be',p.be);if(!k)throw loiVi('Không tìm thấy bé.');sua('be',k.id,p.bat?{tt:'hoc',batdau:k.batdau||hom}:{tt:'khoa'});return{}}
 case'qtdoilich':{phien('qt');const k=co('be',p.be);p.ca?dat(k,p.ca):bo(k);return{}}
 case'qtxoabe':{phien('qt');const k=co('be',p.be);bo(k);rows('hoc').filter(h=>h.be===k.id).forEach(h=>xoa('hoc',h.id));rows('video').filter(v=>v.be===k.id).forEach(v=>{xoa('video',v.id);ctx.xoaTep&&ctx.xoaTep(v.id)});rows('phien').filter(s=>s.ai===k.id).forEach(s=>xoa('phien',s.id));xoa('be',k.id);return{}}
 case'qtthemco':{phien('qt');const ten=gon(p.ten,40),ma=gon(p.ma,20).toUpperCase().replace(/\s/g,'');if(!ten)throw loiVi('Điền tên cô giáo.');if(!/^[A-Z0-9]{4,20}$/.test(ma))throw loiVi('Mã giáo viên gồm 4 đến 20 chữ cái không dấu hoặc số.');if(rows('co').some(c=>c.ma===ma))throw loiVi('Mã này đã dùng cho cô khác.');them('co',{id:ctx.ma(),ten,ma,gt:'',zoom:'',mau:rows('co').length%5,bat:true});return{}}
 case'qtco':{phien('qt');sua('co',p.co,{bat:!!p.bat});if(!p.bat)rows('phien').filter(s=>s.loai==='co'&&s.ai===p.co).forEach(s=>xoa('phien',s.id));return{}}
 case'qtmaxem':{phien('qt');sua('caidat',cd().id,{maXem:gon(p.ma,20)});return{}}
 case'qtxoavideo':{phien('qt');xoa('video',p.id);ctx.xoaTep&&ctx.xoaTep(p.id);return{}}
 case'ra':{if(p.the)xoa('phien',p.the);return{}}
 }throw loiVi('Yêu cầu không hợp lệ.')}
g.HT={loi,CHU_DE,DAI,CHO,SO_NGAY,cong,phut};if(typeof module!=='undefined')module.exports=g.HT;
})(typeof window!=='undefined'?window:globalThis);
