import {
  AgePyramidType,
  ContinentId,
  FlagColorTag,
  FlagPatternTag,
  TwinFlagGroup,
} from '../domain/flagTypes';

export const CONTINENT_META: Record<
  ContinentId,
  { id: ContinentId; label: string; emoji: string; viewBox: string; badgeTitle: string }
> = {
  asia: {
    id: 'asia',
    label: '亞洲',
    emoji: '🏯',
    viewBox: '545 45 360 250',
    badgeTitle: '亞洲制霸勳章',
  },
  europe: {
    id: 'europe',
    label: '歐洲',
    emoji: '🏰',
    viewBox: '415 35 215 155',
    badgeTitle: '歐洲全圖鑑王冠',
  },
  africa: {
    id: 'africa',
    label: '非洲',
    emoji: '🦁',
    viewBox: '415 160 215 245',
    badgeTitle: '非洲探險勇者',
  },
  americas: {
    id: 'americas',
    label: '美洲',
    emoji: '🗽',
    viewBox: '65 40 365 405',
    badgeTitle: '美洲航海大師',
  },
  oceania: {
    id: 'oceania',
    label: '大洋洲',
    emoji: '🏝️',
    viewBox: '720 220 275 220',
    badgeTitle: '大洋洲群島領航員',
  },
};

export const COLOR_META: Record<FlagColorTag, { label: string; hex: string }> = {
  red: { label: '紅', hex: '#DC2626' },
  blue: { label: '深藍', hex: '#1D4ED8' },
  lightblue: { label: '天藍', hex: '#38BDF8' },
  white: { label: '白', hex: '#F8FAFC' },
  yellow: { label: '黃', hex: '#EAB308' },
  green: { label: '綠', hex: '#16A34A' },
  black: { label: '黑', hex: '#18181B' },
  orange: { label: '橘', hex: '#EA580C' },
};

export const PATTERN_META: Record<FlagPatternTag, { label: string; icon: string }> = {
  'tricolor-h': { label: '水平三色', icon: '☰' },
  'tricolor-v': { label: '垂直三色', icon: '|||' },
  bicolor: { label: '雙色構圖', icon: '◧' },
  nordic: { label: '北歐十字', icon: '✝️' },
  cross: { label: '十字圖案', icon: '✚' },
  star: { label: '星形元素', icon: '★' },
  crescent: { label: '新月圖案', icon: '☪️' },
  sun: { label: '太陽/滿月', icon: '☀️' },
  emblem: { label: '國徽紋章', icon: '🛡️' },
  'union-jack': { label: '米字旗系', icon: '🇬🇧' },
  'pan-african': { label: '泛非紅黃綠', icon: '🌍' },
  'pan-arab': { label: '泛阿拉伯四色', icon: '🏜️' },
  'pan-slavic': { label: '泛斯拉夫三色', icon: '🏔️' },
  stripes: { label: '多條紋', icon: '≋' },
  triangle: { label: '三角形構圖', icon: '▶' },
  'special-shape': { label: '特殊比例', icon: '📐' },
};

export const PYRAMID_META: Record<
  AgePyramidType,
  { label: string; badge: string; color: string; desc: string }
> = {
  expansive: {
    label: '擴張年輕型',
    badge: '🔺',
    color: '#16A34A',
    desc: '金字塔底盤寬大、新生兒與青壯年比例極高，象徵充沛勞動力人口紅利與高速成長潛力。',
  },
  stationary: {
    label: '穩定柱狀型',
    badge: '🏛️',
    color: '#2563EB',
    desc: '幼年、壯年與高齡各世代分布相對均衡，呈現柱狀或鐘形，人口成長溫和穩定。',
  },
  constrictive: {
    label: '收縮高齡型',
    badge: '🏺',
    color: '#D97706',
    desc: '底部收窄、中高齡比例偏高（壺形/倒三角），反映長壽與少子化趨勢，重視自動化與長照科技。',
  },
  bulge: {
    label: '青壯移工膨脹型',
    badge: '💎',
    color: '#9333EA',
    desc: '青壯年（特別是 25–49 歲勞動人口）出現顯著中段膨脹，典型見於吸引大量外籍專業與建設人才的經濟樞紐。',
  },
};

export const TWIN_FLAG_GROUPS: TwinFlagGroup[] = [
  {
    id: 'ro-td',
    title: '藍黃紅世紀撞臉組',
    codes: ['RO', 'TD', 'MD', 'AD'],
    trapReason: '羅馬尼亞與查德幾乎一模一樣，摩爾多瓦與安道爾只差中央盾徽！',
    memoryKey: '查德左側是「深海軍藍」，羅馬尼亞藍色較亮；摩爾多瓦中間是「金鷹」，安道爾是「四格盾」。',
  },
  {
    id: 'id-mc-pl',
    title: '紅白雙色上下大考驗',
    codes: ['ID', 'MC', 'PL', 'SG'],
    trapReason: '印尼與摩納哥同為「上紅下白」，波蘭剛好上下顛倒！',
    memoryKey: '波蘭北方下雪「白雪蓋紅屋頂（白上紅下）」；印尼赤道熱「紅上白下（較寬 2:3）」；摩納哥小國「短胖 4:5」；新加坡左上多星月。',
  },
  {
    id: 'ie-ci-it-mx',
    title: '綠白橘紅直條迷宮',
    codes: ['IE', 'CI', 'IT', 'MX'],
    trapReason: '愛爾蘭與象牙海岸完全左右鏡像，義大利則是綠白紅！',
    memoryKey: '愛爾蘭是西方翡翠島「綠在左」；象牙海岸先曬非洲橘陽「橘在左」；義大利披薩綠白紅，加老鷹咬蛇就是墨西哥。',
  },
  {
    id: 'au-nz-fj-tv',
    title: '南太平洋米字旗艦隊',
    codes: ['AU', 'NZ', 'FJ', 'TV'],
    trapReason: '澳洲與紐西蘭同樣深藍底＋米字旗＋南十字星，極易秒選錯！',
    memoryKey: '澳洲有「6 顆純白七角星（含左下大聯邦星）」；紐西蘭只有「4 顆紅心白邊五角星」且左下全空！斐濟淺藍配盾牌，吐瓦魯淺藍配 9 顆黃星。',
  },
  {
    id: 'ru-si-sk-rs-nl-lu',
    title: '紅白藍橫條斯拉夫與荷盧圈',
    codes: ['NL', 'LU', 'RU', 'SI', 'SK', 'RS'],
    trapReason: '全是紅白藍橫條排列組合，加上小盾徽簡直讓人眼花！',
    memoryKey: '荷蘭「紅白藍（深藍）」、盧森堡「紅白淺藍」；俄羅斯「白雪藍天紅土」；斯洛維尼亞盾牌畫「藍色三雪山」，斯洛伐克是「紅底白雙十字」；塞爾維亞把俄羅斯上下倒轉！',
  },
  {
    id: 'nordic-five',
    title: '北歐五國偏左十字軍',
    codes: ['DK', 'NO', 'IS', 'SE', 'FI'],
    trapReason: '挪威與冰島剛好「紅底藍十字」vs「藍底紅十字」完美反轉！',
    memoryKey: '丹麥紅底純白十字（老祖宗）；挪威＝丹麥加藍線；冰島＝冰海藍底配熔岩紅十字；瑞典＝IKEA 藍黃；芬蘭＝白雪藍湖。',
  },
  {
    id: 'pan-african-v',
    title: '西非泛非直條四兄弟',
    codes: ['ML', 'GN', 'SN', 'CM'],
    trapReason: '馬利、幾內亞、塞內加爾、喀麥隆全用綠黃紅直條！',
    memoryKey: '「馬利先吃草（綠黃紅無星）」、「幾內亞先見紅（紅黃綠無星）」；塞內加爾＝馬利中間加「綠星」；喀麥隆中間是「紅條配黃星」。',
  },
  {
    id: 'pan-arab-tri',
    title: '阿拉伯三角與橫條陣線',
    codes: ['PS', 'JO', 'SD', 'KW', 'AE'],
    trapReason: '同樣使用泛阿拉伯黑、白、綠、紅四色，極容易把三角形與橫條順序弄混！',
    memoryKey: '巴勒斯坦「左紅三角（無星）」，約旦紅三角內多「七角白星」；蘇丹換成「左綠三角」；科威特是「黑梯形」；阿聯是「直紅柱」。',
  },
  {
    id: 'arab-tricolor',
    title: '中東紅白黑三橫條辨識',
    codes: ['EG', 'IQ', 'YE', 'SY'],
    trapReason: '埃及、伊拉克、葉門都是紅白黑三橫條，只看正中間圖案！',
    memoryKey: '葉門中間「全空最乾淨」；埃及中間「金色老鷹」；伊拉克中間「綠色阿拉伯文字」；敘利亞最新為「綠白黑＋三紅星」。',
  },
  {
    id: 'th-cr-kp',
    title: '紅白藍對稱五條紋組',
    codes: ['TH', 'CR', 'KP'],
    trapReason: '泰國與哥斯大黎加完全紅藍對調！',
    memoryKey: '泰國王室尊貴居中所以「中間是超粗深藍」；哥斯大黎加熱情居中「中間是超粗鮮紅」；北韓左邊多了白圓紅星。',
  },
  {
    id: 'qa-bh',
    title: '波斯灣鋸齒雙雄',
    codes: ['QA', 'BH'],
    trapReason: '都是左白右紅配三角形鋸齒！',
    memoryKey: '卡達「深酒紅＋9 個小鋸齒＋全球最細長」；巴林「鮮紅＋5 個大鋸齒（伊斯蘭五功）」。',
  },
  {
    id: 'tr-tn-pk-dz',
    title: '伊斯蘭星月大聯盟',
    codes: ['TR', 'TN', 'DZ', 'PK'],
    trapReason: '土耳其與突尼西亞同為紅白星月；阿爾及利亞與巴基斯坦同為綠白星月！',
    memoryKey: '土耳其紅底直接白星月；突尼西亞把「紅星月裝進大白圓盤」；阿爾及利亞左綠右白對半配紅星月；巴基斯坦窄白條配大片綠底白星月。',
  },
];

export const FLAG_FAMILIES = [
  {
    id: 'nordic',
    title: '北歐十字家族 (Nordic Cross)',
    subtitle: '十字中心刻意偏左，讓國旗隨風飄揚時視覺更平衡',
    codes: ['DK', 'NO', 'SE', 'FI', 'IS'],
    tip: '以 1219 年丹麥紅白旗為始祖，只要記住「冰島＝藍海紅火、挪威＝紅底藍線、瑞典＝IKEA、芬蘭＝雪白藍湖」，5 國 10 秒全破！',
  },
  {
    id: 'pan-african',
    title: '泛非紅黃綠家族 (Pan-African)',
    subtitle: '致敬從未被殖民的古國衣索比亞，象徵獨立、陽光與大地',
    codes: ['ET', 'GH', 'CM', 'SN', 'ML', 'GN', 'BJ', 'BF', 'CG', 'BO'],
    tip: '先看「直條還是橫條」，再看「中間有沒有星（迦納黑星、喀麥隆紅底黃星、塞內加爾黃底綠星、衣索比亞藍圓金星）」！',
  },
  {
    id: 'pan-arab',
    title: '泛阿拉伯四色家族 (Pan-Arab)',
    subtitle: '黑、白、綠、紅源自 1916 年阿拉伯起義，對應四大歷史王朝',
    codes: ['AE', 'KW', 'JO', 'PS', 'SD', 'EG', 'IQ', 'YE', 'SY'],
    tip: '先看左側有沒有幾何塊（直條＝阿聯、梯形＝科威特、綠三角＝蘇丹、紅三角無星＝巴勒斯坦、紅三角有星＝約旦），純橫條就看正中央徽章！',
  },
  {
    id: 'pan-slavic',
    title: '泛斯拉夫紅白藍家族 (Pan-Slavic)',
    subtitle: '1848 年布拉格泛斯拉夫大會確立，源自俄羅斯與荷蘭三色',
    codes: ['RU', 'SI', 'SK', 'RS', 'HR', 'CZ', 'BG'],
    tip: '俄羅斯「白藍紅」為基底：加雪山小盾＝斯洛維尼亞、加紅底雙十字＝斯洛伐克、上下反轉加鷹＝塞爾維亞、紅白藍加棋盤＝克羅埃西亞！',
  },
  {
    id: 'central-america',
    title: '中美洲藍白藍聯盟 (Central America)',
    subtitle: '致敬 1823 年中美洲聯邦共和國，兩藍夾白象徵「兩大洋之間的土地」',
    codes: ['GT', 'HN', 'NI', 'SV', 'AR', 'UY'],
    tip: '瓜地馬拉是唯一「直條」配綠鳥；宏都拉斯中間「5 顆藍星」；尼加拉瓜與薩爾瓦多是「火山三角圓徽」（薩爾瓦多藍更深）！',
  },
  {
    id: 'special-eggs',
    title: '世界國旗奇觀與隱藏彩蛋',
    subtitle: '打破常規形狀、超罕見紫色、把地圖或武器畫上旗面的記憶彩蛋！',
    codes: ['NP', 'CH', 'VA', 'CY', 'XK', 'DM', 'MZ', 'BT', 'PY', 'QA'],
    tip: '尼泊爾雙三角、瑞士/梵蒂岡正方形、賽普勒斯/科索沃畫地圖、多米尼克紫色鸚鵡、莫三比克 AK-47、巴拉圭正反雙面不同！',
  },
];

export function formatPopulation(pop: number): string {
  if (!pop) return '—';
  if (pop >= 100_000_000) {
    return `${(pop / 100_000_000).toFixed(2)} 億`;
  }
  if (pop >= 10_000) {
    return `${Math.round(pop / 10_000).toLocaleString()} 萬`;
  }
  return `${pop.toLocaleString()} 人`;
}

export function formatGDP(gdp: number | null): string {
  if (gdp === null || gdp === undefined) return '未統計';
  return `$${gdp.toLocaleString()}`;
}

export function formatArea(areaKm2: number): string {
  if (!areaKm2) return '< 1 km²';
  if (areaKm2 >= 10_000) {
    return `${(areaKm2 / 10_000).toFixed(1)} 萬 km²`;
  }
  return `${areaKm2.toLocaleString()} km²`;
}

export const WORLD_BENCHMARKS = {
  gdpPerCapita: 13800,
  happinessScore: 5.55,
  medianAge: 30.6,
  lifeExpectancy: 73.3,
};
