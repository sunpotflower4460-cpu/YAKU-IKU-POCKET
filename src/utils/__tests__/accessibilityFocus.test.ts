import { AccessibilityInfo, Platform } from 'react-native';
import { focusForAccessibility } from '../accessibilityFocus';

describe('focusForAccessibility', () => {
  const originalOS = Platform.OS;
  let send: jest.SpyInstance;

  beforeEach(() => {
    send = jest.spyOn(AccessibilityInfo, 'sendAccessibilityEvent').mockImplementation(() => {});
    // The preset already provides a mock function, so earlier calls must be cleared.
    send.mockClear();
  });

  afterEach(() => {
    (Platform as unknown as { OS: string }).OS = originalOS;
    jest.restoreAllMocks();
  });

  it('sends a focus event to the mounted view on native', () => {
    (Platform as unknown as { OS: string }).OS = 'ios';
    const view = {};
    focusForAccessibility(view);
    expect(send).toHaveBeenCalledWith(view, 'focus');
  });

  it.each([null, undefined])('ignores a missing view (%s)', (view) => {
    (Platform as unknown as { OS: string }).OS = 'ios';
    focusForAccessibility(view);
    expect(send).not.toHaveBeenCalled();
  });

  it('does nothing on web', () => {
    (Platform as unknown as { OS: string }).OS = 'web';
    expect(() => focusForAccessibility({})).not.toThrow();
    expect(send).not.toHaveBeenCalled();
  });
});
