-- Allow SELECT and UPDATE on storage.objects for upsert support
-- upsert:true needs SELECT (check if exists) + UPDATE (overwrite) + INSERT (new)

drop policy if exists "Dev: select any objects" on storage.objects;
drop policy if exists "Dev: update any objects" on storage.objects;

create policy "Dev: select any objects"
  on storage.objects for select
  using (true);

create policy "Dev: update any objects"
  on storage.objects for update
  with check (true);
