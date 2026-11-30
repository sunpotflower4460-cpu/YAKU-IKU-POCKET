import fs from 'fs';
import path from 'path';
import React, { useEffect } from 'react';
import TestRenderer, { act } from 'react-test-renderer';
import { Modal, Platform, Text } from 'react-native';
import { AppModal } from '../AppModal';
import { REMOUNT_PAUSE_MS, RemountOnTextSizeChange } from '../RemountOnTextSizeChange';

let mockFontScale = 1;
jest.mock('react-native/Libraries/Utilities/useWindowDimensions', () => ({
  __esModule: true,
  default: () => ({ width: 402, height: 874, scale: 3, fontScale: mockFontScale }),
}));

describe('RemountOnTextSizeChange', () => {
  const original = Platform.OS;
  const runOn = (os: string) => Object.defineProperty(Platform, 'OS', { configurable: true, get: () => os });
  const mounted = jest.fn();
  const unmounted = jest.fn();
  function Screen() {
    useEffect(() => { mounted(); return unmounted; }, []);
    return <AppModal><Text>dialog</Text></AppModal>;
  }
  const tree = () => <RemountOnTextSizeChange><Screen /></RemountOnTextSizeChange>;
  let renderer: TestRenderer.ReactTestRenderer;
  const render = () => act(() => { renderer = TestRenderer.create(tree()); });
  const resize = (fontScale: number) => { mockFontScale = fontScale; act(() => renderer.update(tree())); };
  const dialogShown = () => renderer.root.findByType(Modal).props.visible;

  beforeEach(() => { jest.useFakeTimers(); mockFontScale = 1; mounted.mockClear(); unmounted.mockClear(); });
  afterEach(() => { act(() => renderer.unmount()); jest.useRealTimers(); runOn(original); });

  it('closes dialogs first, then rebuilds the screens on iOS', () => {
    runOn('ios');
    render();
    resize(1.353);
    expect(dialogShown()).toBe(false);
    expect(unmounted).not.toHaveBeenCalled();

    act(() => { jest.advanceTimersByTime(REMOUNT_PAUSE_MS); });
    expect(unmounted).toHaveBeenCalledTimes(1);
    expect(mounted).toHaveBeenCalledTimes(2);
    expect(dialogShown()).toBe(true);
  });

  it('finishes a started rebuild even if the size is put back', () => {
    runOn('ios');
    render();
    resize(1.353);
    resize(1);
    // The dialog is still closing, so it must not be reopened yet.
    expect(dialogShown()).toBe(false);
    act(() => { jest.advanceTimersByTime(REMOUNT_PAUSE_MS); });
    expect(mounted).toHaveBeenCalledTimes(2);
    expect(dialogShown()).toBe(true);
  });

  it('waits for the size to stop changing', () => {
    runOn('ios');
    render();
    resize(1.118);
    act(() => { jest.advanceTimersByTime(REMOUNT_PAUSE_MS - 1); });
    resize(1.353);
    act(() => { jest.advanceTimersByTime(REMOUNT_PAUSE_MS - 1); });
    expect(unmounted).not.toHaveBeenCalled();
    act(() => { jest.advanceTimersByTime(1); });
    expect(unmounted).toHaveBeenCalledTimes(1);
  });

  it.each(['web', 'android'])('leaves the screens alone on %s', (os) => {
    runOn(os);
    render();
    resize(2);
    act(() => { jest.advanceTimersByTime(REMOUNT_PAUSE_MS); });
    expect(mounted).toHaveBeenCalledTimes(1);
    expect(dialogShown()).toBe(true);
  });
});

describe('dialog windows', () => {
  it('all go through AppModal, so none is left behind by a rebuild', () => {
    const root = path.join(__dirname, '..', '..', '..');
    const sources = (dir: string): string[] => fs.readdirSync(path.join(root, dir), { withFileTypes: true })
      .flatMap((entry) => entry.isDirectory()
        ? (entry.name === '__tests__' ? [] : sources(path.join(dir, entry.name)))
        : entry.name.endsWith('.tsx') ? [path.join(dir, entry.name)] : []);
    const importsModal = /import\s*\{[^}]*\bModal\b[^}]*\}\s*from\s*'react-native'/;
    const direct = [...sources('app'), ...sources('src')]
      .filter((file) => importsModal.test(fs.readFileSync(path.join(root, file), 'utf8')));
    expect(direct).toEqual([path.join('src', 'ui', 'AppModal.tsx')]);
  });
});
