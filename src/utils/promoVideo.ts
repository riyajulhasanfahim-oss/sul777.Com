export type PromoVideoAction =
  | { type: 'deposit' }
  | { type: 'category'; category: 'cricket' }
  | { type: 'game'; gameId: string };

export interface PromoVideoScene {
  id: string;
  startSec: number;
  endSec: number;
  tagBn: string;
  tagEn: string;
  titleBn: string;
  titleEn: string;
  ctaBn: string;
  ctaEn: string;
  action: PromoVideoAction;
}

export const PROMO_VIDEO_DURATION_SEC = 15;

export const PROMO_VIDEO_SCENES: PromoVideoScene[] = [
  {
    id: 'welcome',
    startSec: 0,
    endSec: 3,
    tagBn: 'SUL777',
    tagEn: 'SUL777',
    titleBn: 'সেরা গেমিং ও মেগা পুরস্কারের জগৎ',
    titleEn: 'Top Games & Mega Daily Rewards',
    ctaBn: 'ডিপোজিট করুন',
    ctaEn: 'Deposit Now',
    action: { type: 'deposit' },
  },
  {
    id: 'hot-trio',
    startSec: 3,
    endSec: 6,
    tagBn: 'হট গেমস',
    tagEn: 'HOT GAMES',
    titleBn: 'সুপার এইস • এভিয়েটর • ক্রেজি টাইম',
    titleEn: 'Super Ace • Aviator • Crazy Time',
    ctaBn: 'এখনই খেলুন',
    ctaEn: 'Play Now',
    action: { type: 'game', gameId: 'super-ace' },
  },
  {
    id: 'jackpot',
    startSec: 6,
    endSec: 9,
    tagBn: 'জ্যাকপট',
    tagEn: 'JACKPOT',
    titleBn: 'প্রতি স্পিনে বিশাল জ্যাকপটের সুযোগ',
    titleEn: 'Huge Jackpot Potential Every Spin',
    ctaBn: 'স্লট খেলুন',
    ctaEn: 'Play Slots',
    action: { type: 'game', gameId: 'aviator-studio' },
  },
  {
    id: 'cricket',
    startSec: 9,
    endSec: 12,
    tagBn: 'ক্রিকেট',
    tagEn: 'CRICKET',
    titleBn: 'লাইভ ক্রিকেট এক্সচেঞ্জ ও ক্যাশব্যাক',
    titleEn: 'Live Cricket Markets & Cashback',
    ctaBn: 'ম্যাচ দেখুন',
    ctaEn: 'View Matches',
    action: { type: 'category', category: 'cricket' },
  },
  {
    id: 'bonus',
    startSec: 12,
    endSec: 15,
    tagBn: 'মেগা বোনাস',
    tagEn: 'MEGA BONUS',
    titleBn: 'প্রথম ডিপোজিটে ৳৮৩,৮৮৮ পর্যন্ত বোনাস',
    titleEn: 'First Deposit Bonus up to ৳83,888',
    ctaBn: 'বোনাস নিন',
    ctaEn: 'Claim Bonus',
    action: { type: 'deposit' },
  },
];

export function getActiveVideoSceneIndex(
  currentTimeSec: number,
  scenes: PromoVideoScene[] = PROMO_VIDEO_SCENES
): number {
  if (scenes.length === 0) return 0;
  const total = scenes[scenes.length - 1].endSec || PROMO_VIDEO_DURATION_SEC;
  const safe = Number.isFinite(currentTimeSec) ? Math.max(0, currentTimeSec) : 0;
  const wrapped = safe >= total ? safe % total : safe;

  const idx = scenes.findIndex((s) => wrapped >= s.startSec && wrapped < s.endSec);
  return idx >= 0 ? idx : scenes.length - 1;
}

export function getSceneProgress(
  currentTimeSec: number,
  sceneIndex: number,
  scenes: PromoVideoScene[] = PROMO_VIDEO_SCENES
): number {
  const scene = scenes[sceneIndex];
  if (!scene) return 0;
  const total = scenes[scenes.length - 1].endSec || PROMO_VIDEO_DURATION_SEC;
  const safe = Number.isFinite(currentTimeSec) ? Math.max(0, currentTimeSec) : 0;
  const wrapped = safe >= total ? safe % total : safe;

  if (wrapped <= scene.startSec) return 0;
  if (wrapped >= scene.endSec) return 100;
  const span = Math.max(0.001, scene.endSec - scene.startSec);
  return Math.round(((wrapped - scene.startSec) / span) * 100);
}
