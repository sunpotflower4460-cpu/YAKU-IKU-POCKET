export const OBSERVATION_ENVIRONMENTS = [
  {
    id: 'grass',
    label: '草地',
    icon: 'sunny-outline',
    description: '日がよく当たる開けた場所。園路から、草の高さや花のつき方を見比べてみましょう。',
    exampleReadingId: 'susuki',
  },
  {
    id: 'woodland',
    label: '林と林の縁',
    icon: 'leaf-outline',
    description: '林の縁は日なたと木陰が切り替わる場所。光が当たる場所と木の下で、葉の形や草の高さを見比べてみましょう。',
    exampleReadingId: 'dokudami',
  },
  {
    id: 'wetland',
    label: '湿地・水辺',
    icon: 'water-outline',
    description: '池のほとりや湿った地面。水に近いところと少し離れたところを、園路や木道の上から見比べてみましょう。',
    exampleReadingId: 'yoshi',
  },
  {
    id: 'display',
    label: '栽培・展示',
    icon: 'flower-outline',
    description: '植物園の見本園や展示区。名札で名前を読み、どんな環境を再現しているかにも注目してみましょう。',
    exampleReadingId: 'shiso',
  },
] as const;

// Marker positions are visual anchors on the bundled map for entire regions.
export const OBSERVATION_REGIONS = [
  { id: 'hokkaido', label: '北海道', left: '85%', top: '15%' },
  { id: 'tohoku', label: '東北', left: '77%', top: '34%' },
  { id: 'kanto', label: '関東', left: '74%', top: '55%' },
  { id: 'chubu', label: '中部', left: '58%', top: '46%' },
  { id: 'kinki', label: '近畿', left: '52%', top: '64%' },
  { id: 'chugoku-shikoku', label: '中国・四国', left: '36%', top: '57%' },
  { id: 'kyushu-okinawa', label: '九州・沖縄', left: '21%', top: '76%' },
] as const;

export type ObservationRegion = (typeof OBSERVATION_REGIONS)[number]['id'];
export type ObservationEnvironment = (typeof OBSERVATION_ENVIRONMENTS)[number]['id'];

type ObservationPlace = {
  name: string;
  city: string;
  region: ObservationRegion;
  environments: ObservationEnvironment[];
  description: string;
  url: `https://${string}`;
};

export const OBSERVATION_PLACES: readonly ObservationPlace[] = [
  {
    name: '北海道大学植物園',
    city: '北海道札幌市',
    region: 'hokkaido',
    environments: ['woodland', 'display'],
    description: '札幌のかつての姿を伝える自然林や、北海道の身近な草本を集めた展示があります。',
    url: 'https://www.hokudai.ac.jp/fsc/bg/g_plants.html',
  },
  {
    name: '仙台市野草園',
    city: '宮城県仙台市',
    region: 'tohoku',
    environments: ['display'],
    description: '東北の植物を高山や海岸などの環境別に植栽展示。区画を歩きながら、育つ環境の違いを見比べられます。',
    url: 'https://sendai-green-association.jp/green/yasouen/',
  },
  {
    name: '国営みちのく杜の湖畔公園',
    city: '宮城県川崎町',
    region: 'tohoku',
    environments: ['grass', 'display'],
    description: '北地区には開けた草地があり、環境を再現して野の花を育てる自然共生園もあります。',
    url: 'https://michinoku-park.info/north-area/',
  },
  {
    name: '国立科学博物館 附属自然教育園',
    city: '東京都港区',
    region: 'kanto',
    environments: ['grass', 'woodland', 'wetland'],
    description: '都心に広葉樹林が残る観察施設。草地や池、小川もあり、歩きながら環境の変化に目を向けられます。',
    url: 'https://www.kahaku.go.jp/kenkyu/shisetsu/huzoku.html',
  },
  {
    name: '東山動植物園 植物園',
    city: '愛知県名古屋市',
    region: 'chubu',
    environments: ['wetland', 'display'],
    description: '合掌造りの家の近くに湿地園と奥池があります。園内には植物をテーマ別に展示する区画もあります。',
    url: 'https://www.higashiyama.city.nagoya.jp/05_plant/feature/index.html',
  },
  {
    name: '京都府立植物園',
    city: '京都府京都市',
    region: 'kinki',
    environments: ['woodland', 'wetland', 'display'],
    description: '「日本の森 植物生態園」では、木の下や池のそばなど、異なる環境に育つ植物を見られます。',
    url: 'https://www.pref.kyoto.jp/plant/11900021.html',
  },
  {
    name: '高知県立牧野植物園',
    city: '高知県高知市',
    region: 'chugoku-shikoku',
    environments: ['display'],
    description: '「土佐の植物生態園」は山地、低山、海岸といった高知の環境を再現した展示です。',
    url: 'https://www.makino.or.jp/spot/detail.php?id=6',
  },
  {
    name: '国営讃岐まんのう公園',
    city: '香川県まんのう町',
    region: 'chugoku-shikoku',
    environments: ['woodland', 'wetland'],
    description: '自然生態園では、ため池を囲む里山の風景と、かつての田を保全した湿地を見られます。',
    url: 'https://sanukimannopark.jp/facility/seitaien',
  },
  {
    name: '福岡市植物園',
    city: '福岡県福岡市',
    region: 'kyushu-okinawa',
    environments: ['display'],
    description: '見本園では日当たりを好む山野草などを栽培展示しています。',
    url: 'https://botanical-garden.city.fukuoka.lg.jp/gardenguids/39',
  },
  {
    name: '海洋博公園 熱帯・亜熱帯都市緑化植物園',
    city: '沖縄県本部町',
    region: 'kyushu-okinawa',
    environments: ['display'],
    description: '亜熱帯地域の緑化に使われる植物を集めた見本区。植物の特性に合わせた植え方を観察できます。',
    url: 'https://oki-park.jp/kaiyohaku/inst/47',
  },
];
