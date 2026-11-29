import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from 'expo-router';
import { useCallback, useRef, useState } from 'react';
import { AppState, Platform } from 'react-native';
import {
  NEWS_REFRESH_MS,
  parsePlantNewsSnapshot,
  retainUnavailableNews,
  type PlantNewsSnapshot,
} from '../data/plantNews';

const STORAGE_KEY = 'yaku-iku-plant-news-v1';
const ENDPOINT = process.env.EXPO_PUBLIC_PLANT_NEWS_URL || (
  Platform.OS === 'web' ? '/api/plant-news' : 'https://yaku-iku-pocket.vercel.app/api/plant-news'
);

async function readSavedNews(): Promise<PlantNewsSnapshot | undefined> {
  try {
    const value = await AsyncStorage.getItem(STORAGE_KEY);
    return value ? parsePlantNewsSnapshot(JSON.parse(value)) : undefined;
  } catch {
    return undefined;
  }
}

export function usePlantNews() {
  const [snapshot, setSnapshot] = useState<PlantNewsSnapshot | null>(null);
  const saved = useRef<PlantNewsSnapshot | null>(null);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const refreshOnDemand = useRef<(() => Promise<void>) | null>(null);

  useFocusEffect(useCallback(() => {
    let focused = true;
    let pending: AbortController | undefined;

    async function refresh() {
      if (pending) return;
      const request = new AbortController();
      pending = request;
      setLoading(true);

      if (!saved.current) {
        const cached = await readSavedNews();
        if (!focused) return;
        if (cached) {
          saved.current = cached;
          setSnapshot(cached);
        }
      }

      const timeout = setTimeout(() => request.abort(), 10_000);
      try {
        const response = await fetch(ENDPOINT, { signal: request.signal });
        if (!response.ok) throw new Error('News endpoint unavailable');
        const latest = parsePlantNewsSnapshot(await response.json());
        if (!latest) throw new Error('Invalid news response');
        if (!focused) return;

        const current = retainUnavailableNews(latest, saved.current);
        saved.current = current;
        setSnapshot(current);
        setFailed(false);
        await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(current)).catch(() => undefined);
      } catch {
        if (focused) setFailed(true);
      } finally {
        clearTimeout(timeout);
        pending = undefined;
        if (focused) setLoading(false);
      }
    }

    refreshOnDemand.current = refresh;
    void refresh();
    const hourly = setInterval(() => { void refresh(); }, NEWS_REFRESH_MS);
    const appState = AppState.addEventListener('change', (state) => {
      if (state === 'active') void refresh();
    });
    return () => {
      focused = false;
      refreshOnDemand.current = null;
      pending?.abort();
      clearInterval(hourly);
      appState.remove();
    };
  }, []));

  return { snapshot, loading, failed, refresh: () => { void refreshOnDemand.current?.(); } };
}
