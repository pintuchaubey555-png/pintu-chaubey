export type RouteId =
  | 'home'
  | 'plans'
  | 'spin'
  | 'recharge'
  | 'withdrawal'
  | 'team'
  | 'active-plans'
  | 'telegram'
  | 'invite'
  | 'tasks'
  | 'blog'
  | 'account'
  | 'vip'
  | 'notifications'
  | 'settings'
  | 'admin';

export type PlanCategory = 'all' | 'vip' | 'active';

export interface UserProfile {
  name: string;
  phone: string;
  email: string;
  avatar: string;
  referralCode: string;
  memberId: string;
  vipLevel: number;
  joinedDate: string;
  verified: boolean;
  bankDetails: {
    holderName: string;
    accountNumber: string;
    ifsc: string;
    bankName: string;
  };
  upiId: string;
}

export interface EarningPlan {
  id: string;
  name: string;
  tag: 'TOP PICK' | 'ENTRY' | 'POPULAR' | 'PREMIUM' | 'VIP ONLY';
  cycleDays: number;
  price: number;
  dailyIncome: number;
  totalIncome: number;
  status: 'active' | 'expired';
  image: string;
  accent: string;
  description: string;
  maxLimit: number;
}

export interface OwnedPlan {
  id: string;
  planId: string;
  name: string;
  image: string;
  price: number;
  dailyIncome: number;
  totalIncome: number;
  cycleDays: number;
  daysCompleted: number;
  status: 'active' | 'expired';
  purchasedAt: string;
  lastClaimedAt: string | null;
  lastClaimedIso?: string | null;
}

export interface SpinSlice {
  id: string;
  amount: number;
  label: string;
  color: string;
  icon: 'gift' | 'diamond' | 'coins' | 'lotus';
  weight: number;
}

export interface SpinRecord {
  id: string;
  amount: number;
  label: string;
  timestamp: string;
}

export interface Transaction {
  id: string;
  type: 'recharge' | 'withdrawal' | 'plan' | 'spin' | 'task' | 'referral' | 'income' | 'vip';
  title: string;
  subtitle: string;
  amount: number;
  direction: 'credit' | 'debit';
  status: 'Completed' | 'Pending' | 'Processing' | 'Rejected';
  method?: string;
  timestamp: string;
  payoutUpiId?: string;
  payoutBankDetails?: {
    holderName: string;
    accountNumber: string;
    ifsc: string;
    bankName: string;
  };
  utrNumber?: string;
  paidAt?: string;
  screenshotDataUrl?: string;
}

export interface TaskItem {
  id: string;
  title: string;
  description: string;
  reward: number;
  completed: boolean;
  actionRoute?: RouteId;
  actionLabel?: string;
  category: 'daily' | 'social' | 'growth';
}

export interface TeamMember {
  id: string;
  name: string;
  phoneMasked: string;
  joinedDate: string;
  level: 1 | 2 | 3;
  planValue: number;
  commission: number;
  status: 'Active' | 'Idle';
}

export interface VipTier {
  level: number;
  name: string;
  upgradeCost: number;
  dailySpins: number;
  level1Rate: string;
  level2Rate: string;
  level3Rate: string;
  withdrawFee: string;
  dailyLimit: string;
  perks: string[];
}

export interface NotificationItem {
  id: string;
  title: string;
  body: string;
  category: 'rewards' | 'transactions' | 'system';
  timestamp: string;
  read: boolean;
}

export interface BlogPost {
  id: string;
  title: string;
  category: string;
  readTime: string;
  date: string;
  excerpt: string;
  body: string[];
  image: string;
}

export interface AppSettings {
  soundEffects: boolean;
  pushAlerts: boolean;
  rewardAlerts: boolean;
  biometricLock: boolean;
  language: 'en' | 'hi';
}

export interface AdminConfig {
  merchantUpiId: string;
  merchantName: string;
  merchantQrDataUrl?: string;
  telegramChannel: string;
  referralBonus: number;
  maintenanceMode: boolean;
  noticeBanner: string;
}

export interface AppState {
  profile: UserProfile;
  rechargeBalance: number;
  productIncome: number;
  spinEarnings: number;
  teamIncome: number;
  totalWithdrawn: number;
  spinsLeft: number;
  streakDays: number;
  todayEarned: number;
  inviteClaimedCount: number;
  ownedPlans: OwnedPlan[];
  spinHistory: SpinRecord[];
  transactions: Transaction[];
  tasks: TaskItem[];
  notifications: NotificationItem[];
  settings: AppSettings;
  telegramJoined: boolean;
  plans: EarningPlan[];
  spinSlices: SpinSlice[];
  adminConfig: AdminConfig;
}
