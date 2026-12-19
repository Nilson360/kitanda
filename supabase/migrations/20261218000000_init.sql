-- =====================================================================
-- Kitanda — esquema inicial
-- Supabase (Postgres 15+). Correr com `supabase db reset` ou `supabase migration up`.
-- Convenções: nomes em inglês; textos de interface em pt-AO vêm dos dados.
-- =====================================================================

create extension if not exists unaccent with schema extensions;
create extension if not exists pg_trgm with schema extensions;

create schema if not exists private;
revoke all on schema private from public, anon, authenticated;

-- ---------------------------------------------------------------------
-- Tipos
-- ---------------------------------------------------------------------
create type public.difficulty        as enum ('facil', 'media', 'dificil');
create type public.cost_level        as enum ('economico', 'medio', 'caro');
create type public.recipe_status     as enum ('draft', 'pending_review', 'published', 'rejected', 'archived');
create type public.kitchen_profile   as enum ('casa', 'profissional');
create type public.app_role          as enum ('user', 'editor', 'admin');
create type public.dish_type         as enum ('prato_principal', 'acompanhamento', 'sopa', 'petisco', 'entrada', 'doce', 'bebida');
create type public.quantity_unit     as enum ('g', 'kg', 'ml', 'l', 'un', 'colher_sopa', 'colher_cha', 'chavena', 'pitada', 'molho', 'q_b');
create type public.moderation_status as enum ('pending', 'approved', 'rejected');
create type public.photo_kind        as enum ('gallery', 'story');
create type public.contribution_kind as enum ('historia', 'correcao', 'regiao');
create type public.theme_pref        as enum ('claro', 'escuro', 'auto');
create type public.notification_type as enum ('daily_suggestion', 'region_new_recipe', 'recipe_rated', 'recipe_published', 'recipe_rejected', 'system');

-- ---------------------------------------------------------------------
-- Utilitários
-- ---------------------------------------------------------------------
create or replace function public.immutable_unaccent(text)
returns text language sql immutable parallel safe strict
set search_path = ''
as $$ select extensions.unaccent('extensions.unaccent'::regdictionary, $1) $$;

create or replace function public.set_updated_at()
returns trigger language plpgsql
set search_path = ''
as $$ begin new.updated_at := now(); return new; end $$;

-- ---------------------------------------------------------------------
-- Referência
-- ---------------------------------------------------------------------
create table public.regions (
  id          text primary key,                 -- 'norte', 'luanda', 'centro', 'leste', 'sul'
  name        text not null,
  description text,
  sort        smallint not null default 0
);

create table public.provinces (
  id        text primary key,                   -- slug: 'icolo-e-bengo'
  name      text not null unique,
  region_id text not null references public.regions(id)
);
create index provinces_region_idx on public.provinces(region_id);

create table public.meal_types (
  id   text primary key,                        -- 'pequeno_almoco', 'almoco', 'jantar', 'lanche', 'doces', 'sumos'
  name text not null,
  sort smallint not null default 0
);

create table public.dietary_tags (
  id   text primary key,                        -- 'vegetariano', 'sem_marisco', 'sem_gluten', 'sem_lactose', 'pouco_picante', 'sem_porco'
  name text not null
);

create table public.ingredients (
  id               uuid primary key default gen_random_uuid(),
  slug             text not null unique check (slug ~ '^[a-z0-9-]+$'),
  name             text not null,
  name_plural      text,
  description      text,
  is_pantry_filter boolean not null default false,  -- aparece em "Cozinhar com o que tenho"
  created_at       timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- Perfis
-- ---------------------------------------------------------------------
create table public.profiles (
  id                      uuid primary key references auth.users(id) on delete cascade,
  display_name            text,
  avatar_path             text,
  role                    public.app_role not null default 'user',
  kitchen_profile         public.kitchen_profile not null default 'casa',
  business_name           text,
  default_servings        smallint not null default 4 check (default_servings between 1 and 200),
  region_id               text references public.regions(id),
  dietary_tags            text[] not null default '{}',
  theme                   public.theme_pref not null default 'auto',
  locale                  text not null default 'pt-AO',
  onboarding_completed_at timestamptz,
  created_at              timestamptz not null default now(),
  updated_at              timestamptz not null default now()
);
create trigger profiles_updated_at before update on public.profiles
  for each row execute function public.set_updated_at();

create table public.notification_prefs (
  user_id          uuid primary key references public.profiles(id) on delete cascade,
  daily_suggestion boolean not null default false,  -- liga-se quando a pessoa aceita as notificações
  daily_time       time not null default '11:00',
  timezone         text not null default 'Africa/Luanda',
  region_news      boolean not null default true,
  recipe_activity  boolean not null default true,
  updated_at       timestamptz not null default now()
);
create trigger notification_prefs_updated_at before update on public.notification_prefs
  for each row execute function public.set_updated_at();

create or replace function public.is_editor()
returns boolean language sql stable security definer
set search_path = ''
as $$
  select exists (select 1 from public.profiles p where p.id = auth.uid() and p.role in ('editor', 'admin'))
$$;

-- Novo utilizador → perfil + preferências
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name'));
  insert into public.notification_prefs (user_id) values (new.id);
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- Nome vindo da Apple depois de criada a conta (updateUser) → perfil, se ainda vazio
create or replace function public.handle_user_metadata_update()
returns trigger language plpgsql security definer
set search_path = ''
as $$
begin
  update public.profiles
     set display_name = coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name')
   where id = new.id and display_name is null
     and coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name') is not null;
  return new;
end $$;
create trigger on_auth_user_updated after update of raw_user_meta_data on auth.users
  for each row execute function public.handle_user_metadata_update();

-- Só administradores mudam o papel de alguém
-- Sem security definer: current_user tem de ser o papel de quem chama.
create or replace function public.protect_profile_role()
returns trigger language plpgsql
set search_path = ''
as $$
begin
  if new.role is distinct from old.role
     and current_user not in ('postgres', 'supabase_admin', 'service_role')
     and not exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin') then
    raise exception 'Não é possível alterar o papel';
  end if;
  return new;
end $$;
create trigger profiles_protect_role before update on public.profiles
  for each row execute function public.protect_profile_role();

-- ---------------------------------------------------------------------
-- Receitas
-- ---------------------------------------------------------------------
create table public.recipes (
  id               uuid primary key default gen_random_uuid(),
  slug             text not null unique check (slug ~ '^[a-z0-9-]+$'),
  title            text not null check (char_length(title) between 2 and 120),
  summary          text check (char_length(summary) <= 280),
  story_title      text,                              -- "A história da muamba"
  story            text,                              -- Markdown
  dish_type        public.dish_type not null default 'prato_principal',
  is_national      boolean not null default false,
  region_id        text references public.regions(id),  -- null = todo o país
  origin_label     text,                              -- texto mostrado: "Luanda e litoral"
  difficulty       public.difficulty not null default 'media',
  cost             public.cost_level not null default 'medio',
  prep_minutes     integer check (prep_minutes >= 0),
  cook_minutes     integer check (cook_minutes >= 0),
  total_minutes    integer generated always as (coalesce(prep_minutes, 0) + coalesce(cook_minutes, 0)) stored,
  base_servings    smallint not null default 4 check (base_servings between 1 and 200),
  status           public.recipe_status not null default 'draft',
  author_id        uuid references public.profiles(id) on delete set null,
  author_display   text,                              -- nome ou negócio mostrado; null = equipa Kitanda
  content_verified boolean not null default false,   -- revisto por editor com fontes
  review_note      text,
  search_vector    tsvector,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now(),
  published_at     timestamptz
);
create index recipes_status_idx  on public.recipes(status);
create index recipes_region_idx  on public.recipes(region_id) where status = 'published';
create index recipes_author_idx  on public.recipes(author_id);
create index recipes_search_idx  on public.recipes using gin (search_vector);
create index recipes_title_trgm  on public.recipes using gin (public.immutable_unaccent(lower(title)) extensions.gin_trgm_ops);
create trigger recipes_updated_at before update on public.recipes
  for each row execute function public.set_updated_at();

create table public.recipe_meal_types (
  recipe_id    uuid not null references public.recipes(id) on delete cascade,
  meal_type_id text not null references public.meal_types(id),
  primary key (recipe_id, meal_type_id)
);
create index recipe_meal_types_meal_idx on public.recipe_meal_types(meal_type_id);

create table public.recipe_provinces (
  recipe_id   uuid not null references public.recipes(id) on delete cascade,
  province_id text not null references public.provinces(id),
  primary key (recipe_id, province_id)
);

-- Regiões onde o prato se come (secção "Onde se come" da História)
create table public.recipe_regions_eaten (
  recipe_id uuid not null references public.recipes(id) on delete cascade,
  region_id text not null references public.regions(id),
  primary key (recipe_id, region_id)
);

create table public.recipe_dietary_tags (
  recipe_id uuid not null references public.recipes(id) on delete cascade,
  tag_id    text not null references public.dietary_tags(id),
  primary key (recipe_id, tag_id)
);

create table public.recipe_ingredients (
  id            uuid primary key default gen_random_uuid(),
  recipe_id     uuid not null references public.recipes(id) on delete cascade,
  ingredient_id uuid references public.ingredients(id) on delete set null,
  position      smallint not null,
  quantity      numeric(10, 2),                     -- null quando unit = 'q_b'
  unit          public.quantity_unit not null default 'un',
  scales        boolean not null default true,       -- false: não escala linearmente (louro)
  label         text not null,                       -- "Cebola"
  label_plural  text,                                -- "Cebolas"
  description   text,                                -- "Picadas finamente para o refogado."
  alternative   text,                                -- "Frango do talho; …"
  unique (recipe_id, position)
);
create index recipe_ingredients_ing_idx on public.recipe_ingredients(ingredient_id);

create table public.recipe_steps (
  id               uuid primary key default gen_random_uuid(),
  recipe_id        uuid not null references public.recipes(id) on delete cascade,
  position         smallint not null,
  title            text,
  body             text not null,
  duration_minutes integer check (duration_minutes >= 0),
  unique (recipe_id, position)
);

create table public.recipe_step_ingredients (
  step_id              uuid not null references public.recipe_steps(id) on delete cascade,
  recipe_ingredient_id uuid not null references public.recipe_ingredients(id) on delete cascade,
  primary key (step_id, recipe_ingredient_id)
);

create table public.recipe_photos (
  id           uuid primary key default gen_random_uuid(),
  recipe_id    uuid not null references public.recipes(id) on delete cascade,
  kind         public.photo_kind not null default 'gallery',
  storage_path text not null,                      -- caminho no bucket recipe-photos
  caption      text,
  credit       text,
  position     smallint not null default 0,
  created_at   timestamptz not null default now(),
  unique (recipe_id, kind, position)
);

create table public.recipe_pairings (
  recipe_id        uuid not null references public.recipes(id) on delete cascade,
  paired_recipe_id uuid not null references public.recipes(id) on delete cascade,
  position         smallint not null default 0,
  primary key (recipe_id, paired_recipe_id),
  check (recipe_id <> paired_recipe_id)
);

create table public.recipe_variants (
  id        uuid primary key default gen_random_uuid(),
  recipe_id uuid not null references public.recipes(id) on delete cascade,
  position  smallint not null default 0,
  title     text not null,
  body      text not null
);

create table public.recipe_sources (
  id        uuid primary key default gen_random_uuid(),
  recipe_id uuid not null references public.recipes(id) on delete cascade,
  label     text not null,
  url       text
);

-- Receita em destaque por dia ("Receita do dia")
create table public.daily_featured (
  day       date primary key,
  recipe_id uuid not null references public.recipes(id) on delete cascade
);

-- Estatísticas públicas (mantidas por gatilho; as avaliações individuais são privadas)
create table public.recipe_stats (
  recipe_id    uuid primary key references public.recipes(id) on delete cascade,
  rating_avg   numeric(3, 2),
  rating_count integer not null default 0,
  saves_count  integer not null default 0
);

-- Permissões por receita -------------------------------------------------
create or replace function public.can_read_recipe(p_recipe_id uuid)
returns boolean language sql stable security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.recipes r
     where r.id = p_recipe_id
       and (r.status = 'published' or r.author_id = auth.uid() or public.is_editor())
  )
$$;

create or replace function public.can_edit_recipe(p_recipe_id uuid)
returns boolean language sql stable security definer
set search_path = ''
as $$
  select public.is_editor() or exists (
    select 1 from public.recipes r
     where r.id = p_recipe_id and r.author_id = auth.uid() and r.status in ('draft', 'rejected')
  )
$$;

-- Estados: só editores publicam ou rejeitam; autores enviam para revisão
-- Sem security definer: current_user tem de ser o papel de quem chama.
create or replace function public.enforce_recipe_status()
returns trigger language plpgsql
set search_path = ''
as $$
declare
  privileged boolean := current_user in ('postgres', 'supabase_admin', 'service_role') or public.is_editor();
begin
  if not privileged then
    if tg_op = 'INSERT' then
      if new.status not in ('draft', 'pending_review') then
        raise exception 'Estado inválido';
      end if;
      new.author_id := auth.uid();
      new.content_verified := false;
    else
      if new.status not in ('draft', 'pending_review') then
        raise exception 'Só a equipa pode publicar ou rejeitar';
      end if;
      if new.author_id is distinct from old.author_id or new.content_verified is distinct from old.content_verified
         or new.is_national is distinct from old.is_national then
        raise exception 'Campo reservado à equipa';
      end if;
    end if;
  end if;
  if new.status = 'published' and (tg_op = 'INSERT' or old.status is distinct from 'published') then
    new.published_at := coalesce(new.published_at, now());
  end if;
  return new;
end $$;
create trigger recipes_enforce_status before insert or update on public.recipes
  for each row execute function public.enforce_recipe_status();

-- Pesquisa: título (A), resumo e origem (B), ingredientes (C)
create or replace function public.refresh_recipe_search(p_recipe_id uuid)
returns void language sql security definer
set search_path = ''
as $$
  update public.recipes r set search_vector =
      setweight(to_tsvector('portuguese', public.immutable_unaccent(coalesce(r.title, ''))), 'A')
   || setweight(to_tsvector('portuguese', public.immutable_unaccent(coalesce(r.summary, '') || ' ' || coalesce(r.origin_label, ''))), 'B')
   || setweight(to_tsvector('portuguese', public.immutable_unaccent(coalesce(
        (select string_agg(ri.label, ' ') from public.recipe_ingredients ri where ri.recipe_id = r.id), ''))), 'C')
   where r.id = p_recipe_id
$$;

create or replace function public.recipes_search_trigger()
returns trigger language plpgsql security definer
set search_path = ''
as $$
begin
  new.search_vector :=
      setweight(to_tsvector('portuguese', public.immutable_unaccent(coalesce(new.title, ''))), 'A')
   || setweight(to_tsvector('portuguese', public.immutable_unaccent(coalesce(new.summary, '') || ' ' || coalesce(new.origin_label, ''))), 'B')
   || setweight(to_tsvector('portuguese', public.immutable_unaccent(coalesce(
        (select string_agg(ri.label, ' ') from public.recipe_ingredients ri where ri.recipe_id = new.id), ''))), 'C');
  return new;
end $$;
create trigger recipes_search before insert or update of title, summary, origin_label on public.recipes
  for each row execute function public.recipes_search_trigger();

create or replace function public.recipe_ingredients_search_trigger()
returns trigger language plpgsql security definer
set search_path = ''
as $$
begin
  perform public.refresh_recipe_search(coalesce(new.recipe_id, old.recipe_id));
  return null;
end $$;
create trigger recipe_ingredients_search after insert or update or delete on public.recipe_ingredients
  for each row execute function public.recipe_ingredients_search_trigger();

-- ---------------------------------------------------------------------
-- Dados de cada pessoa
-- ---------------------------------------------------------------------
create table public.folders (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references public.profiles(id) on delete cascade,
  name       text not null check (char_length(name) between 1 and 40),
  position   smallint not null default 0,
  created_at timestamptz not null default now(),
  unique (user_id, name)
);

create table public.saved_recipes (
  user_id    uuid not null references public.profiles(id) on delete cascade,
  recipe_id  uuid not null references public.recipes(id) on delete cascade,
  folder_id  uuid references public.folders(id) on delete set null,
  created_at timestamptz not null default now(),
  primary key (user_id, recipe_id)
);

create table public.shopping_lists (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references public.profiles(id) on delete cascade,
  recipe_id  uuid references public.recipes(id) on delete set null,
  title      text not null,
  servings   smallint check (servings between 1 and 200),
  created_at timestamptz not null default now()
);
create index shopping_lists_user_idx on public.shopping_lists(user_id);

create table public.shopping_list_items (
  id                   uuid primary key default gen_random_uuid(),
  list_id              uuid not null references public.shopping_lists(id) on delete cascade,
  user_id              uuid not null references public.profiles(id) on delete cascade,
  recipe_ingredient_id uuid references public.recipe_ingredients(id) on delete set null,
  label                text not null,
  quantity_text        text,                       -- já escalado e formatado: "1,5 kg"
  checked              boolean not null default false,
  position             smallint not null default 0,
  created_at           timestamptz not null default now()
);
create index shopping_list_items_list_idx on public.shopping_list_items(list_id);

create table public.ratings (
  user_id    uuid not null references public.profiles(id) on delete cascade,
  recipe_id  uuid not null references public.recipes(id) on delete cascade,
  stars      smallint not null check (stars between 1 and 5),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (user_id, recipe_id)
);
create trigger ratings_updated_at before update on public.ratings
  for each row execute function public.set_updated_at();

create table public.cook_photos (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid not null references public.profiles(id) on delete cascade,
  recipe_id    uuid not null references public.recipes(id) on delete cascade,
  storage_path text not null,                      -- bucket cook-photos: {user_id}/…
  status       public.moderation_status not null default 'pending',
  created_at   timestamptz not null default now()
);

create table public.contributions (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid references public.profiles(id) on delete set null,
  recipe_id  uuid references public.recipes(id) on delete cascade,
  region_id  text references public.regions(id),
  kind       public.contribution_kind not null,
  body       text not null check (char_length(body) between 10 and 5000),
  status     public.moderation_status not null default 'pending',
  created_at timestamptz not null default now()
);

create table public.notifications (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references public.profiles(id) on delete cascade,
  type       public.notification_type not null,
  title      text not null,
  body       text not null,
  data       jsonb not null default '{}',          -- { "route": "kitanda://…", "recipeId": "…" }
  read_at    timestamptz,
  created_at timestamptz not null default now()
);
create index notifications_user_idx on public.notifications(user_id, created_at desc);
create index notifications_unread_idx on public.notifications(user_id) where read_at is null;

create table public.push_tokens (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid not null references public.profiles(id) on delete cascade,
  token        text not null unique,
  platform     text not null check (platform in ('ios', 'android')),
  device_name  text,
  app_version  text,
  created_at   timestamptz not null default now(),
  last_seen_at timestamptz not null default now()
);
create index push_tokens_user_idx on public.push_tokens(user_id);

create table public.daily_suggestion_log (
  user_id   uuid not null references public.profiles(id) on delete cascade,
  sent_on   date not null,
  recipe_id uuid references public.recipes(id) on delete set null,
  primary key (user_id, sent_on)
);

-- Credenciais Apple para revogar tokens ao apagar a conta (só Edge Functions)
create table private.apple_credentials (
  user_id       uuid primary key references auth.users(id) on delete cascade,
  refresh_token text not null,
  created_at    timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- Estatísticas (gatilhos)
-- ---------------------------------------------------------------------
create or replace function public.refresh_recipe_stats(p_recipe_id uuid)
returns void language sql security definer
set search_path = ''
as $$
  insert into public.recipe_stats (recipe_id, rating_avg, rating_count, saves_count)
  select p_recipe_id,
         (select round(avg(stars)::numeric, 2) from public.ratings where recipe_id = p_recipe_id),
         (select count(*) from public.ratings where recipe_id = p_recipe_id),
         (select count(*) from public.saved_recipes where recipe_id = p_recipe_id)
  on conflict (recipe_id) do update
     set rating_avg = excluded.rating_avg, rating_count = excluded.rating_count, saves_count = excluded.saves_count
$$;

create or replace function public.stats_trigger()
returns trigger language plpgsql security definer
set search_path = ''
as $$
begin
  perform public.refresh_recipe_stats(coalesce(new.recipe_id, old.recipe_id));
  return null;
end $$;
create trigger ratings_stats after insert or update or delete on public.ratings
  for each row execute function public.stats_trigger();
create trigger saved_stats after insert or delete on public.saved_recipes
  for each row execute function public.stats_trigger();

-- ---------------------------------------------------------------------
-- Notificações criadas pela base de dados
-- ---------------------------------------------------------------------
create or replace function public.notify_recipe_status()
returns trigger language plpgsql security definer
set search_path = ''
as $$
declare
  region_name text;
begin
  if new.status = 'published' and old.status is distinct from 'published' then
    if new.author_id is not null then
      insert into public.notifications (user_id, type, title, body, data)
      select new.author_id, 'recipe_published', 'Receita publicada',
             'A sua receita de ' || lower(new.title) || ' passou na revisão e já está online.',
             jsonb_build_object('route', 'kitanda://recipe/' || new.slug, 'recipeId', new.id)
       where exists (select 1 from public.notification_prefs np where np.user_id = new.author_id and np.recipe_activity);
    end if;
    if new.region_id is not null then
      select name into region_name from public.regions where id = new.region_id;
      insert into public.notifications (user_id, type, title, body, data)
      select p.id, 'region_new_recipe', 'Novo na sua região',
             'Há uma receita nova de ' || region_name || ': ' || lower(new.title) || '.',
             jsonb_build_object('route', 'kitanda://recipe/' || new.slug, 'recipeId', new.id)
        from public.profiles p
        join public.notification_prefs np on np.user_id = p.id
       where p.region_id = new.region_id and np.region_news
         and p.id is distinct from new.author_id
         and not exists (select 1 from public.notifications n
                          where n.user_id = p.id and n.type = 'region_new_recipe'
                            and n.created_at > now() - interval '1 day');
    end if;
  elsif new.status = 'rejected' and old.status is distinct from 'rejected' and new.author_id is not null then
    insert into public.notifications (user_id, type, title, body, data)
    values (new.author_id, 'recipe_rejected', 'Receita por rever',
            coalesce(new.review_note, 'A equipa pediu alterações à sua receita de ' || lower(new.title) || '.'),
            jsonb_build_object('route', 'kitanda://notifications', 'recipeId', new.id));
  end if;
  return null;
end $$;
create trigger recipes_notify after update of status on public.recipes
  for each row execute function public.notify_recipe_status();

create or replace function public.notify_rating()
returns trigger language plpgsql security definer
set search_path = ''
as $$
declare
  r record;
begin
  select id, slug, title, author_id into r from public.recipes where id = new.recipe_id;
  if r.author_id is null or r.author_id = new.user_id then return null; end if;
  if not exists (select 1 from public.notification_prefs np where np.user_id = r.author_id and np.recipe_activity) then
    return null;
  end if;
  if exists (select 1 from public.notifications n
              where n.user_id = r.author_id and n.type = 'recipe_rated'
                and n.data ->> 'recipeId' = r.id::text and n.created_at > now() - interval '1 day') then
    return null;
  end if;
  insert into public.notifications (user_id, type, title, body, data)
  values (r.author_id, 'recipe_rated',
          'A sua receita recebeu ' || new.stars || case when new.stars = 1 then ' estrela' else ' estrelas' end,
          'Alguém avaliou a sua receita de ' || lower(r.title) || '.',
          jsonb_build_object('route', 'kitanda://notifications', 'recipeId', r.id));
  return null;
end $$;
create trigger ratings_notify after insert on public.ratings
  for each row execute function public.notify_rating();

-- ---------------------------------------------------------------------
-- Vista de cartões e RPC
-- ---------------------------------------------------------------------
create or replace view public.recipe_cards with (security_invoker = true) as
select r.id, r.slug, r.title, r.summary, r.dish_type, r.is_national, r.region_id, r.origin_label,
       r.difficulty, r.cost, r.total_minutes, r.base_servings, r.published_at, r.author_display,
       (select p.storage_path from public.recipe_photos p
         where p.recipe_id = r.id and p.kind = 'gallery' order by p.position limit 1) as cover_path,
       coalesce(array(select mt.meal_type_id from public.recipe_meal_types mt where mt.recipe_id = r.id), '{}') as meal_types,
       coalesce(array(select dt.tag_id from public.recipe_dietary_tags dt where dt.recipe_id = r.id), '{}') as dietary_tags,
       s.rating_avg, coalesce(s.rating_count, 0) as rating_count,
       exists (select 1 from public.recipe_steps st where st.recipe_id = r.id) as has_steps
  from public.recipes r
  left join public.recipe_stats s on s.recipe_id = r.id
 where r.status = 'published';

create or replace function public.search_recipes(
  p_query          text default null,
  p_region         text default null,
  p_meal           text default null,
  p_dish_type      public.dish_type default null,
  p_max_minutes    integer default null,
  p_difficulty     public.difficulty default null,
  p_cost           public.cost_level default null,
  p_ingredient_ids uuid[] default null,
  p_dietary        text[] default null,
  p_sort           text default 'relevance',      -- 'relevance' | 'popular' | 'quick' | 'recent'
  p_limit          integer default 20,
  p_offset         integer default 0
)
returns table (
  id uuid, slug text, title text, summary text, dish_type public.dish_type, is_national boolean,
  region_id text, origin_label text, difficulty public.difficulty, cost public.cost_level,
  total_minutes integer, cover_path text, meal_types text[], rating_avg numeric, rating_count integer,
  matched_ingredients integer, rank real
)
language sql stable
set search_path = ''
as $$
  with q as (
    select nullif(trim(p_query), '') as text,
           case when nullif(trim(p_query), '') is null then null
                else websearch_to_tsquery('portuguese', public.immutable_unaccent(p_query)) end as ts
  ), base as (
    select c.*,
           (select count(distinct ri.ingredient_id)::int from public.recipe_ingredients ri
             where ri.recipe_id = c.id and p_ingredient_ids is not null and ri.ingredient_id = any(p_ingredient_ids)) as matched,
           case when q.text is null then 0
                else ts_rank(r.search_vector, q.ts)
                     + extensions.similarity(public.immutable_unaccent(lower(c.title)), public.immutable_unaccent(lower(q.text))) end as rnk
      from public.recipe_cards c
      join public.recipes r on r.id = c.id
      cross join q
     where (q.text is null
            or r.search_vector @@ q.ts
            or extensions.similarity(public.immutable_unaccent(lower(c.title)), public.immutable_unaccent(lower(q.text))) > 0.25)
       and (p_region is null or c.region_id = p_region)
       and (p_meal is null or p_meal = any(c.meal_types))
       and (p_dish_type is null or c.dish_type = p_dish_type)
       and (p_max_minutes is null or (c.total_minutes > 0 and c.total_minutes <= p_max_minutes))
       and (p_difficulty is null or c.difficulty = p_difficulty)
       and (p_cost is null or c.cost = p_cost)
       and (p_dietary is null or c.dietary_tags @> p_dietary)
  )
  select b.id, b.slug, b.title, b.summary, b.dish_type, b.is_national, b.region_id, b.origin_label,
         b.difficulty, b.cost, b.total_minutes, b.cover_path, b.meal_types, b.rating_avg, b.rating_count,
         b.matched, b.rnk::real
    from base b
   where p_ingredient_ids is null or b.matched > 0
   order by
     case when p_ingredient_ids is not null then b.matched end desc nulls last,
     case when p_sort = 'relevance' then b.rnk end desc nulls last,
     case when p_sort = 'popular' then b.rating_count end desc nulls last,
     case when p_sort = 'quick' then nullif(b.total_minutes, 0) end asc nulls last,
     case when p_sort = 'recent' then b.published_at end desc nulls last,
     b.title
   limit least(greatest(p_limit, 1), 50) offset greatest(p_offset, 0)
$$;

create or replace function public.suggest_recipe(
  p_meal    text,
  p_region  text default null,
  p_exclude uuid[] default '{}',
  p_dietary text[] default null
)
returns setof public.recipe_cards
language sql volatile
set search_path = ''
as $$
  select c.* from public.recipe_cards c
   where p_meal = any(c.meal_types)
     and c.has_steps
     and not (c.id = any(coalesce(p_exclude, '{}')))
     and (p_dietary is null or c.dietary_tags @> p_dietary)
   order by (p_region is not null and c.region_id = p_region) desc, random()
   limit 1
$$;

-- O esquema private não está exposto na API: as Edge Functions usam estas duas funções (só service_role)
create or replace function public.store_apple_credential(p_user_id uuid, p_refresh_token text)
returns void language sql security definer
set search_path = ''
as $$
  insert into private.apple_credentials (user_id, refresh_token) values (p_user_id, p_refresh_token)
  on conflict (user_id) do update set refresh_token = excluded.refresh_token, created_at = now()
$$;
create or replace function public.get_apple_credential(p_user_id uuid)
returns text language sql stable security definer
set search_path = ''
as $$ select refresh_token from private.apple_credentials where user_id = p_user_id $$;
revoke execute on function public.store_apple_credential(uuid, text) from public, anon, authenticated;
revoke execute on function public.get_apple_credential(uuid) from public, anon, authenticated;

-- Pessoas a quem enviar a sugestão do dia agora (chamada pela Edge Function daily-suggestion)
-- A janela não passa da meia-noite: a app só deixa escolher horas entre 05:00 e 22:00.
create or replace function public.due_daily_suggestions(p_window interval default '15 minutes', p_limit integer default 500)
returns table (user_id uuid, region_id text, dietary_tags text[], meal text, local_day date, recent uuid[])
language sql stable security definer
set search_path = ''
as $$
  select p.id, p.region_id, nullif(p.dietary_tags, '{}'),
         case when t.lt::time < '10:00' then 'pequeno_almoco'
              when t.lt::time < '15:00' then 'almoco'
              when t.lt::time < '18:00' then 'lanche'
              else 'jantar' end,
         t.lt::date,
         coalesce(array(select l.recipe_id from public.daily_suggestion_log l
                         where l.user_id = p.id and l.sent_on > t.lt::date - 14 and l.recipe_id is not null), '{}')
    from public.profiles p
    join public.notification_prefs np on np.user_id = p.id
    cross join lateral (select (now() at time zone np.timezone) as lt) t
   where np.daily_suggestion
     and t.lt::time >= np.daily_time and t.lt::time < np.daily_time + p_window
     and exists (select 1 from public.push_tokens pt where pt.user_id = p.id)
     and not exists (select 1 from public.daily_suggestion_log l where l.user_id = p.id and l.sent_on = t.lt::date)
   limit p_limit
$$;
revoke execute on function public.due_daily_suggestions(interval, integer) from public, anon, authenticated;

-- ---------------------------------------------------------------------
-- RLS
-- ---------------------------------------------------------------------
alter table public.regions                enable row level security;
alter table public.provinces              enable row level security;
alter table public.meal_types             enable row level security;
alter table public.dietary_tags           enable row level security;
alter table public.ingredients            enable row level security;
alter table public.profiles               enable row level security;
alter table public.notification_prefs     enable row level security;
alter table public.recipes                enable row level security;
alter table public.recipe_meal_types      enable row level security;
alter table public.recipe_provinces       enable row level security;
alter table public.recipe_regions_eaten   enable row level security;
alter table public.recipe_dietary_tags    enable row level security;
alter table public.recipe_ingredients     enable row level security;
alter table public.recipe_steps           enable row level security;
alter table public.recipe_step_ingredients enable row level security;
alter table public.recipe_photos          enable row level security;
alter table public.recipe_pairings        enable row level security;
alter table public.recipe_variants        enable row level security;
alter table public.recipe_sources         enable row level security;
alter table public.daily_featured         enable row level security;
alter table public.recipe_stats           enable row level security;
alter table public.folders                enable row level security;
alter table public.saved_recipes          enable row level security;
alter table public.shopping_lists         enable row level security;
alter table public.shopping_list_items    enable row level security;
alter table public.ratings                enable row level security;
alter table public.cook_photos            enable row level security;
alter table public.contributions          enable row level security;
alter table public.notifications          enable row level security;
alter table public.push_tokens            enable row level security;
alter table public.daily_suggestion_log   enable row level security;
alter table private.apple_credentials     enable row level security;

-- Referência: todos lêem, só editores escrevem
do $$
declare t text;
begin
  foreach t in array array['regions', 'provinces', 'meal_types', 'dietary_tags', 'ingredients', 'daily_featured', 'recipe_stats'] loop
    execute format('create policy "%1$s: leitura pública" on public.%1$I for select to anon, authenticated using (true)', t);
  end loop;
  foreach t in array array['regions', 'provinces', 'meal_types', 'dietary_tags', 'ingredients', 'daily_featured'] loop
    execute format('create policy "%1$s: editores escrevem" on public.%1$I for all to authenticated using (public.is_editor()) with check (public.is_editor())', t);
  end loop;
end $$;

-- Perfis
create policy "profiles: o próprio lê"      on public.profiles for select to authenticated using (id = auth.uid() or public.is_editor());
create policy "profiles: o próprio altera"  on public.profiles for update to authenticated using (id = auth.uid()) with check (id = auth.uid());
create policy "prefs: o próprio"            on public.notification_prefs for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

-- Receitas
create policy "recipes: ler publicadas, as suas, ou editor" on public.recipes for select to anon, authenticated
  using (status = 'published' or author_id = auth.uid() or public.is_editor());
create policy "recipes: autor cria" on public.recipes for insert to authenticated
  with check (author_id = auth.uid() or public.is_editor());
create policy "recipes: autor altera rascunho ou rejeitada" on public.recipes for update to authenticated
  using (public.is_editor() or (author_id = auth.uid() and status in ('draft', 'rejected')))
  with check (public.is_editor() or author_id = auth.uid());
create policy "recipes: autor apaga rascunho" on public.recipes for delete to authenticated
  using (public.is_editor() or (author_id = auth.uid() and status = 'draft'));

do $$
declare t text;
begin
  foreach t in array array['recipe_meal_types', 'recipe_provinces', 'recipe_regions_eaten', 'recipe_dietary_tags', 'recipe_ingredients',
                           'recipe_steps', 'recipe_photos', 'recipe_pairings', 'recipe_variants', 'recipe_sources'] loop
    execute format('create policy "%1$s: ler" on public.%1$I for select to anon, authenticated using (public.can_read_recipe(recipe_id))', t);
    execute format('create policy "%1$s: editar" on public.%1$I for all to authenticated using (public.can_edit_recipe(recipe_id)) with check (public.can_edit_recipe(recipe_id))', t);
  end loop;
end $$;

create policy "step_ingredients: ler" on public.recipe_step_ingredients for select to anon, authenticated
  using (exists (select 1 from public.recipe_steps s where s.id = step_id and public.can_read_recipe(s.recipe_id)));
create policy "step_ingredients: editar" on public.recipe_step_ingredients for all to authenticated
  using (exists (select 1 from public.recipe_steps s where s.id = step_id and public.can_edit_recipe(s.recipe_id)))
  with check (exists (select 1 from public.recipe_steps s where s.id = step_id and public.can_edit_recipe(s.recipe_id)));

-- Dados de cada pessoa
do $$
declare t text;
begin
  foreach t in array array['folders', 'saved_recipes', 'shopping_lists', 'shopping_list_items', 'ratings', 'push_tokens'] loop
    execute format('create policy "%1$s: o próprio" on public.%1$I for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid())', t);
  end loop;
end $$;

create policy "cook_photos: o próprio cria"   on public.cook_photos for insert to authenticated with check (user_id = auth.uid() and status = 'pending');
create policy "cook_photos: ler"              on public.cook_photos for select to anon, authenticated using (status = 'approved' or user_id = auth.uid() or public.is_editor());
create policy "cook_photos: o próprio apaga"  on public.cook_photos for delete to authenticated using (user_id = auth.uid() or public.is_editor());
create policy "cook_photos: editores moderam" on public.cook_photos for update to authenticated using (public.is_editor()) with check (public.is_editor());

create policy "contributions: o próprio cria" on public.contributions for insert to authenticated with check (user_id = auth.uid() and status = 'pending');
create policy "contributions: ler"            on public.contributions for select to authenticated using (user_id = auth.uid() or public.is_editor());
create policy "contributions: editores"       on public.contributions for update to authenticated using (public.is_editor()) with check (public.is_editor());

create policy "notifications: o próprio lê"          on public.notifications for select to authenticated using (user_id = auth.uid());
create policy "notifications: o próprio marca lida"  on public.notifications for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "notifications: o próprio apaga"       on public.notifications for delete to authenticated using (user_id = auth.uid());
-- Inserir: só service_role (Edge Functions) e gatilhos security definer.

-- daily_suggestion_log e private.apple_credentials: sem políticas = só service_role.
revoke all on private.apple_credentials from anon, authenticated;
grant usage on schema private to service_role;
grant all on private.apple_credentials to service_role;

-- Notificações: o cliente só pode mudar read_at
revoke update on public.notifications from authenticated;
grant update (read_at) on public.notifications to authenticated;

-- Funções expostas
revoke execute on function public.refresh_recipe_search(uuid) from public, anon, authenticated;
revoke execute on function public.refresh_recipe_stats(uuid) from public, anon, authenticated;
grant execute on function public.search_recipes to anon, authenticated;
grant execute on function public.suggest_recipe to anon, authenticated;
grant execute on function public.due_daily_suggestions(interval, integer) to service_role;
grant execute on function public.store_apple_credential(uuid, text) to service_role;
grant execute on function public.get_apple_credential(uuid) to service_role;

-- ---------------------------------------------------------------------
-- Storage
-- ---------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values
  ('recipe-photos', 'recipe-photos', true,  5242880, array['image/jpeg', 'image/png', 'image/webp']),
  ('avatars',       'avatars',       true,  2097152, array['image/jpeg', 'image/png', 'image/webp']),
  ('cook-photos',   'cook-photos',   false, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;

-- recipe-photos: editores em qualquer pasta; autores na pasta {uid}/
create policy "recipe-photos: escrever" on storage.objects for insert to authenticated
  with check (bucket_id = 'recipe-photos' and (public.is_editor() or (storage.foldername(name))[1] = auth.uid()::text));
create policy "recipe-photos: alterar" on storage.objects for update to authenticated
  using (bucket_id = 'recipe-photos' and (public.is_editor() or (storage.foldername(name))[1] = auth.uid()::text));
create policy "recipe-photos: apagar" on storage.objects for delete to authenticated
  using (bucket_id = 'recipe-photos' and (public.is_editor() or (storage.foldername(name))[1] = auth.uid()::text));

-- avatars: cada um na sua pasta
create policy "avatars: escrever" on storage.objects for insert to authenticated
  with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "avatars: alterar" on storage.objects for update to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "avatars: apagar" on storage.objects for delete to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);

-- cook-photos: privado; o próprio e editores lêem; a app usa URLs assinados
create policy "cook-photos: escrever" on storage.objects for insert to authenticated
  with check (bucket_id = 'cook-photos' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "cook-photos: ler" on storage.objects for select to authenticated
  using (bucket_id = 'cook-photos' and ((storage.foldername(name))[1] = auth.uid()::text or public.is_editor()));
create policy "cook-photos: apagar" on storage.objects for delete to authenticated
  using (bucket_id = 'cook-photos' and ((storage.foldername(name))[1] = auth.uid()::text or public.is_editor()));

-- ---------------------------------------------------------------------
-- Agendamentos (activar depois de criar os segredos no Vault)
-- ---------------------------------------------------------------------
-- create extension if not exists pg_cron;
-- create extension if not exists pg_net with schema extensions;
-- select vault.create_secret('https://<project-ref>.supabase.co', 'project_url');
-- select vault.create_secret('<CRON_SECRET>', 'cron_secret');
-- select cron.schedule('daily-suggestion', '*/15 * * * *', $$
--   select net.http_post(
--     url     := (select decrypted_secret from vault.decrypted_secrets where name = 'project_url') || '/functions/v1/daily-suggestion',
--     headers := jsonb_build_object('Content-Type', 'application/json',
--                                   'x-cron-secret', (select decrypted_secret from vault.decrypted_secrets where name = 'cron_secret')),
--     body    := '{}'::jsonb);
-- $$);
-- select cron.schedule('daily-featured', '5 0 * * *', $$
--   insert into public.daily_featured (day, recipe_id)
--   select (now() at time zone 'Africa/Luanda')::date, c.id from public.recipe_cards c
--    where c.has_steps and c.id not in (select recipe_id from public.daily_featured where day > current_date - 30)
--    order by random() limit 1
--   on conflict (day) do nothing;
-- $$);
