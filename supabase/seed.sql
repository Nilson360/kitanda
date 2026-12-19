-- =====================================================================
-- Kitanda — dados iniciais
-- Regiões e províncias: divisão de 21 províncias (Lei n.º 14/24, de 5 de Setembro).
-- O agrupamento em 5 regiões é da Kitanda, para a pesquisa.
-- Receitas: só a muamba de galinha está completa. As outras são esboços
-- (status 'pending_review', sem passos) à espera da equipa editorial.
-- content_verified = false em todas: ver docs/09-conteudo.md.
-- =====================================================================

insert into public.regions (id, name, description, sort) values
  ('norte',  'Norte',          'Terra da mandioca e do óleo de palma. Aqui o funge faz-se sobretudo de bombó.', 1),
  ('luanda', 'Luanda e Bengo', 'A cozinha da capital e do litoral: peixe fresco e seco, óleo de palma e os pratos de domingo.', 2),
  ('centro', 'Centro',         'O planalto do milho e terra do povo Umbundo, de onde vem a quissângua.', 3),
  ('leste',  'Leste',          'A região mais extensa do país. Estamos a reunir as receitas daqui com a ajuda de quem cozinha.', 4),
  ('sul',    'Sul',            'Terra de criadores de gado: o leite e o milho estão no centro da mesa.', 5);

insert into public.provinces (id, name, region_id) values
  ('cabinda',       'Cabinda',       'norte'),
  ('zaire',         'Zaire',         'norte'),
  ('uige',          'Uíge',          'norte'),
  ('cuanza-norte',  'Cuanza Norte',  'norte'),
  ('luanda',        'Luanda',        'luanda'),
  ('icolo-e-bengo', 'Icolo e Bengo', 'luanda'),
  ('bengo',         'Bengo',         'luanda'),
  ('cuanza-sul',    'Cuanza Sul',    'centro'),
  ('benguela',      'Benguela',      'centro'),
  ('huambo',        'Huambo',        'centro'),
  ('bie',           'Bié',           'centro'),
  ('malanje',       'Malanje',       'leste'),
  ('lunda-norte',   'Lunda Norte',   'leste'),
  ('lunda-sul',     'Lunda Sul',     'leste'),
  ('moxico',        'Moxico',        'leste'),
  ('moxico-leste',  'Moxico Leste',  'leste'),
  ('huila',         'Huíla',         'sul'),
  ('namibe',        'Namibe',        'sul'),
  ('cunene',        'Cunene',        'sul'),
  ('cubango',       'Cubango',       'sul'),
  ('cuando',        'Cuando',        'sul');

insert into public.meal_types (id, name, sort) values
  ('pequeno_almoco', 'Pequeno-almoço', 1),
  ('almoco',         'Almoço', 2),
  ('jantar',         'Jantar', 3),
  ('lanche',         'Lanche', 4),
  ('doces',          'Doces e pastelaria', 5),
  ('sumos',          'Sumos naturais', 6);

insert into public.dietary_tags (id, name) values
  ('vegetariano',   'Vegetariano'),
  ('sem_marisco',   'Sem marisco'),
  ('sem_gluten',    'Sem glúten'),
  ('sem_lactose',   'Sem lactose'),
  ('pouco_picante', 'Pouco picante'),
  ('sem_porco',     'Sem carne de porco');

insert into public.ingredients (slug, name, name_plural, description, is_pantry_filter) values
  ('mandioca',          'Mandioca', null, null, true),
  ('oleo-de-palma',     'Óleo de palma', null, 'Óleo vermelho tirado do fruto da palmeira de dendém.', true),
  ('quiabo',            'Quiabo', 'Quiabos', null, true),
  ('peixe-seco',        'Peixe seco', null, null, true),
  ('ginguba',           'Ginguba', null, 'Amendoim.', true),
  ('feijao',            'Feijão', null, null, true),
  ('gimboa',            'Gimboa', null, 'Folhas verdes usadas no calulu.', true),
  ('banana-pao',        'Banana-pão', null, null, true),
  ('fuba-de-milho',     'Fuba de milho', null, null, true),
  ('fuba-de-bombo',     'Fuba de bombó', null, 'Farinha de mandioca seca.', false),
  ('folhas-de-mandioca','Folhas de mandioca', null, 'Base da kizaca.', false),
  ('galinha',           'Galinha', null, null, false),
  ('peixe-fresco',      'Peixe fresco', null, null, false),
  ('cacusso',           'Cacusso', null, 'Peixe de rio, uma tilápia.', false),
  ('abobora',           'Abóbora', null, null, false),
  ('cebola',            'Cebola', 'Cebolas', null, false),
  ('tomate',            'Tomate', 'Tomates', null, false),
  ('alho',              'Alho', null, null, false),
  ('jindungo',          'Jindungo', 'Jindungos', 'Malagueta pequena e muito picante.', false),
  ('limao',             'Limão', 'Limões', null, false),
  ('louro',             'Louro', null, null, false),
  ('sal',               'Sal', null, null, false),
  ('batata-doce',       'Batata-doce', null, null, false),
  ('beringela',         'Beringela', 'Beringelas', null, false),
  ('mucua',             'Múcua', null, 'Fruto do embondeiro.', false),
  ('gengibre',          'Gengibre', null, null, false),
  ('coco',              'Coco', null, null, false),
  ('acucar',            'Açúcar', null, null, false),
  ('leite',             'Leite', null, null, false);

-- ---------------------------------------------------------------------
-- Muamba de galinha (completa)
-- ---------------------------------------------------------------------
do $$
declare
  r uuid;
  s uuid;
  ing record;
begin
  insert into public.recipes (slug, title, summary, story_title, story, dish_type, is_national, region_id, origin_label,
                              difficulty, cost, prep_minutes, cook_minutes, base_servings, status, content_verified)
  values ('muamba-de-galinha', 'Muamba de galinha',
          'Galinha cozinhada lentamente em óleo de palma, com quiabos e abóbora. Serve-se com funge.',
          'A história da muamba',
$md$## Um prato de todo o país

Tal como o funge que a acompanha, a muamba de galinha é apontada como o prato nacional de Angola. Come-se de Cabinda ao Cunene, e cada família tem a sua maneira de a fazer.

## Uma família de guisados

A muamba faz parte de um grupo de guisados com óleo de palma que se cozinham em toda a África Central. Na República Democrática do Congo é conhecida como poulet moambe e no Gabão como poulet nyembwe.

## O ingrediente que a define

O óleo de palma obtém-se fervendo os frutos maduros da palmeira de dendém. É ele que dá à muamba a cor vermelha e o sabor que a distingue.

## À mesa

Serve-se com funge, de bombó ou de milho. No norte do país, o funge de bombó é o mais comum.$md$,
          'prato_principal', true, null, 'Todo o país, de Cabinda ao Cunene',
          'media', 'medio', 20, 70, 4, 'published', false)
  returning id into r;

  insert into public.recipe_meal_types values (r, 'almoco'), (r, 'jantar');
  insert into public.recipe_dietary_tags values (r, 'sem_marisco'), (r, 'sem_lactose'), (r, 'sem_gluten'), (r, 'sem_porco');
  insert into public.recipe_regions_eaten select r, id from public.regions;

  insert into public.recipe_ingredients (recipe_id, ingredient_id, position, quantity, unit, scales, label, label_plural, description, alternative)
  select r, (select id from public.ingredients where slug = v.slug), v.pos, v.qty, v.unit::public.quantity_unit, v.scales, v.label, v.plural, v.descr, v.alt
    from (values
      ('galinha',       1, 1.5,  'kg', true,  'Galinha caseira', null, 'Galinha do campo cortada em pedaços. A carne é mais firme e aguenta a cozedura longa.', 'Frango do talho; reduza a cozedura do passo 4 para 25 minutos.'),
      ('oleo-de-palma', 2, 250,  'ml', true,  'Óleo de palma (dendém)', null, 'Óleo vermelho tirado do fruto da palmeira. É ele que dá a cor e o sabor à muamba.', 'Pasta de muamba, à venda nos mercados.'),
      ('quiabo',        3, 300,  'g',  true,  'Quiabos', null, 'Engrossam o molho. Escolha-os pequenos e tenros.', 'Pode deixar de fora: o molho fica mais leve.'),
      ('abobora',       4, 500,  'g',  true,  'Abóbora', null, 'Desfaz-se no molho e dá-lhe doçura e corpo.', null),
      ('cebola',        5, 2,    'un', true,  'Cebola', 'Cebolas', 'Picadas finamente para o refogado.', null),
      ('tomate',        6, 3,    'un', true,  'Tomate maduro', 'Tomates maduros', 'Sem pele, picados. Dão acidez ao molho.', null),
      ('alho',          7, 4,    'un', true,  'Dente de alho', 'Dentes de alho', 'Esmagados, para a marinada.', null),
      ('jindungo',      8, 2,    'un', true,  'Jindungo', 'Jindungos', 'Malagueta pequena e muito picante. Use a gosto.', 'Molho de jindungo pronto.'),
      ('limao',         9, 1,    'un', true,  'Limão', 'Limões', 'O sumo entra na marinada.', null),
      ('louro',        10, 1,    'un', false, 'Folha de louro', 'Folhas de louro', 'Perfuma o refogado.', null),
      ('sal',          11, null, 'q_b', false, 'Sal', null, 'Prove no fim e rectifique.', null)
    ) as v(slug, pos, qty, unit, scales, label, plural, descr, alt);

  -- Passos e ingredientes de cada passo
  for ing in
    select * from (values
      (1, 'Marinar',  'Tempere a galinha com o alho esmagado, o sumo do limão, sal e o jindungo. Deixe marinar.', 30, array[1, 7, 8, 9, 11]),
      (2, 'Alourar',  'Aqueça o óleo de palma numa panela larga e aloure os pedaços de galinha de todos os lados.', 10, array[2, 1]),
      (3, 'Refogar',  'Junte a cebola e o tomate picados e a folha de louro. Deixe refogar até o tomate desfazer.', 10, array[5, 6, 10]),
      (4, 'Cozinhar', 'Acrescente a abóbora em cubos e um copo de água. Tape e cozinhe em lume brando.', 40, array[4]),
      (5, 'Quiabos',  'Junte os quiabos cortados e deixe cozinhar até o molho engrossar.', 15, array[3]),
      (6, 'Servir',   'Rectifique o sal e sirva bem quente, com funge de bombó ou de milho.', 0, array[11])
    ) as t(pos, title, body, mins, ings)
  loop
    insert into public.recipe_steps (recipe_id, position, title, body, duration_minutes)
    values (r, ing.pos, ing.title, ing.body, nullif(ing.mins, 0)) returning id into s;
    insert into public.recipe_step_ingredients (step_id, recipe_ingredient_id)
    select s, ri.id from public.recipe_ingredients ri where ri.recipe_id = r and ri.position = any(ing.ings);
  end loop;

  insert into public.recipe_variants (recipe_id, position, title, body) values
    (r, 1, 'Moamba de ginguba', 'O molho faz-se com ginguba (amendoim) em vez da pasta de palma.'),
    (r, 2, 'Muamba de peixe', 'A mesma base de óleo de palma e abóbora, com peixe em vez de galinha.'),
    (r, 3, 'Com porco ou carne de caça', 'Há versões regionais que trocam a galinha por carne de porco ou de caça.');

  insert into public.recipe_sources (recipe_id, label, url) values
    (r, 'Wikipedia — Angolan cuisine', 'https://en.wikipedia.org/wiki/Angolan_cuisine'),
    (r, 'Wikipedia — Moambe chicken', 'https://en.wikipedia.org/wiki/Moambe_chicken'),
    (r, 'Portal São Francisco — Culinária angolana', 'https://www.portalsaofrancisco.com.br/culinaria/culinaria-angolana');
end $$;

-- ---------------------------------------------------------------------
-- Esboços (a completar pela equipa editorial)
-- ---------------------------------------------------------------------
insert into public.recipes (slug, title, summary, dish_type, region_id, origin_label, difficulty, cost, prep_minutes, cook_minutes, status)
values
  ('funge-de-bombo',          'Funge de bombó',                 'Papa de fuba de mandioca, mexida até ficar elástica.',                          'acompanhamento',  'norte',  'Mais comum no norte',      'facil', 'economico', 5, 15, 'pending_review'),
  ('funge-de-milho',          'Funge de milho',                 'Papa de fuba de milho que acompanha os molhos.',                               'acompanhamento',  'centro', 'Centro e sul',             'facil', 'economico', 5, 15, 'pending_review'),
  ('chikuanga',               'Chikuanga',                      'Pão de mandioca embrulhado em folha de bananeira.',                            'acompanhamento',  'norte',  'Noroeste',                 'media', 'economico', null, null, 'pending_review'),
  ('gafanhotos-de-palmeira',  'Gafanhotos de palmeira',         'Gafanhotos da palmeira torrados, servidos com funge.',                         'petisco',         'norte',  'Cuanza Norte',             'facil', 'economico', null, null, 'pending_review'),
  ('mufete-de-cacusso',       'Mufete de cacusso',              'Cacusso grelhado com feijão de óleo de palma, banana-pão, batata-doce e mandioca.', 'prato_principal', 'luanda', 'Luanda',                 'facil', 'medio',     20, 40, 'pending_review'),
  ('calulu-de-peixe',         'Calulu de peixe',                'Peixe fresco e seco com quiabos e gimboa.',                                    'prato_principal', 'luanda', 'Luanda e litoral',         'media', 'medio',     20, 40, 'pending_review'),
  ('muzongue',                'Muzongué',                       'Caldo de peixe com óleo de palma.',                                            'sopa',            'luanda', 'Luanda',                   'facil', 'medio',     15, 45, 'pending_review'),
  ('feijao-de-oleo-de-palma', 'Feijão de óleo de palma',        'Feijão cozido em óleo de palma, acompanhamento do mufete.',                    'acompanhamento',  'luanda', 'Luanda e Bengo',           'facil', 'economico', 15, 105, 'pending_review'),
  ('quissangua',              'Quissângua',                     'Bebida de milho com fermentação láctica, sem álcool.',                          'bebida',          'centro', 'Planalto central',         'facil', 'economico', null, null, 'pending_review'),
  ('leite-azedo-com-pirao',   'Leite azedo com pirão de milho', 'Leite fermentado servido com papa de milho.',                                  'prato_principal', 'sul',    'Huíla',                    'facil', 'economico', 10, 20, 'pending_review'),
  ('mafuma',                  'Mafuma',                         'Prato de carne de rã.',                                                        'prato_principal', 'sul',    'Cunene',                   'media', 'medio',     null, null, 'pending_review'),
  ('kizaca-com-peixe-seco',   'Kizaca com peixe seco',          'Folhas de mandioca pisadas, cozinhadas com ginguba e peixe seco.',              'prato_principal', null,     'Todo o país',              'facil', 'economico', 30, 60, 'pending_review'),
  ('caldo-de-peixe',          'Caldo de peixe',                 'Caldo de peixe do litoral.',                                                   'sopa',            null,     'Litoral',                  'facil', 'medio',     15, 30, 'pending_review'),
  ('matete',                  'Matete',                         'Papa de milho com leite.',                                                     'prato_principal', null,     'Todo o país',              'facil', 'economico', 5, 15, 'pending_review'),
  ('ngonguenha',              'Ngonguenha',                     'Bombó torrado com leite e açúcar.',                                            'petisco',         null,     'Todo o país',              'facil', 'economico', 5, 5, 'pending_review'),
  ('banana-pao-com-ginguba',  'Banana-pão assada com ginguba',  'Banana-pão assada servida com ginguba torrada.',                               'petisco',         null,     'Todo o país',              'facil', 'economico', 5, 25, 'pending_review'),
  ('bombo-frito-com-ginguba', 'Bombó frito com ginguba',        'Mandioca frita com ginguba torrada.',                                          'petisco',         null,     'Todo o país',              'facil', 'economico', 10, 15, 'pending_review'),
  ('kitaba',                  'Kitaba',                         'Pasta de ginguba torrada com jindungo.',                                        'petisco',         null,     'Todo o país',              'facil', 'economico', 10, 10, 'pending_review'),
  ('paracuca',                'Paracuca',                       'Doce de ginguba caramelizada.',                                                'doce',            null,     'Todo o país',              'facil', 'economico', 5, 25, 'pending_review'),
  ('cocada-amarela',          'Cocada amarela',                 'Doce de coco com ovos e açúcar.',                                              'doce',            null,     'Todo o país',              'facil', 'economico', 15, 30, 'pending_review'),
  ('doce-de-ginguba',         'Doce de ginguba',                'Doce tradicional de ginguba.',                                                 'doce',            null,     'Todo o país',              'facil', 'economico', 10, 20, 'pending_review'),
  ('pe-de-moleque',           'Pé de moleque',                  'Doce de ginguba e açúcar, comum no Natal.',                                    'doce',            null,     'Todo o país',              'facil', 'economico', 5, 20, 'pending_review'),
  ('sumo-de-mucua',           'Sumo de múcua',                  'Sumo do fruto do embondeiro.',                                                 'bebida',          null,     'Todo o país',              'facil', 'economico', 10, 0, 'pending_review'),
  ('sumo-de-sape-sape',       'Sumo de sape-sape',              'Sumo doce e cremoso de sape-sape.',                                            'bebida',          null,     'Todo o país',              'facil', 'economico', 10, 0, 'pending_review'),
  ('sumo-de-gengibre',        'Sumo de gengibre',               'Sumo picante e fresco de gengibre.',                                           'bebida',          null,     'Todo o país',              'facil', 'economico', 15, 0, 'pending_review');

insert into public.recipe_meal_types (recipe_id, meal_type_id)
select r.id, m.meal from public.recipes r
join (values
  ('funge-de-bombo', 'almoco'), ('funge-de-bombo', 'jantar'),
  ('funge-de-milho', 'almoco'), ('funge-de-milho', 'jantar'),
  ('chikuanga', 'lanche'),
  ('gafanhotos-de-palmeira', 'lanche'),
  ('mufete-de-cacusso', 'almoco'),
  ('calulu-de-peixe', 'almoco'),
  ('muzongue', 'almoco'), ('muzongue', 'jantar'),
  ('feijao-de-oleo-de-palma', 'almoco'),
  ('quissangua', 'sumos'),
  ('leite-azedo-com-pirao', 'jantar'),
  ('mafuma', 'almoco'),
  ('kizaca-com-peixe-seco', 'almoco'), ('kizaca-com-peixe-seco', 'jantar'),
  ('caldo-de-peixe', 'jantar'),
  ('matete', 'pequeno_almoco'),
  ('ngonguenha', 'pequeno_almoco'), ('ngonguenha', 'lanche'),
  ('banana-pao-com-ginguba', 'pequeno_almoco'), ('banana-pao-com-ginguba', 'lanche'),
  ('bombo-frito-com-ginguba', 'lanche'),
  ('kitaba', 'lanche'),
  ('paracuca', 'doces'), ('paracuca', 'lanche'),
  ('cocada-amarela', 'doces'),
  ('doce-de-ginguba', 'doces'),
  ('pe-de-moleque', 'doces'),
  ('sumo-de-mucua', 'sumos'),
  ('sumo-de-sape-sape', 'sumos'),
  ('sumo-de-gengibre', 'sumos')
) as m(slug, meal) on m.slug = r.slug;

insert into public.recipe_provinces (recipe_id, province_id)
select r.id, p.prov from public.recipes r
join (values ('gafanhotos-de-palmeira', 'cuanza-norte'), ('leite-azedo-com-pirao', 'huila'), ('mafuma', 'cunene'),
             ('mufete-de-cacusso', 'luanda'), ('muzongue', 'luanda')) as p(slug, prov) on p.slug = r.slug;

insert into public.recipe_pairings (recipe_id, paired_recipe_id, position)
select a.id, b.id, x.pos from (values ('muamba-de-galinha', 'funge-de-bombo', 1), ('muamba-de-galinha', 'funge-de-milho', 2),
                                      ('mufete-de-cacusso', 'feijao-de-oleo-de-palma', 1), ('calulu-de-peixe', 'funge-de-bombo', 1)) as x(a, b, pos)
join public.recipes a on a.slug = x.a
join public.recipes b on b.slug = x.b;

insert into public.daily_featured (day, recipe_id)
select (now() at time zone 'Africa/Luanda')::date, id from public.recipes where slug = 'muamba-de-galinha';
