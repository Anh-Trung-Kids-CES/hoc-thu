-- Kho dữ liệu web học thử Anh – Trung – Kids. Chạy một lần trong SQL Editor của dự án riêng này.
create table if not exists public.kho(bang text not null, id text not null, d jsonb not null, primary key(bang,id));
create table if not exists public.kho_ban(mot boolean primary key default true check(mot), ban bigint not null default 0);
insert into public.kho_ban default values on conflict do nothing;
alter table public.kho enable row level security;
alter table public.kho_ban enable row level security;
revoke all on public.kho, public.kho_ban from anon, authenticated;
create index if not exists kho_be on public.kho((d->>'be')) where bang in ('hoc','video','dat');

create or replace function public.doc_kho(p_the text, p_het boolean, p_be text, p_phien boolean, p_hom text) returns jsonb
language sql stable security definer set search_path = '' as $$
 with b as (select coalesce(p_be,(select k.d->>'ai' from public.kho k where k.bang='phien' and k.id=p_the and k.d->>'loai'='be')) be)
 select jsonb_build_object('ban',(select v.ban from public.kho_ban v),'rows',coalesce((select jsonb_object_agg(x.bang,x.ds) from (
  select k.bang, jsonb_agg(k.d order by k.id) ds from public.kho k, b
  where k.bang in ('co','ca','be','dat','caidat','han')
   or (k.bang='phien' and (p_phien or k.id=p_the))
   or (k.bang in ('hoc','video') and (p_het or k.d->>'be'=b.be or (k.bang='video' and k.d->>'han'<p_hom)))
  group by k.bang) x),'{}'::jsonb))
$$;
create or replace function public.ghi_kho(p_ban bigint, p_them jsonb, p_xoa jsonb) returns boolean
language plpgsql security definer set search_path = '' as $$
begin
 update public.kho_ban set ban=ban+1 where ban=p_ban;
 if not found then return false; end if;
 delete from public.kho k using jsonb_array_elements(p_xoa) x where k.bang=x->>0 and k.id=x->>1;
 insert into public.kho(bang,id,d) select x->>0, x->>1, x->2 from jsonb_array_elements(p_them) x
 on conflict (bang,id) do update set d=excluded.d;
 return true;
end $$;
revoke all on function public.doc_kho(text,boolean,text,boolean,text), public.ghi_kho(bigint,jsonb,jsonb) from public, anon, authenticated;
grant execute on function public.doc_kho(text,boolean,text,boolean,text), public.ghi_kho(bigint,jsonb,jsonb) to service_role;
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types) values('video','video',false,52428800,array['video/*']) on conflict(id) do nothing;
