export type Language = 'bn' | 'en';

export type CategoryId =
  | 'hot'
  | 'cricket'
  | 'casino'
  | 'slot'
  | 'table'
  | 'sports'
  | 'fishing'
  | 'crash';

export type DrawerNavId =
  | 'home'
  | CategoryId
  | 'promotions'
  | 'referral';

export type GameModeType =
  | 'crash'
  | 'cricket'
  | 'wheel'
  | 'slot'
  | 'table'
  | 'mines'
  | 'plinko';

export interface GameItem {
  id: string;
  title: string;
  provider: string;
  categories: CategoryId[];
  isHot?: boolean;
  image?: string;
  artKey?: string;
  accentFrom: string;
  accentTo: string;
  mode: GameModeType;
  badgeText?: string;
  subtitleBn: string;
  subtitleEn: string;
}

export interface BannerSlide {
  id: string;
  image: string;
  kickerBn: string;
  kickerEn: string;
  titleBn: string;
  titleEn: string;
  rolloverBn: string;
  rolloverEn: string;
  formulaBn: string;
  formulaEn: string;
  ctaBn: string;
  ctaEn: string;
  highlightNum: string;
  highlightLabelBn: string;
  highlightLabelEn: string;
  targetAction: 'deposit' | 'cricket' | 'crash' | 'casino' | 'slot' | 'referral' | 'promotions';
  scrimClass?: string;
  accentBarClass?: string;
  bgFallbackClass?: string;
}

export interface PromoOffer {
  id: string;
  titleBn: string;
  titleEn: string;
  rate: string;
  descBn: string;
  descEn: string;
  turnoverBn: string;
  turnoverEn: string;
}

export type MemberPageView = 'home' | 'promotions' | 'deposit' | 'withdraw' | 'profile' | 'referral';

export interface BankAccountInfo {
  method: 'Nagad' | 'bKash';
  number: string;
  holderName: string;
}

export interface BetRecordItem {
  id: string;
  gameTitle: string;
  stake: number;
  payout: number;
  createdAt: string;
}

export interface InboxMessageItem {
  id: string;
  titleBn: string;
  titleEn: string;
  bodyBn: string;
  bodyEn: string;
  createdAt: string;
  read: boolean;
}

export interface UserSession {
  username: string;
  phone: string;
  balance: number;
  bonusClaimed: number;
  referralCode?: string;
  password?: string;
  bankAccount?: BankAccountInfo;
  vouchersClaimed?: string[];
  turnoverRequired?: number;
  turnoverCompleted?: number;
  betRecords?: BetRecordItem[];
  inboxMessages?: InboxMessageItem[];
}

export interface WalletTransaction {
  id: string;
  type: 'deposit' | 'withdraw' | 'voucher' | 'bonus';
  channel: 'bKash' | 'Nagad' | 'Rocket' | 'Upay' | 'USDT' | 'Voucher' | 'Bonus';
  subChannel?: 'PAYBANGLA (CASHOUT)' | 'BAJIPAY (CASHOUT)';
  amount: number;
  bonus: number;
  trxId: string;
  createdAt: string;
  status?: 'pending' | 'approved' | 'rejected';
  username?: string;
  phone?: string;
}

export interface CompanySharePurchase {
  id: string;
  certificateNo: string;
  holderName: string;
  holderEmail?: string;
  percent: number;
  amount: number;
  method: 'bKash' | 'Nagad';
  senderPhone: string;
  trxId: string;
  createdAt: string;
  status?: 'pending' | 'approved' | 'rejected';
  approvedAt?: string;
  dividendPaid?: number;
  dividendWithdrawn?: number;
}

export interface VoucherConfig {
  code: string;
  amount: number;
  enabled: boolean;
}

export interface MemberAccountRecord extends UserSession {
  id: string;
  status: 'active' | 'suspended';
  joinedAt: string;
}

export interface AgentApplication {
  id: string;
  agentCode: string;
  applicantName: string;
  phone: string;
  email: string;
  username?: string;
  feeAmount: number;
  method: 'bKash' | 'Nagad';
  trxId: string;
  status: 'pending' | 'approved' | 'rejected';
  commissionBalance: number;
  totalWithdrawn: number;
  invitedCount: number;
  teamVolume: number;
  createdAt: string;
  approvedAt?: string;
}

export interface PlatformControlConfig {
  adminPin: string;
  paymentNumbers: {
    bKash: string;
    Nagad: string;
    Rocket: string;
    Upay: string;
  };
  nagadEnabled: boolean;
  minDeposit: number;
  minWithdraw: number;
  nagadBonusPercent: number;
  reloadBonusPercent: number;
  sharePricePerPercent: number;
  shareMonthlyProfitPerPercent: number;
  agentFee: number;
  autoApproveDeposits: boolean;
  autoApproveShares: boolean;
  marqueeTextBn: string;
  marqueeTextEn: string;
  maintenanceMode: boolean;
  disabledGameIds: string[];
  hotOverrideIds: Record<string, boolean>;
  customGames: GameItem[];
  vouchers: VoucherConfig[];
}

