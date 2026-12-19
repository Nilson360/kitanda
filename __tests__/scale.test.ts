import { scaleIngredient } from '@/lib/scale';

describe('scaleIngredient (Muamba de galinha exact M2 assertions)', () => {
  const galinha = { quantity: 1.5, unit: 'kg', scales: true, label: 'Galinha caseira' };
  const oleo = { quantity: 250, unit: 'ml', scales: true, label: 'Óleo de palma (dendém)' };
  const louro = {
    quantity: 1,
    unit: 'un',
    scales: false,
    label: 'Folha de louro',
    label_plural: 'Folhas de louro',
  };
  const sal = { quantity: null, unit: 'q_b', scales: false, label: 'Sal' };
  const cebola = {
    quantity: 2,
    unit: 'un',
    scales: true,
    label: 'Cebola',
    label_plural: 'Cebolas',
  };

  test('scales 4 servings in pt-AO', () => {
    expect(scaleIngredient(galinha, 4, 4, 'pt-AO').quantityText).toBe('1,5 kg');
    expect(scaleIngredient(oleo, 4, 4, 'pt-AO').quantityText).toBe('250 ml');
    expect(scaleIngredient(louro, 4, 4, 'pt-AO').quantityText).toBe('1');
    expect(scaleIngredient(louro, 4, 4, 'pt-AO').label).toBe('Folha de louro');
    expect(scaleIngredient(sal, 4, 4, 'pt-AO').quantityText).toBe('q.b.');
  });

  test('scales 50 servings in pt-AO', () => {
    expect(scaleIngredient(galinha, 50, 4, 'pt-AO').quantityText).toBe('18,8 kg');
    expect(scaleIngredient(oleo, 50, 4, 'pt-AO').quantityText).toBe('3,1 l');
    expect(scaleIngredient(louro, 50, 4, 'pt-AO').quantityText).toBe('1');
    expect(scaleIngredient(louro, 50, 4, 'pt-AO').label).toBe('Folha de louro');
    expect(scaleIngredient(sal, 50, 4, 'pt-AO').quantityText).toBe('q.b.');
  });

  test('converts grams >= 1000 to kg', () => {
    const quiabo = { quantity: 300, unit: 'g', scales: true, label: 'Quiabos' };
    expect(scaleIngredient(quiabo, 20, 4, 'pt-AO').quantityText).toBe('1,5 kg');
  });

  test('pluralizes and singularizes countable items', () => {
    expect(scaleIngredient(cebola, 2, 4, 'pt-AO')).toMatchObject({
      quantityText: '1',
      label: 'Cebola',
    });
    expect(scaleIngredient(cebola, 4, 4, 'pt-AO')).toMatchObject({
      quantityText: '2',
      label: 'Cebolas',
    });
  });

  test('formats decimals and q.b. across locales', () => {
    expect(scaleIngredient(galinha, 4, 4, 'en').quantityText).toBe('1.5 kg');
    expect(scaleIngredient(sal, 4, 4, 'en').quantityText).toBe('to taste');
    expect(scaleIngredient(sal, 4, 4, 'fr').quantityText).toBe('selon le goût');
    expect(scaleIngredient(sal, 4, 4, 'es').quantityText).toBe('al gusto');
  });
});
