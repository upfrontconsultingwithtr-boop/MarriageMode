-- Supabase-only: the founders' round table. When a founder posts a hub message marked
-- roundTable, call the round-table Edge Function. The shared secret lives in Vault
-- (name round_table_secret, set by the round-table workflow), never in this file.
create extension if not exists pg_net;
create or replace function private.round_table_call() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if new.data->>'from' = 'you' and coalesce((new.data->>'roundTable')::boolean, false) then
    perform net.http_post(
      url := 'https://wdokqitjoeellkwbtdso.supabase.co/functions/v1/round-table',
      headers := jsonb_build_object('Content-Type', 'application/json', 'x-round-table-secret',
        (select decrypted_secret from vault.decrypted_secrets where name = 'round_table_secret')),
      body := jsonb_build_object('id', new.id), timeout_milliseconds := 5000);
  end if;
  return new;
end $$;
drop trigger if exists round_table_call on app.hub_messages;
create trigger round_table_call after insert on app.hub_messages for each row execute function private.round_table_call();
