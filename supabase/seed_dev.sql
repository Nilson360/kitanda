-- SÓ PARA DESENVOLVIMENTO. Nunca correr em produção.
-- Publica os esboços para os ecrãs terem conteúdo durante o desenvolvimento.
-- Correr depois de seed.sql:  psql "$DB_URL" -f supabase/seed_dev.sql
update public.recipes set status = 'published' where status = 'pending_review' and content_verified = false;
