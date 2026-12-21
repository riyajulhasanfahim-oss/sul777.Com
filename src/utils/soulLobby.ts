export interface LiveWinnerEntry {
  id: string;
  maskedUser: string;
  gameTitleBn: string;
  gameTitleEn: string;
  amount: number;
  image: string;
}

const BENGALI_DIGIT_MAP: Record<string, string> = {
  '0': '০',
  '1': '১',
  '2': '২',
  '3': '৩',
  '4': '৪',
  '5': '৫',
  '6': '৬',
  '7': '৭',
  '8': '৮',
  '9': '৯',
};

export function toBengaliDigits(input: string | number): string {
  return String(input).replace(/[0-9]/g, (ch) => BENGALI_DIGIT_MAP[ch] ?? ch);
}

export function splitJackpotDigits(value: number, width = 9): string[] {
  const safe = Math.max(0, Math.floor(Number.isFinite(value) ? value : 0));
  const padded = String(safe).padStart(width, '0');
  const sliced = padded.length > width ? padded.slice(-width) : padded;
  return sliced.split('');
}

export function formatWinnerAmount(amount: number): string {
  const safe = Math.max(0, Math.round(Number.isFinite(amount) ? amount : 0));
  return safe.toLocaleString('en-US');
}

export function toggleFavoriteGameId(favorites: string[], gameId: string): string[] {
  if (!gameId) return favorites;
  return favorites.includes(gameId)
    ? favorites.filter((id) => id !== gameId)
    : [...favorites, gameId];
}

export const BENGALI_GAME_TITLES: Record<string, string> = {
  'super-ace': 'সুপার এইস',
  'super-ace-deluxe': 'সুপার এইস ডিলাক্স',
  'aviator-studio': 'এভিয়েটর',
  'money-coming': 'মানি কামিং',
  'call-of-honor': 'কল অফ অনার',
  'sexy-baccarat': 'সেক্সি ব্যাকারাট',
  'crazy-time': 'ক্রেজি টাইম',
  'betswiz-cricket': 'বেটসউইজ ক্রিকেট',
  'gates-of-olympus': 'গেটস অফ অলিম্পাস',
  'cricket-king-t20': 'ক্রিকেট কিং',
  'mega-wheel': 'মেগা হুইল',
  'teen-patti-gold': 'তিন পাত্তি গোল্ড',
  'dragon-fishing': 'ড্রাগন ফিশিং',
  'funky-time': 'ফাঙ্কি টাইম',
  '9wickets-cricket': '৯উইকেটস ক্রিকেট',
  'lightning-roulette': 'লাইটনিং রুলেট',
  'andar-bahar': 'আন্দার বাহার',
  'dragon-tiger': 'ড্রাগন টাইগার',
  '7-up-7-down': '৭ আপ ৭ ডাউন',
  'sugar-rush': 'সুগার রাশ',
  'boxing-king': 'বক্সিং কিং',
  '777-fortune-gems': 'ফরচুন জেমস',
  'fishing-god': 'ফিশিং গড',
  'jackpot-fishing': 'ওশান কিং জ্যাকপট',
  'royal-fishing': 'রয়্যাল ফিশিং',
  'jetx-crash': 'জেটএক্স ক্র্যাশ',
  'cricketx-crash': 'ক্রিকেটএক্স',
  'spaceman-crash': 'স্পেসম্যান',
  'saba-sports': 'সাবা স্পোর্টস',
  'virtual-ipl': 'ভার্চুয়াল আইপিএল',
  'dream-catcher': 'ড্রিম ক্যাচার',
  'spribe-mines': 'মাইনস',
  'jili-mines': 'জিলি মাইনস',
  'spribe-plinko': 'প্লিঙ্কো',
  'inout-chicken-road': 'চিকেন রোড',
  'inout-chicken-road-2': 'চিকেন রোড ২',
  'spribe-dice': 'ডাইস',
  'spribe-hilo': 'হাই-লো',
  'jili-limbo': 'লিম্বো',
  'jili-tower': 'টাওয়ার',
  'pg-fortune-tiger': 'ফরচুন টাইগার',
  'pg-mahjong-ways-2': 'মাহজং ওয়েজ ২',
  'pg-fortune-rabbit': 'ফরচুন র‍্যাবিট',
  'pg-lucky-neko': 'লাকি নেকো',
  'pg-wild-bandito': 'ওয়াইল্ড ব্যান্ডিটো',
  'pg-caishen-wins': 'কাইশেন উইনস',
  'jili-fortune-gems-2': 'ফরচুন জেমস ২',
  'jili-crazy777': 'ক্রেজি ৭৭৭',
  'jili-wild-ace': 'ওয়াইল্ড এইস',
  'jili-mega-fishing': 'মেগা ফিশিং',
  'jili-bombing-fishing': 'বম্বিং ফিশিং',
  'jili-allstar-fishing': 'অল-স্টার ফিশিং',
  'fc-night-market': 'নাইট মার্কেট',
  'fc-star-hunter': 'স্টার হান্টার',
  'jdb-dragon-master': 'ড্রাগন মাস্টার',
  'jdb-caishen-fishing': 'কাই শেন ফিশিং',
  'ka-golden-toad': 'গোল্ডেন টোড',
  'pp-sweet-bonanza-1000': 'সুইট বোনানজা ১০০০',
  'pp-big-bass-bonanza': 'বিগ ব্যাস বোনানজা',
  'hacksaw-le-bandit': 'লে ব্যান্ডিট',
  'rt-777-strike': '৭৭৭ স্ট্রাইক',
  'evo-speed-baccarat': 'স্পিড ব্যাকারাট',
  'evo-monopoly-live': 'মনোপলি লাইভ',
  'evo-lightning-blackjack': 'লাইটনিং ব্ল্যাকজ্যাক',
  'ezugi-sic-bo': 'সিক বো লাইভ',
  'sa-dragon-tiger': 'এসএ ড্রাগন টাইগার',
  'playtech-fire-blaze': 'ফায়ার ব্লেজ রুলেট',
  'pp-live-candyland': 'ক্যান্ডিল্যান্ড লাইভ',
  'km-thai-hilo': 'থাই হাই-লো',
  'km-sic-bo': 'কিংমিডাস সিক বো',
  'kp-texas-holdem': 'টেক্সাস হোল্ডেম',
  'bsp-rummy-callbreak': 'রামি ও কলব্রেক',
  'bti-sportsbook': 'বিটিআই স্পোর্টস',
  'fb-sports': 'এফবি স্পোর্টস',
  'luckysports-cricket': 'লাকিস্পোর্টস',
};

export function getGameDisplayTitle(
  game: { id: string; title: string },
  language: 'bn' | 'en'
): string {
  if (language === 'bn' && BENGALI_GAME_TITLES[game.id]) {
    return BENGALI_GAME_TITLES[game.id];
  }
  return game.title;
}

export function getProviderShortLabel(provider: string): string {
  const upper = provider.toUpperCase();
  if (upper.includes('PRAGMATIC')) return 'PP';
  if (upper.includes('EVOLUTION')) return 'Evolution';
  if (upper.includes('SPRIBE')) return 'SPRIBE';
  if (upper.includes('PG SOFT')) return 'PG';
  if (upper.includes('FA CHAI')) return 'FC';
  if (upper.includes('JILI')) return 'JILI';
  if (upper.includes('JDB')) return 'JDB';
  if (upper.includes('SEXY')) return 'SEXY';
  if (upper.includes('SMARTSOFT')) return 'SS';
  if (upper.includes('KINGMAKER')) return 'KM';
  if (upper.includes('KINGMIDAS')) return 'KM';
  if (upper.includes('INOUT')) return 'IO';
  if (upper.includes('JAYA9') || upper.includes('JOYA9')) return 'SUL';
  return provider.split(' ')[0].toUpperCase();
}

export const LIVE_WINNERS_FEED: LiveWinnerEntry[] = [
  {
    id: 'w1',
    maskedUser: '***********678',
    gameTitleBn: 'ক্রিকেট',
    gameTitleEn: 'Cricket King',
    amount: 74258,
    image: '/src/assets/images/game_cricket_king_1796707757265.jpg',
  },
  {
    id: 'w2',
    maskedUser: '****49102',
    gameTitleBn: 'ওশান কিং',
    gameTitleEn: 'Ocean King',
    amount: 42890,
    image: '/src/assets/images/game_fishing_dragon_1796707756357.jpg',
  },
  {
    id: 'w3',
    maskedUser: '*****8831',
    gameTitleBn: 'সুপার এইস',
    gameTitleEn: 'Super Ace',
    amount: 122286,
    image: '/assets/aistudio/unnamed__1__7889bb12.png',
  },
  {
    id: 'w4',
    maskedUser: '******319',
    gameTitleBn: 'এভিয়েটর',
    gameTitleEn: 'Aviator',
    amount: 58410,
    image: '/src/assets/images/game_aviator_crash_1796707299183.jpg',
  },
  {
    id: 'w5',
    maskedUser: '****77240',
    gameTitleBn: 'ক্রেজি টাইম',
    gameTitleEn: 'Crazy Time',
    amount: 96350,
    image: '/src/assets/images/game_crazy_time_1796707755138.jpg',
  },
];

export function nextWinnerSlice(
  feed: LiveWinnerEntry[],
  offset: number,
  count = 2
): LiveWinnerEntry[] {
  if (feed.length === 0) return [];
  const result: LiveWinnerEntry[] = [];
  for (let i = 0; i < count; i += 1) {
    result.push(feed[(offset + i) % feed.length]);
  }
  return result;
}
