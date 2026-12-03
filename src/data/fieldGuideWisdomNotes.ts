import type { GuideSource } from './fieldGuide';
import { foodHygiene, spiceParts } from './fieldGuideReferences';

export const WISDOM_BASIS_LABELS = {
  tradition: '受け継がれてきた工夫',
  practice: '身近な道具と食材で',
} as const;

export type GuideWisdomNote = {
  basis: keyof typeof WISDOM_BASIS_LABELS;
  heading: string;
  paragraphs: readonly [string, ...string[]];
  tryToday?: string;
  sources: readonly [GuideSource, ...GuideSource[]];
};

export const ayurvedaDay: GuideSource = {
  label: 'インド・アーユルヴェーダ科学研究評議会 ｜ 一日の習慣',
  url: 'https://ccras.nic.in/dincharya-daily-regimen/',
};
export const ayurvedaSeasons: GuideSource = {
  label: 'インド・アーユルヴェーダ科学研究評議会 ｜ 季節の過ごし方（PDF）',
  url: 'https://ccras.nic.in/wp-content/uploads/2024/06/RITU-CHARYA-Title-Changed.pdf',
};
export const ayurvedaTastes: GuideSource = {
  label: 'インド・アーユルヴェーダ科学研究評議会 ｜ 食卓と六つの味（PDF）',
  url: 'https://ccras.nic.in/wp-content/uploads/2024/07/AYURVEDA_The_Science_of_LifeDossier.pdf#page=61',
};

const teaBrewing: GuideSource = {
  label: '農林水産省 ｜ 湯冷まし、注ぎ分け、二煎目の工夫',
  url: 'https://www.maff.go.jp/j/pr/aff/1704/spe1_04.html',
};
const teaKinds: GuideSource = {
  label: '農林水産省 ｜ お茶の種類と合わせる食事',
  url: 'https://www.maff.go.jp/j/seisan/tokusan/cha/cha2024.html',
};
const chagayu: GuideSource = {
  label: '農林水産省 ｜ 奈良の茶粥',
  url: 'https://www.maff.go.jp/j/keikaku/syokubunka/k_ryouri/search_menu/menu/chagayu_nara.html',
};
const winterEvents: GuideSource = {
  label: '農林水産省 ｜ 冬至から正月までの行事食',
  url: 'https://www.maff.go.jp/j/pr/aff/1712/characterinformation.html',
};
const kusaMochi: GuideSource = {
  label: '農林水産省 ｜ 栃木県のひな節句と草餅',
  url: 'https://www.maff.go.jp/j/keikaku/syokubunka/k_ryouri/search_menu/menu/31_24_tochigi.html',
};
const yuzuMiso: GuideSource = {
  label: '農林水産省 ｜ 岡山県の柚子味噌',
  url: 'https://www.maff.go.jp/j/keikaku/syokubunka/k_ryouri/search_menu/menu/41_28_okayama.html',
};
const namesInAyurveda: GuideSource = {
  label: 'インドAYUSH省 ｜ 薬用植物の名前と部位',
  url: 'https://echarak.ayush.gov.in/knowledge_resources',
};
const recordForConsultation: GuideSource = {
  label: '消費者庁 ｜ 健康食品を使うときの記録と相談',
  url: 'https://www.caa.go.jp/policies/policy/consumer_safety/food_safety/food_safety_portal/health_food/',
};
const gingeryKitchen: GuideSource = {
  label: '農林水産省 ｜ ショウガをはじめとする香辛野菜',
  url: 'https://www.maff.go.jp/j/pr/aff/2108/spe1_03.html',
};

export const FIELD_GUIDE_WISDOM_NOTES: Readonly<Record<string, GuideWisdomNote | undefined>> = {
  // お茶とハーブ
  'tea-leaf-processing': {
    basis: 'practice',
    heading: '湯を注ぐ前に、まず茶葉の香りを',
    paragraphs: [
      '煎茶とほうじ茶を白い小皿に出すと、色だけでなく、乾いた葉の香りも違います。淹れたあとにもう一度香りをかぐと、炒った香りがよく分かるお茶もあります。',
    ],
    tryToday: '袋の名前と、最初に浮かんだ一言を控えます。「青い」「炒った米みたい」くらいの言葉で十分です。',
    sources: [teaKinds],
  },
  'sencha-leaves': {
    basis: 'tradition',
    heading: '湯のみを、湯冷ましに借りる',
    paragraphs: [
      '煎茶を淹れるときに、沸かした湯をいったん湯のみに移す方法があります。待つ間に湯が少し冷め、湯のみも温まります。専用の湯冷ましがない家でも、いつもの器でできます。',
    ],
    tryToday: 'いつもの煎茶で、湯のみを通したときと普段の淹れ方の香りや渋みを比べてみます。',
    sources: [teaBrewing],
  },
  'hojicha-roast': {
    basis: 'tradition',
    heading: 'ほうじ茶の香りを、おかゆにも',
    paragraphs: [
      '奈良の茶粥は、煮出したほうじ茶にごはんを入れて炊く、日々の食事として親しまれてきたものです。「おかいさん」とも呼ばれます。里芋やさつまいもを加えた家もありました。',
      '飲むときと料理に使うときで、同じ茶葉にも違う出番があります。',
    ],
    sources: [chagayu],
  },
  'genmaicha-roasted-rice': {
    basis: 'practice',
    heading: '香ばしさは、葉と炒り米でどう違う？',
    paragraphs: [
      'ほうじ茶は茶葉を焙じ、玄米茶は茶葉に炒り米を混ぜるお茶です。どちらも「香ばしい」と言いたくなったら、湯を注いだあと、木のような香りか、炊いた米に近いかを、まず自分の言葉で探してみます。',
    ],
    sources: [teaKinds],
  },
  'matcha-tencha': {
    basis: 'tradition',
    heading: '粉をふるうと、茶碗の底で混ぜやすい',
    paragraphs: [
      '抹茶は点てる前にふるうことがあります。固まりを先にほぐしておくと、湯を入れたあとに底で粉をなじませやすくなります。',
    ],
    tryToday: '一服分を乾いた茶こしでふるってみます。茶筅で混ぜるときの手応えも、泡の見た目と一緒に覚えておきましょう。',
    sources: [{
      label: '農林水産省 ｜ 茶こしと茶筅を使う抹茶の点て方',
      url: 'https://www.maff.go.jp/j/pr/aff/1704/spe2_01.html',
    }],
  },
  'barley-tea': {
    basis: 'practice',
    heading: '麦茶のポットは、空にして洗うところまで',
    paragraphs: [
      '冷たい麦茶を家に置くなら、冷蔵庫で続けて使いやすい容器があると便利です。残りに新しく作った分を足さず、空にして洗ってから次を作る方が、いつ作った分かも分かります。',
    ],
    tryToday: '容器に「朝」「夕方」と作った目安を書いておき、商品の保存の案内に合わせて飲み切ります。',
    sources: [foodHygiene],
  },
  'rooibos-tea': {
    basis: 'tradition',
    heading: '南アフリカで受け継がれてきたルイボスの知識',
    paragraphs: [
      '南アフリカ政府は、サンやコイコイの人々にルイボスの伝統知識が受け継がれてきたことを記録しています。いま店で買う赤茶色のお茶にも、産地の植物を知り、使い方を伝えてきた人たちがいます。',
    ],
    tryToday: '箱に産地や加工の名前があれば、香りの感想と一緒に控えます。',
    sources: [{
      label: '南アフリカ政府 ｜ ルイボスの伝統知識と利益配分',
      url: 'https://www.dffe.gov.za/speech-minister-creecy-signing-ceremony-and-launch-rooibos-traditional-knowledge-industry-wide',
    }],
  },
  'sencha-small-pot': {
    basis: 'tradition',
    heading: '一杯目も二杯目も、少しずつ回し注ぎ',
    paragraphs: [
      '急須から二つの湯のみに注ぐときは、左、右、もう一度左と、少しずつ分ける方法があります。初めに出る薄めのお茶と最後に出る濃いめのお茶を、どちらの湯のみにも行き渡らせるためです。',
    ],
    tryToday: '注いだ二つを横に置いて、色や濃さがどれくらいそろったか見ます。誰かとお茶を飲む日に思い出せる、小さな台所のコツです。',
    sources: [teaBrewing],
  },
  'matcha-chawan': {
    basis: 'practice',
    heading: '点て始める前に、布巾の場所を決める',
    paragraphs: [
      '茶碗を温めたあとに水気を拭き、抹茶をふるってから湯を注ぎます。茶こし、茶筅、清潔な布巾を順に置いておくと、湯を入れたあとで探しものをせずに済みます。',
    ],
    sources: [{
      label: '農林水産省 ｜ 抹茶を点てるときの道具と順番',
      url: 'https://www.maff.go.jp/j/pr/aff/1704/spe2_01.html',
    }],
  },

  // アーユルヴェーダ
  'ayurveda-overview': {
    basis: 'tradition',
    heading: '植物を覚える日も、一日の過ごし方を考える日も',
    paragraphs: [
      'インドの伝統医学の資料には、いつ休むか、何を食べたか、気候が変わったら何を見直すかといった問いがあります。日常の小さな違いを気にかけることも、受け継がれてきた知恵の一つです。',
    ],
    tryToday: '食事、休息、季節の三つから、いま気になっている話を一つ選んで読み進めます。',
    sources: [ayurvedaDay, ayurvedaSeasons],
  },
  'ayurveda-dosha': {
    basis: 'tradition',
    heading: '「いつもの自分」と、その日の違いを思い出す',
    paragraphs: [
      'ドーシャは、動きや変化、安定を説明するための伝統の言葉です。資料を読んだあとに、自分の日々を眺めるきっかけにもできます。',
    ],
    tryToday: '同じ人でも日によって食欲や疲れ方は変わります。「昨日よりどうだったか」と、その日の食事や休み方を一言ずつ書いてみます。',
    sources: [{
      label: 'インド文化省 ｜ アーユルヴェーダの考え方',
      url: 'https://vedicheritage.gov.in/medicine/',
    }],
  },
  'ayurveda-dinacharya': {
    basis: 'tradition',
    heading: '朝から夜まで、戻りやすい目印を一つ',
    paragraphs: [
      'ディナチャリヤは、朝の身支度や日中の行いなど、繰り返す習慣をひとまとまりに見る言葉です。食事をとる時間や、体を動かす時間にも目を向けます。',
    ],
    tryToday: '慌ただしい朝も続けやすいことを一つ選びます。たとえば、出かける支度の前に食卓に座る。何分やるかより、どの行いの前後なら覚えていられるかを見ます。',
    sources: [ayurvedaDay],
  },
  'ayurveda-ritucharya': {
    basis: 'tradition',
    heading: '暦を眺めて、いまの空気も思い出す',
    paragraphs: [
      'インドの資料にある六つの季節には、雨の多い時期や、冬に入る前の時期があります。食事や生活を考える前に、まず地域の暑さや雨に目を向けるところが、現代の暮らしからも読み取りやすい工夫です。',
    ],
    tryToday: '季節の変わり目に、朝の気温、食べたくなるもの、心地よく過ごせた服装を一行ずつ書いてみます。',
    sources: [ayurvedaSeasons],
  },
  'ayurveda-six-tastes': {
    basis: 'tradition',
    heading: '「おいしい」の中にある、別々の味を見つける',
    paragraphs: [
      'アーユルヴェーダでいう六味は、甘い、酸っぱい、塩辛い、辛い、苦い、渋い。甘さだけで味を見ず、舌や口にどんな感覚が残るかまで見る言葉です。',
    ],
    tryToday: 'いつもの食卓で一品ずつ味わい、「口に入れたとき」と「飲み込んだあと」で感じたことを書き分けます。',
    sources: [ayurvedaTastes],
  },
  tulsi: {
    basis: 'tradition',
    heading: '鉢のそばにも、薬草の資料にも出てくるトゥルシー',
    paragraphs: [
      'ホーリーバジルとも呼ばれるトゥルシー。インドのヒンドゥー教徒の家で、中庭にこの植物を植えて大切にしてきたという記録があります。葉の使い方に加え、どこで育て、何と呼んできたかも、伝わってきた知識です。',
    ],
    sources: [{
      label: 'インディラ・ガンジー国立芸術センター所蔵資料 ｜ 中庭のトゥルシー（PDF）',
      url: 'https://ignca.gov.in/Asi_data/16427.pdf#page=158',
    }],
  },
  'brahmi-bacopa': {
    basis: 'practice',
    heading: '家や地域で聞いた呼び名も、そのまま残す',
    paragraphs: [
      '「ブラーミー」と聞いたら、どんな葉の植物を指していたか、地域や資料の名前も書き添えると、あとで見返せます。同じような呼び名が出てきたときに、学名と伝わってきた言葉の両方をたどれます。',
    ],
    sources: [namesInAyurveda],
  },
  'gotu-kola': {
    basis: 'practice',
    heading: '丸い葉は、名前とセットで覚える',
    paragraphs: [
      'ツボクサのように丸い葉をつける植物でも、土地ごとに呼び名や身近な使われ方が違います。見聞きした話を残すときは、葉だけでなく、茎の伸び方と学名が分かる資料も一緒に控えると確かめ直せます。',
    ],
    sources: [
      namesInAyurveda,
      { label: 'キュー王立植物園 ｜ ツボクサの形と利用', url: 'https://powo.science.kew.org/taxon/urn%3Alsid%3Aipni.org%3Anames%3A1197718-2/general-information' },
    ],
  },
  haritaki: {
    basis: 'tradition',
    heading: '「トリファラ」は、実が三つ出てくる名前',
    paragraphs: [
      'インドの伝統医学では、ハリタキーに、ビビータキーとアムラを合わせた「トリファラ」という処方名が出てきます。乾いた一つの実の呼び名から、複数の素材を組み合わせてきた伝統へつながります。',
    ],
    sources: [{
      label: 'インド・アーユルヴェーダ科学研究評議会 ｜ トリファラの構成（PDF）',
      url: 'https://ccras.nic.in/wp-content/uploads/2024/07/Manual-for-ASHA-ANM_English.pdf#page=13',
    }],
  },
  amla: {
    basis: 'tradition',
    heading: 'すっぱいアムラを、漬けて食卓に残す',
    paragraphs: [
      'インドではアムラの実を漬物や、甘く煮た保存食のムラッバにします。酸味のある一つの果実が、食事に添える味にも、甘いおやつにもなります。',
    ],
    tryToday: '市販のアムラの食品を見かけたら、果実に何を合わせたかを原材料で見てみます。',
    sources: [{
      label: 'インド国家園芸局 ｜ アムラの果実と保存食',
      url: 'https://www.nhb.gov.in/report_files/aonla/AONLA.htm',
    }],
  },
  'spices-and-extracts': {
    basis: 'practice',
    heading: '「使っていた」を、姿と場面まで聞く',
    paragraphs: [
      '家の人から「昔からウコンを使う」と聞いたら、粉を料理に入れたのか、根を別の形で使ったのかまで尋ねてみます。材料、使い方、何のためかがそろうと、その家の工夫を暮らしの手触りごと覚えられます。',
    ],
    sources: [ayurvedaTastes],
  },

  // 薬草・台所・スパイス
  dokudami: {
    basis: 'tradition',
    heading: '十薬と、どくだみ茶と、家で聞いた名前',
    paragraphs: [
      '資料には、生薬の「十薬」と、飲みものとして受け継がれてきた「どくだみ茶」の名が出てきます。家ではどう呼んだか、いつの季節に見かけたか。名前が残ると、植物と一緒に暮らしの記憶もたどれます。',
    ],
    tryToday: '家に伝わる話は、誰に聞いたかと、葉・花・乾かしたもののどれを指したかを並べて書きます。',
    sources: [{
      label: '東京生薬協会 ｜ 十薬とどくだみ茶の記録',
      url: 'https://www.tokyo-shoyaku.com/wakan.php?id=116',
    }],
  },
  mugwort: {
    basis: 'tradition',
    heading: '草餅から思い出す、春を迎える日',
    paragraphs: [
      '栃木の草餅は、ひな飾りに供え、娘の成長を願って食べたという記録があります。ヨモギの青い香りが、春の行事を思い出す手がかりにもなります。',
    ],
    tryToday: '市販の草餅を選んだ日、家でよく添えていたのはあんこか、きな粉か、話してみるのも楽しみ方です。',
    sources: [kusaMochi],
  },
  'japanese-angelica': {
    basis: 'tradition',
    heading: '奈良の大和当帰、根の仕事と葉の香り',
    paragraphs: [
      '奈良の大和当帰は根が生薬に使われてきました。県内では香りのある葉も、ドレッシングや飲みものなどの加工食品に生かされています。植物の部位によって、地域での出番が変わる例です。',
    ],
    tryToday: '食べるために売られた品を見かけたら、原材料に葉がどう書かれているか見ます。',
    sources: [{
      label: '奈良県立図書情報館 ｜ 大和当帰の根と葉をめぐる奈良の取り組み',
      url: 'https://www.library.pref.nara.jp/event/2476',
    }],
  },
  'reading-licorice-labels': {
    basis: 'practice',
    heading: '箱を捨てる前に、表と裏を一枚ずつ',
    paragraphs: [
      '同じように見える袋や箱も、成分の名前と量は裏面にあります。誰かに「これ、前にも使ったかな」と聞くときに、表の名前と裏の表示がそろっていると、記憶だけに頼らずにすみます。',
    ],
    sources: [recordForConsultation],
  },
  turmeric: {
    basis: 'practice',
    heading: 'ウコンは、ひと皿の色から覚える',
    paragraphs: [
      '料理用のウコンは、少量でも料理が黄色く色づきます。慣れないスパイスは、全体に混ぜる前に一口分だけ取り分けて、香りと色を見てみると、その家の好みを探りやすくなります。',
    ],
    sources: [spiceParts],
  },
  ginger: {
    basis: 'practice',
    heading: '刻むショウガと、すりおろすショウガ',
    paragraphs: [
      '細く切れば口に入れたときにショウガに気づきやすく、すりおろせば汁やたれに香りを広げやすくなります。同じ根茎でも、どんな一口を作りたいかで切り方が変わります。',
    ],
    tryToday: '冷ややっこを二つに分け、料理用のショウガを切り方だけ変えて少しずつのせます。',
    sources: [gingeryKitchen],
  },
  'ginger-tea': {
    basis: 'practice',
    heading: 'ショウガの香りは、ひと口分から決める',
    paragraphs: [
      '薄切りでも、ひとかけごとに香りや辛みが違います。甘みを足す前に少し冷まして味を見れば、いま飲みたい加減が分かりやすくなります。',
    ],
    sources: [gingeryKitchen],
  },
  'winter-solstice-yuzu': {
    basis: 'tradition',
    heading: '日が短いころ、柚子の香りで季節を覚える',
    paragraphs: [
      '冬至に柚子湯に入る風習は、かぼちゃや小豆の料理と並んで伝えられてきました。地域の話を聞くと、何を食べた日か、家族がどう冬を迎えたかまで思い出せます。',
    ],
    tryToday: '寒くなったと感じた日に、温かい料理や身近な香りを一つ、季節のメモに書き添えます。',
    sources: [winterEvents],
  },
  'nanakusa-porridge': {
    basis: 'tradition',
    heading: '七草は、台所で歌をうたいながら',
    paragraphs: [
      '北海道の農政事務所の資料には、正月六日の夜に囃子歌をうたい、大根の葉や白菜などを刻む習わしが載っています。七日には粥や雑煮にして、家族の健康を願いました。手元にある野菜を使う地域の暮らしも伝わります。',
    ],
    tryToday: '献立を作ったら、手に入った野菜の名前を残します。家で作るときは食用として売られている野菜を使います。',
    sources: [{
      label: '北海道農政事務所 ｜ 七草粥・七草雑煮と囃子歌',
      url: 'https://www.maff.go.jp/hokkaido/suishin/shokuiku/osyogatu_gyoji.html',
    }],
  },
  'yuzu-daikon': {
    basis: 'tradition',
    heading: '柚子と大根、和える家と巻く家',
    paragraphs: [
      '茨城の柚子大根に近い材料で、栃木県宇都宮の一部では、大根で柚子の皮を巻いて甘酢に漬ける「ゆず巻き」が伝わります。正月や秋祭りに並ぶ家もあり、切り方で歯ざわりや香りの出方が変わります。',
    ],
    sources: [
      { label: '農林水産省 ｜ 茨城県の柚子大根', url: 'https://www.maff.go.jp/j/keikaku/syokubunka/k_ryouri/search_menu/menu/yuzudaikon_ibaraki.html' },
      { label: '農林水産省 ｜ 栃木県のゆず巻き', url: 'https://www.maff.go.jp/j/keikaku/syokubunka/k_ryouri/search_menu/menu/31_12_tochigi.html' },
    ],
  },
  'yuzu-miso-daikon': {
    basis: 'tradition',
    heading: '柚子味噌は、大根の次の皿にも',
    paragraphs: [
      '岡山の柚子味噌は、秋から冬にかけて作り、ごはんやゆで野菜に添える調味料です。ふろふき大根にのせて気に入ったら、次は味の穏やかな別の野菜に少し添えても、柚子の香りがよく分かります。',
    ],
    sources: [yuzuMiso],
  },
  'lotus-root-kinpira': {
    basis: 'practice',
    heading: 'れんこんは、厚さで歯ざわりを選ぶ',
    paragraphs: [
      '薄い切り方は短い加熱でも味がなじみやすく、厚みを残すと噛んだときの手応えがあります。茨城のれんこんのきんぴらを手がかりに、家で「少し歯ごたえがほしい」日の切り方を覚えます。',
    ],
    tryToday: '切る厚さや火を通す時間のうち、一つだけ変えて、好みだった方をメモします。',
    sources: [{
      label: '農林水産省 ｜ 茨城県のれんこんのきんぴら',
      url: 'https://www.maff.go.jp/j/keikaku/syokubunka/k_ryouri/search_menu/menu/renkonnokinpira_ibaraki.html',
    }],
  },
  'spice-pantry': {
    basis: 'practice',
    heading: '好きだった香りを、使った順番ごと覚える',
    paragraphs: [
      '葉、粒、木の皮。姿が違うと、料理から取り出しやすいかも変わります。家の煮込みで好みの香りになったら、材料と一緒に「煮はじめに入れた」「盛りつけで振った」と書いておきます。',
    ],
    sources: [spiceParts],
  },
  cumin: {
    basis: 'practice',
    heading: '丸ごとのクミンを、一粒つぶして香りを知る',
    paragraphs: [
      '料理用のクミンを皿に出し、丸ごとの粒と、スプーンの背で軽くつぶした粒を比べます。同じ香りでも立ち方が違うことがあります。店で粉と粒のどちらを買うか迷ったときの手がかりになります。',
    ],
    sources: [{
      label: 'キュー王立植物園 ｜ クミンの形と料理での使われ方',
      url: 'https://powo.science.kew.org/taxon/urn%3Alsid%3Aipni.org%3Anames%3A840882-1/general-information',
    }],
  },
  coriander: {
    basis: 'practice',
    heading: '葉は仕上げに、丸い粒は別の風味に',
    paragraphs: [
      '生のパクチーの葉と、乾いたコリアンダーの実は、同じ植物でも香りが異なります。葉は盛りつけに、粒は料理用に軽くつぶして使うと、それぞれの香りを覚えやすくなります。',
    ],
    sources: [{
      label: '熊本大学薬学部薬用植物園 ｜ コリアンダーの葉と実',
      url: 'https://www.pharm.kumamoto-u.ac.jp/yakusodb/detail/003490.php',
    }],
  },
  'green-cardamom': {
    basis: 'practice',
    heading: 'カルダモンは、さやを割った香りも見る',
    paragraphs: [
      '料理用のグリーンカルダモンは緑のさやの中に種があります。さやに切れ目を入れると、中の香りを確かめやすくなります。チャイに使った場合は、飲むときに茶こしで粒を取り除きます。',
    ],
    sources: [{
      label: 'キュー王立植物園 ｜ カルダモンの果実と種子',
      url: 'https://powo.science.kew.org/taxon/urn%3Alsid%3Aipni.org%3Anames%3A796556-1/general-information',
    }],
  },
  'masala-chai': {
    basis: 'practice',
    heading: '家のチャイは、一つの香りから覚える',
    paragraphs: [
      '茶葉、ミルク、砂糖も、スパイスの香りの感じ方に関わります。最初から材料を変え続けるより、カルダモンかショウガのどちらか一つを調整すると、次に同じ味を作りやすくなります。',
    ],
    tryToday: '気に入った一杯には「今日はカルダモンの香りが先に来た」と一言。次の一杯を作る手がかりになります。',
    sources: [{ label: 'インド紅茶局 ｜ マサラチャイ', url: 'https://www.teaboard.gov.in/TEABOARDCSM/MTE%3D' }],
  },
  'keep-a-product-record': {
    basis: 'practice',
    heading: '記録は、時刻と気づきを一行ずつ',
    paragraphs: [
      '体調が気になったときは、「朝にいつもの一杯」「昼ごろお腹が張った」のように、したことと気づいたことを別の行に。食事や眠りが普段と違ったかも見返せます。相談するなら商品名や袋の写真も添えられます。',
    ],
    sources: [recordForConsultation],
  },
};
