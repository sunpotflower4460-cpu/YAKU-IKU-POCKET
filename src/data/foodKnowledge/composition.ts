/**
 * 食品成分表の補足（N1）。
 *
 * 食品番号は成分表の行の番号であり、植物の分類IDではない。部位（葉柄・花序）と
 * 加工状態（生・ゆで）の違う行を取り違えないよう、行ごとに保つ。
 * 今回は食品名・廃棄率・備考・試料のゆで方（成分表の条件）までを掲載し、
 * 成分値そのものは原資料の該当セルを再確認した範囲を超えないため載せない。
 */

export interface FoodCompositionEdition {
  title: string;
  publisher: string;
  /** 成分表の版。数値の比較は同じ版の中で行う。 */
  version: string;
  url: string;
  readScope: string;
}

export interface FoodCompositionRow {
  foodNumber: string;
  officialName: string;
  part: '葉柄' | '花序';
  state: '生' | 'ゆで';
  /** 数値の基準。成分表は可食部100g当たり。 */
  basis: string;
  refusePercent: number;
  notes: string[];
  /** 成分表の試料のゆで方。家庭の安全な処理手順ではない。 */
  sampleMethod?: string;
  cell: string;
}

export interface FoodCompositionGroup {
  plantId: string;
  title: string;
  edition: FoodCompositionEdition;
  /** 表示に必ず添える限定。 */
  scopeNote: string;
  rows: FoodCompositionRow[];
}

const EDITION: FoodCompositionEdition = {
  title: '日本食品標準成分表（八訂）増補2023年',
  publisher: '文部科学省',
  version: '増補2023年（2026-03-27付の本表・正誤表の確認を含む）',
  url: 'https://www.mext.go.jp/a_menu/syokuhinseibun/mext_00001.html',
  readScope: '第2章 6野菜類の対象4行の食品番号・食品名・廃棄率・備考と、第1章 表12の調理方法を読んだ。',
};

export const FOOD_COMPOSITION: FoodCompositionGroup[] = [
  {
    plantId: 'p011',
    title: 'フキ（葉柄）とフキノトウ（花序）',
    edition: EDITION,
    scopeNote:
      '食品成分表に載る食品の記録です。部位と「生」「ゆで」の状態ごとに別の行で、写真の植物の成分や、生で食べてよいことを示すものではありません。成分値は未掲載です。',
    rows: [
      {
        foodNumber: '06256', officialName: '（ふき類）ふき 葉柄 生', part: '葉柄', state: '生',
        basis: '可食部100g当たり', refusePercent: 40,
        notes: ['廃棄部位: 葉、表皮、葉柄基部'], cell: '6野菜類 B328',
      },
      {
        foodNumber: '06257', officialName: '（ふき類）ふき 葉柄 ゆで', part: '葉柄', state: 'ゆで',
        basis: '可食部100g当たり', refusePercent: 10,
        notes: ['葉と葉柄基部を除いたものをゆで、水冷して水切りした試料', '廃棄部位: 表皮'],
        sampleMethod: '成分表の試料の調理: ゆで→湯切り→水さらし→水切り（長さ約20cm、水は食品の5倍の質量）。重量変化率98%。',
        cell: '6野菜類 B329',
      },
      {
        foodNumber: '06258', officialName: '（ふき類）ふきのとう 花序 生', part: '花序', state: '生',
        basis: '可食部100g当たり', refusePercent: 2,
        notes: ['廃棄部位: 花茎'], cell: '6野菜類 B330',
      },
      {
        foodNumber: '06259', officialName: '（ふき類）ふきのとう 花序 ゆで', part: '花序', state: 'ゆで',
        basis: '可食部100g当たり', refusePercent: 0,
        notes: ['花茎を除いたものをゆでた試料'],
        sampleMethod: '成分表の試料の調理: ゆで→湯切り（そのまま、水は食品の5倍の質量）。重量変化率140%。',
        cell: '6野菜類 B331',
      },
    ],
  },
];

export function getFoodCompositionForPlant(plantId: string): FoodCompositionGroup | undefined {
  return FOOD_COMPOSITION.find((group) => group.plantId === plantId);
}

/** 部位を指定して行を選ぶ。葉柄と花序、生とゆでを混ぜない。 */
export function selectCompositionRows(group: FoodCompositionGroup, part?: FoodCompositionRow['part']): FoodCompositionRow[] {
  return part ? group.rows.filter((row) => row.part === part) : group.rows;
}

export function compositionRowLabel(row: FoodCompositionRow): string {
  return `食品番号${row.foodNumber}、${row.officialName}。${row.part}の${row.state}。${row.basis}、廃棄率${row.refusePercent}%。`;
}
