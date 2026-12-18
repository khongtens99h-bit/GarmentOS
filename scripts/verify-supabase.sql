-- Cài đặt lần đầu trong SQL Editor. Mỗi dòng licenses tương ứng một giấy phép.
begin;
create schema if not exists gos_private;
revoke all on schema gos_private from public, anon, authenticated;
create table if not exists gos_private.certificates (
  code uuid primary key default gen_random_uuid(),
  license_id bigint unique not null references public.licenses(id) on delete cascade,
  public_id text unique not null default ('GOS-' || upper(replace(gen_random_uuid()::text,'-','')))
);
alter table gos_private.certificates enable row level security;
revoke all on gos_private.certificates from public, anon, authenticated;

create or replace function gos_private.issue_certificate()
returns trigger language plpgsql security definer set search_path = ''
as $$
begin
  insert into gos_private.certificates(license_id) values(new.id)
    on conflict (license_id) do nothing;
  return new;
end;
$$;
revoke all on function gos_private.issue_certificate() from public, anon, authenticated;
create or replace trigger gos_issue_certificate after insert on public.licenses
for each row execute function gos_private.issue_certificate();
insert into gos_private.certificates(license_id)
select id from public.licenses on conflict (license_id) do nothing;

create or replace function public.gos_verify(code text)
returns jsonb language plpgsql security definer
set search_path = ''
set timezone = 'UTC'
as $$
declare result jsonb;
begin
  if code is null or code !~ '^GOS-[A-F0-9]{32}$' then
    return '{"ok":true,"found":false}'::jsonb;
  end if;
  select jsonb_build_object(
    'ok',true,'found',true,'id',c.public_id,
    'owner',coalesce(nullif(trim(l.company_name),''),nullif(trim(l.customer_name),''),'Chưa cập nhật'),
    'products',concat_ws(' + ','Garment OS',
      case when l.allow_vectitch then 'Vectitch' end,
      case when l.allow_pixtitch then 'Pixtitch' end),
    'devices',1,
    'expiry',coalesce(to_char(l.expiry_date,'DD/MM/YYYY'),'Trọn đời'),
    'status',case
      when l.status='revoked' then 'Thu hồi'
      when l.status='expired' then 'Hết hạn'
      when l.status is distinct from 'active' then 'Không hoạt động'
      when l.expiry_date::timestamptz < now() then 'Hết hạn'
      else 'Còn hiệu lực' end
  ) into result
  from gos_private.certificates c join public.licenses l on l.id=c.license_id
  where c.code=substr($1,5)::uuid;
  return coalesce(result,'{"ok":true,"found":false}'::jsonb);
end;
$$;
revoke all on function public.gos_verify(text) from public;
grant execute on function public.gos_verify(text) to anon, authenticated;
commit;

-- Chỉ quản trị viên chạy riêng truy vấn bên dưới để lấy mã cho khách.
-- select license_id, public_id, 'GOS-' || upper(replace(code::text,'-','')) as lookup_code
-- from gos_private.certificates where license_id = 123;
