import { PlatformControlConfig } from '../types/jaya9';

export const DEFAULT_ADMIN_CONFIG: PlatformControlConfig = {
  adminPin: 'admin99',
  paymentNumbers: {
    bKash: '01884267928',
    Nagad: '',
    Rocket: '01977-331144',
    Upay: '01666-774420',
  },
  nagadEnabled: false,
  minDeposit: 100,
  minWithdraw: 100,
  nagadBonusPercent: 3,
  reloadBonusPercent: 9,
  sharePricePerPercent: 10000,
  shareMonthlyProfitPerPercent: 5000,
  agentFee: 1000,
  autoApproveDeposits: true,
  autoApproveShares: false,
  marqueeTextBn:
    'SUL777.COM  •  SUL777.BET  •  SUL777.VIP  •  প্রতিদিন চেক-ইন বোনাস ও তাৎক্ষণিক ডিপোজিট উত্তোলন  •  ২৪/৭ লাইভ সাপোর্ট  •',
  marqueeTextEn:
    'SUL777.COM  •  SUL777.BET  •  SUL777.VIP  •  Daily Check-in Bonus & Instant Deposit / Withdrawal  •  24/7 Live Support  •',
  maintenanceMode: false,
  disabledGameIds: [],
  hotOverrideIds: {},
  customGames: [],
  vouchers: [
    { code: 'JOYA9100', amount: 100, enabled: true },
    { code: 'WELCOME500', amount: 500, enabled: true },
    { code: '3XBET100', amount: 100, enabled: true },
  ],
};
