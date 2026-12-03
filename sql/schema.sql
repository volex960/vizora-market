create extension if not exists pgcrypto;

create table if not exists public.profiles(
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default '',
  bio text default '',
  role text not null default 'author' check (role in ('author','admin')),
  created_at timestamptz default now()
);

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path=public as
$$ select exists(select 1 from public.profiles where id=auth.uid() and role='admin') $$;

create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path=public as $$
begin
  insert into public.profiles(id,display_name) values(new.id, coalesce(nullif(new.raw_user_meta_data->>'display_name',''), split_part(new.email,'@',1)));
  return new;
end $$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();

create table if not exists public.products(
  id uuid primary key default gen_random_uuid(),
  slug text unique,
  author_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  title_ar text default '',
  summary text default '',
  summary_ar text default '',
  description text default '',
  description_ar text default '',
  category text not null default 'ready-websites',
  price numeric not null default 0,
  currency text not null default 'USD',
  tags text[] default '{}',
  features text[] default '{}',
  features_ar text[] default '{}',
  demo_url text default '',
  repo_url text default '',
  thumbnail_url text default '',
  screenshots text[] default '{}',
  file_path text default '',
  version text default '1.0',
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  admin_note text default '',
  featured boolean default false,
  sales int default 0,
  rating numeric default 0,
  rating_count int default 0,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);
create index if not exists products_status_idx on public.products(status, created_at desc);

create or replace function public.guard_product() returns trigger
language plpgsql security definer set search_path=public as $$
begin
  if public.is_admin() or auth.uid() is null then new.updated_at=now(); return new; end if;
  if tg_op='INSERT' then
    new.status='pending'; new.featured=false; new.sales=0; new.rating=0; new.rating_count=0; new.admin_note='';
  else
    new.author_id=old.author_id; new.featured=old.featured; new.sales=old.sales; new.rating=old.rating; new.rating_count=old.rating_count; new.admin_note=old.admin_note;
    new.status='pending';
  end if;
  new.updated_at=now();
  return new;
end $$;
drop trigger if exists guard_product_t on public.products;
create trigger guard_product_t before insert or update on public.products for each row execute function public.guard_product();

create table if not exists public.orders(
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  buyer_id uuid not null references public.profiles(id) on delete cascade,
  contact text default '',
  message text default '',
  status text not null default 'requested' check (status in ('requested','paid','delivered','cancelled')),
  created_at timestamptz default now()
);

alter table public.profiles enable row level security;
alter table public.products enable row level security;
alter table public.orders enable row level security;

drop policy if exists p_sel on public.profiles; create policy p_sel on public.profiles for select using (true);
drop policy if exists p_upd on public.profiles; create policy p_upd on public.profiles for update using (id=auth.uid() or public.is_admin()) with check (id=auth.uid() and role=(select role from public.profiles where id=auth.uid()) or public.is_admin());

drop policy if exists pr_sel on public.products; create policy pr_sel on public.products for select using (status='approved' or author_id=auth.uid() or public.is_admin());
drop policy if exists pr_ins on public.products; create policy pr_ins on public.products for insert to authenticated with check (author_id=auth.uid() or public.is_admin());
drop policy if exists pr_upd on public.products; create policy pr_upd on public.products for update to authenticated using (author_id=auth.uid() or public.is_admin()) with check (author_id=auth.uid() or public.is_admin());
drop policy if exists pr_del on public.products; create policy pr_del on public.products for delete to authenticated using (author_id=auth.uid() or public.is_admin());

drop policy if exists o_sel on public.orders; create policy o_sel on public.orders for select to authenticated using (buyer_id=auth.uid() or public.is_admin() or exists(select 1 from public.products p where p.id=product_id and p.author_id=auth.uid()));
drop policy if exists o_ins on public.orders; create policy o_ins on public.orders for insert to authenticated with check (buyer_id=auth.uid());
drop policy if exists o_upd on public.orders; create policy o_upd on public.orders for update to authenticated using (public.is_admin());
drop policy if exists o_del on public.orders; create policy o_del on public.orders for delete to authenticated using (public.is_admin());

grant usage on schema public to anon, authenticated;
grant select on public.products, public.profiles to anon;
grant select, insert, update, delete on public.products, public.profiles, public.orders to authenticated;

-- storage
insert into storage.buckets(id,name,public) values('thumbs','thumbs',true) on conflict (id) do nothing;
insert into storage.buckets(id,name,public) values('files','files',false) on conflict (id) do nothing;
drop policy if exists thumbs_read on storage.objects; create policy thumbs_read on storage.objects for select using (bucket_id='thumbs');
drop policy if exists thumbs_ins on storage.objects; create policy thumbs_ins on storage.objects for insert to authenticated with check (bucket_id='thumbs' and (storage.foldername(name))[1]=auth.uid()::text);
drop policy if exists thumbs_del on storage.objects; create policy thumbs_del on storage.objects for delete to authenticated using (bucket_id='thumbs' and ((storage.foldername(name))[1]=auth.uid()::text or public.is_admin()));
drop policy if exists files_ins on storage.objects; create policy files_ins on storage.objects for insert to authenticated with check (bucket_id='files' and (storage.foldername(name))[1]=auth.uid()::text);
drop policy if exists files_sel on storage.objects; create policy files_sel on storage.objects for select to authenticated using (bucket_id='files' and ((storage.foldername(name))[1]=auth.uid()::text or public.is_admin() or exists(select 1 from public.orders o join public.products p on p.id=o.product_id where o.buyer_id=auth.uid() and o.status in ('paid','delivered') and p.file_path=name)));
drop policy if exists files_del on storage.objects; create policy files_del on storage.objects for delete to authenticated using (bucket_id='files' and ((storage.foldername(name))[1]=auth.uid()::text or public.is_admin()));
