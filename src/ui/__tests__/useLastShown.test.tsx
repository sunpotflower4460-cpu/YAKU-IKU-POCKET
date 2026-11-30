import React from 'react';
import TestRenderer, { act } from 'react-test-renderer';
import { Text } from 'react-native';
import { useLastShown } from '../useLastShown';

function Probe({ value }: { value: string | null }) {
  return <Text>{useLastShown(value) ?? 'empty'}</Text>;
}

describe('useLastShown', () => {
  it('keeps the last value while the current one is cleared and follows new ones', () => {
    let renderer!: TestRenderer.ReactTestRenderer;
    const shown = () => renderer.root.findByType(Text).props.children;

    act(() => { renderer = TestRenderer.create(<Probe value={null} />); });
    expect(shown()).toBe('empty');
    act(() => renderer.update(<Probe value="first" />));
    expect(shown()).toBe('first');
    act(() => renderer.update(<Probe value={null} />));
    expect(shown()).toBe('first');
    act(() => renderer.update(<Probe value="second" />));
    expect(shown()).toBe('second');
    act(() => renderer.unmount());
  });
});
