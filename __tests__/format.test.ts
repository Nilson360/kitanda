import {
  formatDuration,
  formatShoppingListMessage,
  formatTimerSeconds,
  getDefaultMealForHour,
  slugify,
} from '@/lib/format';

describe('format helpers', () => {
  test('formats duration accurately', () => {
    expect(formatDuration(90)).toBe('1h30');
    expect(formatDuration(105)).toBe('1h45');
    expect(formatDuration(60)).toBe('1h');
    expect(formatDuration(45)).toBe('45 min');
    expect(formatDuration(0)).toBe('');
  });

  test('formats countdown timer mm:ss', () => {
    expect(formatTimerSeconds(1800)).toBe('30:00');
    expect(formatTimerSeconds(65)).toBe('01:05');
    expect(formatTimerSeconds(0)).toBe('00:00');
  });

  test('chooses initial meal by hour', () => {
    expect(getDefaultMealForHour(7)).toBe('pequeno_almoco');
    expect(getDefaultMealForHour(12)).toBe('almoco');
    expect(getDefaultMealForHour(16)).toBe('lanche');
    expect(getDefaultMealForHour(20)).toBe('jantar');
    expect(getDefaultMealForHour(2)).toBe('jantar');
  });

  test('formats shopping list message as specified', () => {
    const msg = formatShoppingListMessage(
      'Muamba de galinha',
      4,
      [
        { label: 'Galinha caseira', quantity_text: '1,5 kg' },
        { label: 'Sal', quantity_text: 'q.b.' },
      ],
      'pt-AO',
    );
    expect(msg).toContain('Muamba de galinha');
    expect(msg).toContain('• Galinha caseira · 1,5 kg');
    expect(msg).toContain('• Sal · q.b.');
  });

  test('slugifies accented titles', () => {
    expect(slugify('Muamba de galinha da avó')).toBe('muamba-de-galinha-da-avo');
  });
});
