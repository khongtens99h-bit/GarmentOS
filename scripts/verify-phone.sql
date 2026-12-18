-- Run after verify-supabase.sql in Supabase SQL Editor.
begin;
create table if not exists gos_private.lookup_limits (
  bucket integer primary key,
  started timestamptz not null,
  attempts integer not null
);
alter table gos_private.lookup_limits enable row level security;
revoke all on gos_private.lookup_limits from public, anon, authenticated;

create or replace function public.gos_verify_phone(code text, phone text)
returns jsonb language plpgsql security definer set search_path = ''
as $$
declare
  k text := upper(trim(code));
  tel text := regexp_replace(regexp_replace(phone,'[[:space:]().-]','','g'),'^[+]?84','0');
  token uuid;
  tries integer;
begin
  if k is null or k !~ '^G-OS-[A-Z0-9-]{4,59}$' or tel is null or tel !~ '^0[0-9]{9}$' then
    return '{"ok":true,"found":false}'::jsonb;
  end if;
  -- Bound storage and throttle repeated guesses without storing keys or phones.
  insert into gos_private.lookup_limits as r values (hashtext(k) & 65535, now(), 1)
  on conflict (bucket) do update set
    attempts=case when r.started <= now()-interval '5 minutes' then 1 else r.attempts+1 end,
    started=case when r.started <= now()-interval '5 minutes' then now() else r.started end
  returning attempts into tries;
  if tries > 10 then return '{"ok":false,"limited":true}'::jsonb; end if;
  select (array_agg(c.code))[1] into token
    from public.licenses l join gos_private.certificates c on c.license_id=l.id
    where l.license_key=k
      and regexp_replace(regexp_replace(l.phone_number,'[[:space:]().-]','','g'),'^[+]?84','0')=tel
    having count(*)=1;
  if token is null then return '{"ok":true,"found":false}'::jsonb; end if;
  return public.gos_verify('GOS-' || upper(replace(token::text,'-','')));
end;
$$;
revoke all on function public.gos_verify_phone(text,text) from public;
grant execute on function public.gos_verify_phone(text,text) to anon, authenticated;
commit;
