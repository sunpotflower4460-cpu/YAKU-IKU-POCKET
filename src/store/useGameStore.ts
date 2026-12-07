import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { Platform } from 'react-native';
import { ScanRecord, SavedIdentificationState, UnidentifiedObservation, PracticeRecord } from '../types';
import { TraitCheck } from '../types/traitCheck';
import { AI_CONSENT_VERSION } from '../types/identifyProtocol';
import { SourceOrigin } from '../types/plantUse';
import { generateId } from '../utils/id';
import { PLANTS } from '../data/plants';
import { getFieldReading } from '../data/fieldGuide';
import { findReadingSection } from '../data/fieldBookSections';
import {
  SEASONAL_CHALLENGES,
  getChallengePct,
  getDailyChallenges,
  ChallengeSnap,
} from '../data/challenges';
import { todayLocalStr, localDateStrOffset } from '../utils/date';
import { getCurrentSeason, getSeasonalPlants } from '../utils/season';
import { clearObservationPhotos, deleteObservationPhoto } from '../utils/observationPhotoStorage';
import { sanitizePersistedGameState } from './persistSanitizer';
import { createPersistStorage, StorageProblem } from './persistStorage';
import { MAX_OBSERVATIONS } from './limits';
import { RARITY_XP, XP_PER_RESCAN } from './rewards';
import { countSeasonalObservations, seasonPeriodKey } from '../utils/seasonalQuest';
import { localDayFromISO } from '../utils/date';

export { RARITY_XP, XP_PER_RESCAN };
export const XP_PER_LEVEL = 500;

const PLANT_BY_ID = new Map(PLANTS.map((plant) => [plant.id, plant]));

function todayStr(): string {
  return todayLocalStr();
}

function findKnownPlant(plantId: string) {
  return PLANT_BY_ID.get(plantId);
}

type PhotoReferenceState = {
  scanHistory: ScanRecord[];
  unidentifiedObservations: UnidentifiedObservation[];
};

function isPhotoReferenced(state: PhotoReferenceState, imageUri: string): boolean {
  return (
    state.scanHistory.some((record) => record.imageUri === imageUri) ||
    state.unidentifiedObservations.some((record) => record.imageUri === imageUri)
  );
}

const STORAGE_KEY = 'yaku-iku-storage';

const persistence = createPersistStorage({
  onWriteResult: (ok) => {
    const current = useGameStore.getState().storageProblem;
    // A good write clears only a write problem; a recovery notice stays until dismissed.
    const next: StorageProblem = ok ? (current === 'save' ? null : current) : 'save';
    // Only on change: setting state writes again, which would loop while saving fails.
    if (current !== next) useGameStore.setState({ storageProblem: next });
  },
  onRecovered: () => useGameStore.setState({ storageProblem: 'recovered' }),
});

function seasonalObservedCount(scanHistory: ScanRecord[], today: string): number {
  const season = getCurrentSeason();
  return countSeasonalObservations(scanHistory, getSeasonalPlants(season, PLANTS), today);
}

/**
 * State changes that undo one saved observation: XP it awarded, the discovery it
 * made, today's quest counters, and rewards whose quest is no longer complete.
 */
function withoutRecord(state: GameState, target: ScanRecord): Partial<GameState> {
  let scanHistory = state.scanHistory.filter((record) => record.id !== target.id);
  const samePlant = scanHistory.filter((record) => record.plantId === target.plantId);
  // History is newest first, so the last match is the oldest remaining record.
  const heir = target.firstDiscovery ? samePlant[samePlant.length - 1] : undefined;
  let removedXp = target.xpAwarded;
  const isToday = (record: ScanRecord) => localDayFromISO(record.scannedAt) === state.todayDate;
  // Today's "new plant" count moves to another of today's records of the same
  // plant; otherwise deleting the counted record lowers it.
  const countsToday = target.countedAsNew === true && isToday(target);
  const heirTakesCount = countsToday && heir !== undefined && isToday(heir);
  if (heir) {
    // The oldest remaining record becomes the discovery and keeps its reward.
    removedXp = heir.xpAwarded;
    scanHistory = scanHistory.map((record) =>
      record.id === heir.id
        ? { ...record, firstDiscovery: true, xpAwarded: target.xpAwarded, ...(heirTakesCount ? { countedAsNew: true } : {}) }
        : record
    );
  }

  // Records saved before `firstDiscovery` existed: drop the discovery when this
  // was the only record and nothing can have been trimmed from the history.
  const legacyOnly = target.firstDiscovery === undefined && state.scanHistory.length < 100;
  const removeDiscovery = samePlant.length === 0 && (target.firstDiscovery === true || legacyOnly);

  const changes: Partial<GameState> = {
    scanHistory,
    discoveredPlantIds: removeDiscovery
      ? state.discoveredPlantIds.filter((id) => id !== target.plantId)
      : state.discoveredPlantIds,
  };
  // Records saved before XP was stored per record: use what saving awarded then.
  const legacyXp = removeDiscovery
    ? (RARITY_XP[findKnownPlant(target.plantId)?.rarity ?? 0] ?? 100)
    : XP_PER_RESCAN;
  let xp = Math.max(0, state.xp - (removedXp ?? legacyXp));

  if (isToday(target)) {
    const plants = scanHistory.filter(isToday).flatMap((record) => findKnownPlant(record.plantId) ?? []);
    const newCount = state.todayNewCount - (countsToday && !heirTakesCount ? 1 : 0);
    changes.todayScanCount = Math.max(0, state.todayScanCount - 1);
    changes.todayNewCount = Math.max(0, newCount);
    changes.todayMaxRarity = Math.max(0, ...plants.map((plant) => plant.rarity));
    changes.todayDangers = [...new Set(plants.map((plant) => plant.danger))];
    changes.todayCategories = [...new Set(plants.map((plant) => plant.category))];

    const snapshot = dailyChallengeSnapshot({ ...state, ...changes });
    changes.claimedChallengeIds = state.claimedChallengeIds.filter((id) => {
      const challenge = getDailyChallenges(state.todayDate).find((item) => item.id === id);
      if (!challenge || getChallengePct(challenge, snapshot) >= 1) return true;
      xp = Math.max(0, xp - challenge.xpReward);
      return false;
    });
  }

  const seasonalDiscoveredCount = seasonalObservedCount(scanHistory, todayStr());
  if (seasonalObservedCount(state.scanHistory, todayStr()) !== seasonalDiscoveredCount) {
    const seasonal = SEASONAL_CHALLENGES[getCurrentSeason()];
    changes.claimedSeasonalQuestIds = state.claimedSeasonalQuestIds.filter((id) => {
      const challenge = seasonal.find((item) => item.id === id);
      if (!challenge) return true;
      const progress = getChallengePct(challenge, { ...dailyChallengeSnapshot(state), seasonalDiscoveredCount });
      if (progress >= 1) return true;
      xp = Math.max(0, xp - challenge.xpReward);
      return false;
    });
  }

  return { ...changes, xp };
}

function dailyChallengeSnapshot(state: GameState): ChallengeSnap {
  return {
    todayScanCount: state.todayScanCount,
    todayNewCount: state.todayNewCount,
    todayMaxRarity: state.todayMaxRarity,
    todayDangers: state.todayDangers,
    todayCategories: state.todayCategories,
  };
}

interface GameState {
  discoveredPlantIds: string[];
  scanHistory: ScanRecord[];
  playerName: string;
  xp: number;
  streak: number;
  lastLoginDate: string;
  todayDate: string;
  todayScanCount: number;
  todayNewCount: number;
  todayMaxRarity: number;
  todayDangers: string[];
  todayCategories: string[];
  claimedChallengeIds: string[];
  _hasHydrated: boolean;
  /** Not persisted: set when the saved data could not be read or written. */
  storageProblem: StorageProblem;
  setHasHydrated: (v: boolean) => void;
  hasOnboarded: boolean;
  setHasOnboarded: () => void;
  lastCelebrated: number;
  favoritePlantIds: string[];
  bookmarkedReadingIds: string[];
  lastOpenedReadingId: string | null;
  lastOpenedSectionId: string | null;
  plantNotes: Record<string, string>;
  claimedSeasonalQuestIds: string[];
  seasonalQuestMonth: string;
  themeOverride: 'system' | 'light' | 'dark';
  aiConsentGiven: boolean;
  /** Disclosure version the user agreed to; consent applies only to the current one. */
  aiConsentVersion: number;
  viewedSafetyCardPlantIds: string[];
  hasComparedCandidates: boolean;
  unidentifiedObservations: UnidentifiedObservation[];
  practiceRecords: PracticeRecord[];

  startSession: () => void;
  discoverPlant: (plantId: string) => void;
  addScan: (plantId: string, imageUri?: string) => void;
  recordObservation: (
    plantId: string,
    imageUri?: string,
    traitChecks?: TraitCheck[],
    identificationState?: SavedIdentificationState
  ) => 'saved' | 'duplicate' | 'unknown_plant' | 'full';
  /** Removes one saved observation, its photo, and the XP that saving it earned. */
  deleteScanRecord: (scanId: string) => void;
  setPlayerName: (name: string) => void;
  // Keep the old second argument optional for source compatibility. It is
  // intentionally ignored; reward amounts are owned by challenge data only.
  claimChallenge: (challengeId: string, legacyXpReward?: number) => void;
  claimSeasonalChallenge: (challengeId: string, legacyXpReward?: number) => void;
  setLastCelebrated: (count: number) => void;
  toggleFavorite: (plantId: string) => void;
  toggleReadingBookmark: (readingId: string) => void;
  rememberReading: (readingId: string, sectionId?: string | null) => void;
  setPlantNote: (plantId: string, note: string) => void;
  setThemeOverride: (mode: 'system' | 'light' | 'dark') => void;
  setAiConsentGiven: (given: boolean) => void;
  markSafetyCardViewed: (plantId: string) => void;
  markCandidatesCompared: () => void;
  recordUnidentifiedObservation: (imageUri?: string, note?: string) => 'saved' | 'duplicate' | 'full';
  deleteUnidentifiedObservation: (id: string) => void;
  setScanRevisit: (scanId: string, revisitAt: string | undefined) => void;
  setUnidentifiedRevisit: (observationId: string, revisitAt: string | undefined) => void;
  setScanOrigin: (scanId: string, origin: SourceOrigin) => void;
  addPracticeRecord: (plantId: string, category: string, note: string) => void;
  deletePracticeRecord: (id: string) => void;
  /** Returns false, changing nothing, while the saved data could not be loaded. */
  resetAllData: () => boolean;
  /** Not persisted: rises on each full reset so screens drop what they hold. */
  dataResetCount: number;
  getLevel: () => number;
  getXpForCurrentLevel: () => number;
  getXpToNextLevel: () => number;
}

const INITIAL_USER_DATA = {
  discoveredPlantIds: [] as string[],
  scanHistory: [] as ScanRecord[],
  playerName: 'ハーブマスター',
  xp: 0,
  streak: 0,
  lastLoginDate: '',
  todayDate: '',
  todayScanCount: 0,
  todayNewCount: 0,
  todayMaxRarity: 0,
  todayDangers: [] as string[],
  todayCategories: [] as string[],
  claimedChallengeIds: [] as string[],
  lastCelebrated: 0,
  favoritePlantIds: [] as string[],
  bookmarkedReadingIds: [] as string[],
  lastOpenedReadingId: null as string | null,
  lastOpenedSectionId: null as string | null,
  plantNotes: {} as Record<string, string>,
  claimedSeasonalQuestIds: [] as string[],
  seasonalQuestMonth: '',
  hasOnboarded: false,
  themeOverride: 'system' as const,
  aiConsentGiven: false,
  aiConsentVersion: 0,
  viewedSafetyCardPlantIds: [] as string[],
  hasComparedCandidates: false,
  unidentifiedObservations: [] as UnidentifiedObservation[],
  practiceRecords: [] as PracticeRecord[],
};

export const useGameStore = create<GameState>()(
  persist(
    (set, get) => ({
      ...INITIAL_USER_DATA,
      _hasHydrated: false,
      storageProblem: null,
      dataResetCount: 0,
      setHasHydrated: (v: boolean) => set({ _hasHydrated: v }),

      startSession: () => {
        const { lastLoginDate, streak, todayDate, seasonalQuestMonth } = get();
        const today = todayStr();
        const yesterday = localDateStrOffset(-1);
        const period = seasonPeriodKey(today);

        // A date one day ahead of the clock comes from travelling west or a
        // small clock correction. Wait for the calendar to catch up instead of
        // resetting the streak and handing out today's rewards again.
        const tomorrow = localDateStrOffset(1);
        if (lastLoginDate === tomorrow || todayDate === tomorrow) return;

        const newStreak =
          lastLoginDate === yesterday ? streak + 1 :
          lastLoginDate === today ? streak :
          1;

        const isNewDay = todayDate !== today;
        // Earlier versions stored the current month; any month of this season counts.
        const isNewSeason = !seasonalQuestMonth || seasonPeriodKey(`${seasonalQuestMonth}-01`) !== period;

        set({
          lastLoginDate: today,
          streak: newStreak,
          ...(isNewDay && {
            todayDate: today,
            todayScanCount: 0,
            todayNewCount: 0,
            todayMaxRarity: 0,
            todayDangers: [],
            todayCategories: [],
            claimedChallengeIds: [],
          }),
          ...(isNewSeason && { claimedSeasonalQuestIds: [] }),
          seasonalQuestMonth: period,
        });
      },

      discoverPlant: (plantId: string) => {
        const plant = findKnownPlant(plantId);
        if (!plant) return;

        get().startSession();
        const { discoveredPlantIds } = get();
        const isNew = !discoveredPlantIds.includes(plantId);
        if (!isNew) return;

        const rarity = plant.rarity;
        set((state) => ({
          discoveredPlantIds: [...state.discoveredPlantIds, plantId],
          xp: state.xp + (RARITY_XP[rarity] ?? 100),
          todayNewCount: state.todayNewCount + 1,
          todayMaxRarity: Math.max(state.todayMaxRarity, rarity),
          todayDangers: !state.todayDangers.includes(plant.danger)
            ? [...state.todayDangers, plant.danger]
            : state.todayDangers,
          todayCategories: !state.todayCategories.includes(plant.category)
            ? [...state.todayCategories, plant.category]
            : state.todayCategories,
        }));
      },

      addScan: (plantId: string, imageUri?: string) => {
        if (!findKnownPlant(plantId)) return;
        get().startSession();

        const snapshot = get();
        if (imageUri && isPhotoReferenced(snapshot, imageUri)) return;

        if (snapshot.scanHistory.length >= MAX_OBSERVATIONS) return;
        const record: ScanRecord = {
          id: generateId('scan'),
          plantId,
          scannedAt: new Date().toISOString(),
          imageUri,
          identificationState: 'candidates',
        };
        set((state) => ({
          scanHistory: [record, ...state.scanHistory],
          todayScanCount: state.todayScanCount + 1,
        }));
      },

      recordObservation: (
        plantId: string,
        imageUri?: string,
        traitChecks?: TraitCheck[],
        identificationState: SavedIdentificationState = 'candidates'
      ) => {
        const plant = findKnownPlant(plantId);
        if (!plant) return 'unknown_plant';
        get().startSession();

        const snapshot = get();
        if (imageUri && isPhotoReferenced(snapshot, imageUri)) return 'duplicate';

        if (snapshot.scanHistory.length >= MAX_OBSERVATIONS) return 'full';
        const rarity = plant.rarity;
        const record: ScanRecord = {
          id: generateId('scan'),
          plantId,
          scannedAt: new Date().toISOString(),
          imageUri,
          traitChecks: traitChecks && traitChecks.length > 0 ? traitChecks : undefined,
          identificationState,
        };
        set((state) => {
          const isNew = !state.discoveredPlantIds.includes(plantId);
          const gainedXp = isNew ? (RARITY_XP[rarity] ?? 100) : XP_PER_RESCAN;
          const saved: ScanRecord = {
            ...record,
            xpAwarded: gainedXp,
            firstDiscovery: isNew,
            ...(isNew ? { countedAsNew: true } : {}),
          };
          return {
            discoveredPlantIds: isNew
              ? [...state.discoveredPlantIds, plantId]
              : state.discoveredPlantIds,
            xp: state.xp + gainedXp,
            scanHistory: [saved, ...state.scanHistory],
            todayScanCount: state.todayScanCount + 1,
            todayNewCount: isNew ? state.todayNewCount + 1 : state.todayNewCount,
            todayMaxRarity: Math.max(state.todayMaxRarity, rarity),
            todayDangers: !state.todayDangers.includes(plant.danger)
              ? [...state.todayDangers, plant.danger]
              : state.todayDangers,
            todayCategories: !state.todayCategories.includes(plant.category)
              ? [...state.todayCategories, plant.category]
              : state.todayCategories,
          };
        });
        return 'saved';
      },

      deleteScanRecord: (scanId: string) => {
        get().startSession();
        const target = get().scanHistory.find((record) => record.id === scanId);
        if (!target) return;

        set((state) => withoutRecord(state, target));
        if (target.imageUri && !isPhotoReferenced(get(), target.imageUri)) {
          void deleteObservationPhoto(target.imageUri);
        }
      },

      setHasOnboarded: () => set({ hasOnboarded: true }),
      setPlayerName: (name: string) => set({ playerName: name }),
      setLastCelebrated: (count: number) => set({ lastCelebrated: count }),
      setThemeOverride: (mode) => set({ themeOverride: mode }),
      setAiConsentGiven: (given: boolean) =>
        set({ aiConsentGiven: given, aiConsentVersion: given ? AI_CONSENT_VERSION : 0 }),

      markSafetyCardViewed: (plantId: string) => {
        if (!findKnownPlant(plantId)) return;
        set((state) =>
          state.viewedSafetyCardPlantIds.includes(plantId)
            ? state
            : { viewedSafetyCardPlantIds: [...state.viewedSafetyCardPlantIds, plantId] }
        );
      },

      markCandidatesCompared: () => set({ hasComparedCandidates: true }),

      recordUnidentifiedObservation: (imageUri?: string, note?: string) => {
        // This can be the only action a user performs after midnight. Refresh
        // session boundaries even though unidentified entries do not earn XP or
        // increment daily scan quests.
        get().startSession();
        const snapshot = get();
        if (imageUri && isPhotoReferenced(snapshot, imageUri)) return 'duplicate';

        if (snapshot.unidentifiedObservations.length >= MAX_OBSERVATIONS) return 'full';
        const observation: UnidentifiedObservation = {
          id: generateId('unid'),
          observedAt: new Date().toISOString(),
          imageUri,
          note,
        };
        set((state) => ({
          unidentifiedObservations: [observation, ...state.unidentifiedObservations],
        }));
        return 'saved';
      },

      deleteUnidentifiedObservation: (id: string) => {
        const target = get().unidentifiedObservations.find((o) => o.id === id);
        if (!target) return;

        set((state) => ({
          unidentifiedObservations: state.unidentifiedObservations.filter((o) => o.id !== id),
        }));
        if (target.imageUri && !isPhotoReferenced(get(), target.imageUri)) {
          void deleteObservationPhoto(target.imageUri);
        }
      },

      setScanRevisit: (scanId: string, revisitAt: string | undefined) => {
        set((state) => ({
          scanHistory: state.scanHistory.map((r) => (r.id === scanId ? { ...r, revisitAt } : r)),
        }));
      },

      setUnidentifiedRevisit: (observationId: string, revisitAt: string | undefined) => {
        set((state) => ({
          unidentifiedObservations: state.unidentifiedObservations.map((o) =>
            o.id === observationId ? { ...o, revisitAt } : o
          ),
        }));
      },

      setScanOrigin: (scanId: string, origin: SourceOrigin) => {
        set((state) => ({
          scanHistory: state.scanHistory.map((r) => (r.id === scanId ? { ...r, sourceOrigin: origin } : r)),
        }));
      },

      addPracticeRecord: (plantId: string, category: string, note: string) => {
        if (!findKnownPlant(plantId)) return;
        const record: PracticeRecord = {
          id: generateId('practice'),
          plantId,
          category,
          createdAt: new Date().toISOString(),
          note,
        };
        set((state) => ({ practiceRecords: [record, ...state.practiceRecords].slice(0, 200) }));
      },

      deletePracticeRecord: (id: string) => {
        set((state) => ({ practiceRecords: state.practiceRecords.filter((r) => r.id !== id) }));
      },

      resetAllData: () => {
        // Deleting photos while the records stay unread would break them later.
        if (get().storageProblem === 'load') return false;
        set((state) => ({
          ...INITIAL_USER_DATA,
          dataResetCount: state.dataResetCount + 1,
          // The notice about the set-aside copy no longer applies: it is deleted.
          storageProblem: state.storageProblem === 'recovered' ? null : state.storageProblem,
        }));
        void clearObservationPhotos();
        void persistence.discardBackup(STORAGE_KEY);
        return true;
      },

      toggleFavorite: (plantId: string) => {
        if (!findKnownPlant(plantId)) return;
        set((state) => ({
          favoritePlantIds: state.favoritePlantIds.includes(plantId)
            ? state.favoritePlantIds.filter((id) => id !== plantId)
            : [...state.favoritePlantIds, plantId],
        }));
      },

      toggleReadingBookmark: (readingId: string) => {
        if (!get()._hasHydrated || !getFieldReading(readingId)) return;
        set((state) => ({
          bookmarkedReadingIds: state.bookmarkedReadingIds.includes(readingId)
            ? state.bookmarkedReadingIds.filter((id) => id !== readingId)
            : [...state.bookmarkedReadingIds, readingId],
        }));
      },

      rememberReading: (readingId: string, sectionId = null) => {
        const { _hasHydrated, lastOpenedReadingId, lastOpenedSectionId } = get();
        if (!_hasHydrated || (lastOpenedReadingId === readingId && lastOpenedSectionId === sectionId)) return;
        const article = getFieldReading(readingId);
        if (!article || (sectionId !== null && !findReadingSection(article, sectionId))) return;
        set({ lastOpenedReadingId: readingId, lastOpenedSectionId: sectionId });
      },

      setPlantNote: (plantId: string, note: string) => {
        if (!findKnownPlant(plantId)) return;
        set((state) => ({
          plantNotes: note.trim()
            ? { ...state.plantNotes, [plantId]: note.trim() }
            : Object.fromEntries(
                Object.entries(state.plantNotes).filter(([k]) => k !== plantId)
              ),
        }));
      },

      claimChallenge: (challengeId: string, _legacyXpReward?: number) => {
        get().startSession();
        const snapshot = get();
        const challenge = getDailyChallenges(snapshot.todayDate).find(
          (candidate) => candidate.id === challengeId
        );
        if (!challenge || getChallengePct(challenge, dailyChallengeSnapshot(snapshot)) < 1) return;

        set((state) => {
          if (state.claimedChallengeIds.includes(challengeId)) return state;
          return {
            claimedChallengeIds: [...state.claimedChallengeIds, challengeId],
            xp: state.xp + challenge.xpReward,
          };
        });
      },

      claimSeasonalChallenge: (challengeId: string, _legacyXpReward?: number) => {
        get().startSession();
        const snapshot = get();
        const season = getCurrentSeason();
        const challenge = SEASONAL_CHALLENGES[season].find(
          (candidate) => candidate.id === challengeId
        );
        if (!challenge) return;

        const seasonalDiscoveredCount = seasonalObservedCount(snapshot.scanHistory, todayStr());
        const progress = getChallengePct(challenge, {
          ...dailyChallengeSnapshot(snapshot),
          seasonalDiscoveredCount,
        });
        if (progress < 1) return;

        set((state) => {
          if (state.claimedSeasonalQuestIds.includes(challengeId)) return state;
          return {
            claimedSeasonalQuestIds: [...state.claimedSeasonalQuestIds, challengeId],
            xp: state.xp + challenge.xpReward,
          };
        });
      },

      getLevel: () => Math.floor(get().xp / XP_PER_LEVEL) + 1,
      getXpForCurrentLevel: () => get().xp % XP_PER_LEVEL,
      getXpToNextLevel: () => XP_PER_LEVEL - (get().xp % XP_PER_LEVEL),
    }),
    {
      name: STORAGE_KEY,
      storage: createJSONStorage(() => persistence.storage),
      version: 1,
      // On web the saved state is applied after React has hydrated the static
      // HTML (app/_layout.tsx); loading earlier makes the markup mismatch.
      skipHydration: Platform.OS === 'web',
      migrate: (persisted, _version) => sanitizePersistedGameState(persisted) as GameState,
      // The default Zustand merge trusts every parsed field. Quarantine current-
      // version payloads too (migrate only runs on version mismatches) so a
      // syntactically valid but malformed AsyncStorage value cannot poison state.
      merge: (persisted, current) => ({
        ...current,
        ...sanitizePersistedGameState(persisted),
      }) as GameState,
      partialize: ({ _hasHydrated, setHasHydrated, storageProblem, dataResetCount, ...rest }) => rest,
      onRehydrateStorage: () => (_state, error) => {
        // Static web export runs this module in Node where AsyncStorage's web
        // implementation has no `window`. Its read failure is expected there;
        // do not write hydration state back through AsyncStorage during SSR.
        if (Platform.OS === 'web' && typeof window === 'undefined') return;
        if (error) {
          // The app stays usable, but nothing is written over the unread save.
          console.warn('[store] Failed to rehydrate persisted state:', error);
          useGameStore.setState({ _hasHydrated: true, storageProblem: 'load' });
          return;
        }
        persistence.allowWrites();
        useGameStore.setState({ _hasHydrated: true });
      },
    }
  )
);
