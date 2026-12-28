-- WhatsApp chat bridge (28.12.2026)
-- wa on a message, for WhatsApp-only clients:
--   'wait' = Eran wrote it in the app; not yet seen in the WhatsApp group
--   'eran' = Eran sent it himself in WhatsApp (Muse saw it in the group)
--   'muse' = Muse posted it in the group
--   'in'   = copied into the app from the WhatsApp group by Muse
alter table public.messages add column if not exists wa text check (wa in ('wait','eran','muse','in'));
alter table public.messages add column if not exists wa_ref text check (char_length(wa_ref) <= 200);
alter table public.messages add column if not exists wa_at timestamptz;
create unique index if not exists messages_wa_ref on public.messages (wa_ref) where wa_ref is not null;
create index if not exists messages_wa_wait on public.messages (created_at) where wa = 'wait';

-- only the trainer may mark a message as waiting for WhatsApp; nobody else sets wa from the app
create or replace function public.trg_msg_wa() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if auth.role() = 'service_role' then return new; end if;
  if tg_op = 'INSERT' then
    if new.wa is not null and not (new.wa = 'wait' and public.is_trainer()
        and exists (select 1 from public.clients c where c.id = new.client_id and c.wa_only)) then
      new.wa := null;
    end if;
    new.wa_ref := null; new.wa_at := null;
  else
    new.wa := old.wa; new.wa_ref := old.wa_ref; new.wa_at := old.wa_at;
  end if;
  return new;
end $$;
drop trigger if exists msg_wa on public.messages;
create trigger msg_wa before insert or update on public.messages for each row execute function public.trg_msg_wa();
