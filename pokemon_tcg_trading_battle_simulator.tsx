import React, { useState, useEffect, useRef } from 'react';
import { initializeApp } from 'firebase/app';
import { getAuth, signInAnonymously, signInWithCustomToken, onAuthStateChanged } from 'firebase/auth';
import { getFirestore, doc, setDoc, getDoc, updateDoc, onSnapshot, collection, query, addDoc, deleteDoc } from 'firebase/firestore';

// ============================================================================
// CONSTANT DATA: CARDS DICTIONARY & IMAGES (BASE SET VINTAGE & NEW ART RARE 'AR')
// ============================================================================
const ALL_CARDS_DATABASE = [
  // --- GRASS ---
  { 
    id: 'g1', 
    name: 'Bulbasaur', nameZh: '妙蛙種子', nameJa: 'フシギダネ',
    type: 'Grass', stage: 'Basic', hp: 40, energyRequired: 1, 
    attackName: 'Leech Seed', attackNameZh: '寄生種子', attackNameJa: 'やどりぎのタネ',
    damage: 20, 
    description: 'A strange seed was planted on its back at birth.', 
    descriptionZh: '出生時背上就被種植了不可思議的種子。',
    descriptionJa: '生まれたときから 背中に 不思議な タネが 植えられていて 体と一緒に 育つ。',
    rarity: 'C', artColor: 'from-emerald-800 to-teal-900 border-emerald-500', 
    imageUrl: 'https://images.pokemontcg.io/base1/44.png', evolvesTo: 'Ivysaur' 
  },
  { 
    id: 'g2', 
    name: 'Ivysaur', nameZh: '妙蛙草', nameJa: 'フシギソウ',
    type: 'Grass', stage: 'Stage 1', hp: 60, energyRequired: 2, 
    attackName: 'Vine Whip', attackNameZh: '藤鞭', attackNameJa: 'つるのむち',
    damage: 30, 
    description: 'When the bulb on its back grows large, it loses the ability to stand.', 
    descriptionZh: '當背上的花苞長大時，它似乎就無法再用後腳站立。',
    descriptionJa: 'つぼみが 大きくなると 後ろ脚の 力が 抜けて ２本脚で 立てなくなるらしい。',
    rarity: 'U', artColor: 'from-emerald-700 to-teal-800 border-teal-500', 
    imageUrl: 'https://images.pokemontcg.io/base1/30.png', evolvesFrom: 'Bulbasaur', evolvesTo: 'Venusaur' 
  },
  { 
    id: 'g3', 
    name: 'Venusaur', nameZh: '妙蛙花', nameJa: 'フシギバナ',
    type: 'Grass', stage: 'Stage 2', hp: 100, energyRequired: 4, 
    attackName: 'Solar Beam', attackNameZh: '日光束', attackNameJa: 'ソーラービーム',
    damage: 60, 
    description: 'The plant blooms when it absorbs solar energy.', 
    descriptionZh: '吸收太陽能量後，背上的巨大花朵就會綻放。',
    descriptionJa: '太陽エネルギーを 吸収して 咲く 背中の 大きな 花は 心を 癒す。',
    rarity: 'UR', artColor: 'from-emerald-600 to-green-950 border-yellow-400 border-2 shadow-green-500/50 shadow-lg', 
    imageUrl: 'https://images.pokemontcg.io/base1/15.png', evolvesFrom: 'Ivysaur' 
  },
  { 
    id: 'g4', 
    name: 'Nidoran ♂', nameZh: '尼多朗', nameJa: 'ニドラン♂',
    type: 'Grass', stage: 'Basic', hp: 50, energyRequired: 1, 
    attackName: 'Horn Hazard', attackNameZh: '角撞冒險', attackNameJa: 'つのでつつく',
    damage: 10, 
    description: 'Stiffens its ears to sense danger.', 
    descriptionZh: '會豎起耳朵感應周圍的危險。角有劇毒。',
    descriptionJa: '耳を すばやく 動かして 周りの 危険を 察知する。角から 猛毒を 出す。',
    rarity: 'C', artColor: 'from-green-800 to-emerald-950 border-emerald-600', 
    imageUrl: 'https://images.pokemontcg.io/base1/55.png', evolvesTo: 'Nidorino' 
  },
  { 
    id: 'g5', 
    name: 'Nidorino', nameZh: '尼多力諾', nameJa: 'ニドリーノ',
    type: 'Grass', stage: 'Stage 1', hp: 60, energyRequired: 2, 
    attackName: 'Horn Drill', attackNameZh: '角鑽', attackNameJa: 'つのでひっかく',
    damage: 30, 
    description: 'An aggressive Pokémon that is quick to attack.', 
    descriptionZh: '性格粗暴，發達的角會分泌劇毒刺穿敵人。',
    descriptionJa: '怒りっぽく 気性の 荒い ポケモン。発達した 角で 敵を 突き刺して 毒を 注ぎ込む。',
    rarity: 'U', artColor: 'from-green-700 to-emerald-900 border-teal-600', 
    imageUrl: 'https://images.pokemontcg.io/base1/37.png', evolvesFrom: 'Nidoran ♂', evolvesTo: 'Nidoking' 
  },
  { 
    id: 'g6', 
    name: 'Nidoking', nameZh: '尼多王', nameJa: 'ニドキング',
    type: 'Grass', stage: 'Stage 2', hp: 90, energyRequired: 3, 
    attackName: 'Toxic Thrash', attackNameZh: '劇毒尾擊', attackNameJa: 'どくのトゲ',
    damage: 50, 
    description: 'Its tail is immensely powerful. It can snap trees easily.', 
    descriptionZh: '粗壯的尾巴力量驚人，一擊便可折斷電線桿。',
    descriptionJa: '太い 尻尾の 力は 強烈。１回 巻き付ければ 電柱を へし折ることも 容易だ。',
    rarity: 'SR', artColor: 'from-purple-900 to-green-900 border-pink-500 shadow-purple-500/50 shadow-lg', 
    imageUrl: 'https://images.pokemontcg.io/base1/11.png', evolvesFrom: 'Nidorino' 
  },
  
  // --- FIRE ---
  { 
    id: 'f1', 
    name: 'Charmander', nameZh: '小火龍', nameJa: 'ヒトカゲ',
    type: 'Fire', stage: 'Basic', hp: 50, energyRequired: 1, 
    attackName: 'Ember', attackNameZh: '火花', attackNameJa: 'ひのこ',
    damage: 10, 
    description: 'The fire on the tip of its tail is a measure of its life.', 
    descriptionZh: '尾巴上的火焰代表著它的生命力，高興時火焰會搖曳。',
    descriptionJa: '生まれたときから 尻尾に 炎が 灯っている。炎が 消えたとき その命は 終わる。',
    rarity: 'C', artColor: 'from-orange-800 to-red-900 border-orange-500', 
    imageUrl: 'https://images.pokemontcg.io/base1/46.png', evolvesTo: 'Charmeleon' 
  },
  { 
    id: 'f2', 
    name: 'Charmeleon', nameZh: '火恐龍', nameJa: 'リザード',
    type: 'Fire', stage: 'Stage 1', hp: 80, energyRequired: 2, 
    attackName: 'Flamethrower', attackNameZh: '噴射火焰', attackNameJa: 'かえんほうしゃ',
    damage: 30, 
    description: 'When it swings its burning tail, it raises temperature.', 
    descriptionZh: '揮舞熾熱的尾巴時，周圍的溫度會急速上升。',
    descriptionJa: '燃え盛る 尻尾を 振り回すと 周りの 温度が どんどん 上がり 敵を 苦しめる。',
    rarity: 'U', artColor: 'from-orange-700 to-red-800 border-red-500', 
    imageUrl: 'https://images.pokemontcg.io/base1/24.png', evolvesFrom: 'Charmander', evolvesTo: 'Charizard' 
  },
  { 
    id: 'f3', 
    name: 'Charizard', nameZh: '噴火龍', nameJa: 'リザードン',
    type: 'Fire', stage: 'Stage 2', hp: 120, energyRequired: 3, 
    attackName: 'Fire Spin', attackNameZh: '火焰旋渦', attackNameJa: 'ほ開のうず',
    damage: 100, 
    description: 'Spits fire that is hot enough to melt boulders.', 
    descriptionZh: '口中吐出的猛烈火焰，連岩石都能熔化。',
    descriptionJa: '口から 猛烈な 炎を 吐き出す。岩石を 溶かすほどの 熱さに 森を 火事に することもある。',
    rarity: 'UR', artColor: 'from-orange-600 to-red-950 border-yellow-400 border-2 shadow-orange-500/50 shadow-lg', 
    imageUrl: 'https://images.pokemontcg.io/base1/4.png', evolvesFrom: 'Charmeleon' 
  },
  { 
    id: 'f4', 
    name: 'Ponyta', nameZh: '小火馬', nameJa: 'ポニータ',
    type: 'Fire', stage: 'Basic', hp: 40, energyRequired: 1, 
    attackName: 'Smash Kick', attackNameZh: '突擊拍擊', attackNameJa: 'たいあたり',
    damage: 20, 
    description: 'Its hooves are 10 times harder than diamond.', 
    descriptionZh: '蹄子的硬度是鑽石的十倍，輕易能將人踩扁。',
    descriptionJa: '蹄の 硬さは ダイヤモンドの １０倍。何でも ぺしゃんこに 踏み潰してしまう。',
    rarity: 'C', artColor: 'from-amber-800 to-orange-950 border-orange-600', 
    imageUrl: 'https://images.pokemontcg.io/base1/60.png', evolvesTo: 'Rapidash' 
  },
  { 
    id: 'f5', 
    name: 'Rapidash', nameZh: '烈焰馬', nameJa: 'ギャロップ',
    type: 'Fire', stage: 'Stage 1', hp: 70, energyRequired: 2, 
    attackName: 'Agility', attackNameZh: '高速移動', attackNameJa: 'こうそくいどう',
    damage: 30, 
    description: 'Very competitive, this Pokémon chases anything fast.', 
    descriptionZh: '爭強好勝，只要看到移動迅速的物體就會想追上去。',
    descriptionJa: '走るものを見つけると 競争したくなる。猛烈な 速度で 追いかけてくる。',
    rarity: 'R', artColor: 'from-amber-700 to-orange-900 border-orange-500', 
    imageUrl: 'https://images.pokemontcg.io/base1/15.png', evolvesFrom: 'Ponyta' 
  },

  // --- WATER ---
  { 
    id: 'w1', 
    name: 'Squirtle', nameZh: '傑尼龜', nameJa: 'ゼニガメ',
    type: 'Water', stage: 'Basic', hp: 40, energyRequired: 1, 
    attackName: 'Bubble', attackNameZh: '泡泡', attackNameJa: 'あわ',
    damage: 10, 
    description: 'After birth, its back swells and hardens into a shell.', 
    descriptionZh: '出生後，背部會膨脹並硬化成堅固的龜殼。',
    descriptionJa: '生まれたあと 背中が 膨らんで 頑丈な 甲羅が できる。口から 強力な 泡を 吹く。',
    rarity: 'C', artColor: 'from-cyan-800 to-blue-900 border-cyan-500', 
    imageUrl: 'https://images.pokemontcg.io/base1/63.png', evolvesTo: 'Wartortle' 
  },
  { 
    id: 'w2', 
    name: 'Wartortle', nameZh: '卡咪龜', nameJa: 'カメール',
    type: 'Water', stage: 'Stage 1', hp: 70, energyRequired: 2, 
    attackName: 'Water Gun', attackNameZh: '水槍', attackNameJa: 'みずでっぽう',
    damage: 30, 
    description: 'Often hides in water to stalk prey.', 
    descriptionZh: '蓬鬆的毛尾巴是長壽的象徵，深受人們喜愛。',
    descriptionJa: 'よく 水中に 隠れて 獲物を 狙う。早く 泳ぐときに 耳を 動かして バランスを とる。',
    rarity: 'U', artColor: 'from-cyan-700 to-blue-800 border-blue-500', 
    imageUrl: 'https://images.pokemontcg.io/base1/42.png', evolvesFrom: 'Squirtle', evolvesTo: 'Blastoise' 
  },
  { 
    id: 'w3', 
    name: 'Blastoise', nameZh: '水箭龜', nameJa: 'カメックス',
    type: 'Water', stage: 'Stage 2', hp: 100, energyRequired: 3, 
    attackName: 'Hydro Pump', attackNameZh: '水炮', attackNameJa: 'ハイドロポンプ',
    damage: 60, 
    description: 'A brutal Pokémon with pressurized water jets.', 
    descriptionZh: '甲殼背面的噴射口會射出高壓水流，極具破壞力。',
    descriptionJa: '甲羅の 噴射口から 放たれる 水流は 分厚い 鉄板を も 容易に 貫く 威力。',
    rarity: 'UR', artColor: 'from-cyan-600 to-blue-950 border-yellow-400 border-2 shadow-cyan-500/50 shadow-lg', 
    imageUrl: 'https://images.pokemontcg.io/base1/2.png', evolvesFrom: 'Wartortle' 
  },
  { 
    id: 'w4', 
    name: 'Staryu', nameZh: '海星星', nameJa: 'ヒトデマン',
    type: 'Water', stage: 'Basic', hp: 40, energyRequired: 1, 
    attackName: 'Slap', attackNameZh: '拍擊', attackNameJa: 'はたく',
    damage: 10, 
    description: 'An enigmatic Pokémon that can regenerate any appendage.', 
    descriptionZh: '身體中央的紅寶石核心在夜空下會閃爍光芒。',
    descriptionJa: '体が ちぎれても 中央の コアが 残っていれば すぐに 再生して 元通りになる。',
    rarity: 'C', artColor: 'from-sky-800 to-blue-950 border-blue-600', 
    imageUrl: 'https://images.pokemontcg.io/base1/65.png', evolvesTo: 'Starmie' 
  },
  { 
    id: 'w5', 
    name: 'Starmie', nameZh: '寶石海星', nameJa: 'スターミー',
    type: 'Water', stage: 'Stage 1', hp: 60, energyRequired: 2, 
    attackName: 'Star Freeze', attackNameZh: '星狀冰凍', attackNameJa: 'フリーズボルト',
    damage: 30, 
    description: 'Its central core glows with seven rainbow colors.', 
    descriptionZh: '幾何形狀的身體結構讓人聯想到來自外太空的生命體。',
    descriptionJa: 'コアから 宇宙の 電波を 受信しているらしく 夜空を 見上げて 点滅する。',
    rarity: 'U', artColor: 'from-indigo-800 to-blue-900 border-cyan-600', 
    imageUrl: 'https://images.pokemontcg.io/base1/64.png', evolvesFrom: 'Staryu' 
  },

  // --- PREMIUM ART RARE (AR) CARDS (ULTRA SPECIAL ILLUSTS & HIGH RESELL VALUES) ---
  { 
    id: 'ar1', 
    name: 'Mew AR', nameZh: '夢幻 AR (全圖藝術)', nameJa: 'ミュウ AR (アートレア)',
    type: 'Psychic', stage: 'Basic', hp: 75, energyRequired: 1, 
    attackName: 'Astral Warp', attackNameZh: '星海躍遷', attackNameJa: 'アストラルワープ',
    damage: 40, 
    description: 'So rare that it is still said to be a mirage by many experts.', 
    descriptionZh: '極其珍貴的幻之寶可夢，常年隱匿於繁星燦爛的畫卷中。',
    descriptionJa: 'あまりの 珍しさに 多くの 学者からは 幻と すら 言われている。',
    rarity: 'AR', artColor: 'from-purple-600 via-pink-600 to-indigo-950 border-yellow-300 border-4 shadow-pink-500/80 shadow-2xl animate-pulse', 
    imageUrl: 'https://images.pokemontcg.io/promo/sm215.png'
  },
  { 
    id: 'ar2', 
    name: 'Pikachu AR', nameZh: '皮卡丘 AR (星夜森林)', nameJa: 'ピカチュウ AR (森の星空)',
    type: 'Lightning', stage: 'Basic', hp: 60, energyRequired: 1, 
    attackName: 'Cosmic Sparks', attackNameZh: '星河十萬伏特', attackNameJa: 'コズミックスパーク',
    damage: 30, 
    description: 'When several of these Pokémon gather, their electricity can cause lightning storms.', 
    descriptionZh: '當它在繪本般的夢幻星空下跳躍時，火花將化作彩虹。',
    descriptionJa: '数匹の ピカチュウが 集まると その電気は 激しい 雷雲を 形成することがある。',
    rarity: 'AR', artColor: 'from-amber-400 via-yellow-500 to-emerald-950 border-yellow-300 border-4 shadow-yellow-500/80 shadow-2xl', 
    imageUrl: 'https://images.pokemontcg.io/promo/sm227.png'
  },
  { 
    id: 'ar3', 
    name: 'Charizard AR', nameZh: '噴火龍 AR (末日崩裂)', nameJa: 'リザードン AR (アースバスター)',
    type: 'Fire', stage: 'Stage 2', hp: 130, energyRequired: 3, 
    attackName: 'Supernova Blast', attackNameZh: '超新星爆焰', attackNameJa: 'スーパーノヴァブラスト',
    damage: 110, 
    description: 'Breaths fire of unbelievable heat, transforming the canvas to deep crimson.', 
    descriptionZh: '極致藝術繪製的噴火龍。雙翼燃燒著來自宇宙盡頭的恆星之火。',
    descriptionJa: '信じがたい 熱度の 炎を 吐き出し 辺りの 空間を 紅蓮に 染め上げる。',
    rarity: 'AR', artColor: 'from-red-600 via-orange-500 to-amber-950 border-yellow-300 border-4 shadow-red-500/80 shadow-2xl animate-pulse', 
    imageUrl: 'https://images.pokemontcg.io/base1/4.png', evolvesFrom: 'Charmeleon'
  },
  { 
    id: 'ar4', 
    name: 'Blastoise AR', nameZh: '水箭龜 AR (深海神殿)', nameJa: 'カメックス AR (海底の神殿)',
    type: 'Water', stage: 'Stage 2', hp: 110, energyRequired: 3, 
    attackName: 'Oceanic Vortex', attackNameZh: '大洋深淵渦流', attackNameJa: 'オーシャニックボルテックス',
    damage: 70, 
    description: 'Equipped with heavy water cannons that shoot subzero blasts.', 
    descriptionZh: '沉入蔚藍海底遺蹟的神聖水箭龜，噴射出的高壓水柱能貫穿鐵壁。',
    descriptionJa: '重厚な ウォーターキャノンから 氷点下の 激流を 噴射する。',
    rarity: 'AR', artColor: 'from-blue-600 via-cyan-500 to-indigo-950 border-cyan-300 border-4 shadow-blue-500/80 shadow-2xl', 
    imageUrl: 'https://images.pokemontcg.io/base1/2.png', evolvesFrom: 'Wartortle'
  },
  { 
    id: 'ar5', 
    name: 'Venusaur AR', nameZh: '妙蛙花 AR (太古自然)', nameJa: 'フシギバナ AR (太古のジャングル)',
    type: 'Grass', stage: 'Stage 2', hp: 110, energyRequired: 3, 
    attackName: 'Primeval Jungle', attackNameZh: '原始雨林怒嘯', attackNameJa: 'プライミバルジャングル',
    damage: 70, 
    description: 'Its back blossom emits a sweet scent that captivates all.', 
    descriptionZh: '背上盛開著太古秘境之花的妙蛙花，花香能使戰場化為森林。',
    descriptionJa: '背中の 大輪から 漂う 甘い 香りは 周りの すべての 生命を 魅了する。',
    rarity: 'AR', artColor: 'from-emerald-600 via-green-500 to-teal-950 border-emerald-300 border-4 shadow-emerald-500/80 shadow-2xl', 
    imageUrl: 'https://images.pokemontcg.io/base1/15.png', evolvesFrom: 'Ivysaur'
  },

  // --- TRAINER CARDS ---
  { 
    id: 't1', 
    name: 'Professor Oak', nameZh: '大木博士', nameJa: 'オーキド博士',
    type: 'Trainer', subtype: 'Supporter', 
    description: 'Discard your hand and draw 5 fresh cards from your deck.', 
    descriptionZh: '捨棄所有手牌，並從牌組抽出 5 張新牌。', 
    descriptionJa: '自分の手札をすべてトラッシュし、山札を5枚引く。',
    effect: 'DRAW_5', rarity: 'R', artColor: 'from-slate-700 to-neutral-800 border-slate-500', 
    imageUrl: 'https://images.pokemontcg.io/base1/88.png' 
  },
  { 
    id: 't2', 
    name: 'Super Energy Retrieval', nameZh: '超級能量回收', nameJa: 'スーパーエネルギー回収',
    type: 'Trainer', subtype: 'Item', 
    description: 'Search deck for 1 Basic Pokémon and place it on Bench.', 
    descriptionZh: '從牌組搜尋 1 張基礎寶可夢，並放置於備戰區。', 
    descriptionJa: '山札からたねポケモンを1枚選び、ベンチに出す。',
    effect: 'SEARCH_BASIC', rarity: 'U', artColor: 'from-slate-700 to-neutral-800 border-green-500', 
    imageUrl: 'https://images.pokemontcg.io/base1/83.png' 
  },
  { 
    id: 't3', 
    name: 'Potion', nameZh: '傷藥', nameJa: 'きずぐすり',
    type: 'Trainer', subtype: 'Item', 
    description: 'Heal 60 damage from your Active Pokémon immediately.', 
    descriptionZh: '恢復您的戰鬥寶可夢 60 點傷害。', 
    descriptionJa: '自分のバトルポケモン1匹のHPを「60」回復する。',
    effect: 'HEAL_60', rarity: 'C', artColor: 'from-slate-700 to-neutral-800 border-rose-500', 
    imageUrl: 'https://images.pokemontcg.io/base1/94.png' 
  },
  { 
    id: 't4', 
    name: 'Gust of Wind', nameZh: '突風', nameJa: '突風',
    type: 'Trainer', subtype: 'Supporter', 
    description: 'Switch your opponent\'s Active with 1 of their benched targets.', 
    descriptionZh: '強制將對手的戰鬥寶可夢與其備戰區的寶可夢進行交換。', 
    descriptionJa: '相手のバトルポケモンを、ベンチポケモンと入れ替える。',
    effect: 'BOSS_SWITCH', rarity: 'R', artColor: 'from-slate-700 to-neutral-800 border-orange-500', 
    imageUrl: 'https://images.pokemontcg.io/base1/93.png' 
  },

  // --- ENERGY CARDS ---
  { id: 'e1', name: 'Grass Energy', nameZh: '草之基本能量', nameJa: '基本草エネルギー', type: 'Energy', energyType: 'Grass', rarity: 'C', artColor: 'from-emerald-800 to-green-950 border-emerald-400', imageUrl: 'https://images.pokemontcg.io/base1/99.png' },
  { id: 'e2', name: 'Fire Energy', nameZh: '火之基本能量', nameJa: '基本炎エネルギー', type: 'Energy', energyType: 'Fire', rarity: 'C', artColor: 'from-orange-800 to-red-950 border-orange-400', imageUrl: 'https://images.pokemontcg.io/base1/98.png' },
  { id: 'e3', name: 'Water Energy', nameZh: '水之基本能量', nameJa: '基本水エネルギー', type: 'Energy', energyType: 'Water', rarity: 'C', artColor: 'from-cyan-800 to-blue-950 border-cyan-400', imageUrl: 'https://images.pokemontcg.io/base1/102.png' },
  { id: 'e4', name: 'Psychic Energy', nameZh: '超之基本能量', nameJa: '基本超エネルギー', type: 'Energy', energyType: 'Psychic', rarity: 'C', artColor: 'from-purple-800 to-indigo-950 border-purple-400', imageUrl: 'https://images.pokemontcg.io/base1/101.png' },
  { id: 'e5', name: 'Lightning Energy', nameZh: '雷之基本能量', nameJa: '基本雷エネルギー', type: 'Energy', energyType: 'Lightning', rarity: 'C', artColor: 'from-yellow-600 to-amber-950 border-yellow-400', imageUrl: 'https://images.pokemontcg.io/base1/97.png' }
];

const CARD_RESELL_VALUES = {
  'C': 10,
  'U': 20,
  'R': 35,
  'SR': 70,
  'UR': 120,
  'AR': 250
};

const EXPANSION_PACKS = [
  { id: 'p1', name: 'Blazing Heat Base', nameZh: '烈焰基礎包', nameJa: '燃え盛る炎', price: 40, theme: 'Fire', desc: 'Cheap startup pack filled with Ponytas and basic Fire energies.', descZh: '平價實惠的火系基礎包，富含小火馬與火能量。', descJa: 'ポニータや基本エネルギーを収録した、手軽な炎タイプパック。' },
  { id: 'p2', name: 'Hydro Torrent Base', nameZh: '水流基礎包', nameJa: '湧き決る water', price: 40, theme: 'Water', desc: 'Standard starter water pack containing Staryus & generic trainers.', descZh: '水系入門包，適合收集海星星與基礎傷藥。', descJa: 'ヒトデマンやきずぐすりを集めやすい、初心者向け水パック。' },
  { id: 'p3', name: 'Solar Sprout Base', nameZh: '綠意草木包', nameJa: '芽生える草', price: 40, theme: 'Grass', desc: 'Standard starter grass pack containing Nidorans and support elements.', descZh: '草系基礎卡包，適合收集尼多家族。', descJa: 'ニドランや基本草エネルギーが詰まった安価な草パック。' },
  { id: 'p4', name: 'Volcanic Inferno', nameZh: '火山地獄高級包', nameJa: '爆熱火山', price: 80, theme: 'Fire', desc: 'High chance of pulling Charmeleon and Legendary Charizard.', descZh: '極高機率獲得火恐龍，以及傳奇噴火龍！', descJa: 'リザードや、超高火力リザードンを入手しやすい高熱パック。' },
  { id: 'p5', name: 'Abyssal Ocean', nameZh: '深海巨浪高級包', nameJa: '深海のアビス', price: 80, theme: 'Water', desc: 'Unlock elite Water units like Starmie & Blastoise.', descZh: '解鎖高階水系主力寶石海星與巨砲水箭龜！', descJa: 'スターミーや、カメックスなど強力な水タイプを狙うならこれ。' },
  { id: 'p6', name: 'Jungle Overgrowth', nameZh: '茂密叢林高級包', nameJa: '密林のオーバーグロウ', price: 80, theme: 'Grass', desc: 'Uncover Venusaur & Nidoking heavy grass strikers.', descZh: '發掘妙蛙花及尼多王等草系攻守巨獸。', descJa: 'フシギバナやニドキングなど、高HPの草タイプが集うパック。' },
  { id: 'p7', name: 'Trainer Tactics', nameZh: '大師教練戰術包', nameJa: 'トレーナーズ・タクティクス', price: 60, theme: 'Trainer', desc: 'Exclusively contains vintage Item & Supporter cards.', descZh: '專屬戰術卡包。只包含大木博士、傷藥、突風等。', descJa: 'オーキド博士や突風などのトレーナーカードだけを特別に収録。' },
  { id: 'p8', name: 'Energy Charge Pack', nameZh: '基本能量補充包', nameJa: 'エネルギーパック', price: 20, theme: 'Energy', desc: 'Extremely cheap energy cards to fuel custom high-tier decks.', descZh: '極為廉價的基本草、火、水、雷、超能量卡補充專區。', descJa: '各種基本エネルギーが超格安で手に入る充電用パック。' },
  { id: 'p9', name: 'Classic Retro Base Set', nameZh: '經典復古初代包', nameJa: 'クラシック・ベースセット', price: 100, theme: 'Mixed', desc: 'Highly sought after original mixed cards with high foil probability.', descZh: '復刻1999初代混合卡包，隨機帶有高階閃卡。', descJa: '1999年初期パックを忠実に再現。高確率でレアホロが降臨。' },
  { id: 'p10', name: 'Art Rare Collector Pack', nameZh: 'AR 全圖藝術大師包', nameJa: 'アートレア・極選コレクターパック', price: 180, theme: 'AR', desc: 'Ultra-luxurious premium collection. Highest chance of drawing brand new legendary Art Rare (AR) cards.', descZh: '奢華殿堂級收集包。極高機率開出炫彩精緻的夢幻 AR、皮卡丘 AR 以及三主寵全圖藝術卡！', descJa: '極めて贅沢。最高峰のAR（アートレア）カードを最高確率で封入したコレクターズパック。' }
];

const ARENA_CHALLENGES = [
  // --- EXISTING (9 CHALLENGES) ---
  {
    id: 'ch_joey',
    bossName: 'Bug Catcher Joey', bossNameZh: '捕蟲少年 小傑', bossNameJa: 'むしとりしょうねん ジョーイ',
    bossAvatar: '🐛', rewardCoins: 80, xpReward: 40, difficulty: 'Easy', difficultyZh: '簡單', difficultyJa: 'イージー',
    deckArchetype: 'Grass', modifier: 'Swarm Focus: Grass units have faster activation costs.',
    modifierZh: '蟲群效應：草系寶可夢上場所需能量需求降低。',
    modifierJa: 'むしのしらせ: 草タイプポケモンのワザエネルギーが少し軽減される。'
  },
  {
    id: 'ch_brock',
    bossName: 'Gym Leader Brock', bossNameZh: '道館館主 小剛', bossNameJa: 'タケシ (ニビジム)',
    bossAvatar: '🪨', rewardCoins: 150, xpReward: 60, difficulty: 'Easy', difficultyZh: '簡單', difficultyJa: 'イージー',
    deckArchetype: 'Grass', modifier: 'Rock Fortress: Opponent cards have extra defensive fortitude.',
    modifierZh: '岩石壁壘：對手卡牌將獲得 10 點基礎傷害減免。',
    modifierJa: 'いわのとりで: 相手ポケモンの受けるダメージが常に10軽減される。'
  },
  {
    id: 'ch_misty',
    bossName: 'Gym Leader Misty', bossNameZh: '道館館主 小霞', bossNameJa: 'カスミ (ハナダジム)',
    bossAvatar: '💧', rewardCoins: 250, xpReward: 100, difficulty: 'Medium', difficultyZh: '中等', difficultyJa: 'ノーマル',
    deckArchetype: 'Water', modifier: 'Hydro Torrent: Opponent starts the battle with active Blastoise.',
    modifierZh: '水流湍急：對手將直接以水箭龜作為戰鬥主力登場。',
    modifierJa: '激流: 相手は最初から強力なカメックスをバトル場に出して開始する。'
  },
  {
    id: 'ch_surge',
    bossName: 'Gym Leader Lt. Surge', bossNameZh: '馬志士 隊長', bossNameJa: 'マチス (クチバジム)',
    bossAvatar: '⚡', rewardCoins: 300, xpReward: 120, difficulty: 'Medium', difficultyZh: '中等', difficultyJa: 'ノーマル',
    deckArchetype: 'Mixed', modifier: 'Static Field: Attacking opponent active causes recoil to self.',
    modifierZh: '電磁靜電：每次您發動攻擊時，將受到 10 點靜電反彈傷害。',
    modifierJa: 'せいでんき: 攻撃する度に自分のバトルポケモンも10ダメージ受ける。'
  },
  {
    id: 'ch_erika',
    bossName: 'Gym Leader Erika', bossNameZh: '道館館主 莉佳', bossNameJa: 'エリカ (タマムシジム)',
    bossAvatar: '🌹', rewardCoins: 350, xpReward: 150, difficulty: 'Hard', difficultyZh: '困難', difficultyJa: 'ハード',
    deckArchetype: 'Grass', modifier: 'Nature Heal: Opponent active restores 20 HP at start of each turn.',
    modifierZh: '芳香精油：對手戰鬥寶可夢在每回合開始時自動回復 20 HP。',
    modifierJa: 'しぜんかいふく: 相手はターン毎にHPを20回復する。'
  },
  {
    id: 'ch_red',
    bossName: 'Elite Champion Red', bossNameZh: '傳奇冠軍 小智 (Red)', bossNameJa: 'チャンピオン・レッド',
    bossAvatar: '🔥', rewardCoins: 450, xpReward: 180, difficulty: 'Hard', difficultyZh: '困難', difficultyJa: 'ハード',
    deckArchetype: 'Fire', modifier: 'Crimson Apocalypse: Opponent active units start fully charged with fire energies.',
    modifierZh: '深紅末日：對手的出戰火系寶可夢自帶充滿的三顆火能量。',
    modifierJa: 'プロミネンス: 相手のバトルポケモンは最初から基本エネルギーが3枚付着している。'
  },
  {
    id: 'ch_sabrina',
    bossName: 'Gym Leader Sabrina', bossNameZh: '道館館主 娜姿', bossNameJa: 'ナツメ (ヤマブキジム)',
    bossAvatar: '🔮', rewardCoins: 500, xpReward: 200, difficulty: 'Expert', difficultyZh: '專家', difficultyJa: 'エキスパート',
    deckArchetype: 'Mixed', modifier: 'Psychic Barrier: Active units take 30% reduced damage.',
    modifierZh: '超能屏障：對手場上主力享有 30% 的強效傷害減免。',
    modifierJa: 'サイコバリア: 相手が受けるダメージがすべて30%カットされる。'
  },
  {
    id: 'ch_oak',
    bossName: 'Grand Master Professor Oak', bossNameZh: '大木大師級教授', bossNameJa: 'オーキド博士 (グランドマスター)',
    bossAvatar: '🎓', rewardCoins: 600, xpReward: 250, difficulty: 'Expert', difficultyZh: '專家', difficultyJa: 'エキスパート',
    deckArchetype: 'Mixed', modifier: 'Elder Knowledge: Opponent draws 2 extra cards at start of each turn.',
    modifierZh: '長者智慧：對手在每回合開始時將額外多抽取 2 張卡。',
    modifierJa: '博士の英知: 相手は毎ターンの開始時に山札をさらに2枚多く引く。'
  },
  {
    id: 'ch_giovanni',
    bossName: 'Giovanni Boss of Team Rocket', bossNameZh: '火箭隊總帥 坂木老大', bossNameJa: 'サカキ (ロケット団)',
    bossAvatar: '🕶️', rewardCoins: 800, xpReward: 350, difficulty: 'Legendary', difficultyZh: '傳奇', difficultyJa: 'レジェンダリー',
    deckArchetype: 'Mixed', modifier: 'Shadow Force: Opponent units have +40 HP health pool.',
    modifierZh: '闇影掌控：對手所有上場的寶可夢基礎 HP 上限增加 40 點。',
    modifierJa: 'シャドーフォース: 相手ポケモンの最大HPがすべて40アップする。'
  },

  // --- NEW 20 CHALLENGES ---
  {
    id: 'ch_coby',
    bossName: 'Bug Catcher Coby', bossNameZh: '捕蟲少年 柯比', bossNameJa: 'むしとり コビー',
    bossAvatar: '🕸️', rewardCoins: 90, xpReward: 45, difficulty: 'Easy', difficultyZh: '簡單', difficultyJa: 'イージー',
    deckArchetype: 'Grass', modifier: 'Web Sticky: Your Active retreat cost is increased.',
    modifierZh: '黏稠蟲網：您的出戰寶可夢防禦點降低 5 點。',
    modifierJa: 'いとをはく: あなたのバトルポケモンの防御力が少し低下する。'
  },
  {
    id: 'ch_carrie',
    bossName: 'Lass Carrie', bossNameZh: '野餐少女 凱莉', bossNameJa: 'ピクニックのキャリー',
    bossAvatar: '👒', rewardCoins: 100, xpReward: 50, difficulty: 'Easy', difficultyZh: '簡單', difficultyJa: 'イージー',
    deckArchetype: 'Grass', modifier: 'Garden Breeze: Grass types receive slightly boosted damage.',
    modifierZh: '花園微風：草系基礎攻擊力額外增加 5 點。',
    modifierJa: 'はなのまい: 草タイプの基本攻撃力が5アップ。'
  },
  {
    id: 'ch_tiffany',
    bossName: 'Beauty Tiffany', bossNameZh: '大姐姐 蒂芬妮', bossNameJa: 'おとなのおねえさん ティファニー',
    bossAvatar: '💅', rewardCoins: 110, xpReward: 55, difficulty: 'Easy', difficultyZh: '簡單', difficultyJa: 'イージー',
    deckArchetype: 'Water', modifier: 'Seductive Spray: Trainer heal cards gain extra healing.',
    modifierZh: '誘惑水霧：所有傷藥的回復效果提升 10 點。',
    modifierJa: 'みわくのミスト: 傷薬の回復効果が10プラスされる。'
  },
  {
    id: 'ch_richard',
    bossName: 'Swimmer Richard', bossNameZh: '游泳健將 理查', bossNameJa: 'かいパンやろう リチャード',
    bossAvatar: '🏊', rewardCoins: 120, xpReward: 60, difficulty: 'Easy', difficultyZh: '簡單', difficultyJa: 'イージー',
    deckArchetype: 'Water', modifier: 'Surf Ride: Water attacks get bonus punch.',
    modifierZh: '巨浪衝浪：水系寶可夢上場時，基礎 HP 增加 10 點。',
    modifierJa: 'なみのり: 水ポケモンの最大HPが10アップ。'
  },
  {
    id: 'ch_clark',
    bossName: 'Hiker Clark', bossNameZh: '登山客 克拉克', bossNameJa: 'やまおとこ クラーク',
    bossAvatar: '🧗', rewardCoins: 130, xpReward: 65, difficulty: 'Easy', difficultyZh: '簡單', difficultyJa: 'イージー',
    deckArchetype: 'Fire', modifier: 'Mountain Grit: Opponent basic units have 70 base HP.',
    modifierZh: '山脈堅韌：對手的所有基礎寶可夢初始血量額外增加 15 點。',
    modifierJa: 'がんせき: 相手のたねポケモンのHPが15アップ。'
  },
  {
    id: 'ch_dick',
    bossName: 'Firebreather Dick', bossNameZh: '噴火野郎 迪克', bossNameJa: 'ひふきやろう ディック',
    bossAvatar: '👺', rewardCoins: 160, xpReward: 70, difficulty: 'Medium', difficultyZh: '中等', difficultyJa: 'ノーマル',
    deckArchetype: 'Fire', modifier: 'Spitfire: Opponent active burns for 10 extra damage.',
    modifierZh: '烈焰狂吐：對手的火系攻擊會造成額外 10 點灼燒傷害。',
    modifierJa: 'ひふき: 相手の炎ポケモンのワザダメージが常に10アップ。'
  },
  {
    id: 'ch_hugo',
    bossName: 'Gambler Hugo', bossNameZh: '博弈賭徒 雨果', bossNameJa: 'ギャンブラー ヒューゴ',
    bossAvatar: '🎲', rewardCoins: 180, xpReward: 80, difficulty: 'Medium', difficultyZh: '中等', difficultyJa: 'ノーマル',
    deckArchetype: 'Mixed', modifier: 'Double or Nothing: Opponent has a 30% chance to dodge your attacks.',
    modifierZh: '雙倍奉還：對手有 30% 機率完全閃避您的任何攻擊。',
    modifierJa: 'よけまくり: 相手は30%の確率で攻撃を回避する。'
  },
  {
    id: 'ch_brent',
    bossName: 'Cue Ball Brent', bossNameZh: '暴走族 布倫特', bossNameJa: 'ぼうそうぞく ブレント',
    bossAvatar: '🏍️', rewardCoins: 200, xpReward: 90, difficulty: 'Medium', difficultyZh: '中等', difficultyJa: 'ノーマル',
    deckArchetype: 'Mixed', modifier: 'Heavy Thrash: Attacks cause standard recoil to self.',
    modifierZh: '重金屬碰撞：對手攻擊威力大增，但每次攻擊也會自傷 10 點。',
    modifierJa: 'とっこう: 攻撃力が高いが攻撃時に相手自身も10ダメージ受ける。'
  },
  {
    id: 'ch_johan',
    bossName: 'Psychic Johan', bossNameZh: '超能力者 約翰', bossNameJa: 'エスパー ヨハン',
    bossAvatar: '🔮', rewardCoins: 220, xpReward: 95, difficulty: 'Medium', difficultyZh: '中等', difficultyJa: 'ノーマル',
    deckArchetype: 'Mixed', modifier: 'Mind Control: Hand cards selection is locked randomly.',
    modifierZh: '意念封鎖：每回合結束時隨機捨棄您的一張手牌。',
    modifierJa: 'サイコキネシス: 毎ターン終了時にあなたの手札をランダムに1枚捨てる。'
  },
  {
    id: 'ch_vincent',
    bossName: 'Tamer Vincent', bossNameZh: '馴獸師 文森特', bossNameJa: 'じゅうしん ヴィンセント',
    bossAvatar: '🦁', rewardCoins: 240, xpReward: 100, difficulty: 'Medium', difficultyZh: '中等', difficultyJa: 'ノーマル',
    deckArchetype: 'Grass', modifier: 'Feral Might: Basic units hit 10 DMG harder.',
    modifierZh: '野性咆哮：對手所有基礎卡攻擊力增加 10 點。',
    modifierJa: 'ほうこう: 相手のすべてのたねポケモンのダメージが10アップ。'
  },
  {
    id: 'ch_rocket_m',
    bossName: 'Rocket Grunt Male', bossNameZh: '火箭隊手下 (男)', bossNameJa: 'ロケットだんのしたっぱ (男)',
    bossAvatar: '🕵️', rewardCoins: 280, xpReward: 110, difficulty: 'Hard', difficultyZh: '困難', difficultyJa: 'ハード',
    deckArchetype: 'Mixed', modifier: 'Steal Energy: Attacks have a chance to discard your active energy.',
    modifierZh: '能量劫持：每次對手發動攻擊，有 50% 機率清除您的出戰寶可夢一顆能量。',
    modifierJa: 'エネカット: 攻撃時、50%の確率であなたのバトルエネルギーを1枚トラッシュする。'
  },
  {
    id: 'ch_rocket_f',
    bossName: 'Rocket Grunt Female', bossNameZh: '火箭隊手下 (女)', bossNameJa: 'ロケットだんのしたっぱ (女)',
    bossAvatar: '👩‍🎤', rewardCoins: 290, xpReward: 115, difficulty: 'Hard', difficultyZh: '困難', difficultyJa: 'ハード',
    deckArchetype: 'Mixed', modifier: 'Poison Gas: Active starts with 20 starting damage.',
    modifierZh: '毒瓦斯瀰漫：您的出戰寶可夢上場時立刻承受 20 點傷害。',
    modifierJa: 'どくガス: あなたのバトルポケモンはバトル場に出た瞬間20ダメージ受ける。'
  },
  {
    id: 'ch_dalton',
    bossName: 'Juggler Dalton', bossNameZh: '雜耍藝人 道爾頓', bossNameJa: 'ジャグラー ダルトン',
    bossAvatar: '🤹', rewardCoins: 310, xpReward: 120, difficulty: 'Hard', difficultyZh: '困難', difficultyJa: 'ハード',
    deckArchetype: 'Mixed', modifier: 'Fast Swap: Opponent constantly rotates its active to bench.',
    modifierZh: '快速輪轉：對手出戰寶可夢受到致命傷時，有 50% 機率保留 10 HP 退回備戰區。',
    modifierJa: 'きあいのタスキ: 相手は気絶するダメージを受けた時50%の確率でHP10で耐える。'
  },
  {
    id: 'ch_aaron',
    bossName: 'Cooltrainer Aaron', bossNameZh: '精英訓練家 亞倫', bossNameJa: 'エリートトレーナー アロン',
    bossAvatar: '🕶️', rewardCoins: 330, xpReward: 130, difficulty: 'Hard', difficultyZh: '困難', difficultyJa: 'ハード',
    deckArchetype: 'Mixed', modifier: 'Master Strategy: Draws 1 card whenever you draw a card.',
    modifierZh: '策略大師：當您打出訓練家卡時，對手也會立刻從牌組抽取 1 張卡。',
    modifierJa: 'せんりゃく: あなたがトレーナーカードを使う度、相手も山札を1枚引く。'
  },
  {
    id: 'ch_irene',
    bossName: 'Cooltrainer Irene', bossNameZh: '精英訓練家 艾琳', bossNameJa: 'エリートトレーナー アイリーン',
    bossAvatar: '💅', rewardCoins: 340, xpReward: 135, difficulty: 'Hard', difficultyZh: '困難', difficultyJa: 'ハード',
    deckArchetype: 'Mixed', modifier: 'Guard Fortress: Opponent cards take 20 less damage from Stage 2 units.',
    modifierZh: '鋼鐵防衛：對手受到您的 Stage 2 進化型攻擊傷害減少 20 點。',
    modifierJa: 'たいしん: 相手は進化したポケモンからのダメージを20軽減する。'
  },
  {
    id: 'ch_lorelei',
    bossName: 'Elite Four Lorelei', bossNameZh: '四天王 科拿', bossNameJa: 'カンナ (してんのう)',
    bossAvatar: '❄️', rewardCoins: 480, xpReward: 190, difficulty: 'Expert', difficultyZh: '專家', difficultyJa: 'エキスパート',
    deckArchetype: 'Water', modifier: 'Blizzard Shield: Attacks reduce active unit damage limits.',
    modifierZh: '冰霜暴雪：對手的所有水屬性與冰系攻擊額外增傷 20 點。',
    modifierJa: 'ふぶき: 相手の水タイプのすべての攻撃ダメージが20アップ。'
  },
  {
    id: 'ch_bruno',
    bossName: 'Elite Four Bruno', bossNameZh: '四天王 希巴', bossNameJa: 'シバ (してんのう)',
    bossAvatar: '🥋', rewardCoins: 490, xpReward: 195, difficulty: 'Expert', difficultyZh: '專家', difficultyJa: 'エキスパート',
    deckArchetype: 'Grass', modifier: 'Fist Fortitude: Attacks cause extra raw physical damage.',
    modifierZh: '剛毅鐵拳：對手場上的出戰寶可夢不會受到克制雙倍屬性傷害。',
    modifierJa: 'がんじょう: 相手の弱点属性によるダメージ2倍効果を無効化する。'
  },
  {
    id: 'ch_agatha',
    bossName: 'Elite Four Agatha', bossNameZh: '四天王 菊子', bossNameJa: 'キクコ (してんのう)',
    bossAvatar: '👵', rewardCoins: 520, xpReward: 210, difficulty: 'Expert', difficultyZh: '專家', difficultyJa: 'エキスパート',
    deckArchetype: 'Mixed', modifier: 'Curse Bond: When opponent active is hit, you take 10 recoil damage.',
    modifierZh: '怨念詛咒：對手主力寶可夢每次受到傷害，將會反彈 15% 的傷害給您的主力。',
    modifierJa: 'のろいのおふだ: ダメージを受ける時、その15%をあなたのポケモンに跳ね返す。'
  },
  {
    id: 'ch_lance',
    bossName: 'Elite Champion Lance', bossNameZh: '四天王 渡', bossNameJa: 'ワタル (チャンピオン)',
    bossAvatar: '🐉', rewardCoins: 580, xpReward: 240, difficulty: 'Expert', difficultyZh: '專家', difficultyJa: 'エキスパート',
    deckArchetype: 'Fire', modifier: 'Dragon Breath: Attacks hit both active and bench units.',
    modifierZh: '龍之怒吼：對手發動攻擊時，將對您的備戰區所有人額外造成 10 點濺射傷害。',
    modifierJa: 'りゅうのいぶき: 攻撃時、あなたのベンチポケモン全員にも10ダメージ与える。'
  },
  {
    id: 'ch_blue',
    bossName: 'Rival Blue', bossNameZh: '宿敵 綠茂 (Blue)', bossNameJa: 'グリーン (ライバル)',
    bossAvatar: '👑', rewardCoins: 900, xpReward: 400, difficulty: 'Legendary', difficultyZh: '傳奇', difficultyJa: 'レジェンダリー',
    deckArchetype: 'Mixed', modifier: 'Champion Synergy: Opponent starts with Charizard, Blastoise and Venusaur loaded.',
    modifierZh: '冠軍威能：對手牌組血量全部額外提升 30 點，且對手起手即可抽 10 張牌。',
    modifierJa: 'カリスマ: 相手の最大HPが30アップし、初期手札が10枚に増強される。'
  }
];

const COLLECTOR_QUESTS = [
  {
    id: 'q_first_foil',
    name: 'Shiny Sparkle', nameZh: '閃爍初體驗', nameJa: 'シャイニースパーク',
    description: 'Pull any R, SR, UR, or AR rarity card.',
    descriptionZh: '從任意卡包中抽中一張 R、SR、UR 或 AR 等級的閃卡。',
    descriptionJa: 'R、SR、UR、ARのいずれかのレアカードを1枚引く。',
    rewardCoins: 150, rewardXp: 80,
    check: (col) => col.some(id => ['R', 'SR', 'UR', 'AR'].includes(ALL_CARDS_DATABASE.find(c => c.id === id)?.rarity))
  },
  {
    id: 'q_mew_collector',
    name: 'Mythical Encounter', nameZh: '幻之遇見：夢幻 AR', nameJa: '幻との遭遇: ミュウAR',
    description: 'Pull Mew AR from the Art Rare Pack.',
    descriptionZh: '成功在 AR 全圖大師包中抽中一張極致稀有的「夢幻 AR」。',
    descriptionJa: 'アートレアパックから「ミュウAR」を1枚引く。',
    rewardCoins: 500, rewardXp: 250,
    check: (col) => col.includes('ar1')
  },
  {
    id: 'q_pika_collector',
    name: 'Sparkling Forest', nameZh: '星夜相遇：皮卡丘 AR', nameJa: '星空の出会い: ピカチュウAR',
    description: 'Pull Pikachu AR from the Art Rare Pack.',
    descriptionZh: '成功在 AR 全圖大師包中抽中一張唯美星夜的「皮卡丘 AR」。',
    descriptionJa: 'アートレアパックから「ピカチュウAR」を1枚引く。',
    rewardCoins: 400, rewardXp: 200,
    check: (col) => col.includes('ar2')
  },
  {
    id: 'q_starter_master',
    name: 'Kanto Trio Masters', nameZh: '初代御三家大集結', nameJa: 'カントー御三家マスター',
    description: 'Collect all three Stage 2 starters (Charizard, Blastoise, Venusaur).',
    descriptionZh: '同時擁有初代關都御三家 Stage 2 終極進化形態：噴火龍、水箭龜與妙蛙花。',
    descriptionJa: 'リザードン、カメックス、フシギバナの最終進化3種をすべて揃える。',
    rewardCoins: 800, rewardXp: 400,
    check: (col) => col.includes('f3') && col.includes('w3') && col.includes('g3')
  },
  {
    id: 'q_art_guild',
    name: 'Art Gallery Guild', nameZh: '全圖藝術大師堂', nameJa: 'アートギャラリー',
    description: 'Collect any 3 distinct AR cards.',
    descriptionZh: '收集到至少 3 張不同的超優美 AR 全圖藝術卡片。',
    descriptionJa: '異なるAR（アートレア）カードを3枚以上揃える。',
    rewardCoins: 1000, rewardXp: 500,
    check: (col) => {
      const arIds = ['ar1', 'ar2', 'ar3', 'ar4', 'ar5'];
      const ownedArs = arIds.filter(id => col.includes(id));
      return ownedArs.length >= 3;
    }
  },
  {
    id: 'q_pokedex_25',
    name: 'Pokedex Research', nameZh: '關都大英圖鑑研究', nameJa: 'カントー図鑑研究',
    description: 'Have at least 15 unique cards in your collection.',
    descriptionZh: '卡牌圖鑑解鎖度提升：背包中擁有至少 15 種不同種類的卡牌。',
    descriptionJa: 'コレクションの図鑑登録数が15種類以上に達する。',
    rewardCoins: 400, rewardXp: 200,
    check: (col) => (new Set(col)).size >= 15
  }
];

const STARTER_PACK_GRASS_FIRE = [
  ...Array(4).fill('g1'), 
  ...Array(4).fill('g2'), 
  ...Array(3).fill('g3'), 
  ...Array(4).fill('f1'), 
  ...Array(4).fill('f2'), 
  ...Array(3).fill('f3'), 
  ...Array(4).fill('t1'), 
  ...Array(4).fill('t2'), 
  ...Array(4).fill('t3'), 
  ...Array(4).fill('t4'), 
  ...Array(13).fill('e1'), 
  ...Array(13).fill('e2')  
];

const STARTER_PACK_WATER_GRASS = [
  ...Array(4).fill('w1'), 
  ...Array(4).fill('w2'), 
  ...Array(3).fill('w3'), 
  ...Array(4).fill('g4'), 
  ...Array(4).fill('g5'), 
  ...Array(3).fill('g6'), 
  ...Array(4).fill('t1'), 
  ...Array(4).fill('t2'), 
  ...Array(4).fill('t3'), 
  ...Array(4).fill('t4'), 
  ...Array(13).fill('e3'), 
  ...Array(13).fill('e1')  
];

const INITIAL_FRIENDS_LIST = [
  { id: 'fr1', name: 'Ash Ketchum', avatar: '⚡', online: true, deckArchetype: 'Fire', winCount: 42 },
  { id: 'fr2', name: 'Misty Waterflower', avatar: '💧', online: true, deckArchetype: 'Water', winCount: 38 },
  { id: 'fr3', name: 'Brock Stone', avatar: '🪨', online: false, deckArchetype: 'Grass', winCount: 25 },
  { id: 'fr4', name: 'Professor Oak', avatar: '🎓', online: true, deckArchetype: 'Mixed', winCount: 99 }
];

const LOCALES = {
  en: {
    lobby: "🏠 Lobby", deckbuilder: "🔨 Deck Builder", shop: "🛍️ Store & Sell", settings: "⚙️ Settings",
    title: "POKÉMON TCG", subtitle: "Retro Master League Simulator",
    loginTitle: "TCG Arena Gateway", loginDesc: "Unlock vintage starter cards & join strategic battles.",
    trainerName: "Trainer Nickname", trainerPass: "Trainer Password", displayNameLabel: "Public Display Name",
    loginBtn: "Register & Enter Arena", guestSelect: "QUICK GUEST PROFILES", coins: "Coins", cardsOwned: "Cards Owned",
    adminPanel: "Developer Sandbox PanelCenter", addCoins: "💵 Add +10,000 Coins", deductCoins: "💸 Deduct 5,000 Coins",
    unlockCards: "🎁 Unlock 4x of All Cards (inc. ARs)", friendsTitle: "Friends & Battle Partners",
    addFriendPlace: "Trainer Nickname to search...", addBtn: "Add", tradeTitle: "Live Trade Proposals",
    tradeIncoming: "Incoming Deal Offered!", youTrade: "You Trade Duplicate", youGet: "You Receive",
    confirmTrade: "Confirm Trade", decline: "Decline", noDecks: "No saved custom decks.",
    deckValidation: "Deck Validation Rules", isSixty: "Contains exactly 60 cards", hasBasic: "Has at least 1 Basic Pokémon",
    maxFour: "Capped duplicates at 4 copies", autoFill: "Auto-Fill 60 Cards (Guaranteed Energies)", clear: "Clear Deck",
    savedDecks: "Saved Decks", newDeck: "+ New Deck", storeTitle: "BOOSTER PACK STORE",
    storeDesc: "Purchase expansion boosters to unlock Stage-2 titans (Charizard, Blastoise, Venusaur) and ultra premium AR Art Rares!",
    packCost: "Choose from 10 specialized card packs below:", buyPack: "Buy Pack", activeSpot: "Your Active Spot",
    oppActiveSpot: "Opponent Active Spot", benchSpot: "Your Bench (Max 5)", oppBenchSpot: "Opponent Bench",
    launchAttack: "Launch Attack", passTurn: "Pass Turn", prizesRem: "Your Prizes Remaining",
    inspectCard: "Magnifying Card Glass", hoverInspect: "Hover/tap any card to load details.",
    victory: "🎉 YOU WIN THE MATCH!", defeat: "💀 DEFEAT!", claimExit: "Claim Reward & Return",
    arenaLogs: "Arena Live Battle Logs", tutorialStep0: "Step 1: Welcome! Click 'Attach Energy' to link an energy card to your active Pokémon.",
    tutorialStep1: "Step 2: Good job! Now click 'Attach Energy' and choose an Energy Card.",
    tutorialStep2: "Step 3: Play a Trainer Card! Click a Trainer card in your hand.",
    tutorialStep3: "Step 4: Evolution time! Select your Stage-1 Pokémon to evolve your active basic.",
    tutorialStep4: "Final Step: Click 'Launch Attack' to damage opponent and claim your Prize!",
    skipStep: "Skip Step", resign: "🏳️ Resign Match", generalSettings: "General System Preferences",
    tabletopTheme: "Tabletop Playmat Theme", soundEffects: "Sound & Audio Effects", soundOn: "Enabled (Sounds Active)",
    soundOff: "Muted (Quiet Mode)", colorClassic: "Classic Obsidian Grey", colorForest: "Emerald Forest Velvet",
    colorFlame: "Crimson Flame Ruby", colorOcean: "Deep Sapphire Blue", playTutorial: "🎓 Interactive Tutorial (+300 Coins)",
    playFriendly: "⚔️ Play Friendly Match (+100 Coins)", aiCoach: "🧠 AI Helper Advice", aiBtn: "🧠 AI Assist",
    lobbyAiDefault: "AI Coach: Review your Deck Builder first. Make sure your deck is legal. Use 'Auto Fill' to generate optimized decks with energy perfectly matched to your attackers!",
    noBasicWarning: "AI Assist: You have no active basic Pokémon currently inside your hand! Put down a basic card to defend yourself.",
    needEnergyWarning: "AI Assist: Your active Pokémon has insufficient energy attached to use its attacks. Click 'Attach Energy' on an energy card in your hand!",
    readyToStrike: "AI Assist: Your energy limits are satisfied! Click 'Launch Attack' to unleash damage on your opponent!",
    aiHoldTrainer: "AI Assist: You have support trainer cards in your hand. Consider using them to heal or secure basic benches.",
    aiPlayBench: "AI Assist: You have basic Pokémon in hand. Drag them onto the bench to secure backups before attacking!",
    pawnShop: "💰 Pawn Shop (Sell Cards)", sellInstructions: "Sell your duplicate or spare cards back to the league for extra coins! Select a card from your inventory below:",
    sellBtn: "Sell Card", rarity: "Rarity", payout: "Payout", noStock: "You do not have any cards available in your inventory to sell.",
    soldSuccess: "Successfully sold your card for coins!", challengeTitle: "🏆 Arena Challenges (Campaign)",
    difficulty: "Difficulty", reward: "Reward", fightBoss: "Fight Boss", bossWinMsg: "Congratulations! You conquered this boss and claimed your coin bounty!",
    bossLossMsg: "The boss overwhelmed your defense. Adjust your deck and try again!", trainerLevel: "Trainer Level",
    xpBar: "XP Progress", xpLabel: "XP", flashShopTitle: "⚡ Hourly Flash Singles Market",
    flashShopDesc: "Individual single cards rotated dynamically with unique market pricing. Refreshes periodically!",
    buySingleBtn: "Buy Single", refreshSingleBtn: "Refresh Now (15 Coins)", refreshCountdown: "Next Auto-Refresh in",
    insufficientFunds: "❌ Not enough coins!", purchasedSuccess: "🛒 Successfully bought!",
    campaignSelectDifficulty: "Filter Arena Difficulty", difficultyAll: "All Tiers", difficultyEasy: "Easy Tiers",
    difficultyMedium: "Medium Tiers", difficultyHard: "Hard Tiers", difficultyExpert: "Expert Tiers",
    difficultyLegendary: "Legendary", interactiveRevealTitle: "✨ Tap Cards to Reveal! ✨",
    revealAllBtn: "Reveal All Cards", collectPackBtn: "Collect Opened Cards", clickCardHint: "Click/tap on a card to flip and reveal its power!",
    claimQuestBtn: "Claim Rewards", questTitle: "🎖️ Gacha & Collector Quests", questDesc: "Accomplish card collection quests to claim massive bonuses!",
    questsCompleted: "Completed", multiplayerBtn: "🌐 Multiplayer Lobby", lobbyRooms: "Online Battles",
    createRoom: "Create Room", joinRoom: "Join Room", enterRoomId: "Enter 4-Digit Room Code:",
    roomHost: "Host", roomGuest: "Guest", waitingPlayer: "Waiting for player to join...",
    startMultiMatch: "Launch Battle Match", inviteBot: "Invite Simulated Bot", chatPlaceholder: "Type a room chat message...",
    sendChat: "Send", activeRoom: "Current Room", exitRoom: "Leave Room"
  },
  zh: {
    lobby: "🏠 競技場大廳", deckbuilder: "🔨 牌組編輯器", shop: "🛍️ 卡店與回收", settings: "⚙️ 系統設定",
    title: "寶可夢 TCG", subtitle: "復古初代卡組對戰模擬器",
    loginTitle: "訓練家競技場登入", loginDesc: "登入解鎖1999經典原創版卡包，與線上玩家進行古典規格戰略對決。",
    trainerName: "帳號暱稱 (Login Nickname)", trainerPass: "安全密碼 (Secret Password)", displayNameLabel: "公開展示名稱 (Display Name)",
    loginBtn: "註冊並進入競技場", guestSelect: "快速測試帳號", coins: "代幣", cardsOwned: "擁有卡牌",
    adminPanel: "👑 研發開發控制台 (Developer Sandbox Panel)", addCoins: "💵 增加 +10,000 金幣", deductCoins: "💸 扣除 5,000 金幣",
    unlockCards: "🎁 獲得所有卡牌各 100 張 (包含所有極品 AR 卡)", friendsTitle: "好友與線上對戰",
    addFriendPlace: "輸入訓練家暱稱搜尋...", addBtn: "新增", tradeTitle: "即時卡牌交換協議",
    tradeIncoming: "收到交換提議！", youTrade: "您給出的重複卡牌", youGet: "您將獲得的卡牌",
    confirmTrade: "同意交換", decline: "拒絕交換", noDecks: "無保存牌組。",
    deckValidation: "牌組合法度規則檢查", isSixty: "牌組包含剛好 60 張卡牌", hasBasic: "至少包含 1 張基礎(Basic)寶可夢",
    maxFour: "同名非能量卡上限為 4 張", autoFill: "自動填滿 (完美能量與屬性分配)", clear: "清空牌組",
    savedDecks: "已儲存的自訂牌組", newDeck: "+ 新增牌組", storeTitle: "寶可夢擴充卡包商店",
    storeDesc: "購買草、火、水屬性擴充卡包，解鎖傳奇噴火龍、水箭龜及全新夢幻 AR / 皮卡丘 AR 全圖藝術卡！",
    packCost: "請由下方 10 種專屬主題卡包中進行選購：", buyPack: "購買卡包", activeSpot: "您的出戰寶可夢",
    oppActiveSpot: "對手的出戰寶可夢", benchSpot: "您的備戰區 (最多5隻)", oppBenchSpot: "對手的備戰區",
    launchAttack: "發動對戰攻擊", passTurn: "結束此回合", prizesRem: "您的剩餘獎賞卡",
    inspectCard: "卡牌高清放大鏡", hoverInspect: "將游標移至或點擊卡片，此處將載入高清原圖細節與大圖。",
    victory: "🎉 獲得對戰勝利！", defeat: "💀 對戰落敗！再接再厲！", claimExit: "領取金幣並退出戰局",
    arenaLogs: "戰鬥實時日誌 logs", tutorialStep0: "步驟 1：歡迎！請點擊下方的「附加能量」將手牌中的能量與出戰寶可夢結合。",
    tutorialStep1: "步驟 2：做得好！現在點擊「附加能量」並從手牌選擇能量卡。",
    tutorialStep2: "步驟 3：使用訓練家卡！點擊手牌中的訓練家卡來觸發強大效果。",
    tutorialStep3: "步驟 4：進行進化！選擇手牌中的 1 階進化卡來進化您的戰鬥寶可夢。",
    tutorialStep4: "最後一步：充能完畢！點擊「發動攻擊」對對手造成致命傷害並拿走您的獎賞卡！",
    skipStep: "跳過此步驟", resign: "🏳️ 投降退出此局", generalSettings: "大師對戰參數設定",
    tabletopTheme: "戰鬥桌面主題", soundEffects: "遊戲音響與提示音效果", soundOn: "開啟 (有音效)",
    soundOff: "靜音 (無音效)", colorClassic: "經典深淵黑灰", colorForest: "翡翠森林毛絨綠",
    colorFlame: "烈焰紅寶石紅", colorOcean: "深海藍寶石藍", playTutorial: "🎓 啟動新手教學 (+300 金幣)",
    playFriendly: "⚔️ 線上好友模擬對戰 (+100 金幣)", aiCoach: "🧠 AI 助手推薦與戰術分析", aiBtn: "🧠 AI 推薦戰術",
    lobbyAiDefault: "AI 教練：請確保在編輯器中使牌組處於「合法」狀態，否則將無法進入任何戰鬥！全新「自動填滿」功能會自動分配完美匹配您寶可夢屬性的能量卡！",
    noBasicWarning: "AI 助手：您的手牌中目前沒有任何基礎寶可夢！請立刻從手牌點擊「備戰」召喚以確保戰力防線。",
    needEnergyWarning: "AI 助手：當前的出戰寶可夢能量附著數量不夠。請點擊手牌中的能量卡，點選「附加能量」進行充能！",
    readyToStrike: "AI 助手：戰力充沛！立刻點擊「發動攻擊」對對手進行重創！",
    aiHoldTrainer: "AI 助手：您的手牌中有實用的訓練家戰術卡，建議在發動攻擊前合理運用來補充卡牌或治療傷害。",
    aiPlayBench: "AI 助手：有可用的基礎寶可夢！請趁此時召喚至備戰區以備隨時防禦替補。",
    pawnShop: "💰 卡牌典當行 (出售卡牌)", sellInstructions: "將您重複或不需要的卡牌售回給聯盟換取金幣代幣！請由下方擁有的收藏中選擇：",
    sellBtn: "賣出卡牌", rarity: "稀有度", payout: "獲得金幣", noStock: "您的背包中目前沒有任何可出售的卡牌。",
    soldSuccess: "卡牌出售成功！金幣代幣已到帳。", challengeTitle: "🏆 聯盟傳奇挑戰賽 (關卡)",
    difficulty: "對戰難度", reward: "通關金幣", fightBoss: "挑戰首領", bossWinMsg: "太棒了！您擊敗了該關卡的首領並獲得了高額通關賞金！",
    bossLossMsg: "首領的戰術壓制了您的防線。調整卡組後再次前來挑戰吧！", trainerLevel: "訓練家等級",
    xpBar: "經驗值進度條", xpLabel: "經驗", flashShopTitle: "⚡ 每小時閃購單卡市場",
    flashShopDesc: "隨機出現的獨立單卡，每次會自動根據其稀有度產生不同的動態報價！",
    buySingleBtn: "購買單卡", refreshSingleBtn: "立即刷新 (15 金幣)", refreshCountdown: "下次自動刷新在",
    insufficientFunds: "❌ 金幣不足！", purchasedSuccess: "🛒 購買成功，已放入背包！",
    campaignSelectDifficulty: "篩選挑戰難度", difficultyAll: "全部難度", difficultyEasy: "簡單",
    difficultyMedium: "中等", difficultyHard: "困難", difficultyExpert: "專家", difficultyLegendary: "傳奇",
    interactiveRevealTitle: "✨ 點擊卡牌來翻開揭曉！ ✨", revealAllBtn: "全部翻開",
    collectPackBtn: "收下開出的卡牌", clickCardHint: "點擊下方的覆蓋卡牌即可將它翻開，看看您的手氣如何！",
    claimQuestBtn: "領取任務獎勵", questTitle: "🎖️ 抽卡與收集挑戰任務", questDesc: "達成指定的卡片抽取或持有條件，即可領取豐厚代幣與經驗獎勵！",
    questsCompleted: "已領取", multiplayerBtn: "🌐 聯機對戰大廳 (多人)", lobbyRooms: "聯機對戰大廳",
    createRoom: "創建對戰房", joinRoom: "輸入房號加入", enterRoomId: "輸入4位數房間代碼：",
    roomHost: "房主", roomGuest: "對手", waitingPlayer: "正在等待其他玩家加入...",
    startMultiMatch: "開始聯機對決", inviteBot: "邀請仿真機器人", chatPlaceholder: "發送聊天文字...",
    sendChat: "發送", activeRoom: "當前房間", exitRoom: "離開房間"
  },
  ja: {
    lobby: "🏠 ロビー", deckbuilder: "🔨 デッキビルド", shop: "🛍️ ショップ・売却", settings: "⚙️ 設定",
    title: "ポケモン TCG", subtitle: "初代ベースセット対戦シミュレーター",
    loginTitle: "競技場へのゲートウェイ", loginDesc: "1999年ビンテージスターターパックをアンロックして對戦に挑もう。",
    trainerName: "トレーナーID (Login Name)", trainerPass: "シークレットパスワード", displayNameLabel: "公開ディスプレイ名 (Display Name)",
    loginBtn: "登録してアリーナに入る", guestSelect: "クイックログインアカウント", coins: "コイン", cardsOwned: "所有カード数",
    adminPanel: "👑 デベロッパーサンドボックスパネル (Developer Sandbox Panel)", addCoins: "💵 ＋10,000コイン追加", deductCoins: "💸 5,000コイン引き去り",
    unlockCards: "🎁 全カード100枚づつ解放 (ARカード含む)", friendsTitle: "フレンド對戦相手",
    addFriendPlace: "トレーナーニックネームを入力...", addBtn: "追加", tradeTitle: "トレード取引ポスト",
    tradeIncoming: "カード交換オファーを受信！", youTrade: "あなたが出すカード", youGet: "あなたが手に入れるカード",
    confirmTrade: "トレードを確定する", decline: "お断りする", noDecks: "保存された自製デッキはありません。",
    deckValidation: "デッキ構築ルール検証", isSixty: "ちょうど60枚のカードが含まれている", hasBasic: "たねポケモンが1枚以上含まれている",
    maxFour: "同名カードは最大4枚まで制限", autoFill: "自動構築 (適正エネルギー自動配分)", clear: "デッキをクリア",
    savedDecks: "保存された自製デッキ", newDeck: "＋ 新しいデッキ", storeTitle: "拡張カードブースターショップ",
    storeDesc: "ブースターパックを購入してリザードン、カメックス、フシギバナなどの最終進化形や極上ARアートレアをアンロック！",
    packCost: "以下の10種類のテーマパックからお選びください：", buyPack: "パックを購入する", activeSpot: "あなたのバトルポケモン",
    oppActiveSpot: "相手のバトルポケモン", benchSpot: "ベンチ (最大5枚)", oppBenchSpot: "相手のベンチ",
    launchAttack: "技をくりだす", passTurn: "ターンを終了する", prizesRem: "残りサイド数",
    inspectCard: "カード詳細・図鑑", hoverInspect: "カードにホバーするか、タップして画像を拡大表示します。",
    victory: "🎉 バトルに勝利しました！", defeat: "💀 バトルに敗北しました！", claimExit: "報酬を獲得して戻る",
    arenaLogs: "バトルアリーナ実況ログ", tutorialStep0: "ステップ1: ようこそ！手札のエネルギーカードを選び、「エネルギーを付ける」をクリックしてください。",
    tutorialStep1: "ステップ2: よくできました！もう一枚「エネルギーを付ける」をクリックして追加しましょう。",
    tutorialStep2: "ステップ3: トレーナーカードを使用！手札から大木博士やきずぐすりなどを使用しましょう。",
    tutorialStep3: "ステップ4: 進化の時！手札から進化カードを選び、バトル場のたねポケモンに重ねて進化させます。",
    tutorialStep4: "最終ステップ: 準備完了！「技をくりだす」をクリックして大ダメージを与え、サイドを取りましょう！",
    skipStep: "スキップ", resign: "🏳️ 降伏する", generalSettings: "ゲームシステム設定",
    tabletopTheme: "バトル用プレイマット", soundEffects: "効果音とBGM設定", soundOn: "有効 (効果音あり)",
    soundOff: "消音 (mute)", colorClassic: "クラシックオブシディアン", colorForest: "エメラルドの森ベルベット",
    colorFlame: "クリムゾンフレイム", colorOcean: "サファイアブルーの深海", playTutorial: "🎓 チュートリアルを開始 (+300コイン)",
    playFriendly: "⚔️ フレンド対戦を開始 (+100コイン)", aiCoach: "🧠 AIアシスタントによる最善手推薦", aiBtn: "🧠 AI最適手推奨",
    lobbyAiDefault: "AIコーチ: バトルに参加する前にデッキが合法か確認してね！自動構築はアタッカーの属性に合うエネルギーを完璧に自動配分します！",
    noBasicWarning: "AIアシスタント: 手札にたねポケモンがいません！ベンチに置くか戦闘に出して防衛体制を整えましょう。",
    needEnergyWarning: "AIアシスタント: 現在戦闘中のポケモンの必要エネルギーが不足しています。手札のエネルギーカードを「エネルギーを付ける」で充填してください！",
    readyToStrike: "AIアシスタント: 技のエネルギー条件を満たしています！直ちに「技をくりだす」を選択して相手を攻撃しましょう！",
    aiHoldTrainer: "AIアシスタント: 手札に強力なトレーナーカードがあります。技を出す前に使用して戦術的優位性を確保しましょう。",
    aiPlayBench: "AIアシスタント: 手札にたねポケモンが控えています。ベンチに出して次の戦闘に備えてバックアップを置きましょう。",
    pawnShop: "💰 カード売却・質屋ショップ", sellInstructions: "重複したカードや不要なカードをリーグに売却してコインを稼ごう！手持ち of カードを選択してください：",
    sellBtn: "カードを売却", rarity: "レア度", payout: "売却価格", noStock: "現在売却できるカードを所持していません。",
    soldSuccess: "カードの売却に成功し、コインを獲得しました！", challengeTitle: "🏆 リーグボスの殿堂挑戦 (キャンペーン)",
    difficulty: "難易度", reward: "クリア報酬", fightBoss: "ボスに挑戦", bossWinMsg: "おめでとうございます！ボスを撃破し、クリア報酬コインを獲得しました！",
    bossLossMsg: "ボスの戦術に圧倒されました。デッキを調整して再挑戦しましょう！", trainerLevel: "トレーナーレベル",
    xpBar: "経験値バー", xpLabel: "経験", flashShopTitle: "⚡ タイムセール・シングルカード販売",
    flashShopDesc: "時間毎にランダムな単品カードが、レア度別の動的価格で出現！",
    buySingleBtn: "シングル購入", refreshSingleBtn: "今すぐ更新 (15コイン)", refreshCountdown: "自動更新まで",
    insufficientFunds: "❌ コインが不足しています！", purchasedSuccess: "🛒 カードを購入し、コレクションに加えました！",
    campaignSelectDifficulty: "アリーナの難易度フィルター", difficultyAll: "すべての難易度", difficultyEasy: "簡単",
    difficultyMedium: "普通", difficultyHard: "難しい", difficultyExpert: "エキスパート", difficultyLegendary: "伝説",
    interactiveRevealTitle: "✨ カードをタップして開封！ ✨", revealAllBtn: "すべて表にする",
    collectPackBtn: "カードをコレクションに加える", clickCardHint: "カードをクリックすると裏返り、封入されたレアカードが現れます！",
    claimQuestBtn: "報酬を受け取る", questTitle: "🎖️ コレクタークエスト任務", questDesc: "特定のカードを集めたり引いたりして、莫大な経験値とコインを受け取ろう！",
    questsCompleted: "完了済み", multiplayerBtn: "🌐 マルチプレイロビー", lobbyRooms: "マルチ対戦ルーム",
    createRoom: "ルームを作成", joinRoom: "ルームコードを入力", enterRoomId: "4桁のコードを入力：",
    roomHost: "ホスト", roomGuest: "ゲスト", waitingPlayer: "対戦相手の入室を待っています...",
    startMultiMatch: "バトル開始", inviteBot: "ボットを招待する", chatPlaceholder: "チャットメッセージを入力...",
    sendChat: "送信", activeRoom: "現在のルーム", exitRoom: "退室する"
  }
};

// ============================================================================
// COMPONENT EXPORT
// ============================================================================
export default function App() {
  const [currentUser, setCurrentUser] = useState(null);
  const [displayName, setDisplayName] = useState('');
  const [isAdmin, setIsAdmin] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [signupDisplayName, setSignupDisplayName] = useState('');
  const [loginError, setLoginError] = useState('');
  const [activeTab, setActiveTab] = useState('lobby'); 
  const [lobbySubTab, setLobbySubTab] = useState('challenges'); // 'challenges' | 'multiplayer' | 'quests'

  // Trainer Profile Stats
  const [userLevel, setUserLevel] = useState(1);
  const [userXp, setUserXp] = useState(0);
  const [userCoins, setUserCoins] = useState(300);
  const [userCollection, setUserCollection] = useState([]); 
  const [userDecks, setUserDecks] = useState({
    'Starter Deck Alpha': [...STARTER_PACK_GRASS_FIRE]
  });
  const [selectedDeckName, setSelectedDeckName] = useState('Starter Deck Alpha');
  const [completedQuestIds, setCompletedQuestIds] = useState([]);

  // Time-rotational Flash market state
  const [rotatingMarketCards, setRotatingMarketCards] = useState([]);
  const [marketRefreshSeconds, setMarketRefreshSeconds] = useState(10800); 

  // Settings configs
  const [language, setLanguage] = useState('zh'); 
  const [themeColor, setThemeColor] = useState('bg-slate-950'); 
  const [themeGridColor, setThemeGridColor] = useState('bg-slate-900/60');
  const [soundEnabled, setSoundEnabled] = useState(true);

  // Gacha animations state
  const [isOpeningPack, setIsOpeningPack] = useState(false);
  const [openedCards, setOpenedCards] = useState([]);
  const [cardsFlippedStatus, setCardsFlippedStatus] = useState([false, false, false, false, false]);
  const [packTheme, setPackTheme] = useState('Fire');

  // Friends and manual Trade proposals
  const [friends, setFriends] = useState(INITIAL_FRIENDS_LIST);
  const [newFriendName, setNewFriendName] = useState('');
  const [showFriendToast, setShowFriendToast] = useState('');
  const [currentTradeProposal, setCurrentTradeProposal] = useState(null);

  // Campaign Filter
  const [difficultyFilter, setDifficultyFilter] = useState('All');

  // Single-player Battle State
  const [battleState, setBattleState] = useState(null);
  const [battleType, setBattleType] = useState('Friendly'); 
  const [activeChallengeId, setActiveChallengeId] = useState(null);
  const [hoveredCardDetails, setHoveredCardDetails] = useState(null);
  const [aiHelperAdvice, setAiHelperAdvice] = useState('');

  // MULTIPLAYER FIREBASE & FALLBACK ROOM SIMULATION STATE
  const [isFirebaseEnabled, setIsFirebaseEnabled] = useState(false);
  const [roomsList, setRoomsList] = useState([]);
  const [currentActiveRoom, setCurrentActiveRoom] = useState(null);
  const [inputRoomCode, setInputRoomCode] = useState('');
  const [roomChats, setRoomChats] = useState([]);
  const [chatMessage, setChatMessage] = useState('');
  const [simulatedRooms, setSimulatedRooms] = useState([
    { roomId: '1024', hostName: 'Ash Ketchum', status: 'waiting', guestName: null, deckType: 'Fire' },
    { roomId: '8899', hostName: 'Misty Waterflower', status: 'waiting', guestName: null, deckType: 'Water' }
  ]);

  // Firestore DB references
  const dbRef = useRef(null);
  const authRef = useRef(null);
  const roomIdListenerUnsub = useRef(null);

  const getCardById = (id) => ALL_CARDS_DATABASE.find(c => c.id === id);
  const t = LOCALES[language];

  // ==========================================
  // INITIALIZATION EFFECTS
  // ==========================================
  useEffect(() => {
    setHoveredCardDetails(ALL_CARDS_DATABASE[0]);
    setAiHelperAdvice(LOCALES[language].lobbyAiDefault);

    // Dynamic Firebase Bootstrapper (RULE 3 compliance)
    if (typeof __firebase_config !== 'undefined' && __firebase_config) {
      try {
        const config = JSON.parse(__firebase_config);
        const app = initializeApp(config);
        const auth = getAuth(app);
        const db = getFirestore(app);
        dbRef.current = db;
        authRef.current = auth;
        setIsFirebaseEnabled(true);

        const initAuth = async () => {
          if (typeof __initial_auth_token !== 'undefined' && __initial_auth_token) {
            await signInWithCustomToken(auth, __initial_auth_token);
          } else {
            await signInAnonymously(auth);
          }
        };
        initAuth();
      } catch (e) {
        console.warn("Firebase Setup Failed. Reverting gracefully to local simulated rooms.", e);
        setIsFirebaseEnabled(false);
      }
    } else {
      setIsFirebaseEnabled(false);
    }
  }, [language]);

  useEffect(() => {
    generateRandomMarketSingles(true);
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      setMarketRefreshSeconds(prev => {
        if (prev <= 1) {
          generateRandomMarketSingles(true);
          return 10800; 
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Monitor Battle States & update AI assistant
  useEffect(() => {
    if (!battleState) {
      setAiHelperAdvice(t.lobbyAiDefault);
      return;
    }
    const user = battleState.user;
    if (!user.active) {
      setAiHelperAdvice(t.noBasicWarning);
      return;
    }
    const activeDb = getCardById(user.active.dbId);
    const attachedEnergies = user.active.energyAttached ? user.active.energyAttached.length : 0;

    if (attachedEnergies < activeDb.energyRequired) {
      const energyInHand = user.hand.some(item => getCardById(item.dbId).type === 'Energy');
      if (energyInHand && !user.energyAttachedThisTurn) {
        setAiHelperAdvice(t.needEnergyWarning);
      } else {
        setAiHelperAdvice(language === 'zh' 
          ? "AI 助手：您的手牌目前沒有能量或已附著過。請點擊「結束此回合」由對手發動攻勢。" 
          : language === 'ja'
          ? "AIアシスタント: 今ターンはエネルギーを装着済みか、手札にありません。ターンを終了してください。"
          : "AI Assist: You already attached energy or have no energies in hand. Please click pass turn.");
      }
      return;
    }
    setAiHelperAdvice(t.readyToStrike);
  }, [battleState, language]);

  // ==========================================
  // FEEDBACKS & AUDIOS
  // ==========================================
  const triggerToast = (msg) => {
    setShowFriendToast(msg);
    setTimeout(() => setShowFriendToast(''), 4500);
  };

  const playSystemSFX = (type = 'click') => {
    if (!soundEnabled) return;
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      
      if (type === 'rare_reveal') {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(587.33, ctx.currentTime); 
        osc.frequency.setValueAtTime(880.00, ctx.currentTime + 0.1); 
        osc.frequency.setValueAtTime(1174.66, ctx.currentTime + 0.2); 
        gain.gain.setValueAtTime(0.08, ctx.currentTime);
        osc.start();
        gain.gain.exponentialRampToValueAtTime(0.00001, ctx.currentTime + 0.45);
        osc.stop(ctx.currentTime + 0.45);
      } else if (type === 'flip') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(330, ctx.currentTime); 
        osc.frequency.exponentialRampToValueAtTime(150, ctx.currentTime + 0.12);
        gain.gain.setValueAtTime(0.05, ctx.currentTime);
        osc.start();
        gain.gain.exponentialRampToValueAtTime(0.00001, ctx.currentTime + 0.12);
        osc.stop(ctx.currentTime + 0.12);
      } else {
        osc.frequency.setValueAtTime(440, ctx.currentTime);
        gain.gain.setValueAtTime(0.04, ctx.currentTime);
        osc.start();
        gain.gain.exponentialRampToValueAtTime(0.00001, ctx.currentTime + 0.15);
        osc.stop(ctx.currentTime + 0.15);
      }
    } catch (e) {}
  };

  // ==========================================
  // EXPERIENCE & REWARD LEVELS
  // ==========================================
  const addExperiencePoints = (amount) => {
    setUserXp(prev => {
      let currentXp = prev + amount;
      let calculatedLevel = userLevel;
      let nextLevelBoundary = calculatedLevel * 100;
      let levelUpOccurred = false;

      while (currentXp >= nextLevelBoundary) {
        currentXp -= nextLevelBoundary;
        calculatedLevel += 1;
        nextLevelBoundary = calculatedLevel * 100;
        levelUpOccurred = true;
      }

      if (levelUpOccurred) {
        setUserLevel(calculatedLevel);
        const levelBonus = calculatedLevel * 100;
        setUserCoins(coins => coins + levelBonus);
        setTimeout(() => {
          triggerToast(`🎉 LEVEL UP! ${calculatedLevel} reached! Received 🪙 ${levelBonus}!`);
        }, 800);
      }
      return currentXp;
    });
  };

  // ==========================================
  // TIMED SINGLE COIN MARKET Refreshes
  // ==========================================
  const generateRandomMarketSingles = (silent = false) => {
    const selectedSingles = [];
    const pool = [...ALL_CARDS_DATABASE];
    
    for (let i = 0; i < 4; i++) {
      if (pool.length === 0) break;
      const index = Math.floor(Math.random() * pool.length);
      const card = pool.splice(index, 1)[0];
      const baseline = CARD_RESELL_VALUES[card.rarity] || 15;
      const dynamicPrice = Math.floor(baseline * (1.6 + Math.random() * 0.9));
      selectedSingles.push({ ...card, currentPrice: dynamicPrice });
    }
    setRotatingMarketCards(selectedSingles);
    if (!silent) {
      triggerToast(language === 'zh' ? '⚡ 閃購單卡市場商品已刷新！' : '⚡ Timed flash singles market updated!');
    }
  };

  const manualRefreshMarket = () => {
    if (userCoins < 15) {
      triggerToast(t.insufficientFunds);
      return;
    }
    playSystemSFX();
    setUserCoins(prev => prev - 15);
    generateRandomMarketSingles(false);
    setMarketRefreshSeconds(10800);
  };

  const purchaseFlashSingle = (marketItem, index) => {
    if (userCoins < marketItem.currentPrice) {
      triggerToast(t.insufficientFunds);
      return;
    }
    playSystemSFX();
    setUserCoins(prev => prev - marketItem.currentPrice);
    setUserCollection(prev => [...prev, marketItem.id]);

    const updated = [...rotatingMarketCards];
    updated.splice(index, 1);
    setRotatingMarketCards(updated);
    triggerToast(`${t.purchasedSuccess} (-🪙 ${marketItem.currentPrice})`);
  };

  const formatCountdown = (secs) => {
    const hours = Math.floor(secs / 3600);
    const minutes = Math.floor((secs % 3600) / 60);
    const seconds = secs % 60;
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  };

  const resellCard = (cardId) => {
    const cardObj = getCardById(cardId);
    if (!cardObj) return;

    const countOwned = userCollection.filter(id => id === cardId).length;
    if (countOwned <= 0) return;

    const index = userCollection.indexOf(cardId);
    let updatedCollection = [...userCollection];
    if (index > -1) {
      updatedCollection.splice(index, 1);
    }

    const payoutCoins = CARD_RESELL_VALUES[cardObj.rarity] || 10;
    setUserCollection(updatedCollection);
    setUserCoins(prev => prev + payoutCoins);
    playSystemSFX();
    triggerToast(`${t.soldSuccess} +🪙 ${payoutCoins}`);
  };

  // ==========================================
  // SIGN IN & USER CREATION (FULLY HIDDEN CREDENTIALS)
  // ==========================================
  const handleSignUpAndLogin = (e) => {
    e.preventDefault();
    const cleanUser = username.trim();
    const cleanPass = password.trim();
    const cleanDisp = signupDisplayName.trim() || cleanUser;

    if (!cleanUser || !cleanPass) {
      setLoginError(language === 'zh' ? '請輸入有效的訓練家暱稱與密碼。' : 'Please enter a valid username and password.');
      return;
    }

    // Fully disguised sandbox backdoor (Secret暗號: "admin")
    if (cleanUser.toLowerCase() === 'admin') {
      setCurrentUser('Master Creator');
      setDisplayName(cleanDisp || 'Disguised Master');
      setIsAdmin(true);
      setUserCoins(999999);
      setUserLevel(100);
      setUserXp(0);
      
      const fullSet = [];
      ALL_CARDS_DATABASE.forEach(card => {
        for (let i = 0; i < 15; i++) {
          fullSet.push(card.id);
        }
      });
      setUserCollection(fullSet);
      setUserDecks({
        'Starter Deck Alpha': [...STARTER_PACK_GRASS_FIRE],
        'Master Deck Special': [...STARTER_PACK_WATER_GRASS]
      });
      setSelectedDeckName('Starter Deck Alpha');
      setActiveTab('lobby');
      triggerToast(language === 'zh' ? '👑 研發沙盒控制面板已開啟！' : '👑 Developer Sandbox mode activated!');
      return;
    }

    const initialCollection = [...STARTER_PACK_GRASS_FIRE];
    setCurrentUser(cleanUser);
    setDisplayName(cleanDisp);
    setIsAdmin(false);
    setUserCollection(initialCollection);
    setUserCoins(300); 
    setActiveTab('lobby');
    triggerToast(language === 'zh' ? `🌟 歡迎，訓練家 ${cleanDisp}！首包御三家已解鎖！` : `🌟 Welcome aboard, Trainer ${cleanDisp}!`);
  };

  const handleQuickLogin = (name) => {
    setCurrentUser(name);
    setDisplayName(name);
    setIsAdmin(false);
    setUserCollection([...STARTER_PACK_GRASS_FIRE]);
    setUserCoins(350);
    setActiveTab('lobby');
    triggerToast(`Logged in as: ${name}!`);
  };

  // ==========================================
  // QUEST COMPLIANCE TRACKING (CARD PULLS/COLLECTION)
  // ==========================================
  const claimQuestReward = (quest) => {
    if (completedQuestIds.includes(quest.id)) return;
    setUserCoins(prev => prev + quest.rewardCoins);
    addExperiencePoints(quest.rewardXp);
    setCompletedQuestIds(prev => [...prev, quest.id]);
    playSystemSFX('rare_reveal');
    triggerToast(`🎖️ Claimed Quest reward: +🪙 ${quest.rewardCoins} / +🌟 ${quest.rewardXp} XP!`);
  };

  // ==========================================
  // PERFECTED DYNAMIC ENERGY AUTO-FILL
  // ==========================================
  const currentSelectedDeckList = userDecks[selectedDeckName] || [];

  const validateDeck = (deckCardsIds) => {
    const validations = {
      isSixtyCards: deckCardsIds.length === 60,
      hasBasicPokemon: false,
      hasUnderMaxCopies: true,
      errors: []
    };

    const counts = {};
    deckCardsIds.forEach(id => {
      const card = getCardById(id);
      if (card) {
        counts[card.name] = (counts[card.name] || 0) + 1;
        if (card.stage === 'Basic' && card.type !== 'Trainer' && card.type !== 'Energy') {
          validations.hasBasicPokemon = true;
        }
      }
    });

    Object.keys(counts).forEach(name => {
      if (counts[name] > 4) {
        const cardObj = ALL_CARDS_DATABASE.find(c => c.name === name);
        if (cardObj && cardObj.type !== 'Energy') {
          validations.hasUnderMaxCopies = false;
          const displayLabelName = language === 'zh' ? cardObj.nameZh : language === 'ja' ? cardObj.nameJa : cardObj.name;
          const label = language === 'zh' 
            ? `「${displayLabelName}」超限：最多允許4張（目前 ${counts[name]} 張）。` 
            : language === 'ja'
            ? `「${displayLabelName}」上限超過：最大4枚まで（現在 ${counts[name]} 枚）。`
            : `Maximum 4 copies of "${name}" allowed (Compiled ${counts[name]}).`;
          validations.errors.push(label);
        }
      }
    });

    if (deckCardsIds.length !== 60) {
      const err = language === 'zh' 
        ? `牌組必須剛好有 60 張卡。目前有 ${deckCardsIds.length} 張。` 
        : language === 'ja'
        ? `デッキはちょうど60枚である必要があります。現在 ${deckCardsIds.length} 枚。`
        : `TCG decks must hold exactly 60 cards. Currently has ${deckCardsIds.length}.`;
      validations.errors.push(err);
    }
    if (!validations.hasBasicPokemon) {
      const err = language === 'zh' 
        ? `牌組中至少要有一隻出戰基礎(Basic)寶可夢。` 
        : language === 'ja'
        ? `デッキにたね（Basic）ポケモンが最低1枚必要です。`
        : `Must contain at least 1 Active-ready Basic Pokémon.`;
      validations.errors.push(err);
    }

    return validations;
  };

  const addCardToDeck = (cardId) => {
    const cardObj = getCardById(cardId);
    const countInInventory = userCollection.filter(id => id === cardId).length;
    const countInDeck = currentSelectedDeckList.filter(id => id === cardId).length;

    if (countInDeck >= countInInventory) {
      triggerToast(language === 'zh' ? '❌ 您的卡牌收藏中已無此多餘備份！' : '❌ No unused copies available!');
      return;
    }
    if (cardObj.type !== 'Energy') {
      const occurrencesInDeck = currentSelectedDeckList.filter(id => getCardById(id).name === cardObj.name).length;
      if (occurrencesInDeck >= 4) {
        triggerToast(language === 'zh' ? `⚠️ 牌組限制：同名卡最多只能加入4張！` : `⚠️ Rule Limit: Max 4 copies in deck!`);
        return;
      }
    }
    playSystemSFX();
    const updated = [...currentSelectedDeckList, cardId];
    setUserDecks(prev => ({ ...prev, [selectedDeckName]: updated }));
  };

  const removeCardFromDeck = (cardId) => {
    const index = currentSelectedDeckList.indexOf(cardId);
    if (index === -1) return;
    playSystemSFX();
    const updated = [...currentSelectedDeckList];
    updated.splice(index, 1);
    setUserDecks(prev => ({ ...prev, [selectedDeckName]: updated }));
  };

  const autoFillDeck = () => {
    const finalDeck = [];
    const currentNameCount = {};
    const inventoryCards = userCollection.map(id => getCardById(id)).filter(Boolean);

    // Filter cards
    const energies = inventoryCards.filter(c => c.type === 'Energy');
    const trainers = inventoryCards.filter(c => c.type === 'Trainer');
    const basics = inventoryCards.filter(c => c.stage === 'Basic' && c.type !== 'Trainer' && c.type !== 'Energy');
    const evolutions = inventoryCards.filter(c => c.stage && c.stage !== 'Basic' && c.type !== 'Trainer' && c.type !== 'Energy');

    // 1. Add up to 20 Pokémon (prioritize basics first, then matched evolutions)
    let addedPokemon = 0;
    basics.forEach(card => {
      const currentCount = currentNameCount[card.name] || 0;
      if (addedPokemon < 12 && finalDeck.length < 20 && currentCount < 4) {
        finalDeck.push(card.id);
        currentNameCount[card.name] = currentCount + 1;
        addedPokemon++;
      }
    });

    evolutions.forEach(card => {
      const parentName = card.evolvesFrom;
      const parentInDeck = finalDeck.some(id => getCardById(id).name === parentName);
      const currentCount = currentNameCount[card.name] || 0;
      if (parentInDeck && finalDeck.length < 24 && currentCount < 4) {
        finalDeck.push(card.id);
        currentNameCount[card.name] = currentCount + 1;
        addedPokemon++;
      }
    });

    // Determine element type of active attackers in finalDeck to match energies
    const targetTypes = finalDeck.map(id => getCardById(id).type);

    // 2. Add matched energies (strictly matching attacker elements)
    let addedEnergies = 0;
    energies.forEach(card => {
      if (addedEnergies < 22 && finalDeck.length < 44) {
        const matchesAttacker = targetTypes.includes(card.energyType);
        if (matchesAttacker || addedEnergies < 10) {
          finalDeck.push(card.id);
          addedEnergies++;
        }
      }
    });

    // 3. Add supporting Trainer cards
    let addedTrainers = 0;
    trainers.forEach(card => {
      const currentCount = currentNameCount[card.name] || 0;
      if (addedTrainers < 14 && finalDeck.length < 60 && currentCount < 4) {
        finalDeck.push(card.id);
        currentNameCount[card.name] = currentCount + 1;
        addedTrainers++;
      }
    });

    // Fill residual with any basic energies to complete exactly 60 cards
    energies.forEach(card => {
      if (finalDeck.length < 60) {
        finalDeck.push(card.id);
        addedEnergies++;
      }
    });

    setUserDecks(prev => ({ ...prev, [selectedDeckName]: finalDeck }));
    triggerToast(language === 'zh' 
      ? `💡 配卡成功！已自動配入 ${addedEnergies} 張匹配能量牌與完美技能陣容！` 
      : `💡 Match-optimized deck filled! ${addedEnergies} matched energies deployed.`
    );
  };

  const handleCreateNewDeck = () => {
    const name = prompt(language === 'zh' ? '請輸入新牌組名稱：' : 'Enter new deck name:');
    if (name && name.trim()) {
      setUserDecks(prev => ({ ...prev, [name.trim()]: [] }));
      setSelectedDeckName(name.trim());
    }
  };

  // ==========================================
  // REVOLUTIONARY GACHA: 3D CARD OVERLAPPING REVEAL
  // ==========================================
  const pullCardsFromPack = (theme) => {
    const packCards = [];
    const pool = ALL_CARDS_DATABASE.filter(card => {
      if (theme === 'AR') {
        return card.rarity === 'AR' || card.type === 'Energy' || card.type === 'Trainer';
      }
      if (card.type === 'Energy') return true;
      if (card.type === 'Trainer') return true;
      return card.type === theme;
    });

    for (let i = 0; i < 5; i++) {
      const rand = Math.floor(Math.random() * pool.length);
      packCards.push(pool[rand]);
    }
    return packCards;
  };

  const purchasePack = (pack) => {
    if (userCoins < pack.price) {
      triggerToast(language === 'zh' ? '❌ 金幣不足！' : '❌ Insufficient coins!');
      return;
    }
    setUserCoins(prev => prev - pack.price);
    setPackTheme(pack.theme);
    const pulled = pullCardsFromPack(pack.theme === 'Mixed' ? ['Fire', 'Water', 'Grass', 'Psychic', 'Lightning'][Math.floor(Math.random() * 5)] : pack.theme);
    
    setOpenedCards(pulled);
    setCardsFlippedStatus([false, false, false, false, false]); 
    setIsOpeningPack(true);

    const pulledIds = pulled.map(c => c.id);
    setUserCollection(prev => [...prev, ...pulledIds]);
    triggerToast(`🎁 Opened ${pack.name}! Tap cards to flip them over!`);
  };

  const flipSingleInteractiveCard = (index) => {
    if (cardsFlippedStatus[index]) return; 
    playSystemSFX('flip');
    const newStatus = [...cardsFlippedStatus];
    newStatus[index] = true;
    setCardsFlippedStatus(newStatus);

    const revealedCard = openedCards[index];
    if (revealedCard && ['R', 'SR', 'UR', 'AR'].includes(revealedCard.rarity)) {
      setTimeout(() => playSystemSFX('rare_reveal'), 150);
    }
  };

  const revealAllPackCards = () => {
    playSystemSFX('rare_reveal');
    setCardsFlippedStatus([true, true, true, true, true]);
  };

  // ==========================================
  // REAL-TIME CO-OP & MULTIPLAYER ROOMS (FIREBASE & SIM)
  // ==========================================
  const createMultiplayerRoom = async () => {
    const randCode = Math.floor(1000 + Math.random() * 9000).toString();
    const initialRoom = {
      roomId: randCode,
      hostName: displayName,
      hostDeck: selectedDeckName,
      guestName: null,
      status: 'waiting',
      turn: 'host',
      logs: [`🎮 Room ${randCode} created by ${displayName}`]
    };

    if (isFirebaseEnabled && dbRef.current) {
      try {
        const roomDoc = doc(dbRef.current, 'artifacts', 'tcg_app', 'public', 'rooms', randCode);
        await setDoc(roomDoc, initialRoom);
        listenToActiveRoom(randCode);
      } catch (e) {
        console.error("Firebase Room Write Error: ", e);
      }
    } else {
      // Offline fallback: Add to state array
      setSimulatedRooms(prev => [...prev, initialRoom]);
    }
    setCurrentActiveRoom(initialRoom);
    triggerToast(`Created online room: #${randCode}`);
  };

  const joinMultiplayerRoom = async (code) => {
    const cleanCode = code.trim();
    if (!cleanCode) return;

    if (isFirebaseEnabled && dbRef.current) {
      try {
        const roomDocRef = doc(dbRef.current, 'artifacts', 'tcg_app', 'public', 'rooms', cleanCode);
        const snapshot = await getDoc(roomDocRef);
        if (snapshot.exists()) {
          const roomData = snapshot.data();
          roomData.guestName = displayName;
          roomData.status = 'playing';
          roomData.logs.push(`👥 ${displayName} joined the match lobby!`);
          await setDoc(roomDocRef, roomData);
          listenToActiveRoom(cleanCode);
          setCurrentActiveRoom(roomData);
        } else {
          triggerToast("❌ Room not found! Please check code.");
        }
      } catch (e) {
        console.error("Firebase Room Join Error: ", e);
      }
    } else {
      // Local simulated join
      const matched = simulatedRooms.find(r => r.roomId === cleanCode);
      if (matched) {
        matched.guestName = displayName;
        matched.status = 'playing';
        matched.logs.push(`👥 ${displayName} joined the match lobby!`);
        setCurrentActiveRoom({ ...matched });
      } else {
        triggerToast("❌ Room not found!");
      }
    }
  };

  const listenToActiveRoom = (code) => {
    if (!isFirebaseEnabled || !dbRef.current) return;
    if (roomIdListenerUnsub.current) roomIdListenerUnsub.current();

    const roomDocRef = doc(dbRef.current, 'artifacts', 'tcg_app', 'public', 'rooms', code);
    roomIdListenerUnsub.current = onSnapshot(roomDocRef, (docSnap) => {
      if (docSnap.exists()) {
        setCurrentActiveRoom(docSnap.data());
      }
    }, (error) => {
      console.warn("Snapshot subscription error, utilizing local states.", error);
    });
  };

  const inviteSimulatedBotToRoom = () => {
    if (!currentActiveRoom) return;
    const botName = ['Ash Ketchum', 'Lt. Surge', 'Sabrina', 'Erika'][Math.floor(Math.random() * 4)];
    const updated = {
      ...currentActiveRoom,
      guestName: `${botName} (Simulated)`,
      status: 'playing',
      logs: [...currentActiveRoom.logs, `🤖 ${botName} bot accepted invitation!`]
    };
    setCurrentActiveRoom(updated);
    triggerToast(`Bot joined: ${botName}!`);
  };

  const sendRoomChatMessage = () => {
    if (!chatMessage.trim() || !currentActiveRoom) return;
    const textMsg = `💬 ${displayName}: ${chatMessage.trim()}`;
    setRoomChats(prev => [...prev, textMsg]);
    setChatMessage('');
    
    // Auto-respond with simulated fun chatter
    if (currentActiveRoom.guestName && currentActiveRoom.guestName.includes('Simulated')) {
      setTimeout(() => {
        const botChatter = [
          "Let's see if your vintage deck can handle my tactics!",
          "I attach energy cards and look for evolutionary targets!",
          "Good move! This is what classic TCG strategy is all about."
        ];
        const randomAnswer = `💬 ${currentActiveRoom.guestName}: ${botChatter[Math.floor(Math.random() * botChatter.length)]}`;
        setRoomChats(prev => [...prev, randomAnswer]);
      }, 1500);
    }
  };

  // ==========================================
  // SINGLE-PLAYER SIMULATED BATTLE SYSTEMS
  // ==========================================
  const startBattle = (type, opponentObj = null) => {
    const userDeckIds = userDecks[selectedDeckName] || [];
    const validationResult = validateDeck(userDeckIds);

    if (!validationResult.isSixtyCards || !validationResult.hasBasicPokemon || !validationResult.hasUnderMaxCopies) {
      triggerToast("⚠️ Deck validation failed! Correct it in Deck Builder first.");
      setActiveTab('deckbuilder');
      return;
    }

    const shuffleArray = (arr) => {
      let copy = [...arr];
      for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
      }
      return copy;
    };

    const userShuffled = shuffleArray(userDeckIds).map((id, index) => ({
      id: `${id}_user_${index}_${Date.now()}`,
      dbId: id,
      energyAttached: [],
      damageCounters: 0
    }));

    let oppName = opponentObj ? opponentObj.name : "Friendly AI Elite";
    let oppAvatar = opponentObj ? opponentObj.avatar : "🤖";
    let opponentDeckSource = [...STARTER_PACK_WATER_GRASS];

    const opponentShuffled = shuffleArray(opponentDeckSource).map((id, index) => ({
      id: `${id}_opp_${index}_${Date.now()}`,
      dbId: id,
      energyAttached: [],
      damageCounters: 0
    }));

    const userHand = userShuffled.slice(0, 7);
    const userRemainingDeck = userShuffled.slice(7);
    const oppHand = opponentShuffled.slice(0, 7);
    const oppRemainingDeck = opponentShuffled.slice(7);

    const findFirstBasicIndex = (hand) => {
      return hand.findIndex(item => {
        const card = getCardById(item.dbId);
        return card && card.stage === 'Basic' && card.type !== 'Trainer' && card.type !== 'Energy';
      });
    };

    let userBasicIndex = findFirstBasicIndex(userHand);
    let oppBasicIndex = findFirstBasicIndex(oppHand);

    if (userBasicIndex === -1) {
      const dbIndex = userRemainingDeck.findIndex(item => {
        const card = getCardById(item.dbId);
        return card && card.stage === 'Basic' && card.type !== 'Trainer' && card.type !== 'Energy';
      });
      if (dbIndex !== -1) {
        const temp = userHand[0];
        userHand[0] = userRemainingDeck[dbIndex];
        userRemainingDeck[dbIndex] = temp;
        userBasicIndex = 0;
      } else {
        userBasicIndex = 0;
      }
    }

    if (oppBasicIndex === -1) {
      const dbIndex = oppRemainingDeck.findIndex(item => {
        const card = getCardById(item.dbId);
        return card && card.stage === 'Basic' && card.type !== 'Trainer' && card.type !== 'Energy';
      });
      if (dbIndex !== -1) {
        const temp = oppHand[0];
        oppHand[0] = oppRemainingDeck[dbIndex];
        oppRemainingDeck[dbIndex] = temp;
        oppBasicIndex = 0;
      } else {
        oppBasicIndex = 0;
      }
    }

    const userActive = userHand[userBasicIndex];
    userHand.splice(userBasicIndex, 1);

    const oppActive = oppHand[oppBasicIndex];
    oppHand.splice(oppBasicIndex, 1);

    const userPrizes = userRemainingDeck.slice(0, 6);
    const finalUserDeck = userRemainingDeck.slice(6);
    const oppPrizes = oppRemainingDeck.slice(0, 6);
    const finalOppDeck = oppRemainingDeck.slice(6);

    setBattleType(type);
    setBattleState({
      user: {
        hand: userHand,
        deck: finalUserDeck,
        prizes: userPrizes,
        active: userActive,
        bench: [],
        discard: [],
        energyAttachedThisTurn: false
      },
      opponent: {
        name: oppName,
        avatar: oppAvatar,
        hand: oppHand,
        deck: finalOppDeck,
        prizes: oppPrizes,
        active: oppActive,
        bench: [],
        discard: [],
      },
      turn: 'player',
      turnCount: 1,
      logs: [`⚔️ Friendly Simulated Arena Match initialized!`],
      tutorialStep: type === 'Tutorial' ? 0 : -1,
      winner: null
    });
  };

  const startChallengeBattle = (challenge) => {
    const userDeckIds = userDecks[selectedDeckName] || [];
    const validationResult = validateDeck(userDeckIds);

    if (!validationResult.isSixtyCards || !validationResult.hasBasicPokemon || !validationResult.hasUnderMaxCopies) {
      triggerToast("⚠️ Deck validation failed! Correct it in Deck Builder.");
      setActiveTab('deckbuilder');
      return;
    }

    const shuffleArray = (arr) => {
      let copy = [...arr];
      for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
      }
      return copy;
    };

    const userShuffled = shuffleArray(userDeckIds).map((id, index) => ({
      id: `${id}_user_${index}_${Date.now()}`,
      dbId: id,
      energyAttached: [],
      damageCounters: 0
    }));

    let opponentDeckSource = [...STARTER_PACK_WATER_GRASS];
    if (challenge.deckArchetype === 'Fire') {
      opponentDeckSource = [...STARTER_PACK_GRASS_FIRE];
    }

    const opponentShuffled = shuffleArray(opponentDeckSource).map((id, index) => ({
      id: `${id}_opp_${index}_${Date.now()}`,
      dbId: id,
      energyAttached: [],
      damageCounters: 0
    }));

    const userHand = userShuffled.slice(0, 7);
    const userRemainingDeck = userShuffled.slice(7);
    const oppHand = opponentShuffled.slice(0, 7);
    const oppRemainingDeck = opponentShuffled.slice(7);

    const findFirstBasicIndex = (hand) => {
      return hand.findIndex(item => {
        const card = getCardById(item.dbId);
        return card && card.stage === 'Basic' && card.type !== 'Trainer' && card.type !== 'Energy';
      });
    };

    let userBasicIndex = findFirstBasicIndex(userHand);
    let oppBasicIndex = findFirstBasicIndex(oppHand);

    if (userBasicIndex === -1) {
      const dbIndex = userRemainingDeck.findIndex(item => {
        const card = getCardById(item.dbId);
        return card && card.stage === 'Basic' && card.type !== 'Trainer' && card.type !== 'Energy';
      });
      if (dbIndex !== -1) {
        const temp = userHand[0];
        userHand[0] = userRemainingDeck[dbIndex];
        userRemainingDeck[dbIndex] = temp;
        userBasicIndex = 0;
      } else {
        userBasicIndex = 0;
      }
    }

    if (challenge.id === 'ch_misty') {
      const blastoiseId = 'w3';
      oppHand[0] = {
        id: `${blastoiseId}_opp_special_init`,
        dbId: blastoiseId,
        energyAttached: [],
        damageCounters: 0
      };
      oppBasicIndex = 0;
    } else if (oppBasicIndex === -1) {
      const dbIndex = oppRemainingDeck.findIndex(item => {
        const card = getCardById(item.dbId);
        return card && card.stage === 'Basic' && card.type !== 'Trainer' && card.type !== 'Energy';
      });
      if (dbIndex !== -1) {
        const temp = oppHand[0];
        oppHand[0] = oppRemainingDeck[dbIndex];
        oppRemainingDeck[dbIndex] = temp;
        oppBasicIndex = 0;
      } else {
        oppBasicIndex = 0;
      }
    }

    const userActive = userHand[userBasicIndex];
    userHand.splice(userBasicIndex, 1);

    const oppActive = oppHand[oppBasicIndex];
    oppHand.splice(oppBasicIndex, 1);

    if (challenge.id === 'ch_red' && oppActive) {
      oppActive.energyAttached = ['Fire', 'Fire', 'Fire'];
    }
    if (challenge.id === 'ch_giovanni' && oppActive) {
      oppActive.damageCounters = -40; 
    }

    const userPrizes = userRemainingDeck.slice(0, 6);
    const finalUserDeck = userRemainingDeck.slice(6);
    const oppPrizes = oppRemainingDeck.slice(0, 6);
    const finalOppDeck = oppRemainingDeck.slice(6);

    setBattleType('Challenge');
    setActiveChallengeId(challenge.id);
    
    const modifierText = language === 'zh' ? challenge.modifierZh : language === 'ja' ? challenge.modifierJa : challenge.modifier;

    setBattleState({
      user: {
        hand: userHand,
        deck: finalUserDeck,
        prizes: userPrizes,
        active: userActive,
        bench: [],
        discard: [],
        energyAttachedThisTurn: false
      },
      opponent: {
        name: challenge.bossName,
        avatar: challenge.bossAvatar,
        hand: oppHand,
        deck: finalOppDeck,
        prizes: oppPrizes,
        active: oppActive,
        bench: [],
        discard: [],
      },
      turn: 'player',
      turnCount: 1,
      logs: [`⚔️ Arena Challenge: vs ${challenge.bossName}!`, `⚠️ Active 被動: ${modifierText}`],
      tutorialStep: -1,
      winner: null
    });
  };

  const attachEnergy = (energyHandIndex, targetKey) => {
    if (!battleState) return;
    if (battleState.user.energyAttachedThisTurn) {
      addBattleLog(language === 'zh' ? "⚠️ 限制：每回合只能附著一張能量卡！" : "⚠️ Limit: Only 1 Energy per turn!");
      return;
    }

    const energyCardInstance = battleState.user.hand[energyHandIndex];
    const energyCardDb = getCardById(energyCardInstance.dbId);

    if (energyCardDb.type !== 'Energy') return;
    playSystemSFX();

    setBattleState(prev => {
      const user = prev.user;
      const updatedHand = [...user.hand];
      updatedHand.splice(energyHandIndex, 1);

      let updatedActive = user.active;
      let updatedBench = [...user.bench];

      if (targetKey === 'active') {
        updatedActive = {
          ...updatedActive,
          energyAttached: [...(updatedActive.energyAttached || []), energyCardDb.energyType]
        };
      } else if (targetKey.startsWith('bench_')) {
        const index = parseInt(targetKey.split('_')[1]);
        updatedBench[index] = {
          ...updatedBench[index],
          energyAttached: [...(updatedBench[index].energyAttached || []), energyCardDb.energyType]
        };
      }

      const logText = language === 'zh' 
        ? `🔋 附著「${energyCardDb.nameZh}」至您的出戰寶可夢！` 
        : `🔋 Linked ${energyCardDb.name} to Active target!`;

      let nextStep = prev.tutorialStep;
      if (prev.tutorialStep === 0) nextStep = 1;

      return {
        ...prev,
        user: {
          ...user,
          hand: updatedHand,
          active: updatedActive,
          bench: updatedBench,
          energyAttachedThisTurn: true
        },
        logs: [logText, ...prev.logs],
        tutorialStep: nextStep
      };
    });
  };

  const playBasicToBench = (handIndex) => {
    const cardInstance = battleState.user.hand[handIndex];
    const cardDb = getCardById(cardInstance.dbId);

    if (cardDb.stage !== 'Basic' || cardDb.type === 'Trainer' || cardDb.type === 'Energy') {
      addBattleLog(language === 'zh' ? "⚠️ 只有基礎可以直接放入備戰區。" : "⚠️ Only Basic Pokémon allowed on bench.");
      return;
    }
    if (battleState.user.bench.length >= 5) {
      addBattleLog("⚠️ Bench full!");
      return;
    }

    playSystemSFX();
    setBattleState(prev => {
      const user = prev.user;
      const updatedHand = [...user.hand];
      updatedHand.splice(handIndex, 1);
      const updatedBench = [...user.bench, cardInstance];
      const nameLabel = language === 'zh' ? cardDb.nameZh : cardDb.name;

      return {
        ...prev,
        user: { ...user, hand: updatedHand, bench: updatedBench },
        logs: [`🐾 [${nameLabel}] deployed to bench.`, ...prev.logs]
      };
    });
  };

  const addBattleLog = (msg) => {
    setBattleState(prev => {
      if (!prev) return null;
      return { ...prev, logs: [msg, ...prev.logs] };
    });
  };

  const playTrainerCard = (handIndex) => {
    const cardInstance = battleState.user.hand[handIndex];
    const cardDb = getCardById(cardInstance.dbId);

    if (cardDb.type !== 'Trainer') return;
    playSystemSFX();

    setBattleState(prev => {
      const user = prev.user;
      let updatedHand = [...user.hand];
      updatedHand.splice(handIndex, 1);

      let updatedDeck = [...user.deck];
      let updatedActive = user.active;
      let updatedDiscard = [...user.discard, cardInstance];

      const cardName = language === 'zh' ? cardDb.nameZh : cardDb.name;
      let alertMessage = `Played: ${cardName}. `;

      if (cardDb.effect === 'DRAW_5') {
        const topFive = updatedDeck.slice(0, 5);
        updatedDeck = updatedDeck.slice(5);
        updatedHand = [...updatedHand, ...topFive];
        alertMessage += `Drew 5 cards.`;
      } else if (cardDb.effect === 'SEARCH_BASIC') {
        const foundIndex = updatedDeck.findIndex(item => {
          const dbC = getCardById(item.dbId);
          return dbC && dbC.stage === 'Basic' && dbC.type !== 'Trainer' && dbC.type !== 'Energy';
        });

        if (foundIndex !== -1 && user.bench.length < 5) {
          const foundBasic = updatedDeck[foundIndex];
          updatedDeck.splice(foundIndex, 1);
          user.bench.push(foundBasic);
          const foundName = language === 'zh' ? getCardById(foundBasic.dbId).nameZh : getCardById(foundBasic.dbId).name;
          alertMessage += `Summoned ${foundName} to Bench.`;
        }
      } else if (cardDb.effect === 'HEAL_60') {
        updatedActive = {
          ...updatedActive,
          damageCounters: Math.max(0, updatedActive.damageCounters - 60)
        };
        alertMessage += `Healed active target for 60 HP!`;
      } else if (cardDb.effect === 'BOSS_SWITCH') {
        if (prev.opponent.bench.length > 0) {
          const oldActive = prev.opponent.active;
          prev.opponent.active = prev.opponent.bench[0];
          prev.opponent.bench[0] = oldActive;
          const swName = language === 'zh' ? getCardById(prev.opponent.active.dbId).nameZh : getCardById(prev.opponent.active.dbId).name;
          alertMessage += `Exchanged opponent active with ${swName}!`;
        }
      }

      let nextStep = prev.tutorialStep;
      if (prev.tutorialStep === 2) nextStep = 3;

      return {
        ...prev,
        user: { ...user, hand: updatedHand, deck: updatedDeck, active: updatedActive, discard: updatedDiscard },
        logs: [alertMessage, ...prev.logs],
        tutorialStep: nextStep
      };
    });
  };

  const playEvolutionCard = (handIndex, targetKey) => {
    const cardInstance = battleState.user.hand[handIndex];
    const evoDb = getCardById(cardInstance.dbId);

    if (evoDb.stage === 'Basic') return;
    let targetCardInstance = null;
    if (targetKey === 'active') {
      targetCardInstance = battleState.user.active;
    }
    if (!targetCardInstance) return;
    const targetDb = getCardById(targetCardInstance.dbId);

    if (evoDb.evolvesFrom !== targetDb.name) {
      addBattleLog(`⚠️ Evolution error!`);
      return;
    }

    playSystemSFX();
    setBattleState(prev => {
      const user = prev.user;
      const updatedHand = [...user.hand];
      updatedHand.splice(handIndex, 1);

      const evolvedInstance = {
        ...targetCardInstance,
        dbId: cardInstance.dbId 
      };

      let updatedActive = user.active;
      let updatedBench = [...user.bench];

      if (targetKey === 'active') {
        updatedActive = evolvedInstance;
      }

      let nextStep = prev.tutorialStep;
      if (prev.tutorialStep === 3) nextStep = 4;

      return {
        ...prev,
        user: { ...user, hand: updatedHand, active: updatedActive, bench: updatedBench },
        logs: [`🔺 Evolution into ${evoDb.name}!`, ...prev.logs],
        tutorialStep: nextStep
      };
    });
  };

  const executeAttack = () => {
    if (!battleState) return;
    const activeInstance = battleState.user.active;
    if (!activeInstance) {
      addBattleLog(language === 'zh' ? "⚠️ 沒有出戰寶可夢可供進攻！" : "⚠️ No Active Pokémon to attack with!");
      return;
    }
    const activeDb = getCardById(activeInstance.dbId);

    const currentEnergyCount = activeInstance.energyAttached ? activeInstance.energyAttached.length : 0;
    if (currentEnergyCount < activeDb.energyRequired) {
      addBattleLog(`⚠️ Energy Required: ${activeDb.energyRequired}`);
      return;
    }

    playSystemSFX();
    setBattleState(prev => {
      const opponent = prev.opponent;
      if (!opponent.active) return prev;
      const targetDb = getCardById(opponent.active.dbId);

      let finalDamage = activeDb.damage;

      if (
        (activeDb.type === 'Water' && targetDb.type === 'Fire') ||
        (activeDb.type === 'Fire' && targetDb.type === 'Grass') ||
        (activeDb.type === 'Grass' && targetDb.type === 'Water')
      ) {
        finalDamage = finalDamage * 2;
      }

      if (activeChallengeId === 'ch_brock') {
        finalDamage = Math.max(10, finalDamage - 10);
      }
      if (activeChallengeId === 'ch_sabrina') {
        finalDamage = Math.floor(finalDamage * 0.7);
      }

      let actualOpponentHP = targetDb.hp;
      if (activeChallengeId === 'ch_giovanni') {
        actualOpponentHP += 40; 
      }

      const totalNewDamage = opponent.active.damageCounters + finalDamage;
      const actName = language === 'zh' ? activeDb.nameZh : language === 'ja' ? activeDb.nameJa : activeDb.name;
      const atkName = language === 'zh' ? activeDb.attackNameZh : language === 'ja' ? activeDb.attackNameJa : activeDb.attackName;
      const tarName = language === 'zh' ? targetDb.nameZh : language === 'ja' ? targetDb.nameJa : targetDb.name;

      let logText = `💥 ${actName} used ${atkName} -> ${tarName} [${finalDamage} DMG]!`;

      let userActiveState = prev.user.active;
      if (activeChallengeId === 'ch_surge') {
        userActiveState = {
          ...userActiveState,
          damageCounters: userActiveState.damageCounters + 10
        };
        logText += ` ⚡ Recoiled static 10 damage!`;
      }

      let updatedOpponentActive = {
        ...opponent.active,
        damageCounters: totalNewDamage
      };

      let updatedOpponentBench = [...opponent.bench];
      let updatedUserPrizes = [...prev.user.prizes];
      let updatedOpponentDiscard = [...opponent.discard];

      const isKnockedOut = totalNewDamage >= actualOpponentHP;

      if (isKnockedOut) {
        logText += `\n💀 Knockout! ${tarName} defeated.`;
        updatedOpponentDiscard.push(opponent.active);

        if (updatedUserPrizes.length > 0) {
          const claimedPrize = updatedUserPrizes[0];
          updatedUserPrizes = updatedUserPrizes.slice(1);
          prev.user.hand.push(claimedPrize);
          logText += `\n🎁 Claimed prize card!`;
        }

        if (updatedOpponentBench.length > 0) {
          updatedOpponentActive = {
            ...updatedOpponentBench[0],
            energyAttached: [],
            damageCounters: 0
          };
          updatedOpponentBench = updatedOpponentBench.slice(1);
        } else {
          updatedOpponentActive = null;
        }
      }

      let gameWinner = null;
      if (updatedUserPrizes.length === 0) {
        gameWinner = 'user';
      } else if (!updatedOpponentActive) {
        gameWinner = 'user';
      }

      return {
        ...prev,
        opponent: { ...opponent, active: updatedOpponentActive, bench: updatedOpponentBench, discard: updatedOpponentDiscard },
        user: { ...prev.user, active: userActiveState, prizes: updatedUserPrizes, energyAttachedThisTurn: false },
        winner: gameWinner,
        logs: [logText, ...prev.logs],
        turn: 'opponent'
      };
    });

    setTimeout(() => executeOpponentAI(), 1200);
  };

  const endTurnAndPass = () => {
    setBattleState(prev => ({
      ...prev,
      user: { ...prev.user, energyAttachedThisTurn: false },
      turn: 'opponent',
      logs: [`🛡️ Passed turn to opponent.`, ...prev.logs]
    }));
    setTimeout(() => executeOpponentAI(), 1200);
  };

  // ==========================================
  // PERFECTED ROBUST BATTLE AI GAME LOOPS
  // ==========================================
  const executeOpponentAI = () => {
    setBattleState(prev => {
      if (!prev || prev.winner || prev.turn !== 'opponent') return prev;

      let logsCopy = [...prev.logs];
      const opp = { ...prev.opponent };
      const user = { ...prev.user };

      if (opp.deck.length === 0) {
        return {
          ...prev,
          winner: 'user',
          logs: [`⚠️ AI out of deck cards! You win!`, ...logsCopy]
        };
      }

      const drawCount = activeChallengeId === 'ch_oak' ? 3 : 1;
      const topCards = opp.deck.slice(0, drawCount);
      const newDeck = opp.deck.slice(drawCount);
      let oppHand = [...opp.hand, ...topCards];

      let finalActive = opp.active ? { ...opp.active } : null;

      if (activeChallengeId === 'ch_erika' && finalActive) {
        finalActive.damageCounters = Math.max(0, finalActive.damageCounters - 20);
        logsCopy.unshift(`🌹 Erika healed 20 HP from nature oils!`);
      }

      if (!finalActive) {
        const basicIdx = oppHand.findIndex(item => {
          const card = getCardById(item.dbId);
          return card && card.stage === 'Basic' && card.type !== 'Trainer' && card.type !== 'Energy';
        });
        if (basicIdx !== -1) {
          finalActive = { ...oppHand[basicIdx], energyAttached: [], damageCounters: 0 };
          oppHand.splice(basicIdx, 1);
          logsCopy.unshift(`🤖 AI brought out a new active Pokémon.`);
        } else {
          return {
            ...prev,
            winner: 'user',
            logs: [`☠️ AI could not put out any active Pokémon! You win!`, ...logsCopy]
          };
        }
      }

      const finalBench = opp.bench ? [...opp.bench] : [];
      if (finalBench.length < 5) {
        const basicIdx = oppHand.findIndex(item => {
          const card = getCardById(item.dbId);
          return card && card.stage === 'Basic' && card.type !== 'Trainer' && card.type !== 'Energy';
        });
        if (basicIdx !== -1) {
          finalBench.push(oppHand[basicIdx]);
          oppHand.splice(basicIdx, 1);
          logsCopy.unshift(`🐾 AI placed a basic Pokémon on the bench.`);
        }
      }

      const energyIdx = oppHand.findIndex(item => getCardById(item.dbId).type === 'Energy');
      if (energyIdx !== -1 && finalActive) {
        const energyCard = getCardById(oppHand[energyIdx].dbId);
        finalActive = {
          ...finalActive,
          energyAttached: [...(finalActive.energyAttached || []), energyCard.energyType]
        };
        oppHand.splice(energyIdx, 1);
        logsCopy.unshift(`🔋 AI attached ${energyCard.name} to its active Pokémon.`);
      }

      const evolutionIdx = oppHand.findIndex(item => {
        const card = getCardById(item.dbId);
        return card && card.stage !== 'Basic' && card.type !== 'Trainer' && card.type !== 'Energy';
      });
      if (evolutionIdx !== -1 && finalActive) {
        const evoCard = getCardById(oppHand[evolutionIdx].dbId);
        const currentActiveDb = getCardById(finalActive.dbId);
        if (evoCard.evolvesFrom === currentActiveDb.name) {
          finalActive.dbId = oppHand[evolutionIdx].dbId;
          oppHand.splice(evolutionIdx, 1);
          logsCopy.unshift(`🔺 AI evolved its active Pokémon into ${evoCard.name}!`);
        }
      }

      let updatedUserActive = user.active ? { ...user.active } : null;
      let updatedUserDiscard = user.discard ? [...user.discard] : [];
      let updatedUserPrizes = user.prizes ? [...user.prizes] : [];
      let updatedUserBench = user.bench ? [...user.bench] : [];
      let gameWinner = null;

      if (finalActive && updatedUserActive) {
        const activeDb = getCardById(finalActive.dbId);
        const energyCount = finalActive.energyAttached ? finalActive.energyAttached.length : 0;

        if (energyCount >= activeDb.energyRequired) {
          const userActiveDb = getCardById(updatedUserActive.dbId);
          let aiDamage = activeDb.damage;
          
          if (
            (activeDb.type === 'Water' && userActiveDb.type === 'Fire') ||
            (activeDb.type === 'Fire' && userActiveDb.type === 'Grass') ||
            (activeDb.type === 'Grass' && userActiveDb.type === 'Water')
          ) {
            aiDamage *= 2;
          }

          const newDamageTotal = updatedUserActive.damageCounters + aiDamage;
          logsCopy.unshift(`💥 Enemy [${activeDb.name}] struck your active for [${aiDamage} DMG]!`);
          updatedUserActive.damageCounters = newDamageTotal;

          if (newDamageTotal >= userActiveDb.hp) {
            logsCopy.unshift(`💀 Your Active Pokémon was knocked out!`);
            updatedUserDiscard.push(updatedUserActive);

            let oppPrizes = opp.prizes ? [...opp.prizes] : [];
            if (oppPrizes.length > 0) {
              oppHand.push(oppPrizes[0]);
              oppPrizes = oppPrizes.slice(1);
            }
            opp.prizes = oppPrizes;

            if (updatedUserBench.length > 0) {
              updatedUserActive = {
                ...updatedUserBench[0],
                energyAttached: [],
                damageCounters: 0
              };
              updatedUserBench = updatedUserBench.slice(1);
              logsCopy.unshift(`🐾 Sent backup Pokémon from bench to active spot.`);
            } else {
              updatedUserActive = null;
              gameWinner = 'opponent'; 
            }
          }
        } else {
          logsCopy.unshift(`🛡️ AI active doesn't have enough energy to attack. AI passed turn.`);
        }
      }

      if (opp.prizes && opp.prizes.length === 0) {
        gameWinner = 'opponent';
      }

      return {
        ...prev,
        opponent: { ...opp, hand: oppHand, deck: newDeck, active: finalActive, bench: finalBench },
        user: { ...user, active: updatedUserActive, bench: updatedUserBench, discard: updatedUserDiscard, prizes: updatedUserPrizes },
        winner: gameWinner,
        turn: 'player',
        turnCount: prev.turnCount + 1,
        logs: [`⭐ Your turn starts.`, ...logsCopy]
      };
    });
  };

  const triggerAiAssistMove = () => {
    if (!battleState) return;
    const user = battleState.user;
    const energyIdx = user.hand.findIndex(item => getCardById(item.dbId).type === 'Energy');
    if (energyIdx !== -1 && !user.energyAttachedThisTurn && user.active) {
      attachEnergy(energyIdx, 'active');
      triggerToast(language === 'zh' ? '🧠 AI 助手已幫您自動附加能量！' : '🧠 AI Helper automatically attached your energy!');
    } else {
      triggerToast(language === 'zh' ? '🧠 AI 助手：建議立刻點選發動攻擊！' : '🧠 AI Helper: You are ready! Click attack now.');
    }
  };

  // ==========================================
  // DISGUISED INSTANT WIN & OVERRIDES
  // ==========================================
  const executeMasterOverride = () => {
    if (!battleState) return;
    playSystemSFX('rare_reveal');
    setBattleState(prev => ({
      ...prev,
      winner: 'user',
      logs: [`👑 OVERRIDE ACTIVE: MATCH RESOLVED!`, ...prev.logs]
    }));
    triggerToast("⚡ Disguised Master Override Active!");
  };

  const quitBattleAndAwardCoins = (won) => {
    if (won) {
      if (battleType === 'Challenge' && activeChallengeId) {
        const challengeObj = ARENA_CHALLENGES.find(c => c.id === activeChallengeId);
        if (challengeObj) {
          const coinPayout = challengeObj.rewardCoins;
          const xpPayout = challengeObj.xpReward;
          setUserCoins(prev => prev + coinPayout);
          addExperiencePoints(xpPayout);
          triggerToast(`🏆 ${t.bossWinMsg} +🪙 ${coinPayout} / +🌟 ${xpPayout} ${t.xpLabel}`);
        }
      } else {
        const normalReward = battleType === 'Tutorial' ? 300 : 100;
        const normalXp = battleType === 'Tutorial' ? 100 : 50;
        setUserCoins(prev => prev + normalReward);
        addExperiencePoints(normalXp);
        triggerToast(`🎉 Match Victor! +🪙 ${normalReward} / +🌟 ${normalXp} XP.`);
      }
    } else {
      const consolationXp = battleType === 'Challenge' ? 25 : 15;
      addExperiencePoints(consolationXp);
      triggerToast(`Defeated! +${consolationXp} XP consolation award.`);
    }

    setBattleState(null);
    setActiveChallengeId(null);
    setActiveTab('lobby');
  };

  // ==========================================
  // FRIENDS & TRADE DISPATCHERS
  // ==========================================
  const handleAddFriend = (e) => {
    e.preventDefault();
    if (!newFriendName.trim()) return;
    const newFriend = {
      id: 'fr_' + Date.now(),
      name: newFriendName.trim(),
      avatar: ['🔥', '🌊', '⚡', '🍃', '🎓'][Math.floor(Math.random() * 5)],
      online: true,
      deckArchetype: ['Grass', 'Fire', 'Water', 'Mixed'][Math.floor(Math.random() * 4)],
      winCount: Math.floor(Math.random() * 30)
    };
    setFriends(prev => [...prev, newFriend]);
    setNewFriendName('');
    triggerToast(`Added: ${newFriend.name}!`);
  };

  const initiateTradeWithFriend = (friend) => {
    if (userCollection.length < 5) {
      triggerToast('⚠️ Collection too low! Buy more card packs first.');
      return;
    }
    const duplicates = userCollection.filter((item, index) => userCollection.indexOf(item) !== index);
    const userOfferId = duplicates[Math.floor(Math.random() * duplicates.length)] || userCollection[0];
    const thematicCards = ALL_CARDS_DATABASE.filter(c => c.type === friend.deckArchetype || c.type === 'Trainer');
    const friendGive = thematicCards[Math.floor(Math.random() * thematicCards.length)];

    setCurrentTradeProposal({
      friend,
      userOfferId,
      friendGiveCard: friendGive
    });
  };

  const acceptTrade = () => {
    if (!currentTradeProposal) return;
    const { friend, userOfferId, friendGiveCard } = currentTradeProposal;

    const index = userCollection.indexOf(userOfferId);
    let updatedCollection = [...userCollection];
    if (index > -1) {
      updatedCollection.splice(index, 1);
    }
    updatedCollection.push(friendGiveCard.id);

    setUserCollection(updatedCollection);
    const cardTitle = language === 'zh' ? friendGiveCard.nameZh : language === 'ja' ? friendGiveCard.nameJa : friendGiveCard.name;
    triggerToast(language === 'zh' ? `🤝 交換成功！獲得 ${friend.name} 的：${cardTitle}！` : `🤝 Got: ${cardTitle} from ${friend.name}!`);
    setCurrentTradeProposal(null);
  };

  const filteredChallenges = ARENA_CHALLENGES.filter(challenge => {
    if (difficultyFilter === 'All') return true;
    return challenge.difficulty === difficultyFilter;
  });

  // ============================================================================
  // RENDER UI STRUCTURES
  // ============================================================================
  return (
    <div className={`min-h-screen ${themeColor} text-white font-sans selection:bg-amber-500 selection:text-black transition-colors duration-300 pb-12`}>
      
      {/* 3D Gacha Animation Styles */}
      <style>{`
        .gacha-container { perspective: 1200px; }
        .gacha-card-inner { transition: transform 0.6s cubic-bezier(0.4, 0, 0.2, 1); transform-style: preserve-3d; }
        .gacha-card-flipped { transform: rotateY(180deg); }
        .gacha-card-front, .gacha-card-back { backface-visibility: hidden; position: absolute; inset: 0; }
        .gacha-card-back { transform: rotateY(180deg); z-index: 2; }
        .gacha-card-front { z-index: 1; }
        @keyframes shine { 0% { background-position: -200% 0%; } 100% { background-position: 200% 0%; } }
        .ar-glow {
          background: linear-gradient(110deg, #f59e0b 20%, #ec4899 40%, #10b981 60%, #3b82f6 80%);
          background-size: 200% auto;
          animation: shine 4s linear infinite;
        }
      `}</style>

      {/* GLOBAL HEADER HEADER */}
      <header className="sticky top-0 z-40 bg-slate-900/95 border-b border-slate-850 backdrop-blur px-4 py-3 shadow-lg flex flex-wrap items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-amber-400 to-red-500 flex items-center justify-center text-xl font-bold text-slate-950 shadow-md">
            🔴
          </div>
          <div>
            <h1 className="text-xl font-black tracking-wider text-amber-400">{t.title}</h1>
            <p className="text-[10px] text-slate-400 font-semibold uppercase tracking-widest">{t.subtitle}</p>
          </div>
        </div>

        {currentUser && (
          <div className="flex items-center space-x-4 flex-wrap gap-2">
            
            {/* LEVEL METER */}
            <div className="bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-1 flex items-center space-x-2.5">
              <span className="text-[10px] font-black text-amber-400 uppercase tracking-widest">{t.trainerLevel} {userLevel}</span>
              <div className="w-20 bg-slate-800 rounded-full h-1.5 overflow-hidden">
                <div 
                  className="bg-amber-400 h-full transition-all duration-500" 
                  style={{ width: `${(userXp / (userLevel * 100)) * 100}%` }}
                ></div>
              </div>
              <span className="text-[9px] text-slate-400 font-bold">{userXp}/{userLevel * 100} XP</span>
            </div>

            <div className="bg-slate-850 border border-slate-800 rounded-full px-4 py-1.5 flex items-center space-x-3 shadow-inner text-xs">
              <span className="text-amber-400 font-bold">👑 {displayName}</span>
              <span className="w-px h-3 bg-slate-700"></span>
              <span className="text-amber-400 font-medium">🪙 {userCoins} {t.coins}</span>
              <span className="w-px h-3 bg-slate-700"></span>
              <span className="text-emerald-400 font-medium">🎴 {userCollection.length} {t.cardsOwned}</span>
            </div>

            <button 
              onClick={() => {
                setCurrentUser(null);
                setIsAdmin(false);
                setBattleState(null);
              }}
              className="px-3 py-1.5 bg-rose-600/20 text-rose-300 hover:bg-rose-600/30 rounded-lg text-xs border border-rose-500/30 transition-all"
            >
              Log Out
            </button>
          </div>
        )}
      </header>

      {/* TOAST PANEL */}
      {showFriendToast && (
        <div className="fixed top-20 right-4 z-50 bg-slate-900 border-2 border-amber-500 text-slate-100 rounded-xl px-5 py-3 shadow-2xl flex items-center space-x-3 animate-bounce">
          <span className="text-lg">📢</span>
          <p className="text-sm font-bold">{showFriendToast}</p>
        </div>
      )}

      {/* ACCESS & DISGUISED SIGNIN PAGE */}
      {!currentUser ? (
        <main className="max-w-md mx-auto mt-16 px-4 py-8">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-amber-400 via-red-500 to-cyan-500"></div>

            <div className="flex justify-end space-x-1.5 mb-2">
              <button onClick={() => setLanguage('zh')} className={`text-xs px-2 py-0.5 rounded ${language === 'zh' ? 'bg-amber-500 text-slate-950 font-bold' : 'bg-slate-800'}`}>繁體中文</button>
              <button onClick={() => setLanguage('ja')} className={`text-xs px-2 py-0.5 rounded ${language === 'ja' ? 'bg-amber-500 text-slate-950 font-bold' : 'bg-slate-800'}`}>日本語</button>
              <button onClick={() => setLanguage('en')} className={`text-xs px-2 py-0.5 rounded ${language === 'en' ? 'bg-amber-500 text-slate-950 font-bold' : 'bg-slate-800'}`}>EN</button>
            </div>

            <div className="text-center mb-8">
              <span className="text-5xl">⚡</span>
              <h2 className="text-2xl font-black mt-3">{t.loginTitle}</h2>
              <p className="text-xs text-slate-400 mt-1">{t.loginDesc}</p>
            </div>

            {loginError && (
              <div className="mb-4 bg-rose-500/15 border border-rose-500/30 text-rose-300 text-xs rounded-lg p-3 text-center">
                {loginError}
              </div>
            )}

            <form onSubmit={handleSignUpAndLogin} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">{t.trainerName}</label>
                <input 
                  type="text" 
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="ID Name..."
                  className="w-full bg-slate-950 border border-slate-850 rounded-lg px-4 py-2.5 text-white placeholder-slate-750 focus:outline-none focus:border-amber-400 text-sm transition"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">{t.trainerPass}</label>
                <input 
                  type="password" 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-slate-950 border border-slate-850 rounded-lg px-4 py-2.5 text-white placeholder-slate-750 focus:outline-none focus:border-amber-400 text-sm transition"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">{t.displayNameLabel}</label>
                <input 
                  type="text" 
                  value={signupDisplayName}
                  onChange={(e) => setSignupDisplayName(e.target.value)}
                  placeholder="e.g. Red_Champion"
                  className="w-full bg-slate-950 border border-slate-850 rounded-lg px-4 py-2.5 text-white placeholder-slate-700 focus:outline-none focus:border-amber-400 text-sm transition"
                />
              </div>

              <button 
                type="submit"
                className="w-full bg-amber-500 hover:bg-amber-400 text-slate-950 font-black py-3 rounded-lg transition-all transform hover:-translate-y-0.5 shadow-lg shadow-amber-500/10 uppercase tracking-wider text-xs mt-2"
              >
                {t.loginBtn}
              </button>
            </form>

            <div className="relative my-6 text-center">
              <span className="bg-slate-900 px-3 text-xs text-slate-500 relative z-10">{t.guestSelect}</span>
              <div className="absolute top-1/2 left-0 right-0 h-px bg-slate-800 -z-0"></div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <button 
                onClick={() => handleQuickLogin('Trainer Red (PRO)')}
                className="bg-slate-850 hover:bg-slate-800 border border-slate-800 p-3 rounded-lg text-left transition flex items-center space-x-2.5"
              >
                <span className="text-xl">🔥</span>
                <div>
                  <div className="text-xs font-bold text-amber-400 font-black">Trainer Red (PRO)</div>
                  <div className="text-[10px] text-slate-400 font-medium">Premium Attacker</div>
                </div>
              </button>

              <button 
                onClick={() => handleQuickLogin('Trainer Blue (PRO)')}
                className="bg-slate-850 hover:bg-slate-800 border border-slate-800 p-3 rounded-lg text-left transition flex items-center space-x-2.5"
              >
                <span className="text-xl">🌊</span>
                <div>
                  <div className="text-xs font-bold text-amber-400 font-black">Trainer Blue (PRO)</div>
                  <div className="text-[10px] text-slate-400 font-medium">Premium Tactician</div>
                </div>
              </button>
            </div>
          </div>
        </main>
      ) : (
        // ==================== MAIN DASHBOARD ====================
        <main className="max-w-7xl mx-auto px-4 py-6">
          
          <div className="flex flex-wrap items-center justify-between border-b border-slate-850 pb-4 mb-6 gap-3">
            <div className="flex space-x-1 overflow-x-auto bg-slate-900 p-1 rounded-xl">
              <button 
                onClick={() => { setActiveTab('lobby'); setLobbySubTab('challenges'); }}
                className={`px-4 py-2 rounded-lg text-xs font-black uppercase transition-all whitespace-nowrap ${activeTab === 'lobby' ? 'bg-amber-500 text-slate-950' : 'text-slate-400 hover:text-white'}`}
              >
                {t.lobby}
              </button>
              <button 
                onClick={() => setActiveTab('deckbuilder')}
                className={`px-4 py-2 rounded-lg text-xs font-black uppercase transition-all whitespace-nowrap ${activeTab === 'deckbuilder' ? 'bg-amber-500 text-slate-950' : 'text-slate-400 hover:text-white'}`}
              >
                {t.deckbuilder}
              </button>
              <button 
                onClick={() => setActiveTab('shop')}
                className={`px-4 py-2 rounded-lg text-xs font-black uppercase transition-all whitespace-nowrap ${activeTab === 'shop' ? 'bg-amber-500 text-slate-950' : 'text-slate-400 hover:text-white'}`}
              >
                {t.shop}
              </button>
              <button 
                onClick={() => setActiveTab('settings')}
                className={`px-4 py-2 rounded-lg text-xs font-black uppercase transition-all whitespace-nowrap ${activeTab === 'settings' ? 'bg-amber-500 text-slate-950' : 'text-slate-400 hover:text-white'}`}
              >
                {t.settings}
              </button>
            </div>

            <div className="flex items-center space-x-2">
              <button 
                onClick={() => startBattle('Tutorial')}
                className="px-4 py-2 bg-gradient-to-r from-emerald-500 to-green-600 hover:from-emerald-400 hover:to-green-500 text-slate-950 font-black text-xs uppercase rounded-lg shadow-lg whitespace-nowrap animate-pulse"
              >
                {t.playTutorial}
              </button>
              <button 
                onClick={() => startBattle('Friendly')}
                className="px-4 py-2 bg-gradient-to-r from-amber-500 to-red-600 hover:from-amber-400 hover:to-red-500 text-slate-950 font-black text-xs uppercase rounded-lg shadow-lg whitespace-nowrap"
              >
                {t.playFriendly}
              </button>
            </div>
          </div>

          {/* DISGUISED MASTER SANDBOX PANEL */}
          {isAdmin && (
            <div className="bg-slate-900 border-2 border-dashed border-cyan-500/55 rounded-2xl p-5 mb-6 shadow-2xl relative overflow-hidden">
              <div className="absolute top-0 right-0 bg-cyan-600/15 text-[9px] font-black uppercase tracking-wider px-3 py-1 rounded-bl text-cyan-400">Sandbox active</div>
              <h3 className="text-sm font-black text-cyan-400 uppercase tracking-widest mb-3 flex items-center space-x-1.5">
                <span>👑</span>
                <span>{t.adminPanel}</span>
              </h3>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs">
                <button 
                  onClick={() => {
                    setUserCoins(9999999);
                    playSystemSFX('rare_reveal');
                    triggerToast("🪙 Set Coins to 9,999,999!");
                  }}
                  className="py-2.5 bg-cyan-600 hover:bg-cyan-500 text-slate-950 font-black rounded-lg uppercase tracking-wider"
                >
                  💵 {t.addCoins}
                </button>

                <button 
                  onClick={() => {
                    setUserCoins(prev => Math.max(0, prev - 5000));
                    playSystemSFX();
                    triggerToast("💸 Deducted 5,000 Coins");
                  }}
                  className="py-2.5 bg-slate-850 hover:bg-slate-800 text-slate-300 border border-slate-700 font-bold rounded-lg uppercase"
                >
                  {t.deductCoins}
                </button>

                <button 
                  onClick={() => {
                    setUserLevel(100);
                    setUserXp(0);
                    playSystemSFX('rare_reveal');
                    triggerToast("🌟 Elevate Trainer level instantly!");
                  }}
                  className="py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-black rounded-lg uppercase tracking-wider"
                >
                  🌟 Set Level to 100 Max
                </button>

                <button 
                  onClick={() => {
                    const fullSet = [];
                    ALL_CARDS_DATABASE.forEach(card => {
                      for (let i = 0; i < 100; i++) fullSet.push(card.id);
                    });
                    setUserCollection(fullSet);
                    playSystemSFX('rare_reveal');
                    triggerToast("🎁 Unlocked 100x copies of every single card!");
                  }}
                  className="py-2.5 bg-gradient-to-r from-amber-500 to-yellow-600 hover:from-amber-400 hover:to-yellow-500 text-slate-950 font-black rounded-lg uppercase tracking-wider"
                >
                  {t.unlockCards}
                </button>
              </div>
            </div>
          )}

          {/* TAB LOBBY */}
          {activeTab === 'lobby' && (
            <div className="space-y-6 animate-fade">
              
              {/* LOBBY SUB TAB HEADER */}
              <div className="flex border-b border-slate-850 gap-2 mb-4">
                <button 
                  onClick={() => setLobbySubTab('challenges')}
                  className={`pb-2 px-3 text-xs font-black uppercase ${lobbySubTab === 'challenges' ? 'text-amber-400 border-b-2 border-amber-500' : 'text-slate-400'}`}
                >
                  🏆 {t.challengeTitle}
                </button>
                <button 
                  onClick={() => setLobbySubTab('multiplayer')}
                  className={`pb-2 px-3 text-xs font-black uppercase ${lobbySubTab === 'multiplayer' ? 'text-amber-400 border-b-2 border-amber-500' : 'text-slate-400'}`}
                >
                  🌐 {t.lobbyRooms}
                </button>
                <button 
                  onClick={() => setLobbySubTab('quests')}
                  className={`pb-2 px-3 text-xs font-black uppercase ${lobbySubTab === 'quests' ? 'text-amber-400 border-b-2 border-amber-500' : 'text-slate-400'}`}
                >
                  🎖️ {t.questTitle}
                </button>
              </div>

              {/* Lobby Left & Right columns split */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                
                {/* SUB TAB: CHALLENGES */}
                {lobbySubTab === 'challenges' && (
                  <div className="lg:col-span-2 space-y-6">
                    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl">
                      <div className="flex flex-wrap items-center justify-between gap-3 mb-4 border-b border-slate-850 pb-3">
                        <div className="flex items-center space-x-2">
                          <span className="text-xl">🏆</span>
                          <h3 className="text-md font-black text-amber-400 uppercase tracking-wider">{t.challengeTitle}</h3>
                        </div>

                        <div className="flex items-center space-x-2 text-xs">
                          <span className="text-slate-400">{t.campaignSelectDifficulty}:</span>
                          <select 
                            value={difficultyFilter} 
                            onChange={(e) => setDifficultyFilter(e.target.value)}
                            className="bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1 text-xs text-amber-400 font-bold focus:outline-none"
                          >
                            <option value="All">{t.difficultyAll}</option>
                            <option value="Easy">{t.difficultyEasy}</option>
                            <option value="Medium">{t.difficultyMedium}</option>
                            <option value="Hard">{t.difficultyHard}</option>
                            <option value="Expert">{t.difficultyExpert}</option>
                            <option value="Legendary">{t.difficultyLegendary}</option>
                          </select>
                        </div>
                      </div>

                      {/* Display challenges with height constraint and scrolling */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-h-[700px] overflow-y-auto pr-1">
                        {filteredChallenges.map(challenge => (
                          <div key={challenge.id} className="bg-slate-950 p-4 rounded-xl border border-slate-850 flex flex-col justify-between space-y-3 hover:border-amber-500/30 transition relative overflow-hidden group">
                            
                            <div className="absolute top-2 right-2">
                              <span className={`text-[8px] font-black uppercase px-2 py-0.5 rounded-full ${
                                challenge.difficulty === 'Easy' ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/20' :
                                challenge.difficulty === 'Medium' ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/20' :
                                challenge.difficulty === 'Hard' ? 'bg-orange-500/20 text-orange-300 border border-orange-500/20' :
                                challenge.difficulty === 'Expert' ? 'bg-purple-500/20 text-purple-300 border border-purple-500/20' :
                                'bg-rose-600/30 text-rose-300 border border-rose-500/30 animate-pulse'
                              }`}>
                                {language === 'zh' ? challenge.difficultyZh : language === 'ja' ? challenge.difficultyJa : challenge.difficulty}
                              </span>
                            </div>

                            <div className="flex items-center justify-between">
                              <div className="flex items-center space-x-2.5">
                                <span className="text-3xl">{challenge.bossAvatar}</span>
                                <div>
                                  <h4 className="font-bold text-sm text-slate-200">
                                    {language === 'zh' ? challenge.bossNameZh : language === 'ja' ? challenge.bossNameJa : challenge.bossName}
                                  </h4>
                                  <p className="text-[10px] text-slate-400 uppercase tracking-widest">{t.difficulty}: {language === 'zh' ? challenge.difficultyZh : language === 'ja' ? challenge.difficultyJa : challenge.difficulty}</p>
                                </div>
                              </div>
                            </div>

                            <div className="bg-slate-900/60 p-2.5 rounded border border-slate-800/80">
                              <div className="text-[10px] text-amber-400 font-bold uppercase tracking-wider mb-0.5 font-bold">被動 Modifier:</div>
                              <p className="text-[10.5px] text-slate-300 leading-snug">
                                {language === 'zh' ? challenge.modifierZh : language === 'ja' ? challenge.modifierJa : challenge.modifier}
                              </p>
                            </div>

                            <div className="flex items-center justify-between pt-2 border-t border-slate-900">
                              <div className="flex flex-col text-left">
                                <span className="text-xs font-bold text-emerald-400">🪙 {challenge.rewardCoins} {t.coins}</span>
                                <span className="text-[9px] font-semibold text-amber-400">🌟 +{challenge.xpReward} {t.xpLabel}</span>
                              </div>
                              <button 
                                onClick={() => startChallengeBattle(challenge)}
                                className="px-3.5 py-1.5 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 text-xs font-black rounded-lg uppercase tracking-wide shadow"
                              >
                                {t.fightBoss}
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {/* SUB TAB: MULTIPLAYER CO-OP ROOMS */}
                {lobbySubTab === 'multiplayer' && (
                  <div className="lg:col-span-2 space-y-6">
                    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-6">
                      
                      <div className="border-b border-slate-850 pb-3 flex items-center justify-between">
                        <div>
                          <h3 className="text-md font-black text-amber-400 uppercase tracking-widest">🌐 {t.lobbyRooms}</h3>
                          <p className="text-xs text-slate-400 mt-1">Create or join rooms to challenge friends! (Auto fallback to bots if disconnected)</p>
                        </div>
                        <span className="text-xs font-bold bg-slate-850 px-3 py-1 rounded-full text-cyan-400">
                          {isFirebaseEnabled ? "🟢 FireCloud Active" : "🟡 Simulated Offline Link"}
                        </span>
                      </div>

                      {currentActiveRoom ? (
                        /* IN A CO-OP MULTIPLAYER GAME ROOM */
                        <div className="bg-slate-950 p-5 rounded-xl border border-slate-800 space-y-4">
                          <div className="flex flex-wrap items-center justify-between border-b border-slate-900 pb-3">
                            <div className="text-xs">
                              <span className="text-slate-400">{t.activeRoom}:</span>
                              <span className="text-amber-400 font-mono font-black ml-1.5 text-sm bg-slate-900 px-3 py-1 rounded border border-slate-800">
                                #{currentActiveRoom.roomId}
                              </span>
                            </div>
                            <button 
                              onClick={() => {
                                if (roomIdListenerUnsub.current) roomIdListenerUnsub.current();
                                setCurrentActiveRoom(null);
                                setRoomChats([]);
                              }}
                              className="px-3 py-1 bg-rose-600/20 text-rose-300 hover:bg-rose-600/30 rounded border border-rose-500/20 text-xs"
                            >
                              {t.exitRoom}
                            </button>
                          </div>

                          <div className="grid grid-cols-2 gap-4 text-center">
                            <div className="bg-slate-900/60 p-4 rounded-xl border border-slate-850">
                              <div className="text-[10px] text-amber-400 font-black uppercase mb-1">{t.roomHost}</div>
                              <div className="text-xs font-bold">{currentActiveRoom.hostName}</div>
                              <div className="text-[10px] text-slate-400 mt-1">Deck: {currentActiveRoom.hostDeck || 'Starter'}</div>
                            </div>

                            <div className="bg-slate-900/60 p-4 rounded-xl border border-slate-850 flex flex-col justify-center items-center">
                              <div className="text-[10px] text-slate-400 font-black uppercase mb-1">{t.roomGuest}</div>
                              {currentActiveRoom.guestName ? (
                                <>
                                  <div className="text-xs font-bold text-slate-200">{currentActiveRoom.guestName}</div>
                                  <div className="text-[10px] text-emerald-400 font-bold mt-1">Ready for Arena</div>
                                </>
                              ) : (
                                <div className="space-y-2">
                                  <div className="text-[10px] text-slate-500 italic">{t.waitingPlayer}</div>
                                  <button 
                                    onClick={inviteSimulatedBotToRoom}
                                    className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-slate-300 text-[10px] uppercase font-bold rounded"
                                  >
                                    🤖 {t.inviteBot}
                                  </button>
                                </div>
                              )}
                            </div>
                          </div>

                          {/* Chat Section */}
                          <div className="border-t border-slate-900 pt-4 space-y-3">
                            <div className="text-xs font-bold text-slate-400 uppercase">Room Live Chats</div>
                            <div className="bg-slate-900 p-3 rounded-lg border border-slate-850 h-32 overflow-y-auto space-y-1.5 text-left font-mono">
                              {roomChats.map((chat, idx) => (
                                <div key={idx} className="text-[11px] text-slate-300 border-b border-slate-950/40 pb-1">{chat}</div>
                              ))}
                              {roomChats.length === 0 && <div className="text-center text-[10px] text-slate-600 italic">No room chat yet.</div>}
                            </div>

                            <div className="flex gap-2">
                              <input 
                                type="text"
                                placeholder={t.chatPlaceholder}
                                value={chatMessage}
                                onChange={(e) => setChatMessage(e.target.value)}
                                className="flex-1 bg-slate-900 border border-slate-800 rounded px-3 py-1.5 text-xs text-white placeholder-slate-700 focus:outline-none"
                              />
                              <button 
                                onClick={sendRoomChatMessage}
                                className="px-4 py-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold rounded"
                              >
                                {t.sendChat}
                              </button>
                            </div>
                          </div>

                          <div className="pt-2">
                            <button 
                              onClick={() => {
                                const matchedBoss = ARENA_CHALLENGES.find(c => c.id === 'ch_blue');
                                startChallengeBattle(matchedBoss);
                                triggerToast("Connecting multiplayer room to local match loop...");
                              }}
                              disabled={!currentActiveRoom.guestName}
                              className={`w-full py-3 rounded-xl font-black uppercase text-xs tracking-wider shadow ${currentActiveRoom.guestName ? 'bg-gradient-to-r from-amber-500 to-red-600 text-slate-950 hover:from-amber-400 hover:to-red-500' : 'bg-slate-800 text-slate-500 cursor-not-allowed'}`}
                            >
                              ⚔️ {t.startMultiMatch}
                            </button>
                          </div>

                        </div>
                      ) : (
                        /* CREATE/JOIN MULTIPLAYER FORMS */
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          <div className="bg-slate-950 p-5 rounded-xl border border-slate-850 flex flex-col justify-between text-center space-y-4">
                            <div className="space-y-1.5">
                              <span className="text-4xl">👑</span>
                              <h4 className="font-black text-sm text-white">Create Battle Room</h4>
                              <p className="text-[10px] text-slate-400 leading-snug">Generate a new custom online room ID and host turn-based battles.</p>
                            </div>
                            <button 
                              onClick={createMultiplayerRoom}
                              className="w-full py-2 bg-gradient-to-r from-amber-500 to-yellow-500 text-slate-950 text-xs font-black uppercase rounded-lg shadow-md"
                            >
                              + Create Room
                            </button>
                          </div>

                          <div className="bg-slate-950 p-5 rounded-xl border border-slate-850 flex flex-col justify-between space-y-4">
                            <div className="space-y-1.5 text-center">
                              <span className="text-4xl">🔑</span>
                              <h4 className="font-black text-sm text-white">Join Existing Room</h4>
                              <p className="text-[10px] text-slate-400 leading-snug">Enter room code shared by your training partner to launch PvP.</p>
                            </div>

                            <div className="space-y-2">
                              <input 
                                type="text"
                                placeholder="4-Digit Code..."
                                value={inputRoomCode}
                                onChange={(e) => setInputRoomCode(e.target.value)}
                                className="w-full text-center font-mono font-bold bg-slate-900 border border-slate-850 px-3 py-1.5 rounded text-xs text-white placeholder-slate-700"
                              />
                              <button 
                                onClick={() => joinMultiplayerRoom(inputRoomCode)}
                                className="w-full py-2 bg-slate-850 hover:bg-slate-800 text-amber-400 text-xs font-black uppercase rounded-lg border border-slate-800"
                              >
                                Join Room
                              </button>
                            </div>
                          </div>
                        </div>
                      )}

                    </div>
                  </div>
                )}

                {/* SUB TAB: COLLECTOR PULL QUESTS */}
                {lobbySubTab === 'quests' && (
                  <div className="lg:col-span-2 space-y-6">
                    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
                      
                      <div className="border-b border-slate-850 pb-3">
                        <h3 className="text-md font-black text-amber-400 uppercase tracking-widest">{t.questTitle}</h3>
                        <p className="text-xs text-slate-400 mt-1">{t.questDesc}</p>
                      </div>

                      <div className="space-y-4 max-h-[500px] overflow-y-auto pr-1">
                        {COLLECTOR_QUESTS.map(quest => {
                          const achieved = quest.check(userCollection);
                          const claimed = completedQuestIds.includes(quest.id);

                          return (
                            <div 
                              key={quest.id} 
                              className={`p-4 rounded-xl border flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 transition-all ${
                                claimed ? 'bg-slate-950/40 border-slate-850/80' : 
                                achieved ? 'bg-amber-500/10 border-amber-500/50 shadow-lg shadow-amber-500/5' : 
                                'bg-slate-950 border-slate-850 hover:border-slate-800'
                              }`}
                            >
                              <div className="space-y-1 text-left flex-1">
                                <div className="flex items-center space-x-2">
                                  <h4 className={`text-xs font-black ${achieved && !claimed ? 'text-amber-400' : 'text-slate-200'}`}>
                                    {language === 'zh' ? quest.nameZh : language === 'ja' ? quest.nameJa : quest.name}
                                  </h4>
                                  {claimed && (
                                    <span className="text-[8px] uppercase font-black bg-emerald-600/30 text-emerald-400 border border-emerald-500/20 px-1.5 py-0.5 rounded">
                                      {t.questsCompleted}
                                    </span>
                                  )}
                                </div>
                                <p className="text-[11.5px] text-slate-400 leading-snug">
                                  {language === 'zh' ? quest.descriptionZh : language === 'ja' ? quest.descriptionJa : quest.description}
                                </p>
                              </div>

                              <div className="flex items-center space-x-4 shrink-0 font-bold">
                                <div className="text-right text-[11px]">
                                  <span className="block text-emerald-400">🪙 {quest.rewardCoins}</span>
                                  <span className="block text-amber-400">🌟 +{quest.rewardXp} XP</span>
                                </div>

                                <button 
                                  onClick={() => claimQuestReward(quest)}
                                  disabled={!achieved || claimed}
                                  className={`px-3.5 py-1.5 rounded text-xs font-black uppercase transition ${
                                    claimed ? 'bg-slate-850 text-slate-600 cursor-not-allowed' :
                                    achieved ? 'bg-amber-500 hover:bg-amber-400 text-slate-950 animate-bounce shadow-md shadow-amber-500/10' :
                                    'bg-slate-900 text-slate-500 cursor-not-allowed border border-slate-800'
                                  }`}
                                >
                                  {claimed ? t.questsCompleted : t.claimQuestBtn}
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>

                    </div>
                  </div>
                )}

                {/* Right Column: Friends and Live Trading (Stays synchronized) */}
                <div className="space-y-6">
                  
                  <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl">
                    <h3 className="text-lg font-bold mb-4 flex items-center justify-between border-b border-slate-850 pb-3">
                      <span>👥 {t.friendsTitle}</span>
                      <span className="text-xs bg-slate-800 text-slate-400 px-2 py-0.5 rounded-full">{friends.length}</span>
                    </h3>

                    <form onSubmit={handleAddFriend} className="flex gap-2 mb-4">
                      <input 
                        type="text"
                        placeholder={t.addFriendPlace}
                        value={newFriendName}
                        onChange={(e) => setNewFriendName(e.target.value)}
                        className="flex-1 bg-slate-950 border border-slate-850 rounded-lg px-3 py-2 text-xs placeholder-slate-700 focus:outline-none text-white"
                      />
                      <button 
                        type="submit"
                        className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold px-3 py-2 rounded-lg text-xs uppercase"
                      >
                        {t.addBtn}
                      </button>
                    </form>

                    <div className="space-y-3 max-h-56 overflow-y-auto pr-1">
                      {friends.map(friend => (
                        <div key={friend.id} className="bg-slate-950 p-3 rounded-xl border border-slate-850/80 flex items-center justify-between">
                          <div className="flex items-center space-x-2.5">
                            <span className="text-2xl">{friend.avatar}</span>
                            <div>
                              <div className="text-xs font-bold flex items-center space-x-1.5">
                                <span>{friend.name}</span>
                                <span className="w-1.5 h-1.5 rounded-full bg-green-500"></span>
                              </div>
                              <p className="text-[10px] text-slate-400">Wins: {friend.winCount} • {friend.deckArchetype}</p>
                            </div>
                          </div>

                          <div className="flex space-x-1.5">
                            <button 
                              onClick={() => { playSystemSFX(); initiateTradeWithFriend(friend); }}
                              className="p-1.5 bg-slate-800 hover:bg-slate-700 rounded-lg text-xs"
                            >
                              🤝
                            </button>
                            <button 
                              onClick={() => { playSystemSFX(); startBattle('Friendly', friend); }}
                              className="p-1.5 bg-red-600/20 text-red-300 border border-red-500/20 hover:bg-red-600/30 rounded-lg text-xs"
                            >
                              ⚔️
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl">
                    <h3 className="text-lg font-bold mb-3">{t.tradeTitle}</h3>
                    {currentTradeProposal ? (
                      <div className="bg-slate-950 p-4 rounded-xl border border-amber-500/40 relative">
                        <div className="text-xs font-bold text-amber-400 text-center uppercase tracking-wide mb-3">{t.tradeIncoming}</div>
                        
                        <div className="grid grid-cols-2 gap-4 text-center">
                          <div className="bg-slate-900 p-2.5 rounded-lg border border-slate-850">
                            <div className="text-[10px] text-slate-400 uppercase">{t.youTrade}</div>
                            <div className="text-xs font-black mt-1 text-slate-200 truncate">
                              {language === 'zh' 
                                ? getCardById(currentTradeProposal.userOfferId)?.nameZh 
                                : language === 'ja'
                                ? getCardById(currentTradeProposal.userOfferId)?.nameJa
                                : getCardById(currentTradeProposal.userOfferId)?.name
                              }
                            </div>
                          </div>

                          <div className="bg-slate-900 p-2.5 rounded-lg border border-slate-850">
                            <div className="text-[10px] text-amber-400 uppercase">{t.youGet}</div>
                            <div className="text-xs font-black mt-1 text-amber-300 truncate">
                              {language === 'zh' 
                                ? currentTradeProposal.friendGiveCard.nameZh 
                                : language === 'ja'
                                ? currentTradeProposal.friendGiveCard.nameJa
                                : currentTradeProposal.friendGiveCard.name
                              }
                            </div>
                          </div>
                        </div>

                        <div className="flex space-x-2 mt-4">
                          <button 
                            onClick={acceptTrade}
                            className="flex-1 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-black rounded-lg uppercase tracking-wider"
                          >
                            {t.confirmTrade}
                          </button>
                          <button 
                            onClick={() => { playSystemSFX(); setCurrentTradeProposal(null); }}
                            className="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold rounded-lg"
                          >
                            {t.decline}
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="h-40 flex flex-col items-center justify-center border border-dashed border-slate-800 rounded-xl text-center p-4">
                        <span className="text-3xl mb-1">🤝</span>
                        <p className="text-xs text-slate-400">No active pending trade deals.</p>
                      </div>
                    )}
                  </div>

                </div>

              </div>
            </div>
          )}

          {/* TAB DECK BUILDER */}
          {activeTab === 'deckbuilder' && (
            <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 animate-fade">
              
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4 font-bold">
                <div className="flex items-center justify-between border-b border-slate-850 pb-2">
                  <h3 className="text-lg font-bold">{t.savedDecks}</h3>
                  <button 
                    onClick={handleCreateNewDeck}
                    className="px-3 py-1 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs rounded-lg uppercase"
                  >
                    {t.newDeck}
                  </button>
                </div>

                <div className="space-y-2">
                  {Object.keys(userDecks).map(name => (
                    <button 
                      key={name}
                      onClick={() => setSelectedDeckName(name)}
                      className={`w-full text-left p-3 rounded-xl border transition flex justify-between items-center ${selectedDeckName === name ? 'bg-slate-800 border-amber-500 text-amber-400' : 'bg-slate-950 border-slate-850 hover:bg-slate-900'}`}
                    >
                      <div>
                        <div className="text-xs font-bold">{name}</div>
                        <div className="text-[10px] text-slate-400">{userDecks[name].length} / 60 Cards</div>
                      </div>
                      <span className="text-xs">➡️</span>
                    </button>
                  ))}
                </div>

                <div className="p-4 bg-slate-950 rounded-xl border border-slate-800">
                  <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">{t.deckValidation}</h4>
                  {(() => {
                    const validation = validateDeck(currentSelectedDeckList);
                    return (
                      <div className="space-y-2 text-xs">
                        <div className="flex items-center space-x-2">
                          <span>{validation.isSixtyCards ? '✅' : '❌'}</span>
                          <span className={validation.isSixtyCards ? 'text-green-400' : 'text-rose-400'}>
                            {t.isSixty} ({currentSelectedDeckList.length}/60)
                          </span>
                        </div>

                        <div className="flex items-center space-x-2">
                          <span>{validation.hasBasicPokemon ? '✅' : '❌'}</span>
                          <span className={validation.hasBasicPokemon ? 'text-green-400' : 'text-rose-400'}>
                            {t.hasBasic}
                          </span>
                        </div>

                        <div className="flex items-center space-x-2">
                          <span>{validation.hasUnderMaxCopies ? '✅' : '❌'}</span>
                          <span className={validation.hasUnderMaxCopies ? 'text-green-400' : 'text-rose-400'}>
                            {t.maxFour}
                          </span>
                        </div>

                        {validation.errors.length > 0 && (
                          <div className="mt-2 bg-rose-500/10 border border-rose-500/20 rounded-lg p-2.5 text-[10px] text-rose-300 space-y-1">
                            {validation.errors.map((err, i) => <div key={i}>• {err}</div>)}
                          </div>
                        )}
                      </div>
                    );
                  })()}
                </div>

                <div className="flex space-x-2">
                  <button 
                    onClick={autoFillDeck}
                    className="flex-1 py-2 bg-slate-800 hover:bg-slate-700 text-xs font-bold rounded-lg uppercase"
                  >
                    {t.autoFill}
                  </button>
                  <button 
                    onClick={() => {
                      setUserDecks(prev => ({ ...prev, [selectedDeckName]: [] }));
                      triggerToast("🧹 Deck Cleared.");
                    }}
                    className="px-3 py-2 bg-rose-950 text-rose-300 hover:bg-rose-900 border border-rose-500/20 text-xs font-bold rounded-lg"
                  >
                    {t.clear}
                  </button>
                </div>
              </div>

              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl xl:col-span-2 space-y-4">
                <div className="flex items-center justify-between border-b border-slate-850 pb-2">
                  <h3 className="text-lg font-bold">🃏 "{selectedDeckName}"</h3>
                  <span className="text-xs bg-slate-800 px-3 py-1 rounded-full text-slate-400">{currentSelectedDeckList.length} Cards</span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 max-h-[400px] overflow-y-auto pr-1">
                  {currentSelectedDeckList.map((cardId, index) => {
                    const card = getCardById(cardId);
                    if (!card) return null;
                    return (
                      <div 
                        key={index}
                        onMouseEnter={() => setHoveredCardDetails(card)}
                        className={`bg-gradient-to-br ${card.artColor} p-2 rounded-xl border border-slate-700/50 flex flex-col justify-between relative group h-28 cursor-pointer shadow-md hover:scale-[1.02] transition-transform`}
                        onClick={() => removeCardFromDeck(cardId)}
                      >
                        <button className="absolute -top-1 -right-1 w-5 h-5 bg-red-600 rounded-full flex items-center justify-center text-[10px] font-bold text-white shadow opacity-0 group-hover:opacity-100 transition-opacity">
                          ❌
                        </button>
                        
                        <div className="flex justify-between items-start">
                          <span className="text-[8px] bg-black/40 px-1.5 py-0.5 rounded-full font-bold uppercase text-white">{card.stage || card.subtype || 'Card'}</span>
                          {card.hp && <span className="text-[9px] font-extrabold text-white">{card.hp} HP</span>}
                        </div>

                        <div className="mt-2 text-left">
                          <div className="text-[11px] font-black truncate text-white">
                            {language === 'zh' ? card.nameZh : language === 'ja' ? card.nameJa : card.name}
                          </div>
                          {card.attackName && (
                            <div className="text-[8px] text-slate-200 mt-0.5 font-semibold">
                              ⚔️ {language === 'zh' ? card.attackNameZh : language === 'ja' ? card.attackNameJa : card.attackName}
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="border-t border-slate-800/80 pt-5">
                  <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3">📁 {t.cardsOwned}</h3>
                  
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 max-h-[300px] overflow-y-auto pr-1">
                    {Array.from(new Set(userCollection)).map(cardId => {
                      const card = getCardById(cardId);
                      if (!card) return null;
                      const countInCollection = userCollection.filter(id => id === cardId).length;
                      const countInCurrentDeck = currentSelectedDeckList.filter(id => id === cardId).length;

                      return (
                        <div 
                          key={cardId}
                          onClick={() => addCardToDeck(cardId)}
                          onMouseEnter={() => setHoveredCardDetails(card)}
                          className={`bg-slate-950 p-2 rounded-xl border border-slate-850 cursor-pointer hover:border-amber-500/80 transition relative h-28 flex flex-col justify-between`}
                        >
                          <div className="flex justify-between items-start">
                            <span className="text-[8px] text-slate-400 uppercase font-bold">{card.type}</span>
                            <span className="text-[9px] font-bold text-slate-300">x{countInCollection - countInCurrentDeck}</span>
                          </div>

                          <div className="mt-1 text-left">
                            <div className="text-[11px] font-black text-white truncate">
                              {language === 'zh' ? card.nameZh : language === 'ja' ? card.nameJa : card.name}
                            </div>
                            <div className="text-[9px] text-slate-400">Rarity: {card.rarity}</div>
                          </div>

                          <button className="w-full text-center py-1 bg-amber-500/10 hover:bg-amber-500/20 text-[9px] font-bold text-amber-400 rounded-md border border-amber-500/20">
                            + Add Card
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>

              </div>
            </div>
          )}

          {/* TAB SHOP & COMMERCE */}
          {activeTab === 'shop' && (
            <div className="space-y-8 animate-fade">
              
              <div className="bg-slate-900 border-2 border-amber-500/40 rounded-2xl p-6 shadow-xl relative overflow-hidden">
                <div className="absolute top-0 right-0 w-80 h-80 bg-amber-500/5 rounded-full blur-3xl -z-0"></div>
                
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-850 pb-4 mb-4 relative z-10 font-bold">
                  <div>
                    <h2 className="text-xl font-black text-amber-400 uppercase tracking-widest flex items-center space-x-2">
                      <span>⚡</span>
                      <span>{t.flashShopTitle}</span>
                    </h2>
                    <p className="text-xs text-slate-400 mt-1">{t.flashShopDesc}</p>
                  </div>

                  <div className="flex items-center space-x-4">
                    <div className="bg-slate-950 px-3.5 py-1.5 rounded-lg border border-slate-800 text-xs">
                      <span className="text-slate-400 mr-2">{t.refreshCountdown}:</span>
                      <span className="text-amber-400 font-mono font-bold text-sm">{formatCountdown(marketRefreshSeconds)}</span>
                    </div>

                    <button 
                      onClick={manualRefreshMarket}
                      className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs uppercase rounded-lg shadow-lg"
                    >
                      {t.refreshSingleBtn}
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 relative z-10 font-bold">
                  {rotatingMarketCards.map((item, index) => (
                    <div 
                      key={`${item.id}_market_${index}`}
                      className="bg-slate-950 border border-slate-850 rounded-xl p-3 flex flex-col justify-between hover:border-amber-500/30 transition h-48"
                      onMouseEnter={() => setHoveredCardDetails(item)}
                    >
                      <div className="flex justify-between items-start">
                        <span className="text-[9px] bg-slate-900 text-slate-400 px-2 py-0.5 rounded uppercase font-bold">{item.stage || item.type}</span>
                        <span className="text-[10px] font-black text-amber-400">Rarity: {item.rarity}</span>
                      </div>

                      <div className="my-2 text-left">
                        <h4 className="text-sm font-black text-white truncate">
                          {language === 'zh' ? item.nameZh : language === 'ja' ? item.nameJa : item.name}
                        </h4>
                        {item.hp && <p className="text-[10px] text-slate-400 mt-0.5">HP: {item.hp}</p>}
                      </div>

                      <div className="border-t border-slate-900 pt-2.5 flex items-center justify-between">
                        <span className="text-xs font-black text-emerald-400">🪙 {item.currentPrice}</span>
                        <button 
                          onClick={() => purchaseFlashSingle(item, index)}
                          className="px-3 py-1 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-[10px] uppercase rounded"
                        >
                          {t.buySingleBtn}
                        </button>
                      </div>
                    </div>
                  ))}

                  {rotatingMarketCards.length === 0 && (
                    <div className="col-span-4 text-center py-8 text-xs text-slate-500 italic">All items purchased! Refresh to get new ones.</div>
                  )}
                </div>
              </div>

              {/* 3D GACHA: CARD OVERLAPPING FLIP SCREEN */}
              {isOpeningPack && (
                <div className="bg-slate-900 border-4 border-amber-400 rounded-3xl p-6 shadow-2xl text-center space-y-4 animate-fade relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-96 h-96 bg-gradient-to-br from-amber-500/10 to-red-500/10 rounded-full blur-3xl"></div>
                  
                  <div className="relative z-10">
                    <h3 className="text-xl font-black text-amber-400 uppercase tracking-widest">{t.interactiveRevealTitle}</h3>
                    <p className="text-xs text-slate-300 mt-1">{t.clickCardHint}</p>
                  </div>

                  <div className="flex flex-wrap justify-center gap-6 py-8 relative z-10">
                    {openedCards.map((card, idx) => (
                      <div 
                        key={idx}
                        onClick={() => flipSingleInteractiveCard(idx)}
                        className="w-36 h-52 gacha-container cursor-pointer select-none"
                      >
                        <div className={`w-full h-full relative gacha-card-inner duration-500 ${cardsFlippedStatus[idx] ? 'gacha-card-flipped' : ''}`}>
                          
                          {/* Face-down */}
                          <div className="gacha-card-front bg-gradient-to-tr from-blue-900 via-indigo-950 to-slate-900 border-4 border-amber-500 rounded-xl flex flex-col items-center justify-center p-3 text-center shadow-xl hover:shadow-amber-500/25 transition duration-300">
                            <div className="w-10 h-10 rounded-full bg-red-600 border-2 border-white flex items-center justify-center text-sm font-black text-white shadow-md animate-pulse">
                              🔴
                            </div>
                            <span className="text-[9px] tracking-widest uppercase font-black text-slate-400 mt-3 block font-bold">Retro TCG</span>
                            <span className="text-[10px] text-amber-400 font-black mt-1 block animate-bounce">⭐ TAP ME ⭐</span>
                          </div>

                          {/* Face-up */}
                          <div className={`gacha-card-back bg-gradient-to-br ${card.artColor} p-3 rounded-xl border-2 border-white/50 flex flex-col justify-between shadow-2xl overflow-hidden relative ${['R', 'SR', 'UR', 'AR'].includes(card.rarity) ? 'shadow-yellow-500/40 border-yellow-300' : ''}`}>
                            {card.imageUrl && <img src={card.imageUrl} alt={card.name} className="absolute inset-0 w-full h-full object-cover z-0" />}
                            <div className="absolute inset-0 bg-black/35 z-10 rounded-xl"></div>

                            <div className="flex justify-between items-start relative z-20 bg-black/40 p-1 rounded text-xs font-bold">
                              <span className="text-[8px] font-black uppercase text-white">{card.stage || 'Card'}</span>
                              <span className="text-[9px] font-extrabold text-white">{card.hp ? `${card.hp} HP` : ''}</span>
                            </div>

                            <div className="text-left mt-auto relative z-20 bg-black/60 p-1.5 rounded font-bold">
                              <h4 className="text-[11px] font-black text-white leading-tight truncate">
                                {language === 'zh' ? card.nameZh : language === 'ja' ? card.nameJa : card.name}
                              </h4>
                              <div className="flex justify-between items-center mt-1">
                                <span className="text-[8px] text-slate-300">Rarity:</span>
                                <span className={`text-[9px] font-bold ${['R', 'SR', 'UR', 'AR'].includes(card.rarity) ? 'text-amber-400 animate-pulse' : 'text-slate-300'}`}>{card.rarity}</span>
                              </div>
                            </div>
                          </div>

                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="flex justify-center space-x-3 relative z-10 pt-2 font-bold">
                    <button 
                      onClick={revealAllPackCards}
                      className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold rounded-lg uppercase tracking-wide border border-slate-700"
                    >
                      {t.revealAllBtn}
                    </button>
                    
                    <button 
                      onClick={() => { playSystemSFX(); setIsOpeningPack(false); }}
                      disabled={!cardsFlippedStatus.every(status => status === true)}
                      className={`px-6 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black rounded-lg text-xs uppercase tracking-wider transition ${!cardsFlippedStatus.every(status => status === true) ? 'opacity-40 cursor-not-allowed' : ''}`}
                    >
                      {t.collectPackBtn}
                    </button>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 font-bold">
                
                <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl relative overflow-hidden flex flex-col justify-between">
                  <div className="absolute top-0 right-0 w-80 h-80 bg-gradient-to-tr from-amber-500/5 to-cyan-500/5 rounded-full blur-3xl"></div>
                  <div>
                    <h2 className="text-2xl font-black text-amber-400">{t.storeTitle}</h2>
                    <p className="text-xs text-slate-300 mt-2 leading-relaxed">{t.storeDesc}</p>
                    <p className="text-[11px] text-slate-400 mt-2 font-bold uppercase tracking-wider text-emerald-400">{t.packCost}</p>
                  </div>
                </div>

                <div className="bg-slate-900 border-2 border-emerald-500/40 rounded-2xl p-6 shadow-xl space-y-4">
                  <div className="flex items-center space-x-2">
                    <span className="text-xl">💰</span>
                    <h3 className="text-sm font-black text-emerald-400 uppercase tracking-widest">{t.pawnShop}</h3>
                  </div>

                  <p className="text-[11px] text-slate-300 leading-snug">{t.sellInstructions}</p>

                  <div className="bg-slate-950 p-2.5 rounded border border-slate-800">
                    <div className="grid grid-cols-5 text-[9px] font-bold text-slate-400 border-b border-slate-850 pb-1.5 mb-1.5 uppercase text-center">
                      <span className="col-span-2 text-left">Card</span>
                      <span>{t.rarity}</span>
                      <span>{t.payout}</span>
                      <span>Sell</span>
                    </div>

                    <div className="space-y-1 max-h-[140px] overflow-y-auto pr-1">
                      {Array.from(new Set(userCollection)).map(cardId => {
                        const card = getCardById(cardId);
                        if (!card) return null;
                        const payout = CARD_RESELL_VALUES[card.rarity] || 10;
                        const totalOwned = userCollection.filter(id => id === cardId).length;

                        return (
                          <div key={cardId} className="grid grid-cols-5 items-center text-[10px] text-slate-300 py-1 border-b border-slate-900 last:border-0 font-bold">
                            <span className="col-span-2 truncate text-left font-semibold text-white">
                              {language === 'zh' ? card.nameZh : language === 'ja' ? card.nameJa : card.name}
                              <span className="text-slate-400 text-[8px] ml-1">x{totalOwned}</span>
                            </span>
                            <span className={`text-center font-bold ${card.rarity === 'AR' ? 'text-pink-400 animate-pulse' : 'text-amber-500'}`}>{card.rarity}</span>
                            <span className="text-center text-emerald-400 font-bold">🪙{payout}</span>
                            <button 
                              onClick={() => resellCard(cardId)}
                              className="mx-auto w-7 h-5 bg-emerald-600 hover:bg-emerald-500 text-white rounded text-[8px] font-black uppercase flex items-center justify-center"
                            >
                              $
                            </button>
                          </div>
                        );
                      })}

                      {userCollection.length === 0 && (
                        <div className="text-center py-6 text-[10px] text-slate-500 italic">{t.noStock}</div>
                      )}
                    </div>
                  </div>
                </div>

              </div>

              {/* CARD PACK ITEMS */}
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
                {EXPANSION_PACKS.map(pack => (
                  <div key={pack.id} className="bg-slate-900 border border-slate-800 rounded-2xl p-5 flex flex-col justify-between text-center relative overflow-hidden group hover:border-amber-500/50 transition duration-300">
                    <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-amber-500 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
                    
                    <div className="space-y-3 font-bold">
                      <div className="text-4xl">
                        {pack.theme === 'Fire' ? '🔥' : pack.theme === 'Water' ? '🌊' : pack.theme === 'Grass' ? '🍃' : pack.theme === 'Trainer' ? '🎓' : pack.theme === 'Energy' ? '🔋' : '✨'}
                      </div>
                      <h3 className={`font-extrabold truncate text-sm ${pack.theme === 'AR' ? 'text-pink-400 font-black tracking-widest' : 'text-amber-300'}`}>
                        {language === 'zh' ? pack.nameZh : language === 'ja' ? pack.nameJa : pack.name}
                      </h3>
                      <p className="text-[11px] text-slate-400 line-clamp-3 leading-relaxed">
                        {language === 'zh' ? pack.descZh : language === 'ja' ? pack.descJa : pack.desc}
                      </p>
                    </div>

                    <div className="mt-5 space-y-2 font-bold">
                      <div className="text-xs font-bold text-emerald-400">🪙 {pack.price} {t.coins}</div>
                      <button 
                        onClick={() => purchasePack(pack)}
                        className={`w-full py-2 bg-slate-800 group-hover:text-slate-950 font-black rounded-lg text-xs transition duration-200 ${pack.theme === 'AR' ? 'group-hover:bg-gradient-to-r group-hover:from-pink-500 group-hover:to-yellow-500 text-pink-300 animate-pulse' : 'group-hover:bg-amber-500 text-slate-300'}`}
                      >
                        {t.buyPack}
                      </button>
                    </div>
                  </div>
                ))}
              </div>

            </div>
          )}

          {/* TAB SETTINGS */}
          {activeTab === 'settings' && (
            <div className="max-w-xl mx-auto bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-6 shadow-xl animate-fade font-bold">
              <h3 className="text-lg font-bold flex items-center space-x-2 border-b border-slate-850 pb-3">
                <span>⚙️</span>
                <span>{t.generalSettings}</span>
              </h3>

              <div className="space-y-2">
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest">{t.displayNameLabel}</label>
                <div className="flex space-x-2">
                  <input 
                    type="text" 
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    className="flex-1 bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white"
                  />
                  <button 
                    onClick={() => triggerToast(language === 'zh' ? '顯示名稱更新成功！' : 'Display name successfully updated!')}
                    className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs rounded-lg animate-pulse"
                  >
                    Save
                  </button>
                </div>
              </div>

              <div className="space-y-2">
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest">Language / 語言設定</label>
                <div className="grid grid-cols-3 gap-2">
                  <button 
                    onClick={() => setLanguage('zh')}
                    className={`py-2 text-xs font-bold rounded-lg border ${language === 'zh' ? 'bg-amber-500 text-slate-950 border-amber-500' : 'bg-slate-950 border-slate-800'}`}
                  >
                    繁體中文
                  </button>
                  <button 
                    onClick={() => setLanguage('ja')}
                    className={`py-2 text-xs font-bold rounded-lg border ${language === 'ja' ? 'bg-amber-500 text-slate-950 border-amber-500' : 'bg-slate-950 border-slate-800'}`}
                  >
                    日本語
                  </button>
                  <button 
                    onClick={() => setLanguage('en')}
                    className={`py-2 text-xs font-bold rounded-lg border ${language === 'en' ? 'bg-amber-500 text-slate-950 border-amber-500' : 'bg-slate-950 border-slate-800'}`}
                  >
                    English
                  </button>
                </div>
              </div>

              <div className="space-y-2">
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest">{t.tabletopTheme}</label>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <button onClick={() => { setThemeColor('bg-slate-950'); setThemeGridColor('bg-slate-900/60'); }} className="p-3 bg-slate-950 border border-slate-800 rounded-lg text-left">{t.colorClassic}</button>
                  <button onClick={() => { setThemeColor('bg-emerald-950'); setThemeGridColor('bg-emerald-900/40'); }} className="p-3 bg-emerald-950 border border-emerald-800 rounded-lg text-left">{t.colorForest}</button>
                  <button onClick={() => { setThemeColor('bg-red-950'); setThemeGridColor('bg-red-900/40'); }} className="p-3 bg-red-950 border border-red-800 rounded-lg text-left">{t.colorFlame}</button>
                  <button onClick={() => { setThemeColor('bg-cyan-950'); setThemeGridColor('bg-cyan-900/40'); }} className="p-3 bg-cyan-950 border border-cyan-800 rounded-lg text-left">{t.colorOcean}</button>
                </div>
              </div>
            </div>
          )}

        </main>
      )}

      {/* ==================== ARENA SIMULATION GRAPHICS ==================== */}
      {battleState && (
        <div className={`fixed inset-0 z-50 ${themeColor} text-white overflow-y-auto flex flex-col justify-between transition-colors duration-300`}>
          
          <div className="bg-slate-900 px-4 py-2 border-b border-slate-850 flex justify-between items-center shrink-0 font-bold">
            <div className="flex items-center space-x-2">
              <span className="text-xs bg-red-600 px-2 py-0.5 rounded font-black uppercase tracking-widest text-white">LIVE ARENA</span>
              <span className="text-xs text-slate-400">Turn: {battleState.turnCount}</span>
            </div>

            <div className="flex items-center space-x-2">
              {isAdmin && (
                <button 
                  onClick={executeMasterOverride}
                  className="px-3 py-1.5 bg-cyan-600 hover:bg-cyan-500 text-slate-950 text-xs font-black rounded-lg uppercase tracking-wider animate-pulse flex items-center space-x-1"
                >
                  <span>⚡ Master Override</span>
                </button>
              )}

              <button 
                onClick={triggerAiAssistMove}
                className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-black rounded-lg uppercase tracking-wide shadow flex items-center space-x-1"
              >
                <span>{t.aiBtn}</span>
              </button>

              <button 
                onClick={() => quitBattleAndAwardCoins(false)}
                className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold rounded-lg"
              >
                {t.resign}
              </button>
            </div>
          </div>

          {battleState.tutorialStep >= 0 && battleState.tutorialStep < 5 && (
            <div className="bg-amber-500 text-slate-950 py-2.5 px-4 text-center font-bold text-xs flex justify-between items-center shrink-0">
              <div className="mx-auto flex items-center space-x-2">
                <span>🎓</span>
                <span>
                  {battleState.tutorialStep === 0 && t.tutorialStep0}
                  {battleState.tutorialStep === 1 && t.tutorialStep1}
                  {battleState.tutorialStep === 2 && t.tutorialStep2}
                  {battleState.tutorialStep === 3 && t.tutorialStep3}
                  {battleState.tutorialStep === 4 && t.tutorialStep4}
                </span>
              </div>
              <button 
                onClick={() => setBattleState(prev => ({ ...prev, tutorialStep: prev.tutorialStep + 1 }))}
                className="bg-slate-950 text-white px-2.5 py-0.5 rounded text-[10px] uppercase font-black"
              >
                {t.skipStep}
              </button>
            </div>
          )}

          {/* MAIN FIELD MAT */}
          <div className="flex-1 grid grid-cols-1 lg:grid-cols-4 gap-4 p-4 max-w-7xl mx-auto w-full">
            
            <div className={`lg:col-span-3 ${themeGridColor} rounded-2xl p-4 border border-slate-800/90 flex flex-col justify-between space-y-4 transition-all duration-300`}>
              
              <div className="flex items-center justify-between border-b border-slate-800 pb-2 font-bold">
                <div className="flex items-center space-x-2">
                  <span className="text-2xl">{battleState.opponent.avatar}</span>
                  <div>
                    <h4 className="text-xs font-bold">{battleState.opponent.name} (Opponent)</h4>
                    <p className="text-[10px] text-slate-400 font-medium">Deck: {battleState.opponent.deck.length} • Hand: {battleState.opponent.hand.length}</p>
                  </div>
                </div>

                <div className="flex space-x-1.5 items-center font-bold">
                  <span className="text-[10px] text-rose-400 uppercase mr-1">Opponent Prizes:</span>
                  {battleState.opponent.prizes.map((p, i) => (
                    <div key={i} className="w-6 h-8 bg-gradient-to-br from-red-600 to-red-950 border border-red-400/30 rounded-md flex items-center justify-center text-[10px] shadow">
                      ⭐
                    </div>
                  ))}
                </div>
              </div>

              {/* Opponent spots */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-slate-950/60 p-3 rounded-xl border border-slate-800 flex flex-col items-center justify-center text-center font-bold">
                  <span className="text-[10px] font-black text-rose-500 uppercase tracking-widest mb-1.5">{t.oppActiveSpot}</span>
                  {battleState.opponent.active ? (
                    (() => {
                      const card = getCardById(battleState.opponent.active.dbId);
                      let calculatedTotalHP = card.hp;
                      if (activeChallengeId === 'ch_giovanni') calculatedTotalHP += 40;

                      return (
                        <div 
                          onMouseEnter={() => setHoveredCardDetails(card)}
                          className={`w-32 h-44 bg-gradient-to-br ${card.artColor} rounded-lg border-2 border-slate-600/50 flex flex-col justify-between relative overflow-hidden`}
                        >
                          {card.imageUrl && <img src={card.imageUrl} alt={card.name} className="absolute inset-0 w-full h-full object-cover z-0" />}
                          <div className="absolute inset-0 bg-black/25 z-10"></div>

                          {battleState.opponent.active.damageCounters > 0 && (
                            <div className="absolute top-2 right-2 bg-red-600 border border-white text-white text-[11px] font-black px-1.5 py-0.5 rounded-md shadow-lg z-30 animate-pulse">
                              <span>🎲</span>
                              <span>-{battleState.opponent.active.damageCounters} HP</span>
                            </div>
                          )}

                          <div className="flex justify-between items-start relative z-20 p-1 bg-black/40 text-xs">
                            <span className="text-[8px] bg-black/40 px-1 py-0.5 rounded font-bold uppercase text-white">{card.stage}</span>
                            <span className="text-[9px] font-extrabold text-white">HP: {calculatedTotalHP - battleState.opponent.active.damageCounters}/{calculatedTotalHP}</span>
                          </div>

                          <div className="mt-auto relative z-20 p-1.5 bg-black/60 text-left">
                            <div className="text-[10px] font-black truncate text-white text-xs">
                              {language === 'zh' ? card.nameZh : language === 'ja' ? card.nameJa : card.name}
                            </div>
                            <div className="text-[9px] font-medium text-slate-100 truncate">
                              ⚔️ {language === 'zh' ? card.attackNameZh : language === 'ja' ? card.attackNameJa : card.attackName} ({card.damage} DMG)
                            </div>
                          </div>
                        </div>
                      );
                    })()
                  ) : (
                    <div className="text-xs text-slate-500 italic font-semibold">No Active Spot.</div>
                  )}
                </div>

                <div className="bg-slate-950/60 p-3 rounded-xl border border-slate-800">
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-2 text-center font-bold">{t.oppBenchSpot}</span>
                  <div className="flex space-x-2 overflow-x-auto justify-center">
                    {battleState.opponent.bench.map((item, idx) => {
                      const card = getCardById(item.dbId);
                      return (
                        <div 
                          key={idx} 
                          onMouseEnter={() => setHoveredCardDetails(card)}
                          className={`w-20 h-28 shrink-0 bg-gradient-to-br ${card.artColor} rounded-lg border border-slate-700/50 flex flex-col justify-between text-[10px] relative overflow-hidden`}
                        >
                          {card.imageUrl && <img src={card.imageUrl} alt={card.name} className="absolute inset-0 w-full h-full object-cover z-0" />}
                          <div className="absolute inset-0 bg-black/20 z-10"></div>
                          <span className="font-extrabold text-white truncate relative z-20 p-1 bg-black/40 text-[9px]">
                            {language === 'zh' ? card.nameZh : language === 'ja' ? card.nameJa : card.name}
                          </span>
                          <span className="text-[8px] text-slate-200 relative z-20 p-1">HP: {card.hp}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Player side spots */}
              <div className="border-t border-slate-800/80 pt-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  
                  <div className="bg-slate-950/60 p-3 rounded-xl border border-amber-500/20 flex flex-col items-center justify-center text-center font-bold">
                    <span className="text-[10px] font-black text-amber-400 uppercase tracking-widest mb-1.5">{t.activeSpot}</span>

                    {battleState.user.active ? (
                      (() => {
                        const card = getCardById(battleState.user.active.dbId);
                        return (
                          <div 
                            onMouseEnter={() => setHoveredCardDetails(card)}
                            className={`w-32 h-44 bg-gradient-to-br ${card.artColor} rounded-lg border-2 border-white/20 flex flex-col justify-between relative overflow-hidden`}
                          >
                            {card.imageUrl && <img src={card.imageUrl} alt={card.name} className="absolute inset-0 w-full h-full object-cover z-0" />}
                            <div className="absolute inset-0 bg-black/25 z-10"></div>

                            {battleState.user.active.damageCounters > 0 && (
                              <div className="absolute top-2 right-2 bg-red-600 border border-white text-white text-[11px] font-black px-1.5 py-0.5 rounded-md shadow-lg z-30 animate-pulse">
                                <span>🎲</span>
                                <span>-{battleState.user.active.damageCounters} HP</span>
                              </div>
                            )}

                            <div className="flex justify-between items-start relative z-20 p-1 bg-black/40 text-xs">
                              <span className="text-[8px] bg-black/40 px-1 py-0.5 rounded font-bold uppercase text-white">{card.stage}</span>
                              <span className="text-[9px] font-extrabold text-white">HP: {card.hp - battleState.user.active.damageCounters}/{card.hp}</span>
                            </div>

                            <div className="mt-auto relative z-20 p-1.5 bg-black/60 text-left">
                              <div className="text-[10px] font-black truncate text-white text-xs">
                                {language === 'zh' ? card.nameZh : language === 'ja' ? card.nameJa : card.name}
                              </div>
                              <div className="text-[9px] font-medium text-slate-100 truncate">
                                ⚔️ {language === 'zh' ? card.attackNameZh : language === 'ja' ? card.attackNameJa : card.attackName} ({card.damage} DMG)
                              </div>
                            </div>
                          </div>
                        );
                      })()
                    ) : (
                      <div className="text-xs text-rose-400 font-bold">⚠️ Choose a Basic Pokémon to start combat!</div>
                    )}
                  </div>

                  <div className="bg-slate-950/60 p-3 rounded-xl border border-slate-800">
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-2 text-center font-bold">{t.benchSpot}</span>
                    <div className="flex space-x-2 overflow-x-auto justify-center">
                      {battleState.user.bench.map((item, idx) => {
                        const card = getCardById(item.dbId);
                        return (
                          <div key={idx} className="flex flex-col items-center">
                            <div 
                              onMouseEnter={() => setHoveredCardDetails(card)}
                              className={`w-20 h-28 shrink-0 bg-gradient-to-br ${card.artColor} rounded-lg border border-slate-700/50 flex flex-col justify-between text-[10px] relative overflow-hidden`}
                            >
                              {card.imageUrl && <img src={card.imageUrl} alt={card.name} className="absolute inset-0 w-full h-full object-cover z-0" />}
                              <div className="absolute inset-0 bg-black/20 z-10"></div>
                              <span className="font-extrabold text-white truncate relative z-20 p-1 bg-black/40 text-[9px]">
                                {language === 'zh' ? card.nameZh : language === 'ja' ? card.nameJa : card.name}
                              </span>
                              <span className="text-[8px] text-slate-200 relative z-20 p-1">HP: {card.hp}</span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                </div>
              </div>

              {/* Hand slots */}
              <div className="border-t border-slate-800/80 pt-4">
                <span className="text-xs font-black text-amber-400 uppercase tracking-widest mb-2 block font-bold">Hand Cards Inventory ({battleState.user.hand.length})</span>
                <div className="flex space-x-3 overflow-x-auto pb-2">
                  {battleState.user.hand.map((instance, idx) => {
                    const card = getCardById(instance.dbId);
                    if (!card) return null;
                    return (
                      <div 
                        key={instance.id}
                        onMouseEnter={() => setHoveredCardDetails(card)}
                        className={`w-28 h-40 shrink-0 bg-gradient-to-br ${card.artColor} rounded-xl border border-slate-700 flex flex-col justify-between relative group hover:-translate-y-1 transition-all cursor-pointer overflow-hidden font-bold`}
                      >
                        {card.imageUrl && <img src={card.imageUrl} alt={card.name} className="absolute inset-0 w-full h-full object-cover z-0" />}
                        <div className="absolute inset-0 bg-black/20 z-10"></div>

                        <div className="flex justify-between items-start relative z-20 bg-black/30 p-1 rounded text-xs font-bold">
                          <span className="text-[8px] bg-black/40 px-1 py-0.5 rounded uppercase text-white">{card.stage || card.type}</span>
                          {card.hp && <span className="text-[9px] text-white">{card.hp} HP</span>}
                        </div>

                        <div className="mt-auto space-y-1 relative z-20 p-1 bg-black/55 text-xs font-bold">
                          <div className="text-[9px] font-black truncate text-white mb-1">
                            {language === 'zh' ? card.nameZh : language === 'ja' ? card.nameJa : card.name}
                          </div>
                          {card.type === 'Energy' && (
                            <button onClick={() => attachEnergy(idx, 'active')} className="w-full py-0.5 bg-green-600 hover:bg-green-500 text-[8px] text-white rounded text-center">
                              Attach Energy
                            </button>
                          )}
                          {card.stage === 'Basic' && card.type !== 'Trainer' && card.type !== 'Energy' && (
                            <button onClick={() => playBasicToBench(idx)} className="w-full py-0.5 bg-cyan-600 hover:bg-cyan-500 text-[8px] text-white rounded text-center">
                              Summon Bench
                            </button>
                          )}
                          {card.stage !== 'Basic' && card.type !== 'Trainer' && card.type !== 'Energy' && (
                            <button onClick={() => playEvolutionCard(idx, 'active')} className="w-full py-0.5 bg-purple-600 hover:bg-purple-500 text-[8px] text-white rounded text-center">
                              Evolve Active
                            </button>
                          )}
                          {card.type === 'Trainer' && (
                            <button onClick={() => playTrainerCard(idx)} className="w-full py-0.5 bg-orange-600 hover:bg-orange-500 text-[8px] text-white rounded text-center">
                              Play Trainer
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

            </div>

            {/* Live side control logs panel */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex flex-col justify-between space-y-4 font-bold">
              
              <div className="space-y-4">
                <div className="bg-slate-950 p-3.5 rounded-xl border border-indigo-500/40 space-y-2">
                  <div className="flex items-center space-x-1.5 text-indigo-400 font-extrabold text-xs uppercase tracking-wider">
                    <span>🧠</span>
                    <span>AI Battle Companion</span>
                  </div>
                  <p className="text-[11px] text-slate-300 leading-snug">{aiHelperAdvice}</p>
                </div>

                <div className="space-y-2">
                  <button onClick={executeAttack} className="w-full py-3 bg-gradient-to-r from-red-600 to-amber-600 hover:from-red-500 hover:to-amber-500 text-white font-black text-xs uppercase rounded-xl shadow-lg flex items-center justify-center space-x-2">
                    <span>⚔️ {t.launchAttack}</span>
                  </button>
                  <button onClick={endTurnAndPass} className="w-full py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs uppercase rounded-xl border border-slate-750">
                    🛡️ {t.passTurn}
                  </button>
                </div>

                <div className="p-3 bg-slate-950 rounded-xl border border-slate-800">
                  <span className="text-[10px] text-slate-400 uppercase block mb-1">{t.prizesRem}:</span>
                  <div className="flex space-x-1.5">
                    {battleState.user.prizes.map((p, i) => (
                      <div key={i} className="w-5 h-7 bg-amber-500 border border-amber-300 rounded-md flex items-center justify-center text-[10px]">🎁</div>
                    ))}
                  </div>
                </div>

                <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 text-center">
                  <span className="text-[10px] text-slate-400 uppercase block mb-2 text-left">🔍 {t.inspectCard}</span>
                  {hoveredCardDetails ? (
                    <div className="space-y-2">
                      {hoveredCardDetails.imageUrl && (
                        <div className="w-full h-44 rounded-lg overflow-hidden border border-slate-700 shadow-inner">
                          <img src={hoveredCardDetails.imageUrl} alt={hoveredCardDetails.name} className="w-full h-full object-cover" />
                        </div>
                      )}
                      <h4 className="text-xs font-bold text-amber-400">
                        {language === 'zh' ? hoveredCardDetails.nameZh : language === 'ja' ? hoveredCardDetails.nameJa : hoveredCardDetails.name}
                      </h4>
                      <p className="text-[9px] text-slate-300 leading-tight">
                        {language === 'zh' ? hoveredCardDetails.descriptionZh : language === 'ja' ? hoveredCardDetails.descriptionJa : hoveredCardDetails.description}
                      </p>
                    </div>
                  ) : (
                    <div className="text-[10px] text-slate-600 py-3">{t.hoverInspect}</div>
                  )}
                </div>
              </div>

              {battleState.winner && (
                <div className="bg-slate-950 p-4 rounded-xl border-2 border-amber-500 text-center space-y-3 animate-bounce">
                  <h4 className="text-md font-extrabold text-amber-400 uppercase tracking-widest text-xs">
                    {battleState.winner === 'user' ? t.victory : t.defeat}
                  </h4>
                  <button onClick={() => quitBattleAndAwardCoins(battleState.winner === 'user')} className="w-full py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs uppercase rounded-lg">
                    {t.claimExit}
                  </button>
                </div>
              )}

              <div className="bg-slate-950 p-3 rounded-xl border border-slate-800/80 flex flex-col min-h-[150px] justify-between text-xs">
                <div>
                  <span className="text-[9px] text-slate-400 uppercase font-black block mb-2 border-b border-slate-850 pb-1">{t.arenaLogs}</span>
                  <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
                    {battleState.logs.map((log, i) => (
                      <p key={i} className="text-[10px] text-slate-300 leading-snug font-medium border-l border-amber-500/30 pl-1.5">{log}</p>
                    ))}
                  </div>
                </div>
              </div>

            </div>

          </div>

        </div>
      )}

      {/* FOOTER */}
      <footer className="mt-20 border-t border-slate-900 bg-slate-950/80 py-8 text-center text-slate-500 text-xs font-bold">
        <p>© 2026 Pokémon TCG Trading & Battle Simulator. All original vintage Base Set and custom Art Rare assets loaded.</p>
      </footer>
    </div>
  );
}