import type { FieldReading, GuideSource } from './fieldGuide';
import { fieldGuideExpansionPhotos as photos } from './fieldGuideExpansionPhotos';
import { fieldGuideHerbPhotos } from './fieldGuideHerbPhotos';
import { fieldGuidePlantPhotos } from './fieldGuidePlantPhotos';
import { wildPlantNote } from './fieldGuideReferences';

const observationPhotos: GuideSource = {
  label: 'Pl@ntNet ｜ 植物の観察写真を撮るときの手引き',
  url: 'https://docs.plantnet.org/en/cookbook/making-a-good-observation/',
};

export const FIELD_GUIDE_OBSERVATION_STUDIES: readonly FieldReading[] = [
  {
    id: 'plant-labels-in-gardens',
    kind: 'tip',
    title: '薬草園では、名札を最後にもう一枚',
    summary: '花の写真と植物園のラベルを一緒に残す。園で調べた和名と学名を、家でもたどれるように。',
    opening: ['撮った花を家で開き直して、名前が思い出せなくなることがあります。薬草園なら、園路から株と名札の位置を見て、二枚を続けて残しておけます。'],
    searchTerms: ['植物園', '薬草園', '名札', 'ラベル', '栽培展示', '学名', '和名'],
    relatedIds: ['japanese-angelica', 'mishima-saiko', 'field-journal'],
    photo: photos.bellflower,
    note: '園内の案内と撮影ルールに従い、園路から見える範囲で撮影してください。',
    sections: [
      { title: '株と名札の位置を撮る', paragraphs: ['似た株が隣り合う展示では、どの株の札かが分かる引きの写真を先に。角度を変える場合も園路にとどまります。札の文字は、読める距離から別の一枚を撮るか、その場で書き留めます。'] },
      { title: '和名の下にある名前を控える', paragraphs: ['学名が二語で載っていたら、二語とも写します。帰って資料を検索するとき、和名と学名を並べると似た名前の別種を調べてしまうことが減ります。薬草園では、生薬名や利用部位が書き添えられていることもあります。'] },
    ],
    sources: [
      { label: '熊本大学薬学部薬用植物園 ｜ 和名と学名から引く薬草データベース', url: 'https://www.pharm.kumamoto-u.ac.jp/yakusodb/' },
      observationPhotos,
    ],
  },
  {
    id: 'plant-leaf-arrangement',
    kind: 'tip',
    title: '茎の二つの節で、葉のつき方を見る',
    summary: '対生と互生の写真を見比べる。葉の形に目が行くと見落としやすい、茎と葉のつなぎ目。',
    opening: ['正面からだと葉がきれいに広がって、茎が隠れることがあります。横に少し回った写真をもう一枚開くと、どこから葉が出るかが分かります。'],
    searchTerms: ['対生', '互生', '輪生', '葉序', '葉のつき方', '節', '葉柄', '観察'],
    relatedIds: ['tulsi', 'brahmi-bacopa', 'neem', 'three-leaflets'],
    photo: fieldGuideHerbPhotos.tulsiPlant,
    comparison: {
      title: 'トゥルシーとゲッケイジュの葉の位置',
      introduction: '茎を中心にして、葉が出る高さを左右で見比べます。',
      photos: [
        { label: '向かい合う葉', detail: 'トゥルシーでは、同じ節から葉が対になって出ます。', photo: fieldGuideHerbPhotos.tulsiPlant },
        { label: '高さをずらしてつく葉', detail: 'ゲッケイジュの葉は茎の節に一枚ずつつき、互い違いに見えます。', photo: photos.bayLaurel },
      ],
    },
    note: wildPlantNote,
    sections: [
      { title: '一つの高さで、左右を確認する', paragraphs: ['同じ節から二枚の葉が向かい合うつき方を対生と呼びます。トゥルシーの写真で、葉が出る位置を茎の上・下の二か所で探します。上から撮った写真で葉が重なっているなら、横から撮った写真に切り替えます。'] },
      { title: '小葉の並びと、茎につく葉を分ける', paragraphs: ['ニームのように、一枚の葉が複数の小葉に分かれる植物もあります。小葉が並んだ細い軸を、株の主な茎と取り違えないよう、葉柄のつけ根まで写します。見えない場所は写し直すために茎を折らず、別の角度から探します。'] },
    ],
    sources: [
      { label: 'キュー王立植物園 ｜ トゥルシーの葉と茎', url: 'https://powo.science.kew.org/taxon/453130-1/general-information' },
      { label: 'ノースカロライナ州立大学 ｜ ゲッケイジュの葉のつき方', url: 'https://plants.ces.ncsu.edu/plants/laurus-nobilis/' },
      observationPhotos,
    ],
  },
  {
    id: 'leaf-veins-in-light',
    kind: 'tip',
    title: '葉の筋は、光の当たり方を変えて見る',
    summary: '色の写真と葉脈の写真を分ける。園路から撮る角度を少し変え、太い筋が分かれるところを探す。',
    opening: ['緑が濃く写った一枚では、葉の筋がほとんど見えないことがあります。別の角度から眺めると、葉が光を受ける面が変わり、中央や枝分かれの形が浮かぶことがあります。'],
    searchTerms: ['葉脈', '光', '撮影', '葉の裏', 'ピント', '角度', '写真'],
    relatedIds: ['plant-leaf-arrangement', 'gotu-kola', 'bay-laurel', 'observation-photos'],
    photo: fieldGuidePlantPhotos.woodSorrelLeaf,
    note: '葉を折ったり裏返したりせず、足元の安全を確かめたうえで見える角度から撮ってください。',
    sections: [
      { title: '向きが変わると見える線も変わる', paragraphs: ['斜めから光が当たるところでは、表面の凹凸が見えやすくなることがあります。画面で見ながら角度をわずかに変え、明るすぎる部分を減らしてみます。葉先まで通る太い線と、そこから分かれる線の両方が入ると読みやすい一枚になります。'] },
      { title: '葉の一部に寄ったら、全体も残す', paragraphs: ['葉脈に寄った写真のほかに、葉の縁と柄まで見える写真を残します。葉の形を見ているときと、葉脈を見ているときで写真を分けると、あとから見返すとき無理に一枚から読み取らずに済みます。'] },
    ],
    sources: [observationPhotos],
  },
  {
    id: 'field-seed-displays',
    kind: 'tip',
    title: '実と種子の標本は、名前と姿を並べる',
    summary: '果実の外側と中の種。断面写真や標本の資料を開くとき、図版が示す部位から読む。',
    opening: ['ビワの断面には果肉と種が一緒に写ります。別の図版で乾燥した粒だけが並ぶと、それが果実まるごとなのか、中身だけなのか、すぐには分かりません。'],
    searchTerms: ['標本', '実', '種子', '果実', '断面', 'さや', '果皮', '生薬'],
    relatedIds: ['loquat-parts', 'wolfberry-fruit', 'adlay-grain', 'cassia-seed'],
    photo: photos.loquat,
    note: '実や種を観察のために採ったり、味見したりしないでください。園や博物館の断面展示・資料で確認できます。',
    sections: [
      { title: '外と中が同時に見える資料を探す', paragraphs: ['果実と種子を一緒に写した断面写真は、先に見ると役に立ちます。外の形を覚えてから乾燥標本や種子だけの図版を開くと、何が残った写真かを考えやすくなります。'] },
      { title: '「何を写した写真か」を一緒に記録', paragraphs: ['展示の写真をメモするなら、「完熟した実」「さやの中の種子」「乾燥標本」などの見出しも控えます。撮った写真だけで似た粒を区別しようとせず、元のラベルや資料までたどれる形で残します。'] },
    ],
    sources: [
      { label: '農林水産省 ｜ 写真で見るビワの果実と種子', url: 'https://www.maff.go.jp/j/syouan/seisaku/foodpoisoning/naturaltoxin/loquat_kernels.html' },
      observationPhotos,
    ],
  },
];
