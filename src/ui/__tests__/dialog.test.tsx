import { Alert, Platform } from 'react-native';
import { showAlert } from '../dialog';

describe('showAlert on native platforms', () => {
  const original = Platform.OS;
  const choices = (count: number) => Array.from({ length: count }, (_, index) => ({ text: `${index}` }));
  let alert: jest.SpyInstance;

  beforeEach(() => {
    alert = jest.spyOn(Alert, 'alert').mockImplementation(() => undefined);
  });
  afterEach(() => {
    alert.mockRestore();
    Object.defineProperty(Platform, 'OS', { configurable: true, get: () => original });
  });

  it.each([
    ['ios', 8, true],
    ['android', 3, true],
    ['android', 4, false],
  ])('on %s with %d choices uses the system alert: %s', (os, count, system) => {
    Object.defineProperty(Platform, 'OS', { configurable: true, get: () => os });
    showAlert('title', undefined, choices(count));
    expect(alert).toHaveBeenCalledTimes(system ? 1 : 0);
  });
});
