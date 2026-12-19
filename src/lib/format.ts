import { translate, type Locale } from '@/i18n';

export function formatDuration(minutes: number | null | undefined, locale: Locale = 'pt-AO'): string {
  if (!minutes || minutes <= 0) return '';
  if (minutes < 60) {
    return translate(locale, 'common.minutesShort', { m: minutes });
  }
  const h = Math.floor(minutes / 60);
  const r = minutes % 60;
  if (r === 0) {
    return translate(locale, 'common.hoursShort', { h });
  }
  return translate(locale, 'common.hoursMinutesShort', {
    h,
    m: String(r).padStart(2, '0'),
  });
}

export function formatTimerSeconds(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function formatDecimal(value: number, locale: Locale = 'pt-AO', decimals = 1): string {
  const fixed = value.toFixed(decimals);
  return locale === 'en' ? fixed : fixed.replace('.', ',');
}

export function formatServings(count: number, locale: Locale = 'pt-AO'): string {
  return count === 1
    ? translate(locale, 'common.servingSingular')
    : translate(locale, 'common.servingsCount', { count });
}

export function formatProvincesCount(count: number, locale: Locale = 'pt-AO'): string {
  return count === 1
    ? translate(locale, 'common.provinceSingular')
    : translate(locale, 'common.provincesCount', { count });
}

export function formatRecipesCount(count: number, locale: Locale = 'pt-AO'): string {
  return count === 1
    ? translate(locale, 'common.recipeSingular')
    : translate(locale, 'common.recipesCount', { count });
}

export function getDefaultMealForHour(hour: number): string {
  if (hour >= 5 && hour < 10) return 'pequeno_almoco';
  if (hour >= 10 && hour < 15) return 'almoco';
  if (hour >= 15 && hour < 18) return 'lanche';
  return 'jantar';
}

export function getFirstName(displayName: string | null | undefined): string {
  if (!displayName) return '';
  return displayName.trim().split(/\s+/)[0] ?? '';
}

export function formatShoppingListMessage(
  title: string,
  servings: number | null,
  items: { label: string; quantity_text?: string | null; checked?: boolean }[],
  locale: Locale = 'pt-AO',
): string {
  const header = servings
    ? translate(locale, 'notebook.shareListHeader', { title, servings })
    : title;
  const lines = items.map((item) => {
    const qty = item.quantity_text ? ` · ${item.quantity_text}` : '';
    return `• ${item.label}${qty}`;
  });
  return [header, ...lines].join('\n');
}

export type NotificationDateGroup = 'today' | 'thisWeek' | 'older';

export function getNotificationDateGroup(isoDate: string, now: Date = new Date()): NotificationDateGroup {
  const date = new Date(isoDate);
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  if (date >= startOfToday) return 'today';
  const sevenDaysAgo = new Date(startOfToday.getTime() - 6 * 24 * 60 * 60 * 1000);
  if (date >= sevenDaysAgo) return 'thisWeek';
  return 'older';
}

export function formatNotificationTime(isoDate: string, locale: Locale = 'pt-AO', now: Date = new Date()): string {
  const date = new Date(isoDate);
  const group = getNotificationDateGroup(isoDate, now);
  if (group === 'today') {
    return `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
  }
  const intlLocale = locale === 'pt-AO' ? 'pt-PT' : locale;
  if (group === 'thisWeek') {
    try {
      return new Intl.DateTimeFormat(intlLocale, { weekday: 'long' }).format(date);
    } catch {
      return date.toLocaleDateString();
    }
  }
  try {
    return new Intl.DateTimeFormat(intlLocale, { day: '2-digit', month: 'short' }).format(date);
  } catch {
    return date.toLocaleDateString();
  }
}

export function getStoragePublicUrl(
  supabaseUrl: string | undefined,
  bucket: string,
  path: string | null | undefined,
  transform?: { width?: number; quality?: number },
): string | null {
  if (!supabaseUrl || !path) return null;
  if (path.startsWith('http://') || path.startsWith('https://')) return path;
  const cleanUrl = supabaseUrl.replace(/\/$/, '');
  const cleanPath = path.replace(/^\//, '');
  if (transform && (transform.width || transform.quality)) {
    const params = new URLSearchParams();
    if (transform.width) params.set('width', String(transform.width));
    if (transform.quality) params.set('quality', String(transform.quality));
    return `${cleanUrl}/storage/v1/render/image/public/${bucket}/${cleanPath}?${params.toString()}`;
  }
  return `${cleanUrl}/storage/v1/object/public/${bucket}/${cleanPath}`;
}

export function slugify(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);
}

export function getStorySummary(markdown: string | null | undefined, maxLen = 200): string {
  if (!markdown) return '';
  const plain = markdown
    .split('\n')
    .filter((line) => !line.trim().startsWith('#'))
    .join(' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (plain.length <= maxLen) return plain;
  return `${plain.slice(0, maxLen).replace(/\s+\S*$/, '')}…`;
}

export function buildTimeSlots(): string[] {
  const slots: string[] = [];
  for (let h = 5; h <= 22; h++) {
    for (let m = 0; m < 60; m += 15) {
      if (h === 22 && m > 0) break;
      slots.push(`${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`);
    }
  }
  return slots;
}
