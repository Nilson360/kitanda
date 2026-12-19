-- Verificações de RLS e gatilhos (psql). Correr na base local depois de seed.sql e seed_dev.sql:
--   psql "$DB_URL" -f supabase/tests/verificacoes.sql
-- Tudo corre dentro de uma transacção que é desfeita no fim. Cada linha mostra o resultado esperado ao lado.
begin;
\pset format unaligned
\pset tuples_only on
insert into auth.users (id, email, raw_user_meta_data) values
 ('11111111-1111-1111-1111-111111111111','autor@x.ao','{"full_name":"Autor"}'),
 ('22222222-2222-2222-2222-222222222222','leitor@x.ao','{"name":"Leitor"}'),
 ('33333333-3333-3333-3333-333333333333','editor@x.ao','{}');
update profiles set role='editor' where id='33333333-3333-3333-3333-333333333333';
update profiles set region_id='luanda' where id='22222222-2222-2222-2222-222222222222';
select 'perfis', count(*), string_agg(coalesce(display_name,'-'),',') from profiles;

-- anon
set role anon;
select 'anon search muamba', string_agg(slug, ',') from search_recipes('muamba');
select 'anon search calulú', string_agg(slug, ',') from search_recipes('calulú');
select 'anon search quiabo (ingrediente)', string_agg(slug, ',') from search_recipes('quiabos');
select 'anon typo mufte', string_agg(slug, ',') from search_recipes('mufte de cacuso');
select 'anon regiao sul', string_agg(slug, ',') from search_recipes(p_region => 'sul');
select 'anon pantry', string_agg(slug||':'||matched_ingredients, ',') from search_recipes(p_ingredient_ids => array(select id from ingredients where slug in ('quiabo','oleo-de-palma')));
select 'anon suggest almoco (só com passos)', string_agg(slug, ',') from suggest_recipe('almoco');
select 'anon vê rascunhos? (esperado 0)', count(*) from recipes where status <> 'published';
reset role;

-- autor cria rascunho
set role authenticated; set request.jwt.claim.sub = '11111111-1111-1111-1111-111111111111';
insert into recipes (slug, title, dish_type, region_id, status) values ('matete-da-avo','Matete da avó','prato_principal','luanda','draft');
select 'autor definido', author_id from recipes where slug='matete-da-avo';
insert into recipe_ingredients (recipe_id, position, quantity, unit, label) select id, 1, 500, 'g', 'Fuba de milho' from recipes where slug='matete-da-avo';
select 'pesquisa actualizada', search_vector @@ to_tsquery('portuguese','fuba') from recipes where slug='matete-da-avo';
update recipes set status='pending_review' where slug='matete-da-avo';
select 'em revisão', status from recipes where slug='matete-da-avo';
do $$ begin
  begin update recipes set title='x2' where slug='matete-da-avo'; raise notice 'linhas editadas em revisão: %', (select count(*) from recipes where title='x2'); end;
  begin insert into recipes (slug,title,status) values ('hack','Hack','published'); raise notice 'FALHA: publicou'; exception when others then raise notice 'ok bloqueado publicar: %', sqlerrm; end;
  begin update profiles set role='admin' where id=auth.uid(); raise notice 'FALHA: mudou papel'; exception when others then raise notice 'ok bloqueado papel: %', sqlerrm; end;
end $$;
reset role;

-- editor publica
set role authenticated; set request.jwt.claim.sub = '33333333-3333-3333-3333-333333333333';
update recipes set status='published' where slug='matete-da-avo';
reset role;
select 'notificações', user_id, type, body from notifications order by type;

-- leitor avalia
set role authenticated; set request.jwt.claim.sub = '22222222-2222-2222-2222-222222222222';
insert into ratings (user_id, recipe_id, stars) select auth.uid(), id, 5 from recipes where slug='matete-da-avo';
insert into saved_recipes (user_id, recipe_id) select auth.uid(), id from recipes where slug='matete-da-avo';
select 'stats', rating_avg, rating_count, saves_count from recipe_stats s join recipes r on r.id=s.recipe_id where r.slug='matete-da-avo';
select 'leitor vê as suas notificações', count(*) from notifications;
do $$ begin
  begin update notifications set title='x'; raise notice 'FALHA: mudou título'; exception when others then raise notice 'ok só read_at: %', sqlerrm; end;
end $$;
update notifications set read_at = now();
select 'leitor marcou lidas', count(*) from notifications where read_at is not null;
reset role;
set role authenticated; set request.jwt.claim.sub = '11111111-1111-1111-1111-111111111111';
select 'autor vê avaliação de outro? (esperado 0)', count(*) from ratings;
select 'autor notificações', string_agg(type::text, ',') from notifications;
reset role;
rollback;
