import React from 'react';
import TestRenderer, { act } from 'react-test-renderer';
import { Platform, ScrollView, Text, View } from 'react-native';
import { OnboardingModal } from '../OnboardingModal';

// A tall phone at the largest standard text size.
jest.mock('react-native/Libraries/Utilities/useWindowDimensions', () => ({
  __esModule: true,
  default: () => ({ width: 402, height: 874, scale: 3, fontScale: 1.353 }),
}));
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

describe('OnboardingModal safety page', () => {
  let renderer: TestRenderer.ReactTestRenderer;
  beforeEach(() => {
    jest.useFakeTimers();
    act(() => { renderer = TestRenderer.create(<OnboardingModal visible onComplete={() => {}} />); });
  });
  afterEach(() => {
    act(() => renderer.unmount());
    jest.useRealTimers();
  });

  it('lets the screen, not a fixed height, limit the words', () => {
    for (const page of renderer.root.findAllByType(ScrollView)) {
      expect(page.props.style.maxHeight).toBeGreaterThan(400);
      expect(page.props.showsVerticalScrollIndicator).toBe(true);
    }
  });

  it('gives the safety page the room its shorter header leaves', () => {
    const [first, , safety] = renderer.root.findAllByType(ScrollView);
    expect(safety.props.style.maxHeight).toBeGreaterThan(first.props.style.maxHeight);
  });

  it('puts the warning above the long body text', () => {
    const safetyPage = renderer.root.findAllByType(ScrollView)[2];
    const texts = safetyPage.findAllByType(Text).map((node) => String(node.props.children));
    const warning = texts.findIndex((text) => text.startsWith('採取・摂取の前に'));
    const body = texts.findIndex((text) => text.startsWith('このアプリは'));
    expect(warning).toBeGreaterThan(-1);
    expect(warning).toBeLessThan(body);
  });
});
