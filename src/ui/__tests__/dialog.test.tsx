import React from 'react';
import TestRenderer, { act } from 'react-test-renderer';
import { Alert, Platform, Text } from 'react-native';
import { DialogHost, showAlert } from '../dialog';

jest.mock('../../theme/ThemeProvider', () => ({ useTheme: () => ({ colors: {} }) }));

describe('showAlert on native platforms', () => {
  const original = Platform.OS;
  const choices = (count: number) => Array.from({ length: count }, (_, index) => ({ text: `${index}` }));
  const runOn = (os: string) => Object.defineProperty(Platform, 'OS', { configurable: true, get: () => os });
  let alert: jest.SpyInstance;

  beforeEach(() => {
    alert = jest.spyOn(Alert, 'alert').mockImplementation(() => undefined);
  });
  afterEach(() => {
    alert.mockRestore();
    runOn(original);
  });

  it.each([
    ['ios', 8],
    ['android', 3],
  ])('uses the system alert on %s with %d choices', (os, count) => {
    runOn(os);
    const buttons = choices(count);
    showAlert('title', undefined, buttons);
    expect(alert).toHaveBeenCalledWith('title', undefined, buttons);
  });

  it('shows every choice itself when Android would drop some', () => {
    runOn('android');
    const onPress = jest.fn();
    let renderer!: TestRenderer.ReactTestRenderer;
    act(() => { renderer = TestRenderer.create(<DialogHost />); });
    act(() => showAlert('title', undefined, [...choices(3), { text: 'last', onPress }]));

    expect(alert).not.toHaveBeenCalled();
    const findButtons = () => renderer.root.findAll(
      (node) => node.props.accessibilityRole === 'button' && typeof node.props.onPress === 'function'
    );
    const buttons = findButtons();
    expect(buttons.map((button) => button.findByType(Text).props.children)).toEqual(['0', '1', '2', 'last']);

    act(() => buttons[3].props.onPress());
    expect(onPress).toHaveBeenCalledTimes(1);
    expect(findButtons()).toHaveLength(0);
    act(() => renderer.unmount());
  });
});
