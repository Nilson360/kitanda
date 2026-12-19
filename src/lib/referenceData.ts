import type { Database } from './database.types';

type RegionRow = Database['public']['Tables']['regions']['Row'];
type ProvinceRow = Database['public']['Tables']['provinces']['Row'];

export type RegionWithProvinces = RegionRow & { provinces: ProvinceRow[] };

export interface PantryIngredientRef {
  id: string;
  slug: string;
  name: string;
}

export const FALLBACK_REGIONS_WITH_PROVINCES: RegionWithProvinces[] = [
  {
    id: 'norte',
    name: 'Norte',
    description:
      'Terra da mandioca e do óleo de palma. Aqui o funge faz-se sobretudo de bombó.',
    sort: 1,
    provinces: [
      { id: 'cabinda', name: 'Cabinda', region_id: 'norte' },
      { id: 'cuanza-norte', name: 'Cuanza Norte', region_id: 'norte' },
      { id: 'uige', name: 'Uíge', region_id: 'norte' },
      { id: 'zaire', name: 'Zaire', region_id: 'norte' },
    ],
  },
  {
    id: 'luanda',
    name: 'Luanda e Bengo',
    description:
      'A cozinha da capital e do litoral: peixe fresco e seco, óleo de palma e os pratos de domingo.',
    sort: 2,
    provinces: [
      { id: 'bengo', name: 'Bengo', region_id: 'luanda' },
      { id: 'icolo-e-bengo', name: 'Icolo e Bengo', region_id: 'luanda' },
      { id: 'luanda', name: 'Luanda', region_id: 'luanda' },
    ],
  },
  {
    id: 'centro',
    name: 'Centro',
    description:
      'O planalto do milho e terra do povo Umbundo, de onde vem a quissângua.',
    sort: 3,
    provinces: [
      { id: 'benguela', name: 'Benguela', region_id: 'centro' },
      { id: 'bie', name: 'Bié', region_id: 'centro' },
      { id: 'cuanza-sul', name: 'Cuanza Sul', region_id: 'centro' },
      { id: 'huambo', name: 'Huambo', region_id: 'centro' },
    ],
  },
  {
    id: 'leste',
    name: 'Leste',
    description:
      'A região mais extensa do país. Estamos a reunir as receitas daqui com a ajuda de quem cozinha.',
    sort: 4,
    provinces: [
      { id: 'lunda-norte', name: 'Lunda Norte', region_id: 'leste' },
      { id: 'lunda-sul', name: 'Lunda Sul', region_id: 'leste' },
      { id: 'malanje', name: 'Malanje', region_id: 'leste' },
      { id: 'moxico', name: 'Moxico', region_id: 'leste' },
      { id: 'moxico-leste', name: 'Moxico Leste', region_id: 'leste' },
    ],
  },
  {
    id: 'sul',
    name: 'Sul',
    description:
      'Terra de criadores de gado: o leite e o milho estão no centro da mesa.',
    sort: 5,
    provinces: [
      { id: 'cuando', name: 'Cuando', region_id: 'sul' },
      { id: 'cubango', name: 'Cubango', region_id: 'sul' },
      { id: 'cunene', name: 'Cunene', region_id: 'sul' },
      { id: 'huila', name: 'Huíla', region_id: 'sul' },
      { id: 'namibe', name: 'Namibe', region_id: 'sul' },
    ],
  },
];

export const FALLBACK_PANTRY_INGREDIENTS: PantryIngredientRef[] = [
  { id: 'fallback-banana-pao', slug: 'banana-pao', name: 'Banana-pão' },
  { id: 'fallback-feijao', slug: 'feijao', name: 'Feijão' },
  { id: 'fallback-fuba-de-milho', slug: 'fuba-de-milho', name: 'Fuba de milho' },
  { id: 'fallback-gimboa', slug: 'gimboa', name: 'Gimboa' },
  { id: 'fallback-ginguba', slug: 'ginguba', name: 'Ginguba' },
  { id: 'fallback-mandioca', slug: 'mandioca', name: 'Mandioca' },
  { id: 'fallback-oleo-de-palma', slug: 'oleo-de-palma', name: 'Óleo de palma' },
  { id: 'fallback-peixe-seco', slug: 'peixe-seco', name: 'Peixe seco' },
  { id: 'fallback-quiabo', slug: 'quiabo', name: 'Quiabo' },
];
