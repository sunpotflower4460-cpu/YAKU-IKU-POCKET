import { useFocusEffect } from 'expo-router';
import { useCallback, useMemo, useRef, useState } from 'react';
import { Platform } from 'react-native';
import type { LayoutChangeEvent, NativeScrollEvent, NativeSyntheticEvent, ScrollView } from 'react-native';
import { readingSections, READER_START } from '../data/fieldBookSections';
import type { FieldReading } from '../data/fieldGuide';
import { useGameStore } from '../store/useGameStore';

type SectionLayout = { y: number; insideBody: boolean; webElement?: HTMLElement };

function getWebViewport(scrollView: ScrollView | null) {
  if (Platform.OS !== 'web') return undefined;
  const node: unknown = scrollView?.getScrollableNode();
  return node instanceof HTMLElement ? node : undefined;
}

export function useReadingPosition(article: FieldReading, initialSectionId: string) {
  const sections = useMemo(() => readingSections(article), [article]);
  const scrollRef = useRef<ScrollView>(null);
  const sectionLayouts = useRef(new Map<string, SectionLayout>());
  const bodyTop = useRef<number | undefined>(undefined);
  const viewportHeight = useRef(0);
  const contentHeight = useRef(0);
  const focused = useRef(false);
  const frame = useRef<number | undefined>(undefined);
  const pending = useRef<string | null>(initialSectionId === READER_START.id ? null : initialSectionId);
  const jumpedToOffset = useRef<number | undefined>(undefined);
  const active = useRef(initialSectionId);
  const [activeSectionId, setActiveSectionId] = useState(initialSectionId);
  const hydrated = useGameStore((state) => state._hasHydrated);
  const rememberReading = useGameStore((state) => state.rememberReading);

  const sectionTop = useCallback((id: string, viewport?: HTMLElement) => {
    if (id === READER_START.id) return 0;
    const layout = sectionLayouts.current.get(id);
    if (!layout) return undefined;
    // Web can switch to its wide layout before ResizeObserver reports the new section offsets.
    if (viewport && layout.webElement?.isConnected) {
      return viewport.scrollTop + layout.webElement.getBoundingClientRect().top - viewport.getBoundingClientRect().top;
    }
    if (!layout.insideBody) return layout.y;
    return bodyTop.current === undefined ? undefined : bodyTop.current + layout.y;
  }, []);

  const markActive = useCallback((id: string) => {
    if (active.current === id) return;
    active.current = id;
    setActiveSectionId(id);
    if (focused.current) rememberReading(article.id, id === READER_START.id ? null : id);
  }, [article.id, rememberReading]);

  const scheduleJump = useCallback(() => {
    if (!focused.current || !pending.current || frame.current !== undefined) return;
    frame.current = requestAnimationFrame(() => {
      frame.current = undefined;
      const id = pending.current;
      const target = scrollRef.current;
      if (!focused.current || id === null || !target || !viewportHeight.current || !contentHeight.current) return;
      const viewport = getWebViewport(target);
      const top = sectionTop(id, viewport);
      if (top === undefined) return;

      const scrollHeight = viewport ? viewport.scrollHeight - viewport.clientHeight : contentHeight.current - viewportHeight.current;
      const maxOffset = Math.max(0, scrollHeight);
      const y = Math.max(0, Math.min(top - 10, maxOffset));
      pending.current = null;
      jumpedToOffset.current = y;
      markActive(id);
      target.scrollTo({ y, animated: false });
    });
  }, [markActive, sectionTop]);

  useFocusEffect(useCallback(() => {
    focused.current = true;
    if (hydrated) rememberReading(article.id, active.current === READER_START.id ? null : active.current);
    scheduleJump();

    return () => {
      focused.current = false;
      if (frame.current !== undefined) {
        cancelAnimationFrame(frame.current);
        frame.current = undefined;
      }
    };
  }, [article.id, hydrated, rememberReading, scheduleJump]));

  function jumpToSection(id: string) {
    pending.current = id;
    scheduleJump();
  }

  function onScroll({ nativeEvent }: NativeSyntheticEvent<NativeScrollEvent>) {
    if (!focused.current || pending.current !== null) return;
    const viewport = getWebViewport(scrollRef.current);
    const y = Math.max(0, viewport?.scrollTop ?? nativeEvent.contentOffset.y);
    if (jumpedToOffset.current !== undefined) {
      // A short final section may be visible without reaching the viewport's top.
      if (Math.abs(y - jumpedToOffset.current) < 2) return;
      jumpedToOffset.current = undefined;
    }

    const height = viewport?.clientHeight ?? viewportHeight.current;
    const content = viewport?.scrollHeight ?? contentHeight.current;
    const atEnd = y > 0 && y + height >= content - 2;
    const readingLine = y + (atEnd ? height - 40 : 38);
    let sectionId = READER_START.id;
    for (const section of sections) {
      const top = sectionTop(section.id, viewport);
      if (top !== undefined && top <= readingLine) sectionId = section.id;
    }
    markActive(sectionId);
  }

  function onViewportLayout(event: LayoutChangeEvent) {
    viewportHeight.current = event.nativeEvent.layout.height;
    scheduleJump();
  }

  function onContentSizeChange(_width: number, height: number) {
    contentHeight.current = height;
    scheduleJump();
  }

  function onBodyLayout(event: LayoutChangeEvent) {
    bodyTop.current = event.nativeEvent.layout.y;
    scheduleJump();
  }

  function onSectionLayout(id: string, event: LayoutChangeEvent, insideBody = false) {
    const target = 'target' in event.nativeEvent ? event.nativeEvent.target : undefined;
    const webElement = Platform.OS === 'web' && target instanceof HTMLElement ? target : undefined;
    sectionLayouts.current.set(id, { y: event.nativeEvent.layout.y, insideBody, webElement });
    scheduleJump();
  }

  return {
    sections, activeSectionId, scrollRef, jumpToSection, onScroll, onViewportLayout,
    onContentSizeChange, onBodyLayout, onSectionLayout,
  };
}
