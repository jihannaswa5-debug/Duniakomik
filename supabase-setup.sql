-- Jalankan sekali di Supabase SQL Editor.
create extension if not exists pgcrypto;

create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade
);
create table if not exists public.comics (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  genre text,
  description text,
  cover_url text not null,
  created_at timestamptz not null default now()
);
create table if not exists public.chapters (
  id uuid primary key default gen_random_uuid(),
  comic_id uuid not null references public.comics(id) on delete cascade,
  chapter_number integer not null,
  title text,
  created_at timestamptz not null default now(),
  unique(comic_id, chapter_number)
);
create table if not exists public.pages (
  id uuid primary key default gen_random_uuid(),
  chapter_id uuid not null references public.chapters(id) on delete cascade,
  page_number integer not null,
  image_url text not null,
  unique(chapter_id, page_number)
);

alter table public.admin_users enable row level security;
alter table public.comics enable row level security;
alter table public.chapters enable row level security;
alter table public.pages enable row level security;

create or replace function public.is_duniakomik_admin()
returns boolean language sql security definer set search_path = public
as $$ select exists(select 1 from public.admin_users where user_id = auth.uid()); $$;

drop policy if exists "admins can read admin list" on public.admin_users;
create policy "admins can read admin list" on public.admin_users for select to authenticated using (user_id = auth.uid());

drop policy if exists "public read comics" on public.comics;
create policy "public read comics" on public.comics for select to anon, authenticated using (true);
drop policy if exists "admin insert comics" on public.comics;
create policy "admin insert comics" on public.comics for insert to authenticated with check (public.is_duniakomik_admin());
drop policy if exists "admin update comics" on public.comics;
create policy "admin update comics" on public.comics for update to authenticated using (public.is_duniakomik_admin()) with check (public.is_duniakomik_admin());
drop policy if exists "admin delete comics" on public.comics;
create policy "admin delete comics" on public.comics for delete to authenticated using (public.is_duniakomik_admin());

drop policy if exists "public read chapters" on public.chapters;
create policy "public read chapters" on public.chapters for select to anon, authenticated using (true);
drop policy if exists "admin insert chapters" on public.chapters;
create policy "admin insert chapters" on public.chapters for insert to authenticated with check (public.is_duniakomik_admin());
drop policy if exists "admin update chapters" on public.chapters;
create policy "admin update chapters" on public.chapters for update to authenticated using (public.is_duniakomik_admin()) with check (public.is_duniakomik_admin());
drop policy if exists "admin delete chapters" on public.chapters;
create policy "admin delete chapters" on public.chapters for delete to authenticated using (public.is_duniakomik_admin());

drop policy if exists "public read pages" on public.pages;
create policy "public read pages" on public.pages for select to anon, authenticated using (true);
drop policy if exists "admin insert pages" on public.pages;
create policy "admin insert pages" on public.pages for insert to authenticated with check (public.is_duniakomik_admin());
create policy "admin update pages" on public.pages for update to authenticated using (public.is_duniakomik_admin()) with check (public.is_duniakomik_admin());
create policy "admin delete pages" on public.pages for delete to authenticated using (public.is_duniakomik_admin());

insert into storage.buckets (id, name, public)
values ('comic-images', 'comic-images', true)
on conflict (id) do update set public = true;

drop policy if exists "public view comic images" on storage.objects;
create policy "public view comic images" on storage.objects for select to anon, authenticated using (bucket_id = 'comic-images');
drop policy if exists "admin upload comic images" on storage.objects;
create policy "admin upload comic images" on storage.objects for insert to authenticated with check (bucket_id = 'comic-images' and public.is_duniakomik_admin());
drop policy if exists "admin update comic images" on storage.objects;
create policy "admin update comic images" on storage.objects for update to authenticated using (bucket_id = 'comic-images' and public.is_duniakomik_admin()) with check (bucket_id = 'comic-images' and public.is_duniakomik_admin());
drop policy if exists "admin delete comic images" on storage.objects;
create policy "admin delete comic images" on storage.objects for delete to authenticated using (bucket_id = 'comic-images' and public.is_duniakomik_admin());
