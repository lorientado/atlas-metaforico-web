create extension if not exists pgcrypto;

do $$
begin
  if not exists (select 1 from pg_type where typname = 'app_role') then
    create type public.app_role as enum ('teacher', 'student');
  end if;
  if not exists (select 1 from pg_type where typname = 'course_band') then
    create type public.course_band as enum ('12', '34');
  end if;
end $$;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  role public.app_role not null default 'student',
  created_at timestamptz not null default now()
);

create table if not exists public.classes (
  id uuid primary key default gen_random_uuid(),
  teacher_id uuid not null references public.profiles(id) on delete restrict,
  title text not null,
  slug text not null unique,
  join_code text not null unique,
  course_band public.course_band not null,
  created_at timestamptz not null default now()
);

create table if not exists public.teams (
  id uuid primary key default gen_random_uuid(),
  class_id uuid not null references public.classes(id) on delete cascade,
  name text not null,
  color text not null default '#c9a84c',
  created_at timestamptz not null default now()
);

create table if not exists public.class_memberships (
  id uuid primary key default gen_random_uuid(),
  class_id uuid not null references public.classes(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  role public.app_role not null,
  team_id uuid references public.teams(id) on delete set null,
  created_at timestamptz not null default now(),
  unique (class_id, user_id)
);

create table if not exists public.challenge_progress (
  id uuid primary key default gen_random_uuid(),
  class_id uuid not null references public.classes(id) on delete cascade,
  class_membership_id uuid not null references public.class_memberships(id) on delete cascade,
  team_id uuid references public.teams(id) on delete set null,
  challenge_id text not null,
  completed_at timestamptz not null default now(),
  unique (class_membership_id, challenge_id)
);

create table if not exists public.team_scores (
  id uuid primary key default gen_random_uuid(),
  class_id uuid not null references public.classes(id) on delete cascade,
  team_id uuid not null references public.teams(id) on delete cascade,
  challenge_id text,
  points_delta integer not null,
  reason text,
  created_by uuid not null references public.profiles(id) on delete restrict,
  created_at timestamptz not null default now()
);

create unique index if not exists team_scores_once_per_challenge
  on public.team_scores (class_id, team_id, challenge_id)
  where challenge_id is not null;

create or replace function public.current_profile_role()
returns public.app_role
language sql
stable
set search_path = public
as $$
  select role from public.profiles where id = auth.uid();
$$;

alter table public.profiles enable row level security;
alter table public.classes enable row level security;
alter table public.teams enable row level security;
alter table public.class_memberships enable row level security;
alter table public.challenge_progress enable row level security;
alter table public.team_scores enable row level security;

drop policy if exists "profiles_select_self" on public.profiles;
create policy "profiles_select_self"
  on public.profiles
  for select
  using (
    id = auth.uid()
    or exists (
      select 1
      from public.class_memberships viewer
      join public.class_memberships target
        on target.class_id = viewer.class_id
      where viewer.user_id = auth.uid()
        and target.user_id = profiles.id
    )
  );

drop policy if exists "profiles_update_self" on public.profiles;
create policy "profiles_update_self"
  on public.profiles
  for update
  using (id = auth.uid())
  with check (id = auth.uid());

drop policy if exists "profiles_insert_self" on public.profiles;
create policy "profiles_insert_self"
  on public.profiles
  for insert
  with check (id = auth.uid());

drop policy if exists "classes_select_members" on public.classes;
create policy "classes_select_members"
  on public.classes
  for select
  using (
    teacher_id = auth.uid()
    or exists (
      select 1
      from public.class_memberships
      where class_memberships.class_id = classes.id
        and class_memberships.user_id = auth.uid()
    )
  );

drop policy if exists "teams_select_members" on public.teams;
create policy "teams_select_members"
  on public.teams
  for select
  using (
    exists (
      select 1
      from public.class_memberships
      where class_memberships.class_id = teams.class_id
        and class_memberships.user_id = auth.uid()
    )
    or exists (
      select 1
      from public.classes
      where classes.id = teams.class_id
        and classes.teacher_id = auth.uid()
    )
  );

drop policy if exists "memberships_select_self_or_teacher" on public.class_memberships;
create policy "memberships_select_self_or_teacher"
  on public.class_memberships
  for select
  using (
    user_id = auth.uid()
    or exists (
      select 1
      from public.classes
      where classes.id = class_memberships.class_id
        and classes.teacher_id = auth.uid()
    )
  );

drop policy if exists "progress_select_self_or_teacher" on public.challenge_progress;
create policy "progress_select_self_or_teacher"
  on public.challenge_progress
  for select
  using (
    exists (
      select 1
      from public.class_memberships memberships
      where memberships.id = challenge_progress.class_membership_id
        and memberships.user_id = auth.uid()
    )
    or exists (
      select 1
      from public.classes
      where classes.id = challenge_progress.class_id
        and classes.teacher_id = auth.uid()
    )
  );

drop policy if exists "team_scores_select_members" on public.team_scores;
create policy "team_scores_select_members"
  on public.team_scores
  for select
  using (
    exists (
      select 1
      from public.class_memberships
      where class_memberships.class_id = team_scores.class_id
        and class_memberships.user_id = auth.uid()
    )
    or exists (
      select 1
      from public.classes
      where classes.id = team_scores.class_id
        and classes.teacher_id = auth.uid()
    )
  );

create or replace function public.create_atlas_class(
  p_title text,
  p_slug text,
  p_join_code text,
  p_course_band public.course_band,
  p_team_names text[]
)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  v_class_id uuid;
  v_team_name text;
begin
  if auth.uid() is null then
    raise exception 'Debes iniciar sesión.';
  end if;

  if public.current_profile_role() <> 'teacher' then
    raise exception 'Só o profesorado pode crear aulas.';
  end if;

  insert into public.classes (teacher_id, title, slug, join_code, course_band)
  values (auth.uid(), trim(p_title), trim(p_slug), upper(trim(p_join_code)), p_course_band)
  returning id into v_class_id;

  insert into public.class_memberships (class_id, user_id, role)
  values (v_class_id, auth.uid(), 'teacher')
  on conflict (class_id, user_id) do update set role = excluded.role;

  foreach v_team_name in array p_team_names loop
    if trim(coalesce(v_team_name, '')) <> '' then
      insert into public.teams (class_id, name)
      values (v_class_id, trim(v_team_name));
    end if;
  end loop;

  if not exists (select 1 from public.teams where class_id = v_class_id) then
    insert into public.teams (class_id, name)
    values
      (v_class_id, 'Equipo 1'),
      (v_class_id, 'Equipo 2');
  end if;

  return trim(p_slug);
end;
$$;

create or replace function public.join_atlas_class(
  p_join_code text
)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  v_class public.classes%rowtype;
begin
  if auth.uid() is null then
    raise exception 'Debes iniciar sesión.';
  end if;

  select *
  into v_class
  from public.classes
  where join_code = upper(trim(p_join_code));

  if v_class.id is null then
    raise exception 'Código de aula non válido.';
  end if;

  insert into public.class_memberships (class_id, user_id, role)
  values (
    v_class.id,
    auth.uid(),
    case when v_class.teacher_id = auth.uid() then 'teacher' else 'student' end
  )
  on conflict (class_id, user_id) do nothing;

  return v_class.slug;
end;
$$;

create or replace function public.assign_membership_team(
  p_membership_id uuid,
  p_team_id uuid
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_membership public.class_memberships%rowtype;
  v_class public.classes%rowtype;
begin
  select * into v_membership from public.class_memberships where id = p_membership_id;
  if v_membership.id is null then
    raise exception 'Matrícula non atopada.';
  end if;

  select * into v_class from public.classes where id = v_membership.class_id;

  if v_membership.user_id <> auth.uid() and v_class.teacher_id <> auth.uid() then
    raise exception 'Non tes permiso para modificar este equipo.';
  end if;

  update public.class_memberships
  set team_id = p_team_id
  where id = p_membership_id;
end;
$$;

create or replace function public.mark_challenge_complete(
  p_membership_id uuid,
  p_challenge_id text,
  p_points integer
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_membership public.class_memberships%rowtype;
begin
  select * into v_membership from public.class_memberships where id = p_membership_id;

  if v_membership.id is null then
    raise exception 'Matrícula non atopada.';
  end if;

  if v_membership.user_id <> auth.uid() then
    raise exception 'Só o propio alumno/a pode marcar este reto.';
  end if;

  insert into public.challenge_progress (class_id, class_membership_id, team_id, challenge_id)
  values (v_membership.class_id, v_membership.id, v_membership.team_id, p_challenge_id)
  on conflict (class_membership_id, challenge_id) do nothing;

  if v_membership.team_id is not null then
    insert into public.team_scores (class_id, team_id, challenge_id, points_delta, reason, created_by)
    values (
      v_membership.class_id,
      v_membership.team_id,
      p_challenge_id,
      p_points,
      'challenge_completion',
      auth.uid()
    )
    on conflict (class_id, team_id, challenge_id) do nothing;
  end if;
end;
$$;

create or replace function public.adjust_team_score(
  p_team_id uuid,
  p_delta integer,
  p_reason text default 'Axuste docente'
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_team public.teams%rowtype;
  v_class public.classes%rowtype;
  v_score_id uuid;
begin
  select * into v_team from public.teams where id = p_team_id;
  if v_team.id is null then
    raise exception 'Equipo non atopado.';
  end if;

  select * into v_class from public.classes where id = v_team.class_id;
  if v_class.teacher_id <> auth.uid() then
    raise exception 'Só o profesorado da aula pode axustar puntos.';
  end if;

  insert into public.team_scores (class_id, team_id, challenge_id, points_delta, reason, created_by)
  values (v_team.class_id, v_team.id, null, p_delta, p_reason, auth.uid())
  returning id into v_score_id;

  return v_score_id;
end;
$$;

grant execute on function public.create_atlas_class(text, text, text, public.course_band, text[]) to authenticated;
grant execute on function public.join_atlas_class(text) to authenticated;
grant execute on function public.assign_membership_team(uuid, uuid) to authenticated;
grant execute on function public.mark_challenge_complete(uuid, text, integer) to authenticated;
grant execute on function public.adjust_team_score(uuid, integer, text) to authenticated;
