import type { Plant } from '../types';
import { normalizeForSearch } from '../utils/kana';
import { FIELD_READINGS, getFieldReading, type FieldReading, type GuidePhoto, type GuideSource } from './fieldGuide';
import { getCanonicalTaxonIdForPlant, getCurrentCatalogTaxon } from './globalPlantBrain/taxonSeedRegistry';
import { PLANT_FIELD_NOTES, type PlantFieldNotes } from './plantFieldNotes';
import { PLANT_FIELD_PHOTOS } from './plantFieldPhotos';
import { PLANT_BOOK_READING_IDS, PLANT_FIELD_REFERENCES } from './plantFieldReferences';
import { PLANTS } from './plants';

export type PlantFieldProfile = {
  plant: Plant;
  notes: PlantFieldNotes;
  photo?: GuidePhoto;
  reading?: FieldReading;
  reference?: GuideSource;
};

function plantReference(plant: Plant, reading?: FieldReading): GuideSource | undefined {
  const source = PLANT_FIELD_REFERENCES[plant.id] ?? reading?.sources[0];
  if (source) return source;

  const taxon = getCurrentCatalogTaxon(getCanonicalTaxonIdForPlant(plant.id));
  const wfoId = taxon?.externalIds.wfo;
  if (wfoId) {
    return { label: 'World Flora Online ｜ 学名と分類', url: `https://www.worldfloraonline.org/taxon/${wfoId}` };
  }
  const colId = taxon?.externalIds.col;
  if (colId && taxon?.resolutionStatus !== 'conflicted') {
    return { label: 'Catalogue of Life ｜ 学名と分類', url: `https://www.catalogueoflife.org/data/taxon/${colId}` };
  }
}

const profiles = new Map<string, PlantFieldProfile>();
for (const plant of PLANTS) {
  const notes = PLANT_FIELD_NOTES[plant.id];
  if (!notes) continue;
  const reading = getFieldReading(PLANT_BOOK_READING_IDS[plant.id]);
  // A single species has two catalog cards for the green and fertile shoots.
  const shoots = plant.id === 'p005' && reading?.kind === 'plant'
    ? reading.sections.find(({ photo }) => photo)?.photo
    : undefined;
  profiles.set(plant.id, {
    plant,
    notes,
    photo: PLANT_FIELD_PHOTOS[plant.id] ?? shoots ?? reading?.photo,
    reading,
    reference: plantReference(plant, reading),
  });
}

export function getPlantFieldProfile(id: string): PlantFieldProfile | undefined {
  return profiles.get(id);
}

type PlantIndexEntry = {
  id: string;
  kind: 'profile' | 'reading';
  name: string;
  scientificName: string;
  photo?: GuidePhoto;
  searchNames: readonly string[];
};

const plantAliases: Readonly<Partial<Record<string, string[]>>> = {
  p001: ['セイヨウタンポポ'],
  p002: ['蓬', 'モチグサ'],
  p003: ['十薬'],
  p005: ['杉菜', '栄養茎'],
  p008: ['芹'],
  p009: ['土筆', '胞子茎'],
  p011: ['蕗', 'フキノトウ'],
  p016: ['薺', 'ぺんぺん草'],
  p017: ['コハコベ', '繁縷'],
  p018: ['大葉', '青じそ', '赤じそ'],
  p023: ['仏の座', '三階草'],
  p029: ['ヤハズエンドウ'],
  p031: ['ミコシグサ'],
  p038: ['水仙', 'ニホンズイセン'],
  p045: ['コゴミ'],
  p046: ['ミズ'],
  p047: ['垣通し'],
  p051: ['テンナンショウ'],
  p054: ['半夏'],
  p064: ['ゲンゲ', '紫雲英'],
  p068: ['ほとけのざ', '七草'],
  p077: ['カワラナデシコ'],
  h001: ['イングリッシュラベンダー', '真正ラベンダー'],
  h003: ['コモンタイム'],
  h004: ['スイートバジル'],
  h005: ['ペパーミント', 'セイヨウハッカ'],
  h006: ['ジャーマンカモミール', 'カミツレ'],
  h007: ['コモンセージ'],
  h011: ['パクチー', '香菜'],
  h012: ['ウコン', '鬱金'],
  h014: ['グリーンカルダモン', '小荳蔻'],
  h015: ['丁子', 'チョウジ'],
  h016: ['八角', 'ダイウイキョウ'],
  h018: ['バニラビーンズ'],
  h020: ['イタリアンパセリ'],
  h021: ['セルフィーユ'],
  h022: ['エストラゴン'],
  h025: ['セイヨウニワトコ'],
  h028: ['スイートマジョラム'],
  h029: ['シブレット'],
  h033: ['メリッサ'],
  h034: ['ニクズク', 'メース'],
  h044: ['木の芽', '実山椒'],
  h050: ['ピメント'],
  h052: ['キンセンカ'],
  h055: ['セイヨウネズ', 'ジュニパー'],
  h062: ['クルマバソウ'],
  h063: ['オランダガラシ'],
  h065: ['西洋わさび'],
  h066: ['ヤナギタデ'],
  h069: ['チョウマメ', '蝶豆'],
  h070: ['ローゼル'],
  h071: ['忍冬', '金銀花'],
};

const catalogSpecies = new Set(PLANTS.map(({ nameLatin }) => nameLatin.toLowerCase()));
const catalogReadings = new Set(Object.values(PLANT_BOOK_READING_IDS));
const entries: PlantIndexEntry[] = [
  ...[...profiles.values()].map(({ plant, photo }): PlantIndexEntry => {
    const taxon = getCurrentCatalogTaxon(getCanonicalTaxonIdForPlant(plant.id));
    return {
      id: plant.id,
      kind: 'profile',
      name: plant.name,
      scientificName: plant.nameLatin,
      photo,
      searchNames: [plant.name, plant.nameLatin, plant.nameEn, taxon?.preferredScientificName ?? '', ...(plantAliases[plant.id] ?? [])],
    };
  }),
  ...FIELD_READINGS.flatMap((reading): PlantIndexEntry[] => {
    if (reading.kind !== 'plant' || catalogReadings.has(reading.id) || catalogSpecies.has(reading.scientificName.toLowerCase())) return [];
    return [{
      id: reading.id,
      kind: 'reading',
      name: reading.title,
      scientificName: reading.scientificName,
      photo: reading.photo,
      searchNames: [reading.title, reading.scientificName, ...(reading.searchTerms ?? [])],
    }];
  }),
].sort((a, b) => a.name.localeCompare(b.name, 'ja'));

function normalizeIndexText(text: string): string {
  return normalizeForSearch(text.normalize('NFKC')).trim();
}

const index = entries.map((entry) => ({ entry, keys: entry.searchNames.map(normalizeIndexText) }));

export function findPlantsInFieldBook(query: string): readonly PlantIndexEntry[] {
  const text = normalizeIndexText(query);
  if (!text) return entries;
  const words = text.split(/\s+/);
  const exact: PlantIndexEntry[] = [];
  const partial: PlantIndexEntry[] = [];
  for (const { entry, keys } of index) {
    if (keys.includes(text)) exact.push(entry);
    else if (words.every((word) => keys.some((key) => key.includes(word)))) partial.push(entry);
  }
  return [...exact, ...partial];
}
