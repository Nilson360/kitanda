import { getUnitLabel, type Locale } from '@/i18n';

export type QuantityUnit =
  | 'g'
  | 'kg'
  | 'ml'
  | 'l'
  | 'un'
  | 'colher_sopa'
  | 'colher_cha'
  | 'chavena'
  | 'pitada'
  | 'molho'
  | 'q_b';

export interface ScalableIngredient {
  quantity: number | null;
  unit: QuantityUnit | string;
  scales?: boolean;
  label: string;
  label_plural?: string | null;
}

export interface ScaledIngredientResult {
  quantityText: string;
  label: string;
  scaledQuantity: number | null;
  unit: string;
}

function formatNumber(value: number, locale: Locale): string {
  const rounded = Math.round(value * 10) / 10;
  const str = Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1);
  if (locale === 'en') {
    return str;
  }
  return str.replace('.', ',');
}

export function scaleIngredient(
  item: ScalableIngredient,
  targetServings: number,
  baseServings: number,
  locale: Locale = 'pt-AO',
): ScaledIngredientResult {
  const safeBase = baseServings > 0 ? baseServings : 4;
  const safeTarget = Math.max(1, Math.min(200, Math.round(targetServings)));
  const unit = item.unit as QuantityUnit;

  if (unit === 'q_b' || item.quantity === null || item.quantity === undefined) {
    return {
      quantityText: getUnitLabel(locale, 'q_b'),
      label: item.label,
      scaledQuantity: null,
      unit: 'q_b',
    };
  }

  const shouldScale = item.scales !== false;
  const factor = shouldScale ? safeTarget / safeBase : 1;
  const raw = Number(item.quantity) * factor;

  if (unit === 'kg') {
    const val = Math.max(0.1, Math.round(raw * 10) / 10);
    return {
      quantityText: `${formatNumber(val, locale)} ${getUnitLabel(locale, 'kg')}`,
      label: item.label,
      scaledQuantity: val,
      unit: 'kg',
    };
  }

  if (unit === 'l') {
    const val = Math.max(0.1, Math.round(raw * 10) / 10);
    return {
      quantityText: `${formatNumber(val, locale)} ${getUnitLabel(locale, 'l')}`,
      label: item.label,
      scaledQuantity: val,
      unit: 'l',
    };
  }

  if (unit === 'g' || unit === 'ml') {
    const rounded = Math.max(10, Math.round(raw / 10) * 10);
    if (rounded >= 1000) {
      const converted = Math.round((rounded / 1000) * 10) / 10;
      const convertedUnit = unit === 'g' ? 'kg' : 'l';
      return {
        quantityText: `${formatNumber(converted, locale)} ${getUnitLabel(locale, convertedUnit)}`,
        label: item.label,
        scaledQuantity: converted,
        unit: convertedUnit,
      };
    }
    return {
      quantityText: `${rounded} ${getUnitLabel(locale, unit)}`,
      label: item.label,
      scaledQuantity: rounded,
      unit,
    };
  }

  // Countable units: un, colher_sopa, colher_cha, chavena, pitada, molho
  const count = Math.max(1, Math.round(raw));
  const usePlural = count !== 1 && Boolean(item.label_plural);
  const label = usePlural ? (item.label_plural as string) : item.label;
  const unitSuffix = getUnitLabel(locale, unit);

  return {
    quantityText: unitSuffix ? `${count} ${unitSuffix}` : String(count),
    label,
    scaledQuantity: count,
    unit,
  };
}
