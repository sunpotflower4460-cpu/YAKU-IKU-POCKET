import type { FieldReading, GuideSource } from './fieldGuide';
import { fieldGuideHerbPhotos as photos } from './fieldGuideHerbPhotos';
import { healthFoodSafety, turmericResearch, wildPlantNote } from './fieldGuideReferences';

const ayurvedaEvidence: GuideSource = {
  label: '厚生労働省 eJIM ｜ アーユルヴェーダ療法の研究と安全性',
  url: 'https://www.ejim.mhlw.go.jp/public/overseas/c02/03.html',
};
const ayurvedaPractice: GuideSource = {
  label: '世界保健機関（WHO） ｜ アーユルヴェーダの実施基準',
  url: 'https://www.who.int/publications/i/item/9789240042674',
};
const ayurvedaTradition: GuideSource = {
  label: 'インド文化省 Vedic Heritage Portal ｜ 伝統医学の概要',
  url: 'https://vedicheritage.gov.in/medicine/',
};
const researchChecklist: GuideSource = {
  label: '米国国立補完統合衛生センター ｜ 健康ニュースを読むための確認項目',
  url: 'https://www.nccih.nih.gov/health/know-science/facts-health-news-stories/checklist-for-understanding-health-news-stories',
};

export const FIELD_GUIDE_AYURVEDA_READINGS: readonly FieldReading[] = [
  {
    id: 'ayurveda-overview',
    kind: 'culture',
    title: 'アーユルヴェーダ、植物の向こうにある暮らし',
    summary: 'インドで育まれた伝統医学。植物の資料を手がかりに、食事や暮らしを含む考え方を読む。',
    opening: [
      '薬用植物の資料には、葉、果実、根と、使われてきた部分が記されています。アーユルヴェーダの本を開くと、植物の隣に日々の食事や暮らしについての言葉も並びます。',
      'インドで育まれたこの伝統医学の入口を、写真と資料からたどります。',
    ],
    searchTerms: ['アーユルヴェーダ', 'アーユルベーダ', 'Ayurveda', 'インド', '伝統医学', '薬草', 'ハーブ', '健康', 'アユルヴェーダ'],
    relatedIds: ['ayurveda-dosha', 'tulsi', 'ashwagandha', 'spice-pantry'],
    photo: photos.ayurvedicMaterials,
    sections: [
      {
        title: '食事や習慣を一緒に見る',
        paragraphs: [
          'アーユルヴェーダの実践には、食事、運動、生活習慣や、植物などを用いた製剤が含まれます。どの植物が登場するかに加えて、暮らしのどんな場面が語られるかを見ていくと、伝統の輪郭が浮かびます。',
          'ウコンのように、料理の棚と伝統医学の資料の両方で見かける植物もあります。資料を読むときは、使われる部分と、書かれた場面を一緒に控えておくと便利です。',
        ],
      },
      {
        title: '文化の資料と、今の研究',
        paragraphs: [
          '伝統についてはインドの公的機関の解説、実施に関する基準はWHOの文書、製品の安全性や研究については厚生労働省の情報サイトで確かめられます。気になった言葉によって開く資料も変わります。',
          '健康への効果を調べた研究は対象や製剤が限られます。一部の製品では鉛などの有害な金属が問題になったと報告されています。製品を検討するときは、原材料が分かる表示を手元に、医師や薬剤師に相談しましょう。',
        ],
      },
    ],
    sources: [ayurvedaTradition, ayurvedaPractice, ayurvedaEvidence],
  },
  {
    id: 'ayurveda-dosha',
    kind: 'culture',
    title: 'ヴァータ、ピッタ、カパ。三つの言葉を読む',
    summary: 'アーユルヴェーダの「ドーシャ」と「プラクリティ」。伝統医学の資料を読むための小さな用語帖。',
    opening: [
      '資料を何枚かめくると、ヴァータ、ピッタ、カパという言葉が繰り返し出てきます。三つを合わせて語られる「ドーシャ」から、伝統の文章に少しずつ入っていきます。',
    ],
    searchTerms: ['アーユルヴェーダ', 'アーユルベーダ', 'ドーシャ', 'Vata', 'Pitta', 'Kapha', 'Dosha', 'プラクリティ', 'Prakriti', '体質', 'インド'],
    relatedIds: ['ayurveda-overview', 'tulsi', 'health-claims'],
    photo: photos.ayurvedaManuscript,
    sections: [
      {
        title: '動き、変化、形を表す言葉',
        paragraphs: [
          'ヴァータは動き、ピッタは消化などの変化、カパは構造や安定に関わる働きとして、伝統の中で説明されます。この短い言い表し方を手がかりに、資料ごとの説明を読み比べてみます。',
          '「プラクリティ」も同じページに出てくる言葉です。三つのドーシャの組み合わせや特徴から、その人の体質を捉える伝統的な考え方を指します。',
        ],
      },
      {
        title: '読んだ言葉を資料に戻す',
        paragraphs: [
          '短い紹介文では、三つの名前だけが目につきがちです。食事や季節の記述と並べて読むと、その言葉がどんな文脈で使われているか見えてきます。',
          '気になる症状や、食事や薬を変える相談は、医療機関へ。ここではドーシャを伝統医学の用語として取り上げます。',
        ],
      },
    ],
    sources: [
      ayurvedaTradition,
      { label: 'デリー政府 AYUSH 局 ｜ プラクリティ', url: 'https://ayush.delhi.gov.in/ayush/prakriti' },
      { label: 'インド先端計算開発センター ｜ ドーシャの用語', url: 'https://www.cdac.in/index.aspx?id=service_details&serviceId=AyurPrakritiWebAPI' },
    ],
  },
  {
    id: 'tulsi',
    kind: 'plant',
    title: 'トゥルシー、小さな花が重なる穂',
    scientificName: 'Ocimum tenuiflorum',
    summary: 'ホーリーバジルの葉と花の穂を観察。トゥルシー、トゥラシー、二つの学名表記をたどる。',
    opening: [
      '葉の上にのびた細い穂を、下から上へ追ってみます。花が一か所に固まらず、段を作ってついています。',
      'ホーリーバジルとも呼ばれるトゥルシー。古い植物名と、今の名札をつなぐところから始めます。',
    ],
    searchTerms: ['トゥルシー', 'トゥラシー', 'トゥルシ', 'Tulsi', 'Tulasi', 'ホーリーバジル', 'カミメボウキ', 'Ocimum sanctum', 'アーユルヴェーダ', '薬草', 'ハーブ'],
    relatedIds: ['ayurveda-overview', 'amla', 'shiso', 'supplement-label'],
    photo: photos.tulsiPlant,
    comparison: {
      title: 'トゥルシーの穂を、近くから',
      introduction: '株の上に伸びた穂を見つけたら、小さな花が茎のどこにつくかをたどります。',
      photos: [
        { label: '葉と穂の位置', detail: '向かい合う葉の先に、細い穂が立ちます。', photo: photos.tulsiPlant },
        { label: '花の近景', detail: '小さな花が茎の周りに段を作ります。', photo: photos.tulsiFlower },
      ],
    },
    note: wildPlantNote,
    sections: [
      {
        title: '葉の対と、花の段',
        paragraphs: [
          '葉は茎をはさんで向かい合い、縁には細かいぎざぎざがあります。茎の先へ目を移すと、小さな花の集まりが間隔をあけて並びます。葉だけの写真と花まで入れた写真を並べると、この姿を思い出しやすくなります。',
        ],
      },
      {
        title: '学名の違いを手がかりに',
        paragraphs: [
          'キュー王立植物園のデータベースでは Ocimum tenuiflorum を採用し、Ocimum sanctum を同じ種の別名として掲載しています。南アジアでは Tulsi や Tulasi と呼ばれ、ヒンドゥー教で大切にされてきた植物です。',
          '「バジル」の名で売られる植物には複数の種があり、用途や原材料は商品の表示で確かめられます。葉や花の写真には、撮ったときの名札を添えておくと名前がたどれます。',
        ],
      },
    ],
    sources: [
      { label: 'キュー王立植物園 ｜ トゥルシーの学名と別名', url: 'https://powo.science.kew.org/taxon/453130-1' },
      { label: 'キュー王立植物園 ｜ ホーリーバジルの姿と文化', url: 'https://powo.science.kew.org/taxon/453130-1/general-information' },
    ],
  },
  {
    id: 'amla',
    kind: 'plant',
    title: 'アムラ、淡い緑の実に走る線',
    scientificName: 'Phyllanthus emblica',
    summary: '細かな葉のそばに実るインドグーズベリー。果実の姿と、資料に出る二つの学名をたどる。',
    opening: [
      '細かな葉が並ぶ枝に、淡い緑の実がひとつ。丸い表面を、縦に走る線が分けています。',
      '果物としてのアムラには、植物の本やインドの公的資料にも別の名前が載っています。',
    ],
    searchTerms: ['アムラ', 'アーマラキー', 'アーマラキ', 'Amla', 'Amalaki', 'インドグーズベリー', 'アンマロク', 'Emblica officinalis', 'アーユルヴェーダ', '薬草'],
    relatedIds: ['tulsi', 'ayurveda-overview', 'chenpi', 'spices-and-extracts'],
    photo: photos.amlaFruit,
    note: wildPlantNote,
    sections: [
      {
        title: '枝に残る姿、手に取る実',
        paragraphs: [
          '枝についた実は、細い枝とたくさんの小さな葉に囲まれています。収穫した実を並べた写真では、表面の筋や色の違いに目が向きます。',
          '英語の呼び名は Indian gooseberry。グーズベリーの名を持つ植物はほかにもあるので、学名も控えておくと写真の実をたどりやすくなります。',
        ],
        photo: photos.amlaHarvest,
      },
      {
        title: '実の名から学名へ',
        paragraphs: [
          'キュー王立植物園では Phyllanthus emblica が採用され、Emblica officinalis も別名としてたどれます。インド AYUSH 省の植物資料では、Emblica officinalis とともに、アムラの名と、果実を使うことが記されています。',
          '果物、乾燥品、抽出物と、資料ごとに対象が変わります。健康に関する説明を見かけたら、その記述がどの形を扱うのかを最初に確かめます。',
        ],
      },
    ],
    sources: [
      { label: 'キュー王立植物園 ｜ アムラの学名、形態、用途', url: 'https://powo.science.kew.org/taxon/353838-1/general-information' },
      { label: 'インド AYUSH 省 e-Charak ｜ 薬用植物の名称と部位', url: 'https://echarak.ayush.gov.in/knowledge_resources' },
      { label: 'シンガポール国立公園局 ｜ アムラの果実と植物名', url: 'https://www.nparks.gov.sg/florafaunaweb/flora/3/6/3699' },
    ],
  },
  {
    id: 'ashwagandha',
    kind: 'plant',
    title: 'アシュワガンダ、根の名から植物をたどる',
    scientificName: 'Withania somnifera',
    summary: 'インドの伝統医学で使われてきたナス科の植物。根の姿から、製品や研究を見るときの手がかりへ。',
    opening: [
      '袋に書かれたアシュワガンダの名前を、植物の姿までさかのぼります。枝には丸みのある葉がつき、根は淡い色をしています。',
      '同じ名前の製品でも、根、葉、あるいはその両方を使うものがあります。資料を読むときの最初の手がかりです。',
    ],
    searchTerms: ['アシュワガンダ', 'アシュヴァガンダ', 'アシュワガンダー', 'Ashwagandha', 'インドニンジン', 'アーユルヴェーダ', '薬草', 'サプリメント', '健康'],
    relatedIds: ['ayurveda-overview', 'licorice-root', 'supplement-label', 'health-claims'],
    photo: photos.ashwagandhaPlant,
    note: `${wildPlantNote} アシュワガンダ製品は、妊娠・授乳中の使用を避けてください。`,
    sections: [
      {
        title: '植物の姿と、使われる部分',
        paragraphs: [
          'アシュワガンダはナス科の植物で、学名は Withania somnifera。葉の付け根に目を向けると、小さな花がついています。写真の花には、中央の細かな形まで残っています。',
          'インドの伝統医学で使われてきました。現在の製品や研究を読むときには、植物名に加え、根や葉のどの部分を使ったか、抽出物かどうかを確認します。',
        ],
        photo: photos.ashwagandhaFlower,
      },
      {
        title: '研究が扱った範囲と、安全性',
        paragraphs: [
          '米国国立補完統合衛生センターは、睡眠やストレスについて一部の製剤に研究がある一方、試験の規模や製剤の違いに限界があり、長期の安全性は十分に分かっていないとまとめています。',
          'まれな肝障害の報告や、薬との相互作用があります。服薬中や持病があるときは、使用前に製品情報を医師・薬剤師に見せて相談してください。',
        ],
      },
    ],
    sources: [
      { label: 'キュー王立植物園 ｜ アシュワガンダの学名', url: 'https://powo.science.kew.org/taxon/821709-1' },
      { label: '米国国立補完統合衛生センター ｜ アシュワガンダの研究と安全性', url: 'https://www.nccih.nih.gov/health/ashwagandha' },
    ],
  },
  {
    id: 'spices-and-extracts',
    kind: 'culture',
    title: '食卓のウコンと、瓶の中のクルクミン',
    summary: '料理に入れる粉、植物から取り出した成分、成分が吸収されやすいようにした製品。健康情報を形から読み直す。',
    opening: [
      '料理にひとさじ入れる黄色い粉と、成分名が書かれた瓶。どちらにもウコンの名前が見つかります。',
      '研究の話になったら、その黄色がどんな形で使われたかを一つ目の確認項目にします。',
    ],
    searchTerms: ['ウコン', '鬱金', 'ターメリック', 'クルクミン', 'サプリメント', '抽出物', '精油', 'アーユルヴェーダ', '安全性', '健康'],
    relatedIds: ['turmeric', 'supplement-label', 'health-claims', 'spice-pantry'],
    photo: photos.supplementCapsules,
    comparison: {
      title: 'ウコンの根茎、粉末、カプセル',
      introduction: '健康情報を読むときは、写真の形に加えて、原材料や製品の表示で何を指すかを確かめます。',
      photos: [
        { label: 'ウコンの根茎', detail: 'ターメリックの原料になる地下の茎です。', photo: photos.turmericRhizome },
        { label: '粉末とカプセルの例', detail: '抽出物を使っているか、濃さはどのくらいか。表示に手がかりがあります。', photo: photos.supplementCapsules },
      ],
    },
    sections: [
      {
        title: '粉と抽出物を、成分表示から見る',
        paragraphs: [
          'ターメリックの粉は根茎を使った香辛料です。クルクミンはその中に含まれる成分の一つ。抽出物を使った製品では、濃さやほかに加わる原材料が変わります。',
          '研究記事で「ウコンを調べた」と書いてあっても、元の論文で調べたものは、粉、成分を取り出した製品、吸収のされ方を変えた製剤など、さまざまです。商品名や原材料名まで見えると、何を比べているかが分かります。',
        ],
      },
      {
        title: '安全性も製品ごとに読む',
        paragraphs: [
          'ウコンの健康への効果は研究中です。クルクミンを吸収されやすくした一部の製品については、肝障害が報告されています。',
          '服用中の薬や、すでに使っている健康食品があるときは、一緒に使う前に、製品の表示をそろえて医師・薬剤師に相談しましょう。',
        ],
      },
    ],
    sources: [turmericResearch, healthFoodSafety],
  },
  {
    id: 'supplement-label',
    kind: 'culture',
    title: '健康食品、瓶の裏を読む',
    summary: '原材料名、量の表示、注意事項。薬剤師に相談するときに、手元にあると話しやすい情報を集める。',
    opening: [
      '目を引くのは、たいてい瓶の表です。裏に回すと、原材料や注意事項が小さな字で並んでいます。',
      '気になる商品があったら、まず名前と裏面を一枚ずつ。服用中の薬と一緒に相談するとき、説明がしやすくなります。',
    ],
    searchTerms: ['健康食品', 'サプリメント', '機能性表示食品', '表示', '原材料', 'お薬手帳', '飲み合わせ', '相互作用', '安全性', 'アーユルヴェーダ'],
    relatedIds: ['food-health-labels', 'functional-food-database', 'herbs-and-medicines', 'spices-and-extracts'],
    photo: photos.supplementCapsules,
    sections: [
      {
        title: '同じ名前の成分を探す',
        paragraphs: [
          '原材料名、表示されている量や注意事項、事業者の問い合わせ先を確認します。植物名の隣に、根の粉、葉の抽出物といった記載があれば、それも一緒に控えます。',
          '二つの製品の表側に違う名前がついていても、裏を見ると同じ植物や成分が入っていることがあります。漢方薬や、すでに使っている健康食品の表示も並べてみます。',
        ],
      },
      {
        title: '分からないところも含めて持っていく',
        paragraphs: [
          '機能性表示食品では、事業者が消費者庁へ届け出た安全性と機能性に関する情報を確認できます。表示の文言とともに、対象者や使用上の注意にも目を通します。',
          '薬を使っているときは、健康食品を始める前に、外箱や表示の写真、お薬手帳を持って医師や薬剤師へ。いつから何を使ったかを控えておくと、体調が変わったときにも伝えやすくなります。',
        ],
      },
    ],
    sources: [
      healthFoodSafety,
      { label: '消費者庁 ｜ 機能性表示食品の制度と届出情報', url: 'https://www.caa.go.jp/policies/policy/food_labeling/foods_with_function_claims/' },
    ],
  },
  {
    id: 'health-claims',
    kind: 'culture',
    title: '「研究で分かった」の先に、何が書いてあるか',
    summary: '素材の紹介と健康への効果を分けて読む。誰を対象に、何を使い、どんな変化を測ったかを確かめる。',
    opening: [
      '植物の記事で「研究で注目」と書いてあると、続きを読みたくなります。リンクがあれば、まず研究の対象を探します。',
      '人の研究か、細胞や動物の実験か。最初の一行が見つかるだけで、見出しの読み方が変わります。',
    ],
    searchTerms: ['研究', '健康情報', '根拠', 'エビデンス', '論文', 'ヒト', '人', '臨床試験', '体験談', '安全性', '薬草', 'アーユルヴェーダ'],
    relatedIds: ['supplement-label', 'spices-and-extracts', 'ayurveda-overview', 'chamomile'],
    photo: photos.supplementCapsules,
    sections: [
      {
        title: '何を、誰に、どれくらいの期間',
        paragraphs: [
          'まず研究対象、製剤、期間を確認します。ある抽出物を使った短い試験の結果を読むなら、その結果がどんな参加者と条件で得られたかを一緒に控えます。',
          '次に、何と比べたか、どの変化を測ったか。体験談で語られる変化と、比較を置いた研究の測定項目には、それぞれ違う情報が入っています。',
        ],
      },
      {
        title: '効果の近くにある、安全性も読む',
        paragraphs: [
          '本文や公的な解説には、副作用、研究の限界、まだ分かっていない点が書かれています。見出しで報告された結果と、注意点を一緒に読んでおくと、別の研究も比べやすくなります。',
          '体調や治療について決める場面では、気になった記事や製品の表示を、医師や薬剤師に見せて話す材料にできます。',
        ],
      },
    ],
    sources: [researchChecklist, healthFoodSafety],
  },
];
