import React from 'react';
import TestRenderer, { act } from 'react-test-renderer';
import { Platform, View } from 'react-native';
import { OnboardingModal } from '../OnboardingModal';

jest.mock('../../utils/reduceMotion', () => ({ useReduceMotion: () => true }));
jest.mock('../../utils/haptics', () => ({
  impactAsync: jest.fn(), notificationAsync: jest.fn(),
  ImpactFeedbackStyle: { Light: 'light' }, NotificationFeedbackType: { Success: 'success' },
}));

describe('OnboardingModal on web', () => {
  const original = Platform.OS;
  const runOn = (os: string) => Object.defineProperty(Platform, 'OS', { configurable: true, get: () => os });
  beforeEach(() => { jest.useFakeTimers(); runOn('web'); });
  afterEach(() => { jest.useRealTimers(); runOn(original); });

  it('keeps focus out of every page except the one on screen', () => {
    let renderer!: TestRenderer.ReactTestRenderer;
    act(() => { renderer = TestRenderer.create(<OnboardingModal visible onComplete={() => {}} />); });
    const inert = () => renderer.root
      .findAllByType(View)
      .filter((node) => typeof node.props.inert === 'boolean')
      .map((node) => node.props.inert);
    expect(inert()).toEqual([false, true, true]);

    const next = renderer.root.find(
      (node) => node.props.accessibilityLabel === '次へ' && typeof node.props.onPress === 'function'
    );
    act(() => next.props.onPress());
    expect(inert()).toEqual([true, false, true]);
    act(() => renderer.unmount());
  });
});
