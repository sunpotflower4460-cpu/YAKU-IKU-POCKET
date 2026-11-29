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
import { fetchPlantNews, plantNewsEndpoints, type NewsDeliveryMode } from './plantNewsDelivery';

const STORAGE_KEY = 'yaku-iku-plant-news-v1';
const ENDPOINTS = plantNewsEndpoints(
  process.env.EXPO_PUBLIC_PLANT_NEWS_URL?.trim() || (
    Platform.OS === 'web' ? '/api/plant-news' : 'https://yaku-iku-pocket.vercel.app/api/plant-news'
  ),
  process.env.EXPO_PUBLIC_PLANT_NEWS_BACKUP_URLS,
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
  const [mode, setMode] = useState<NewsDeliveryMode | 'unavailable' | null>(null);
  const refreshOnDemand = useRef<(() => Promise<void>) | null>(null);

  useFocusEffect(useCallback(() => {
    let focused = true;
    let pending: AbortController | undefined;

    async function refresh() {
      if (!focused || pending) return;
      const request = new AbortController();
      pending = request;
      setLoading(true);

      try {
        if (!saved.current) {
          const cached = await readSavedNews();
          if (!focused) return;
          if (cached) {
            saved.current = cached;
            setSnapshot(cached);
            setMode('saved');
          }
        }

        const latest = await fetchPlantNews(ENDPOINTS, request.signal);
        if (!focused) return;
        if (!latest) {
          setMode(saved.current ? 'saved' : 'unavailable');
          return;
        }

        const current = retainUnavailableNews(latest.snapshot, saved.current);
        const keptSaved = current === saved.current;
        saved.current = current;
        setSnapshot(current);
        setMode(keptSaved ? 'saved' : latest.mode);
        if (!keptSaved) await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(current)).catch(() => undefined);
      } finally {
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

  return { snapshot, loading, mode, refresh: () => { void refreshOnDemand.current?.(); } };
}
