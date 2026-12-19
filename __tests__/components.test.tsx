import { fireEvent, render } from '@testing-library/react-native';
import React from 'react';
import { Chip, Stepper, TextField, Toggle } from '@/components';

describe('design system components', () => {
  test('Stepper increments and decrements within bounds', async () => {
    const onChange = jest.fn();
    const { getByLabelText } = await render(
      <Stepper
        value={4}
        min={1}
        max={200}
        onChange={onChange}
        decrementLabel="Menos"
        incrementLabel="Mais"
      />,
    );
    await fireEvent.press(getByLabelText('Mais'));
    expect(onChange).toHaveBeenCalledWith(5);
    await fireEvent.press(getByLabelText('Menos'));
    expect(onChange).toHaveBeenCalledWith(3);
  });

  test('Toggle exposes switch accessibilityRole and toggles', async () => {
    const onValueChange = jest.fn();
    const { getByRole } = await render(
      <Toggle value={false} onValueChange={onValueChange} accessibilityLabel="Sugestão do dia" />,
    );
    const sw = getByRole('switch');
    expect(sw.props.accessibilityState.checked).toBe(false);
    await fireEvent.press(sw);
    expect(onValueChange).toHaveBeenCalledWith(true);
  });

  test('Chip toggles selection and exposes selected state', async () => {
    const onPress = jest.fn();
    const { getByRole } = await render(
      <Chip label="Vegetariano" selected onPress={onPress} showCheck />,
    );
    const btn = getByRole('button');
    expect(btn.props.accessibilityState.selected).toBe(true);
    await fireEvent.press(btn);
    expect(onPress).toHaveBeenCalled();
  });

  test('TextField renders error alert message', async () => {
    const { getByRole } = await render(
      <TextField label="Email" error="Escreva um email válido." />,
    );
    expect(getByRole('alert')).toBeTruthy();
  });
});
