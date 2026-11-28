import type { FieldReading } from './fieldGuide';
import { fieldGuideFoodPhotos as foodPhotos } from './fieldGuideFoodPhotos';
import { foodHygiene, wildPlantSafety } from './fieldGuideReferences';
import { fieldGuideSeasonalPhotos as photos } from './fieldGuideSeasonalPhotos';
import { seasonalPlantSources as sources } from './fieldGuideSeasonalPlants';

export const FIELD_GUIDE_PHOTO_STORIES: readonly FieldReading[] = [
  {
    id: 'yuzu-miso-daikon',
    kind: 'recipe',
    title: 'ユズ味噌のふろふき大根',
    summary: '柔らかく煮た大根に、香りのよいユズ味噌をのせる温かい一皿。',
    searchTerms: ['柚子', 'ゆず', '風呂吹き', '大根', '柚子味噌', 'みそ', '冬の料理'],
    relatedIds: ['yuzu', 'yuzu-daikon', 'winter-solstice-yuzu'],
    photo: foodPhotos.furofukiDaikon,
    note: '食用として販売されている大根と、皮も料理に使えるユズを使います。大根とユズは流水でよく洗いましょう。',
    yield: '2人分',
    ingredients: [
      '大根 300g',
      '昆布だし 450mL程度',
      '味噌 大さじ1と1/2',
      '砂糖 小さじ2',
      'だし 大さじ1（味噌用）',
      'ユズの果汁 小さじ1',
      'ユズの黄色い皮 少々',
    ],
    steps: [
      '大根を3cmほどの厚さの輪切りにして皮をむきます。鍋に並べて昆布だしをそそぎ、大根が浸るまで量を調整します。',
      '火にかけ、煮立ったら弱火でふたをして煮ます。厚さに合わせて30分ほどを目安にし、中心まで竹串がすっと通るまで火を通します。',
      '別の小鍋に味噌、砂糖、味噌用のだしを入れ、弱火で混ぜてなめらかにします。火を止めてユズの果汁と刻んだ皮を混ぜ、大根にのせます。',
    ],
    tip: '味噌は水分が減ると焦げやすくなるので、鍋底を混ぜながら短時間で仕上げます。',
    sources: [
      { label: '農林水産省 ｜ 京都府のふろふき大根', url: 'https://www.maff.go.jp/j/keikaku/syokubunka/k_ryouri/search_menu/menu/furofukidaikon_kyoto.html' },
      { label: '農林水産省 ｜ 岡山県の柚子味噌', url: 'https://www.maff.go.jp/j/keikaku/syokubunka/k_ryouri/search_menu/menu/41_28_okayama.html' },
      foodHygiene,
    ],
  },
  {
    id: 'rice-field-vetch',
    kind: 'culture',
    title: '田んぼを彩るレンゲソウと緑肥',
    summary: '春に広がる花のじゅうたん。稲作とレンゲソウがつながる理由。',
    searchTerms: ['レンゲ', '蓮華草', 'ゲンゲ', '緑肥', '稲作', '田んぼ', '根粒菌', '春'],
    relatedIds: ['milk-vetch', 'clover-name', 'read-the-habitat'],
    photo: photos.milkVetchField,
    note: '田や畑、あぜには立ち入らず、通行できる道から眺めましょう。',
    sections: [
      {
        title: '地面を覆うように花が咲く',
        paragraphs: ['田んぼでレンゲソウが一面に咲く景色は、稲を育てる前の季節に見られることがあります。遠くから見ると色の帯が広がり、一株に寄って見ると、小花が外向きに並んで一つのまとまりをつくっています。'],
        photo: photos.milkVetch,
      },
      {
        title: '稲作で利用される緑肥',
        paragraphs: ['レンゲソウは、育った植物を土にすき込む「緑肥」に使われてきました。マメ科の根に共生する根粒菌が空気中の窒素を植物の使える形に変え、すき込んだ植物が分解されると、その窒素が後に植える稲の養分になります。'],
      },
      {
        title: '花の風景に農作業の季節が見える',
        paragraphs: ['同じ場所でも、春の花の時期と稲が伸びるころでは景色が変わります。道から眺められる範囲で写真と日付を残すと、野草の記録と一緒に田んぼの一年を追えます。'],
      },
    ],
    sources: [sources.greenManure, sources.milkVetch],
  },
  {
    id: 'chives-and-daffodils',
    kind: 'tip',
    title: 'ニラとスイセンを写真で見比べる',
    summary: '細長い葉が似て見える二つの植物。栽培展示の写真と、取り違えの事例から学ぶ。',
    searchTerms: ['ニラ', '水仙', 'ニホンズイセン', 'スイセン', '誤食', '食中毒', '似た葉'],
    relatedIds: ['japanese-daffodil', 'garlic-chives', 'wild-lookalikes', 'spider-lily'],
    photo: photos.chivesLeaves,
    note: '写真やにおいを頼りに食べられるかを判断せず、名前が確かめられない株は採らず、食べず、人にも渡さないでください。',
    sections: [
      {
        title: '細長い葉は両方に見られる',
        paragraphs: ['上の写真はニラです。スイセンでも、地面の近くから細長い葉が伸びます。食中毒事例には、家庭の庭などでスイセンをニラと間違えて食べたケースがあります。'],
        photo: photos.daffodil,
      },
      {
        title: '名前が分かる株で花も観察する',
        paragraphs: ['スイセンの写真には白と黄色の花が写っています。ニラの白い小花はそれぞれの柄の先にまとまって咲きます。植物園などの展示では、名札と全体、葉、花をそれぞれ撮ると比較できます。'],
        photo: photos.chivesFlower,
      },
      {
        title: '葉しか見えなければ記録に残す',
        paragraphs: ['名前が分からない場面では「細長い葉。花は見えない」と記録して、候補は保留にしましょう。料理には食用として販売され、名前が表示されたニラを使いましょう。'],
      },
    ],
    sources: [sources.daffodil, sources.chives, wildPlantSafety],
  },
  {
    id: 'ginger-yudofu',
    kind: 'recipe',
    title: 'ショウガとねぎで食べる湯豆腐',
    summary: '昆布だしで豆腐を温め、すりおろしたショウガとねぎを添える。',
    searchTerms: ['しょうが', '生姜', 'ゆどうふ', '昆布', '薬味', 'ねぎ', '温かい豆腐'],
    relatedIds: ['myoga-tofu', 'myoga'],
    photo: foodPhotos.yudofu,
    note: '食用として販売されている豆腐、昆布、ショウガ、ねぎを使います。薬味は切る前に洗い、食べる直前に用意しましょう。',
    yield: '2人分',
    ingredients: ['絹ごし豆腐 300g', '水 600mL', 'だし昆布 5g', 'ショウガ 5g', '小ねぎ 1本', 'しょうゆ 大さじ1'],
    steps: [
      '鍋に水と昆布を入れて20分ほど置きます。豆腐を食べやすい大きさに切り、ショウガはすりおろし、小ねぎは小口切りにします。',
      '鍋を弱めの中火で温め、煮立つ手前で昆布を取り出します。豆腐を入れ、弱火で中まで温めます。',
      '器に豆腐を取り分け、ショウガと小ねぎをのせます。しょうゆを好みの量かけ、温かいうちに食べます。',
    ],
    tip: '豆腐を入れたら、表面が軽くゆれる程度に火を弱めると形を保ちやすくなります。',
    sources: [
      { label: 'キッコーマン ホームクッキング ｜ 湯豆腐', url: 'https://www.kikkoman.co.jp/homecook/search/recipe/00000639/' },
      foodHygiene,
    ],
  },
  {
    id: 'nandina-ornaments',
    kind: 'culture',
    title: '冬の飾りに親しまれるナンテン',
    summary: '枝先に残る赤い実。「難を転じる」という言葉と結びついた縁起の話。',
    searchTerms: ['南天', 'なんてん', '難転', '正月飾り', '縁起物', '赤い実', '冬の暮らし'],
    relatedIds: ['nandina', 'winter-solstice-yuzu', 'camellia'],
    photo: photos.nandinaFruit,
    note: '実や葉は口に入れず、植栽の枝はそのまま残して観察しましょう。',
    sections: [
      {
        title: '名前に託された願い',
        paragraphs: ['「ナンテン」の音を「難を転じる」に重ね、災いをよける願いをこめて庭に植えたり、縁起物として親しんだりしてきました。赤い実がよく目立つ冬には、正月の飾りでも見かけます。'],
      },
      {
        title: '枝先に実が集まる',
        paragraphs: ['枝先を拡大すると、細く分かれた柄に丸い実がそれぞれついています。葉の色が残る時期は、先のとがった小葉と赤い実が一緒に見えます。庭園では木全体と枝先の両方を眺めてみましょう。'],
      },
      {
        title: '飾りと植栽で見え方が変わる',
        paragraphs: ['飾りでは実の房が目に入りやすく、庭の木では葉や枝が広がる様子まで見られます。身近な展示で見かけたら、どの部分が使われているかを植物の記事の写真で確かめてみましょう。'],
      },
    ],
    sources: [
      sources.nandina,
      { label: '横浜市緑の協会 馬場花木園 ｜ ナンテン', url: 'https://www.hama-midorinokyokai.or.jp/park/babakabokuen/details/post-1095.php' },
    ],
  },
  {
    id: 'look-at-spikes',
    kind: 'tip',
    title: '穂の輪郭と、つぶの並びを残す',
    summary: 'エノコログサとイヌタデの写真で、道ばたの細長い穂を見比べる。',
    searchTerms: ['穂', '花穂', 'イネ科', 'ねこじゃらし', '赤まんま', 'エノコログサ', 'イヌタデ'],
    relatedIds: ['green-foxtail', 'bristly-knotweed', 'observation-photos'],
    photo: photos.knotweed,
    note: '園路や通行できる道から眺め、草を折らずに撮りましょう。',
    sections: [
      {
        title: 'イヌタデは赤い小花が並ぶ',
        paragraphs: ['一枚目の写真では、イヌタデの細長い穂に赤い粒が密に並んでいます。どの粒が開いているか、穂が茎の先から何本か分かれるかを見てみましょう。'],
        photo: photos.knotweedHabitat,
      },
      {
        title: 'エノコログサは穂の外へ毛が伸びる',
        paragraphs: ['エノコログサの穂は、毛のような剛毛が外へ伸びて輪郭をつくります。穂を横から写すと、中央に密な部分と、そこから突き出す毛を見比べられます。'],
        photo: photos.foxtail,
      },
      {
        title: '同じ距離と向きを意識する',
        paragraphs: ['穂を重ねて比べたいときは、横から写した写真を並べます。花の高さ、穂の長さ、粒や毛の有無を一言ずつ残せば、季節が違う写真も見返しやすくなります。'],
      },
    ],
    sources: [sources.knotweed, sources.foxtail],
  },
];
