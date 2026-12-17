-- Chat reactions (17.12.2026): one emoji per person per message, stored on the message.
alter table public.messages add column if not exists reactions jsonb not null default '{}';

create or replace function public.react_msg(p_id uuid, p_emoji text) returns void
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  if p_emoji is not null and (char_length(p_emoji) > 8 or p_emoji = '') then raise exception 'bad emoji'; end if;
  update public.messages
     set reactions = case when p_emoji is null then reactions - auth.uid()::text
                          else reactions || jsonb_build_object(auth.uid()::text, p_emoji) end
   where id = p_id and (client_id = auth.uid() or public.is_trainer());
end $$;
revoke all on function public.react_msg(uuid, text) from public, anon;
grant execute on function public.react_msg(uuid, text) to authenticated;

select count(*) as fn from pg_proc where proname = 'react_msg';
