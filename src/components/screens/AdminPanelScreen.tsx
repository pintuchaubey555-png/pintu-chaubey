import React, { useMemo, useRef, useState } from 'react';
import {
  Bell,
  CheckCircle2,
  Coins,
  Copy,
  Crown,
  ExternalLink,
  Gift,
  ImagePlus,
  Landmark,
  LayoutDashboard,
  Lock,
  LogOut,
  Plus,
  QrCode,
  RefreshCw,
  RotateCcw,
  Save,
  Search,
  Send,
  Settings,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Trash2,
  TrendingUp,
  Users,
  Wallet,
  X,
  XCircle,
} from 'lucide-react';
import {
  AdminConfig,
  AppState,
  EarningPlan,
  RouteId,
  SpinSlice,
  TaskItem,
  Transaction,
} from '../../types';
import {
  ASSET_RIG_BLUE,
  ASSET_RIG_CYAN,
  ASSET_RIG_PURPLE,
  formatINR,
  TEAM_MEMBERS,
} from '../../data/initialData';
import { PageHeader } from '../Layout';
import { UpiQrCode } from '../UpiQrCode';

const ADMIN_SESSION_KEY = 'earnvault_admin_unlocked_v1';
const ADMIN_USER_ID = 'pintuchaubey';
// SHA-256 digest of "earnvault-admin:<password>" so no plaintext password sits in client code
const ADMIN_PASS_DIGEST =
  'bd577916b74041360d12dcd56de9ed526aab639075a8c2e7c9014d61b895facf';

async function sha256Hex(value: string): Promise<string> {
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const encoded = new TextEncoder().encode(value);
    const buf = await crypto.subtle.digest('SHA-256', encoded);
    return Array.from(new Uint8Array(buf))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  return '';
}

function buildPayoutUpiUrl(
  scheme: 'upi' | 'tez' | 'phonepe' | 'paytmmp',
  upiId: string,
  payeeName: string,
  amount: number,
  note: string,
): string {
  const params = new URLSearchParams({
    pa: upiId.trim(),
    pn: payeeName.trim() || 'PT Money Member',
    am: amount.toFixed(2),
    cu: 'INR',
    tn: note,
  });
  if (scheme === 'tez') {
    return `tez://upi/pay?${params.toString()}`;
  }
  return `${scheme}://pay?${params.toString()}`;
}

function compressQrImage(file: File, maxSize = 520): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read QR image'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid QR image'));
      img.onload = () => {
        const scale = Math.min(1, maxSize / Math.max(img.width, img.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(img.width * scale));
        canvas.height = Math.max(1, Math.round(img.height * scale));
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(String(reader.result));
          return;
        }
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/png'));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

type AdminTab = 'overview' | 'payments' | 'plans' | 'users' | 'rewards' | 'config';

const IMAGE_CHOICES = [
  { label: 'Blue Workstation', url: ASSET_RIG_BLUE },
  { label: 'Purple RGB Rig', url: ASSET_RIG_PURPLE },
  { label: 'Cyan Server Node', url: ASSET_RIG_CYAN },
];

export function AdminPanelScreen({
  state,
  onNavigate,
  onSupport,
  onNotify,
  onAdminAdjustBalance,
  onAdminApproveWithdrawal,
  onAdminRejectWithdrawal,
  onAdminApproveRecharge,
  onAdminRejectRecharge,
  onAdminAddPlan,
  onAdminUpdatePlan,
  onAdminDeletePlan,
  onAdminUpdateUser,
  onAdminUpdateSpinSlices,
  onAdminAddTask,
  onAdminDeleteTask,
  onAdminResetTasks,
  onAdminResetSpins,
  onAdminBroadcastNotification,
  onAdminUpdateConfig,
  onAdminResetAppData,
}: {
  state: AppState;
  onNavigate: (route: RouteId) => void;
  onSupport: () => void;
  onNotify: (msg: string) => void;
  onAdminAdjustBalance: (
    field: 'rechargeBalance' | 'productIncome' | 'spinEarnings' | 'teamIncome',
    delta: number,
    reason: string,
  ) => void;
  onAdminApproveWithdrawal: (txId: string, utrNumber?: string) => void;
  onAdminRejectWithdrawal: (txId: string) => void;
  onAdminApproveRecharge: (txId: string) => void;
  onAdminRejectRecharge: (txId: string) => void;
  onAdminAddPlan: (plan: EarningPlan) => void;
  onAdminUpdatePlan: (plan: EarningPlan) => void;
  onAdminDeletePlan: (planId: string) => void;
  onAdminUpdateUser: (patch: {
    name?: string;
    vipLevel?: number;
    spinsLeft?: number;
    streakDays?: number;
    rechargeBalance?: number;
    productIncome?: number;
    spinEarnings?: number;
    teamIncome?: number;
  }) => void;
  onAdminUpdateSpinSlices: (slices: SpinSlice[]) => void;
  onAdminAddTask: (task: TaskItem) => void;
  onAdminDeleteTask: (taskId: string) => void;
  onAdminResetTasks: () => void;
  onAdminResetSpins: (count: number) => void;
  onAdminBroadcastNotification: (
    title: string,
    body: string,
    category: 'rewards' | 'transactions' | 'system',
  ) => void;
  onAdminUpdateConfig: (patch: Partial<AdminConfig>) => void;
  onAdminResetAppData: () => void;
}) {
  const [unlocked, setUnlocked] = useState<boolean>(() => {
    try {
      return window.sessionStorage.getItem(ADMIN_SESSION_KEY) === 'true';
    } catch {
      return false;
    }
  });
  const [userId, setUserId] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [checking, setChecking] = useState(false);

  const [tab, setTab] = useState<AdminTab>('overview');
  const [payoutTx, setPayoutTx] = useState<Transaction | null>(null);
  const [utrDraft, setUtrDraft] = useState('');
  const [previewShot, setPreviewShot] = useState<{ url: string; title: string } | null>(null);
  const qrInputRef = useRef<HTMLInputElement | null>(null);
  const [uploadingQr, setUploadingQr] = useState(false);

  const handleQrFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      onNotify('Please select a valid QR image (PNG / JPG).');
      return;
    }
    setUploadingQr(true);
    try {
      const dataUrl = await compressQrImage(file);
      onAdminUpdateConfig({ merchantQrDataUrl: dataUrl });
      onNotify('UPI QR code updated for Recharge!');
    } catch {
      onNotify('QR upload failed. Please try another image.');
    } finally {
      setUploadingQr(false);
      if (qrInputRef.current) qrInputRef.current.value = '';
    }
  };

  const copyText = (text: string, label: string) => {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).catch(() => {});
    } else {
      const input = document.createElement('textarea');
      input.value = text;
      document.body.appendChild(input);
      input.select();
      try {
        document.execCommand('copy');
      } catch {
        // Ignore fallback failure
      }
      document.body.removeChild(input);
    }
    onNotify(label);
  };

  // Overview quick wallet adjuster
  const [adjustField, setAdjustField] = useState<'rechargeBalance' | 'productIncome' | 'spinEarnings' | 'teamIncome'>('rechargeBalance');
  const [adjustAmount, setAdjustAmount] = useState('');
  const [adjustReason, setAdjustReason] = useState('Admin adjustment');

  // Plan creator state
  const [newPlanName, setNewPlanName] = useState('');
  const [newPlanTag, setNewPlanTag] = useState<EarningPlan['tag']>('VIP ONLY');
  const [newPlanPrice, setNewPlanPrice] = useState('1200');
  const [newPlanDaily, setNewPlanDaily] = useState('350');
  const [newPlanDays, setNewPlanDays] = useState('30');
  const [newPlanImg, setNewPlanImg] = useState(ASSET_RIG_PURPLE);
  const [editingPlanId, setEditingPlanId] = useState<string | null>(null);
  const [editPlanDraft, setEditPlanDraft] = useState<EarningPlan | null>(null);

  // User editor state
  const [teamQuery, setTeamQuery] = useState('');
  const [userNameDraft, setUserNameDraft] = useState(state.profile.name);
  const [vipDraft, setVipDraft] = useState(String(state.profile.vipLevel));
  const [spinsDraft, setSpinsDraft] = useState(String(state.spinsLeft));
  const [streakDraft, setStreakDraft] = useState(String(state.streakDays));

  // Spin & Task editor state
  const [sliceDrafts, setSliceDrafts] = useState<SpinSlice[]>(state.spinSlices);
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskDesc, setNewTaskDesc] = useState('');
  const [newTaskReward, setNewTaskReward] = useState('15');

  // Config & Broadcast state
  const [upiDraft, setUpiDraft] = useState(state.adminConfig.merchantUpiId);
  const [merchantDraft, setMerchantDraft] = useState(state.adminConfig.merchantName);
  const [telegramDraft, setTelegramDraft] = useState(state.adminConfig.telegramChannel);
  const [refBonusDraft, setRefBonusDraft] = useState(String(state.adminConfig.referralBonus));
  const [noticeDraft, setNoticeDraft] = useState(state.adminConfig.noticeBanner);
  const [bcastTitle, setBcastTitle] = useState('');
  const [bcastBody, setBcastBody] = useState('');
  const [bcastCat, setBcastCat] = useState<'rewards' | 'transactions' | 'system'>('system');

  const withdrawals = useMemo(
    () => state.transactions.filter((t) => t.type === 'withdrawal'),
    [state.transactions],
  );
  const recharges = useMemo(
    () => state.transactions.filter((t) => t.type === 'recharge'),
    [state.transactions],
  );
  const pendingWithdrawals = withdrawals.filter(
    (w) => w.status === 'Pending' || w.status === 'Processing',
  );
  const runningPlans = state.ownedPlans.filter((p) => p.status === 'active');

  const filteredTeam = useMemo(() => {
    const q = teamQuery.trim().toLowerCase();
    if (!q) return TEAM_MEMBERS;
    return TEAM_MEMBERS.filter(
      (m) =>
        m.name.toLowerCase().includes(q) ||
        m.phoneMasked.toLowerCase().includes(q) ||
        `level ${m.level}`.includes(q),
    );
  }, [teamQuery]);

  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    setChecking(true);
    try {
      const normalizedUser = userId.trim().toLowerCase();
      const digest = await sha256Hex(`earnvault-admin:${password}`);
      if (normalizedUser === ADMIN_USER_ID && digest === ADMIN_PASS_DIGEST) {
        try {
          window.sessionStorage.setItem(ADMIN_SESSION_KEY, 'true');
        } catch {
          // Ignore storage error
        }
        setUnlocked(true);
        setPassword('');
        onNotify('Admin panel unlocked!');
      } else {
        setLoginError('Invalid Admin User ID or Password.');
      }
    } finally {
      setChecking(false);
    }
  };

  const handleAdminLogout = () => {
    try {
      window.sessionStorage.removeItem(ADMIN_SESSION_KEY);
    } catch {
      // Ignore storage error
    }
    setUnlocked(false);
    setUserId('');
    setPassword('');
    onNotify('Admin logged out.');
  };

  const handleQuickAdjust = (dir: 1 | -1) => {
    const numeric = Number(adjustAmount);
    if (!Number.isFinite(numeric) || numeric <= 0) {
      onNotify('Enter a valid amount greater than 0.');
      return;
    }
    onAdminAdjustBalance(adjustField, numeric * dir, adjustReason.trim() || 'Admin adjustment');
    setAdjustAmount('');
  };

  const handleCreatePlan = (e: React.FormEvent) => {
    e.preventDefault();
    const price = Number(newPlanPrice);
    const daily = Number(newPlanDaily);
    const days = Math.max(1, Math.round(Number(newPlanDays)));
    if (!newPlanName.trim() || !Number.isFinite(price) || price <= 0 || !Number.isFinite(daily) || daily <= 0) {
      onNotify('Please enter valid plan name, price, daily income & cycle days.');
      return;
    }
    onAdminAddPlan({
      id: `plan-${Date.now()}`,
      name: newPlanName.trim(),
      tag: newPlanTag,
      price,
      dailyIncome: daily,
      totalIncome: Number((daily * days).toFixed(2)),
      cycleDays: days,
      status: 'active',
      image: newPlanImg,
      accent: '#6d28d9',
      description: `Admin-created ${days}-day earning plan delivering ${formatINR(daily)} daily.`,
      maxLimit: 5,
    });
    setNewPlanName('');
    onNotify(`Added "${newPlanName.trim()}" to Earning Plans!`);
  };

  const handleCreateTask = (e: React.FormEvent) => {
    e.preventDefault();
    const reward = Number(newTaskReward);
    if (!newTaskTitle.trim() || !Number.isFinite(reward) || reward <= 0) {
      onNotify('Enter a valid task title and reward amount.');
      return;
    }
    onAdminAddTask({
      id: `task-${Date.now()}`,
      title: newTaskTitle.trim(),
      description: newTaskDesc.trim() || 'Complete this task to earn an instant bonus.',
      reward,
      completed: false,
      category: 'daily',
    });
    setNewTaskTitle('');
    setNewTaskDesc('');
    setNewTaskReward('15');
    onNotify('New daily task added!');
  };

  const handleSaveConfig = (e: React.FormEvent) => {
    e.preventDefault();
    onAdminUpdateConfig({
      merchantUpiId: upiDraft.trim() || 'ptmoney@upi',
      merchantName: merchantDraft.trim() || 'PT Money',
      telegramChannel: telegramDraft.trim(),
      referralBonus: Math.max(0, Number(refBonusDraft) || 0),
      noticeBanner: noticeDraft.trim(),
    });
    onNotify('App settings saved & applied live!');
  };

  const handleBroadcast = (e: React.FormEvent) => {
    e.preventDefault();
    if (!bcastTitle.trim() || !bcastBody.trim()) {
      onNotify('Enter notification title and message.');
      return;
    }
    onAdminBroadcastNotification(bcastTitle.trim(), bcastBody.trim(), bcastCat);
    setBcastTitle('');
    setBcastBody('');
    onNotify('Broadcast notification sent!');
  };

  if (!unlocked) {
    return (
      <div className="pb-10">
        <PageHeader
          title="Admin Login"
          onBack={() => onNavigate('home')}
          onSupport={onSupport}
        />

        <div className="px-4 py-8 flex items-center justify-center">
          <div className="w-full max-w-sm rounded-3xl bg-white p-6 shadow-xl border-2 border-purple-200 space-y-5">
            <div className="text-center space-y-1.5">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl purple-card-glossy text-amber-300 shadow-lg">
                <ShieldCheck className="h-8 w-8" />
              </div>
              <h2 className="font-display text-2xl font-black text-[#1f0647]">
                Admin Control Panel
              </h2>
              <p className="text-xs font-medium text-purple-800/80">
                Sign in with your Admin User ID &amp; Password to manage the app.
              </p>
            </div>

            <form onSubmit={handleAdminLogin} className="space-y-3.5">
              <div>
                <label htmlFor="admin-uid" className="block text-xs font-extrabold text-[#2b0c59] mb-1">
                  Admin User ID
                </label>
                <input
                  id="admin-uid"
                  type="text"
                  autoComplete="username"
                  placeholder="Enter Admin User ID"
                  value={userId}
                  onChange={(e) => {
                    setUserId(e.target.value);
                    if (loginError) setLoginError('');
                  }}
                  className="w-full rounded-2xl bg-purple-50/70 border-2 border-purple-200 focus:border-[#6414ec] px-4 py-3 text-sm font-bold text-[#1f0647] outline-none"
                />
              </div>

              <div>
                <label htmlFor="admin-pass" className="block text-xs font-extrabold text-[#2b0c59] mb-1">
                  Password
                </label>
                <div className="relative flex items-center">
                  <Lock className="absolute left-3.5 h-4 w-4 text-[#5b0ee3]" />
                  <input
                    id="admin-pass"
                    type="password"
                    autoComplete="current-password"
                    placeholder="Enter Admin Password"
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      if (loginError) setLoginError('');
                    }}
                    className="w-full rounded-2xl bg-purple-50/70 border-2 border-purple-200 focus:border-[#6414ec] pl-10 pr-4 py-3 text-sm font-bold text-[#1f0647] outline-none"
                  />
                </div>
              </div>

              {loginError && (
                <p className="rounded-xl bg-rose-50 border border-rose-200 px-3 py-2 text-xs font-bold text-rose-600 text-center">
                  {loginError}
                </p>
              )}

              <button
                type="submit"
                disabled={checking}
                className="purple-btn-glossy w-full rounded-full py-3.5 text-sm font-display font-extrabold text-white cursor-pointer disabled:opacity-60"
              >
                {checking ? 'Verifying...' : 'Unlock Admin Panel'}
              </button>
            </form>
          </div>
        </div>
      </div>
    );
  }

  const tabs: Array<{ id: AdminTab; label: string; icon: React.ReactNode }> = [
    { id: 'overview', label: 'Overview', icon: <LayoutDashboard className="h-4 w-4" /> },
    { id: 'payments', label: `Payments${pendingWithdrawals.length ? ` (${pendingWithdrawals.length})` : ''}`, icon: <Wallet className="h-4 w-4" /> },
    { id: 'plans', label: 'Plans', icon: <TrendingUp className="h-4 w-4" /> },
    { id: 'users', label: 'Users', icon: <Users className="h-4 w-4" /> },
    { id: 'rewards', label: 'Spin & Tasks', icon: <Gift className="h-4 w-4" /> },
    { id: 'config', label: 'App Config', icon: <Settings className="h-4 w-4" /> },
  ];

  return (
    <div className="pb-10">
      <PageHeader
        title="Admin Panel"
        onBack={() => onNavigate('home')}
        onSupport={onSupport}
        rightSlot={
          <button
            type="button"
            onClick={handleAdminLogout}
            aria-label="Admin logout"
            className="flex h-9 items-center gap-1 rounded-full bg-white/15 px-3 text-xs font-bold text-white hover:bg-white/25 cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Lock</span>
          </button>
        }
      />

      <div className="p-3 lg:p-6 space-y-4">
        {/* Scrollable Admin Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
          {tabs.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-extrabold whitespace-nowrap shrink-0 transition cursor-pointer ${
                tab === t.id
                  ? 'purple-card-glossy text-white'
                  : 'bg-white border border-purple-200 text-[#370394] hover:bg-purple-50'
              }`}
            >
              {t.icon}
              <span>{t.label}</span>
            </button>
          ))}
        </div>

        {/* TAB 1: OVERVIEW */}
        {tab === 'overview' && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              {[
                { label: 'Recharge Balance', value: formatINR(state.rechargeBalance), color: 'text-[#4305a8]' },
                { label: 'Product Income', value: formatINR(state.productIncome), color: 'text-emerald-700' },
                { label: 'Spin Earnings', value: formatINR(state.spinEarnings), color: 'text-amber-700' },
                { label: 'Team Income', value: formatINR(state.teamIncome), color: 'text-purple-800' },
                { label: 'Pending Withdrawals', value: String(pendingWithdrawals.length), color: 'text-rose-600' },
                { label: 'Catalog Plans', value: String(state.plans.length), color: 'text-[#1f0647]' },
                { label: 'Running Plans', value: String(runningPlans.length), color: 'text-emerald-700' },
                { label: 'Total Downline', value: '125', color: 'text-[#4305a8]' },
              ].map((stat) => (
                <div key={stat.label} className="soft-white-card rounded-2xl p-3.5">
                  <p className="text-[11px] font-bold text-purple-700">{stat.label}</p>
                  <p className={`font-display text-xl font-black tabular-nums mt-0.5 ${stat.color}`}>
                    {stat.value}
                  </p>
                </div>
              ))}
            </div>

            {/* Quick Wallet Adjustment */}
            <div className="soft-white-card rounded-3xl p-4 space-y-3">
              <div className="flex items-center gap-2">
                <Coins className="h-5 w-5 text-[#5b0ee3]" />
                <h2 className="font-display text-base font-extrabold text-[#1f0647]">
                  Manual Wallet Credit / Debit
                </h2>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <select
                  value={adjustField}
                  onChange={(e) => setAdjustField(e.target.value as typeof adjustField)}
                  className="rounded-xl bg-purple-50 border border-purple-200 px-3 py-2.5 text-sm font-bold text-[#1f0647] outline-none"
                >
                  <option value="rechargeBalance">Recharge Balance</option>
                  <option value="productIncome">Product Income</option>
                  <option value="spinEarnings">Spin Earnings</option>
                  <option value="teamIncome">Team Income</option>
                </select>
                <input
                  type="number"
                  min={1}
                  placeholder="Amount (₹)"
                  value={adjustAmount}
                  onChange={(e) => setAdjustAmount(e.target.value)}
                  className="rounded-xl bg-purple-50 border border-purple-200 px-3 py-2.5 text-sm font-bold text-[#1f0647] outline-none tabular-nums"
                />
                <input
                  type="text"
                  placeholder="Reason / Note"
                  value={adjustReason}
                  onChange={(e) => setAdjustReason(e.target.value)}
                  className="rounded-xl bg-purple-50 border border-purple-200 px-3 py-2.5 text-sm font-bold text-[#1f0647] outline-none"
                />
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => handleQuickAdjust(1)}
                  className="rounded-full bg-emerald-600 py-2.5 text-xs sm:text-sm font-extrabold text-white hover:bg-emerald-700 cursor-pointer"
                >
                  + Add Balance
                </button>
                <button
                  type="button"
                  onClick={() => handleQuickAdjust(-1)}
                  className="rounded-full bg-rose-600 py-2.5 text-xs sm:text-sm font-extrabold text-white hover:bg-rose-700 cursor-pointer"
                >
                  - Deduct Balance
                </button>
              </div>
            </div>

            {/* Quick System Controls */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
              <button
                type="button"
                onClick={() => {
                  onAdminResetSpins(3);
                  onNotify('Free spins reset to 3!');
                }}
                className="soft-white-card flex items-center justify-center gap-1.5 rounded-2xl py-3 px-2 text-xs font-extrabold text-[#4305a8] hover:border-purple-400 cursor-pointer"
              >
                <Sparkles className="h-4 w-4 text-amber-500" />
                <span>Reset Spins (3)</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  onAdminResetTasks();
                  onNotify("Today's tasks reset!");
                }}
                className="soft-white-card flex items-center justify-center gap-1.5 rounded-2xl py-3 px-2 text-xs font-extrabold text-[#4305a8] hover:border-purple-400 cursor-pointer"
              >
                <RefreshCw className="h-4 w-4 text-[#5b0ee3]" />
                <span>Reset Tasks</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  onAdminUpdateConfig({ maintenanceMode: !state.adminConfig.maintenanceMode });
                  onNotify(
                    !state.adminConfig.maintenanceMode
                      ? 'Maintenance banner enabled.'
                      : 'Maintenance mode disabled.',
                  );
                }}
                className={`rounded-2xl py-3 px-2 text-xs font-extrabold cursor-pointer ${
                  state.adminConfig.maintenanceMode
                    ? 'bg-amber-500 text-[#2b0c59]'
                    : 'soft-white-card text-[#4305a8]'
                }`}
              >
                Maintenance: {state.adminConfig.maintenanceMode ? 'ON' : 'OFF'}
              </button>
              <button
                type="button"
                onClick={() => setTab('config')}
                className="purple-btn-glossy flex items-center justify-center gap-1.5 rounded-2xl py-3 px-2 text-xs font-extrabold text-white cursor-pointer"
              >
                <Bell className="h-4 w-4" />
                <span>Send Notice</span>
              </button>
            </div>
          </div>
        )}

        {/* TAB 2: PAYMENTS (Withdrawals & Recharges) */}
        {tab === 'payments' && (
          <div className="space-y-4 lg:grid lg:grid-cols-12 lg:gap-5 lg:space-y-0">
            <div className="soft-white-card rounded-3xl p-4 space-y-3 lg:col-span-7">
              <h2 className="font-display text-base font-extrabold text-[#1f0647]">
                Withdrawal Requests ({withdrawals.length})
              </h2>
              {withdrawals.length === 0 ? (
                <p className="text-xs text-purple-800/75 py-4 text-center">
                  No withdrawal requests yet.
                </p>
              ) : (
                <ul className="space-y-2.5">
                  {withdrawals.map((tx) => {
                    const isPending = tx.status === 'Pending' || tx.status === 'Processing';
                    const isCompleted = tx.status === 'Completed';
                    const isRejected = tx.status === 'Rejected';
                    const statusBadgeClass = isCompleted
                      ? 'bg-emerald-100 text-emerald-700'
                      : isRejected
                        ? 'bg-rose-100 text-rose-600'
                        : 'bg-amber-100 text-amber-800';
                    const amountColorClass = isCompleted
                      ? 'text-emerald-700'
                      : isRejected
                        ? 'text-rose-600'
                        : 'text-[#4305a8]';
                    const effectiveUpi = tx.payoutUpiId || (tx.method === 'UPI' ? state.profile.upiId : '');
                    const effectiveBank =
                      tx.payoutBankDetails ||
                      (tx.method === 'Bank Transfer' ? state.profile.bankDetails : undefined);
                    return (
                      <li
                        key={tx.id}
                        className={`rounded-2xl border p-3 space-y-2 ${
                          isCompleted
                            ? 'bg-emerald-50/75 border-emerald-200'
                            : isRejected
                              ? 'bg-rose-50/60 border-rose-200'
                              : 'bg-purple-50/80 border-purple-100'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <p className="text-sm font-extrabold text-[#1f0647] truncate">
                                {tx.title} · {tx.subtitle}
                              </p>
                              <span
                                className={`rounded-full px-2 py-0.5 text-[10px] font-extrabold shrink-0 ${statusBadgeClass}`}
                              >
                                {tx.status}
                              </span>
                            </div>
                            <p className="text-[11px] text-purple-700">
                              {tx.timestamp}
                            </p>
                            {effectiveUpi && (
                              <p className="text-[11px] font-bold text-[#4305a8] mt-0.5 truncate">
                                UPI: {effectiveUpi}
                              </p>
                            )}
                            {effectiveBank && effectiveBank.accountNumber && (
                              <p className="text-[11px] font-bold text-[#4305a8] mt-0.5 truncate">
                                {effectiveBank.bankName} · A/C {effectiveBank.accountNumber} · IFSC {effectiveBank.ifsc}
                              </p>
                            )}
                            {tx.utrNumber && (
                              <p className="text-[11px] font-extrabold text-emerald-700 mt-0.5">
                                Paid · UTR: {tx.utrNumber}
                              </p>
                            )}
                          </div>
                          <span className={`font-display text-base font-black tabular-nums shrink-0 ${amountColorClass}`}>
                            {formatINR(tx.amount)}
                          </span>
                        </div>
                        {isPending && (
                          <div className="grid grid-cols-2 gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                setPayoutTx(tx);
                                setUtrDraft('');
                              }}
                              className="gold-btn-glossy flex items-center justify-center gap-1 rounded-xl py-2 text-xs font-extrabold text-[#2b0c59] cursor-pointer"
                            >
                              <Send className="h-3.5 w-3.5" />
                              <span>Pay &amp; Approve</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => onAdminRejectWithdrawal(tx.id)}
                              className="flex items-center justify-center gap-1 rounded-xl bg-rose-600 py-2 text-xs font-extrabold text-white cursor-pointer"
                            >
                              <XCircle className="h-3.5 w-3.5" />
                              <span>Reject &amp; Refund</span>
                            </button>
                          </div>
                        )}
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            <div className="soft-white-card rounded-3xl p-4 space-y-3 lg:col-span-5">
              <h2 className="font-display text-base font-extrabold text-[#1f0647]">
                Recharge Requests ({recharges.length})
              </h2>
              {recharges.length === 0 ? (
                <p className="text-xs text-purple-800/75 py-4 text-center">No recharges yet.</p>
              ) : (
                <ul className="space-y-2.5 max-h-[480px] overflow-y-auto pr-0.5">
                  {recharges.map((tx) => {
                    const isPending = tx.status === 'Pending' || tx.status === 'Processing';
                    const badgeClass =
                      tx.status === 'Completed'
                        ? 'bg-emerald-100 text-emerald-700'
                        : tx.status === 'Rejected'
                          ? 'bg-rose-100 text-rose-600'
                          : 'bg-amber-100 text-amber-800';
                    return (
                      <li
                        key={tx.id}
                        className="rounded-2xl bg-purple-50/75 p-3 border border-purple-100 text-xs space-y-2"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <p className="font-extrabold text-[#1f0647] truncate">
                                {tx.method || 'UPI'}
                              </p>
                              <span className={`rounded-full px-2 py-0.5 text-[10px] font-extrabold ${badgeClass}`}>
                                {tx.status}
                              </span>
                            </div>
                            <p className="text-[10px] text-purple-700 truncate mt-0.5">
                              {tx.timestamp}
                            </p>
                            {tx.utrNumber && (
                              <div className="mt-1 flex items-center gap-1.5">
                                <span className="font-bold text-[#4305a8] truncate tabular-nums">
                                  UTR: {tx.utrNumber}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => copyText(tx.utrNumber || '', 'UTR copied!')}
                                  aria-label="Copy UTR"
                                  className="text-[#5b0ee3] hover:text-[#3b079c] shrink-0 cursor-pointer"
                                >
                                  <Copy className="h-3.5 w-3.5" />
                                </button>
                              </div>
                            )}
                          </div>
                          <span className="font-display text-sm font-black text-emerald-700 tabular-nums shrink-0">
                            +{formatINR(tx.amount)}
                          </span>
                        </div>

                        {tx.screenshotDataUrl && (
                          <button
                            type="button"
                            onClick={() =>
                              setPreviewShot({
                                url: tx.screenshotDataUrl || '',
                                title: `${formatINR(tx.amount)} · UTR ${tx.utrNumber || ''}`,
                              })
                            }
                            className="flex w-full items-center gap-2.5 rounded-xl bg-white border border-purple-200 p-1.5 text-left hover:border-purple-400 cursor-pointer"
                          >
                            <img
                              src={tx.screenshotDataUrl}
                              alt="Recharge proof screenshot"
                              className="h-12 w-12 rounded-lg object-cover border border-purple-100 shrink-0"
                            />
                            <div className="min-w-0">
                              <p className="text-[11px] font-extrabold text-[#1f0647]">
                                View Payment Screenshot
                              </p>
                              <p className="text-[10px] text-purple-700">Tap to open full size</p>
                            </div>
                          </button>
                        )}

                        {isPending && (
                          <div className="grid grid-cols-2 gap-2">
                            <button
                              type="button"
                              onClick={() => onAdminApproveRecharge(tx.id)}
                              className="flex items-center justify-center gap-1 rounded-xl bg-emerald-600 py-2 text-xs font-extrabold text-white cursor-pointer"
                            >
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              <span>Approve &amp; Credit</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => onAdminRejectRecharge(tx.id)}
                              className="flex items-center justify-center gap-1 rounded-xl bg-rose-600 py-2 text-xs font-extrabold text-white cursor-pointer"
                            >
                              <XCircle className="h-3.5 w-3.5" />
                              <span>Reject</span>
                            </button>
                          </div>
                        )}
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </div>
        )}

        {/* TAB 3: PLANS CRUD */}
        {tab === 'plans' && (
          <div className="space-y-4">
            <form
              onSubmit={handleCreatePlan}
              className="soft-white-card rounded-3xl p-4 space-y-3"
            >
              <div className="flex items-center gap-2">
                <Plus className="h-5 w-5 text-[#5b0ee3]" />
                <h2 className="font-display text-base font-extrabold text-[#1f0647]">
                  Add New Earning / VIP Plan
                </h2>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                <input
                  type="text"
                  placeholder="Plan Name (e.g. VIP Node Pro)"
                  value={newPlanName}
                  onChange={(e) => setNewPlanName(e.target.value)}
                  className="rounded-xl bg-purple-50 border border-purple-200 px-3 py-2.5 text-sm font-bold text-[#1f0647] outline-none"
                />
                <select
                  value={newPlanTag}
                  onChange={(e) => setNewPlanTag(e.target.value as EarningPlan['tag'])}
                  className="rounded-xl bg-purple-50 border border-purple-200 px-3 py-2.5 text-sm font-bold text-[#1f0647] outline-none"
                >
                  <option value="TOP PICK">TOP PICK</option>
                  <option value="ENTRY">ENTRY</option>
                  <option value="POPULAR">POPULAR</option>
                  <option value="PREMIUM">PREMIUM</option>
                  <option value="VIP ONLY">VIP ONLY</option>
                </select>
                <select
                  value={newPlanImg}
                  onChange={(e) => setNewPlanImg(e.target.value)}
                  className="rounded-xl bg-purple-50 border border-purple-200 px-3 py-2.5 text-sm font-bold text-[#1f0647] outline-none"
                >
                  {IMAGE_CHOICES.map((c) => (
                    <option key={c.url} value={c.url}>
                      {c.label}
                    </option>
                  ))}
                </select>
                <input
                  type="number"
                  min={1}
                  placeholder="Price (₹)"
                  value={newPlanPrice}
                  onChange={(e) => setNewPlanPrice(e.target.value)}
                  className="rounded-xl bg-purple-50 border border-purple-200 px-3 py-2.5 text-sm font-bold text-[#1f0647] outline-none tabular-nums"
                />
                <input
                  type="number"
                  min={1}
                  placeholder="Daily Income (₹)"
                  value={newPlanDaily}
                  onChange={(e) => setNewPlanDaily(e.target.value)}
                  className="rounded-xl bg-purple-50 border border-purple-200 px-3 py-2.5 text-sm font-bold text-[#1f0647] outline-none tabular-nums"
                />
                <input
                  type="number"
                  min={1}
                  placeholder="Cycle Days"
                  value={newPlanDays}
                  onChange={(e) => setNewPlanDays(e.target.value)}
                  className="rounded-xl bg-purple-50 border border-purple-200 px-3 py-2.5 text-sm font-bold text-[#1f0647] outline-none tabular-nums"
                />
              </div>
              <button
                type="submit"
                className="purple-btn-glossy rounded-full px-6 py-2.5 text-xs sm:text-sm font-extrabold text-white cursor-pointer"
              >
                + Publish Plan Live
              </button>
            </form>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
              {state.plans.map((p) => {
                const isEditing = editingPlanId === p.id && editPlanDraft;
                return (
                  <div key={p.id} className="soft-white-card rounded-2xl p-3.5 space-y-2.5">
                    {isEditing ? (
                      <div className="space-y-2">
                        <input
                          type="text"
                          value={editPlanDraft.name}
                          onChange={(e) =>
                            setEditPlanDraft({ ...editPlanDraft, name: e.target.value })
                          }
                          className="w-full rounded-lg bg-purple-50 border border-purple-200 px-3 py-1.5 text-sm font-bold"
                        />
                        <div className="grid grid-cols-3 gap-2">
                          <input
                            type="number"
                            value={editPlanDraft.price}
                            onChange={(e) =>
                              setEditPlanDraft({
                                ...editPlanDraft,
                                price: Number(e.target.value) || 0,
                              })
                            }
                            className="rounded-lg bg-purple-50 border border-purple-200 px-2 py-1.5 text-xs font-bold tabular-nums"
                            placeholder="Price"
                          />
                          <input
                            type="number"
                            value={editPlanDraft.dailyIncome}
                            onChange={(e) => {
                              const d = Number(e.target.value) || 0;
                              setEditPlanDraft({
                                ...editPlanDraft,
                                dailyIncome: d,
                                totalIncome: Number((d * editPlanDraft.cycleDays).toFixed(2)),
                              });
                            }}
                            className="rounded-lg bg-purple-50 border border-purple-200 px-2 py-1.5 text-xs font-bold tabular-nums"
                            placeholder="Daily"
                          />
                          <input
                            type="number"
                            value={editPlanDraft.cycleDays}
                            onChange={(e) => {
                              const days = Math.max(1, Number(e.target.value) || 1);
                              setEditPlanDraft({
                                ...editPlanDraft,
                                cycleDays: days,
                                totalIncome: Number((editPlanDraft.dailyIncome * days).toFixed(2)),
                              });
                            }}
                            className="rounded-lg bg-purple-50 border border-purple-200 px-2 py-1.5 text-xs font-bold tabular-nums"
                            placeholder="Days"
                          />
                        </div>
                        <div className="flex items-center gap-2">
                          <select
                            value={editPlanDraft.tag}
                            onChange={(e) =>
                              setEditPlanDraft({
                                ...editPlanDraft,
                                tag: e.target.value as EarningPlan['tag'],
                              })
                            }
                            className="flex-1 rounded-lg bg-purple-50 border border-purple-200 px-2 py-1.5 text-xs font-bold"
                          >
                            <option value="TOP PICK">TOP PICK</option>
                            <option value="ENTRY">ENTRY</option>
                            <option value="POPULAR">POPULAR</option>
                            <option value="PREMIUM">PREMIUM</option>
                            <option value="VIP ONLY">VIP ONLY</option>
                          </select>
                          <select
                            value={editPlanDraft.status}
                            onChange={(e) =>
                              setEditPlanDraft({
                                ...editPlanDraft,
                                status: e.target.value as 'active' | 'expired',
                              })
                            }
                            className="flex-1 rounded-lg bg-purple-50 border border-purple-200 px-2 py-1.5 text-xs font-bold"
                          >
                            <option value="active">Live</option>
                            <option value="expired">Hidden/Expired</option>
                          </select>
                        </div>
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              onAdminUpdatePlan(editPlanDraft);
                              setEditingPlanId(null);
                              setEditPlanDraft(null);
                              onNotify('Plan updated!');
                            }}
                            className="flex-1 rounded-full bg-emerald-600 py-2 text-xs font-extrabold text-white cursor-pointer"
                          >
                            Save
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setEditingPlanId(null);
                              setEditPlanDraft(null);
                            }}
                            className="flex-1 rounded-full bg-purple-100 py-2 text-xs font-extrabold text-purple-900 cursor-pointer"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <img
                            src={p.image}
                            alt={p.name}
                            referrerPolicy="no-referrer"
                            className="h-12 w-12 rounded-xl object-cover shrink-0 border border-purple-200"
                          />
                          <div className="min-w-0">
                            <p className="font-display text-sm font-extrabold text-[#1f0647] truncate">
                              {p.name} · <span className="text-purple-700">{p.tag}</span>
                            </p>
                            <p className="text-xs text-purple-800 tabular-nums">
                              {formatINR(p.price)} · Daily {formatINR(p.dailyIncome)} · {p.cycleDays}d
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingPlanId(p.id);
                              setEditPlanDraft({ ...p });
                            }}
                            className="rounded-lg bg-purple-100 px-2.5 py-1.5 text-[11px] font-extrabold text-[#4305a8] hover:bg-purple-200 cursor-pointer"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              onAdminDeletePlan(p.id);
                              onNotify(`Deleted ${p.name}`);
                            }}
                            aria-label="Delete plan"
                            className="rounded-lg bg-rose-100 p-1.5 text-rose-600 hover:bg-rose-200 cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB 4: USERS & TEAM */}
        {tab === 'users' && (
          <div className="space-y-4 lg:grid lg:grid-cols-12 lg:gap-5 lg:space-y-0">
            <div className="soft-white-card rounded-3xl p-4 space-y-3 lg:col-span-5">
              <div className="flex items-center gap-2">
                <Crown className="h-5 w-5 text-amber-500" />
                <h2 className="font-display text-base font-extrabold text-[#1f0647]">
                  Active Account Control
                </h2>
              </div>
              <div className="space-y-2.5">
                <input
                  type="text"
                  value={userNameDraft}
                  onChange={(e) => setUserNameDraft(e.target.value)}
                  placeholder="User Name"
                  className="w-full rounded-xl bg-purple-50 border border-purple-200 px-3 py-2.5 text-sm font-bold text-[#1f0647] outline-none"
                />
                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="text-[10px] font-bold text-purple-700">VIP Level</label>
                    <input
                      type="number"
                      min={0}
                      max={4}
                      value={vipDraft}
                      onChange={(e) => setVipDraft(e.target.value)}
                      className="w-full rounded-xl bg-purple-50 border border-purple-200 px-2.5 py-2 text-sm font-bold tabular-nums"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-purple-700">Spins Left</label>
                    <input
                      type="number"
                      min={0}
                      value={spinsDraft}
                      onChange={(e) => setSpinsDraft(e.target.value)}
                      className="w-full rounded-xl bg-purple-50 border border-purple-200 px-2.5 py-2 text-sm font-bold tabular-nums"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-purple-700">Streak</label>
                    <input
                      type="number"
                      min={0}
                      value={streakDraft}
                      onChange={(e) => setStreakDraft(e.target.value)}
                      className="w-full rounded-xl bg-purple-50 border border-purple-200 px-2.5 py-2 text-sm font-bold tabular-nums"
                    />
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    onAdminUpdateUser({
                      name: userNameDraft.trim() || state.profile.name,
                      vipLevel: Math.min(4, Math.max(0, Number(vipDraft) || 0)),
                      spinsLeft: Math.max(0, Number(spinsDraft) || 0),
                      streakDays: Math.max(0, Number(streakDraft) || 0),
                    });
                    onNotify('User profile updated by Admin!');
                  }}
                  className="purple-btn-glossy flex w-full items-center justify-center gap-1.5 rounded-full py-2.5 text-xs font-extrabold text-white cursor-pointer"
                >
                  <Save className="h-4 w-4" />
                  <span>Save User Changes</span>
                </button>
              </div>
              <p className="text-[11px] text-purple-700">
                Email: {state.profile.email} · ID: {state.profile.memberId}
              </p>
            </div>

            <div className="soft-white-card rounded-3xl p-4 space-y-3 lg:col-span-7">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-display text-base font-extrabold text-[#1f0647]">
                  Team Directory ({filteredTeam.length})
                </h2>
                <div className="flex items-center gap-2 rounded-xl bg-purple-50 border border-purple-200 px-3 py-1.5">
                  <Search className="h-3.5 w-3.5 text-purple-500" />
                  <input
                    type="text"
                    placeholder="Search member..."
                    value={teamQuery}
                    onChange={(e) => setTeamQuery(e.target.value)}
                    className="bg-transparent text-xs font-bold text-[#1f0647] outline-none w-32"
                  />
                </div>
              </div>
              <ul className="space-y-2 max-h-80 overflow-y-auto">
                {filteredTeam.map((m) => (
                  <li
                    key={m.id}
                    className="flex items-center justify-between rounded-xl bg-purple-50/70 px-3 py-2 border border-purple-100 text-xs"
                  >
                    <div>
                      <p className="font-extrabold text-[#1f0647]">
                        {m.name} · Level {m.level}
                      </p>
                      <p className="text-[10px] text-purple-700">
                        {m.phoneMasked} · {m.joinedDate}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-display font-black text-emerald-700 tabular-nums">
                        +{formatINR(m.commission)}
                      </p>
                      <p className="text-[10px] font-bold text-purple-600">{m.status}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}

        {/* TAB 5: SPIN & TASKS */}
        {tab === 'rewards' && (
          <div className="space-y-4 lg:grid lg:grid-cols-12 lg:gap-5 lg:space-y-0">
            <div className="soft-white-card rounded-3xl p-4 space-y-3 lg:col-span-6">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-base font-extrabold text-[#1f0647]">
                  Spin Wheel Prizes
                </h2>
                <button
                  type="button"
                  onClick={() => {
                    const normalized = sliceDrafts.map((s) => ({
                      ...s,
                      label: `₹${s.amount}`,
                    }));
                    onAdminUpdateSpinSlices(normalized);
                    onNotify('Spin wheel prizes saved!');
                  }}
                  className="purple-btn-glossy rounded-full px-4 py-1.5 text-xs font-extrabold text-white cursor-pointer"
                >
                  Save Wheel
                </button>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {sliceDrafts.map((slice, idx) => (
                  <div
                    key={slice.id}
                    className="rounded-xl bg-purple-50 border border-purple-200 p-2.5 space-y-1.5"
                  >
                    <p className="text-[10px] font-bold uppercase text-purple-700">
                      Slice {idx + 1}
                    </p>
                    <div className="flex items-center gap-1.5">
                      <input
                        type="number"
                        min={1}
                        value={slice.amount}
                        onChange={(e) => {
                          const val = Math.max(1, Number(e.target.value) || 1);
                          setSliceDrafts((prev) =>
                            prev.map((s, i) => (i === idx ? { ...s, amount: val, label: `₹${val}` } : s)),
                          );
                        }}
                        className="w-full rounded-lg bg-white border border-purple-200 px-2 py-1 text-xs font-bold tabular-nums"
                        placeholder="₹"
                      />
                      <input
                        type="number"
                        min={1}
                        value={slice.weight}
                        onChange={(e) => {
                          const w = Math.max(1, Number(e.target.value) || 1);
                          setSliceDrafts((prev) =>
                            prev.map((s, i) => (i === idx ? { ...s, weight: w } : s)),
                          );
                        }}
                        className="w-16 rounded-lg bg-white border border-purple-200 px-2 py-1 text-xs font-bold tabular-nums"
                        title="Probability weight"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="soft-white-card rounded-3xl p-4 space-y-3 lg:col-span-6">
              <h2 className="font-display text-base font-extrabold text-[#1f0647]">
                Daily Tasks Control ({state.tasks.length})
              </h2>
              <form onSubmit={handleCreateTask} className="space-y-2">
                <input
                  type="text"
                  placeholder="Task title"
                  value={newTaskTitle}
                  onChange={(e) => setNewTaskTitle(e.target.value)}
                  className="w-full rounded-xl bg-purple-50 border border-purple-200 px-3 py-2 text-xs font-bold outline-none"
                />
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Description"
                    value={newTaskDesc}
                    onChange={(e) => setNewTaskDesc(e.target.value)}
                    className="flex-1 rounded-xl bg-purple-50 border border-purple-200 px-3 py-2 text-xs font-bold outline-none"
                  />
                  <input
                    type="number"
                    min={1}
                    placeholder="₹"
                    value={newTaskReward}
                    onChange={(e) => setNewTaskReward(e.target.value)}
                    className="w-20 rounded-xl bg-purple-50 border border-purple-200 px-2 py-2 text-xs font-bold tabular-nums outline-none"
                  />
                  <button
                    type="submit"
                    className="gold-btn-glossy rounded-xl px-3 py-2 text-xs font-extrabold text-[#2b0c59] cursor-pointer shrink-0"
                  >
                    Add
                  </button>
                </div>
              </form>
              <ul className="space-y-2 max-h-60 overflow-y-auto">
                {state.tasks.map((task) => (
                  <li
                    key={task.id}
                    className="flex items-center justify-between gap-2 rounded-xl bg-purple-50/70 px-3 py-2 border border-purple-100 text-xs"
                  >
                    <div className="min-w-0">
                      <p className="font-bold text-[#1f0647] truncate">{task.title}</p>
                      <p className="text-[10px] text-purple-700 tabular-nums">
                        +{formatINR(task.reward)} · {task.completed ? 'Done' : 'Pending'}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onAdminDeleteTask(task.id)}
                      aria-label="Delete task"
                      className="rounded-lg bg-rose-100 p-1.5 text-rose-600 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}

        {/* TAB 6: APP CONFIG & BROADCAST */}
        {tab === 'config' && (
          <div className="space-y-4 lg:grid lg:grid-cols-12 lg:gap-5 lg:space-y-0">
            <form
              onSubmit={handleSaveConfig}
              className="soft-white-card rounded-3xl p-4 space-y-3 lg:col-span-6"
            >
              <h2 className="font-display text-base font-extrabold text-[#1f0647]">
                Payment &amp; App Configuration
              </h2>
              <div>
                <label className="text-xs font-bold text-purple-800">Merchant UPI ID (for Recharge)</label>
                <input
                  type="text"
                  value={upiDraft}
                  onChange={(e) => setUpiDraft(e.target.value)}
                  placeholder="e.g. yourname@ybl"
                  className="mt-1 w-full rounded-xl bg-purple-50 border border-purple-200 px-3 py-2.5 text-sm font-bold text-[#1f0647] outline-none"
                />
              </div>

              {/* Live Auto-Generated UPI QR Code (updates as you type UPI ID) */}
              <div className="rounded-2xl bg-gradient-to-br from-purple-50 via-white to-amber-50/60 border border-purple-200 p-3.5">
                <div className="flex items-center justify-between gap-2 mb-2.5">
                  <div className="flex items-center gap-1.5">
                    <QrCode className="h-4 w-4 text-[#5b0ee3]" />
                    <span className="text-xs font-extrabold text-[#1f0647]">
                      Auto-Generated UPI QR Code
                    </span>
                  </div>
                  <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-extrabold text-emerald-700">
                    {upiDraft.trim().includes('@') ? 'Live' : 'Waiting'}
                  </span>
                </div>
                <div className="flex items-center gap-3.5">
                  <div className="shrink-0 rounded-2xl bg-white p-1.5 border border-purple-200 shadow-sm">
                    <UpiQrCode
                      upiId={upiDraft}
                      payeeName={merchantDraft || 'PT Money'}
                      sizeClass="h-28 w-28"
                      alt="Auto-generated Merchant UPI QR"
                    />
                  </div>
                  <div className="flex-1 min-w-0 space-y-1.5">
                    <p className="text-xs font-extrabold text-[#1f0647] truncate">
                      {upiDraft.trim() || 'No UPI ID entered'}
                    </p>
                    <p className="text-[11px] font-semibold text-purple-900/75 leading-snug">
                      UPI ID dalte hi yeh scannable QR code turant generate ho jata hai aur Recharge page par exact amount ke saath automatically dikhega.
                    </p>
                    <p className="text-[10px] font-bold text-[#5b0ee3]">
                      Changes live hone ke liye neeche &ldquo;Save Configuration&rdquo; dabayein.
                    </p>
                  </div>
                </div>
              </div>

              {/* Upload / Update Recharge UPI QR Code */}
              <div className="rounded-2xl bg-purple-50/85 border border-purple-200 p-3.5 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <QrCode className="h-4 w-4 text-[#5b0ee3]" />
                    <span className="text-xs font-extrabold text-[#1f0647]">
                      UPI QR Code (for Recharge)
                    </span>
                  </div>
                  {state.adminConfig.merchantQrDataUrl && (
                    <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-extrabold text-emerald-700">
                      Live
                    </span>
                  )}
                </div>

                <input
                  ref={qrInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleQrFileChange}
                  className="hidden"
                />

                {state.adminConfig.merchantQrDataUrl ? (
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() =>
                        setPreviewShot({
                          url: state.adminConfig.merchantQrDataUrl || '',
                          title: `Recharge UPI QR · ${state.adminConfig.merchantUpiId}`,
                        })
                      }
                      className="shrink-0 rounded-xl bg-white p-1.5 border border-purple-200 cursor-pointer hover:border-purple-400"
                    >
                      <img
                        src={state.adminConfig.merchantQrDataUrl}
                        alt="Merchant UPI QR Code"
                        className="h-20 w-20 object-contain rounded-lg"
                      />
                    </button>
                    <div className="flex-1 min-w-0 space-y-2">
                      <p className="text-[11px] font-semibold text-purple-900/80 leading-snug">
                        Users ko Recharge page par yeh QR code Scan &amp; Pay ke liye dikhega.
                      </p>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          disabled={uploadingQr}
                          onClick={() => qrInputRef.current?.click()}
                          className="inline-flex items-center gap-1 rounded-xl bg-white border border-purple-300 px-3 py-1.5 text-[11px] font-extrabold text-[#5b0ee3] hover:bg-purple-100 cursor-pointer disabled:opacity-60"
                        >
                          <ImagePlus className="h-3.5 w-3.5" />
                          <span>{uploadingQr ? 'Uploading...' : 'Change QR'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            onAdminUpdateConfig({ merchantQrDataUrl: '' });
                            onNotify('UPI QR code removed.');
                          }}
                          className="inline-flex items-center gap-1 rounded-xl bg-rose-50 border border-rose-200 px-2.5 py-1.5 text-[11px] font-extrabold text-rose-600 hover:bg-rose-100 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          <span>Remove</span>
                        </button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <button
                    type="button"
                    disabled={uploadingQr}
                    onClick={() => qrInputRef.current?.click()}
                    className="flex w-full items-center justify-center gap-2 rounded-xl border-2 border-dashed border-purple-300 bg-white py-3.5 text-xs font-extrabold text-[#5b0ee3] hover:bg-purple-100/60 transition cursor-pointer disabled:opacity-60"
                  >
                    <ImagePlus className="h-4 w-4" />
                    <span>
                      {uploadingQr ? 'Uploading QR...' : 'Upload UPI QR Code Image'}
                    </span>
                  </button>
                )}
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="text-xs font-bold text-purple-800">Merchant Name</label>
                  <input
                    type="text"
                    value={merchantDraft}
                    onChange={(e) => setMerchantDraft(e.target.value)}
                    className="mt-1 w-full rounded-xl bg-purple-50 border border-purple-200 px-3 py-2.5 text-sm font-bold text-[#1f0647] outline-none"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-purple-800">Invite Bonus (₹)</label>
                  <input
                    type="number"
                    min={0}
                    value={refBonusDraft}
                    onChange={(e) => setRefBonusDraft(e.target.value)}
                    className="mt-1 w-full rounded-xl bg-purple-50 border border-purple-200 px-3 py-2.5 text-sm font-bold text-[#1f0647] tabular-nums outline-none"
                  />
                </div>
              </div>
              <div>
                <label className="text-xs font-bold text-purple-800">Telegram Channel URL</label>
                <input
                  type="text"
                  value={telegramDraft}
                  onChange={(e) => setTelegramDraft(e.target.value)}
                  className="mt-1 w-full rounded-xl bg-purple-50 border border-purple-200 px-3 py-2.5 text-sm font-bold text-[#1f0647] outline-none"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-purple-800">Home Notice Banner (optional)</label>
                <input
                  type="text"
                  placeholder="e.g. Weekend Spin Bonus Live!"
                  value={noticeDraft}
                  onChange={(e) => setNoticeDraft(e.target.value)}
                  className="mt-1 w-full rounded-xl bg-purple-50 border border-purple-200 px-3 py-2.5 text-sm font-bold text-[#1f0647] outline-none"
                />
              </div>
              <button
                type="submit"
                className="purple-btn-glossy flex w-full items-center justify-center gap-2 rounded-full py-3 text-sm font-extrabold text-white cursor-pointer"
              >
                <Save className="h-4 w-4" />
                <span>Save App Config</span>
              </button>
            </form>

            <div className="space-y-4 lg:col-span-6">
              <form
                onSubmit={handleBroadcast}
                className="soft-white-card rounded-3xl p-4 space-y-3"
              >
                <div className="flex items-center gap-2">
                  <Send className="h-5 w-5 text-[#5b0ee3]" />
                  <h2 className="font-display text-base font-extrabold text-[#1f0647]">
                    Broadcast Notification
                  </h2>
                </div>
                <input
                  type="text"
                  placeholder="Notification title"
                  value={bcastTitle}
                  onChange={(e) => setBcastTitle(e.target.value)}
                  className="w-full rounded-xl bg-purple-50 border border-purple-200 px-3 py-2.5 text-sm font-bold outline-none"
                />
                <textarea
                  rows={2}
                  placeholder="Message shown in user notification bell..."
                  value={bcastBody}
                  onChange={(e) => setBcastBody(e.target.value)}
                  className="w-full rounded-xl bg-purple-50 border border-purple-200 px-3 py-2 text-sm font-semibold outline-none resize-none"
                />
                <div className="flex items-center gap-2">
                  <select
                    value={bcastCat}
                    onChange={(e) => setBcastCat(e.target.value as typeof bcastCat)}
                    className="rounded-xl bg-purple-50 border border-purple-200 px-3 py-2 text-xs font-bold outline-none"
                  >
                    <option value="system">System</option>
                    <option value="rewards">Rewards</option>
                    <option value="transactions">Transactions</option>
                  </select>
                  <button
                    type="submit"
                    className="gold-btn-glossy flex-1 rounded-full py-2.5 text-xs font-extrabold text-[#2b0c59] cursor-pointer"
                  >
                    Send Notification
                  </button>
                </div>
              </form>

              <div className="lavender-info-card rounded-3xl p-4 space-y-2.5">
                <h3 className="font-display text-sm font-extrabold text-[#1f0647]">
                  Danger Zone
                </h3>
                <button
                  type="button"
                  onClick={onAdminResetAppData}
                  className="flex w-full items-center justify-center gap-2 rounded-full bg-white border border-rose-300 py-2.5 text-xs font-extrabold text-rose-600 hover:bg-rose-50 cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Reset All Demo Data</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Send Withdrawal Payout Modal */}
      {payoutTx && (() => {
        const upiId = payoutTx.payoutUpiId || state.profile.upiId || '';
        const bank = payoutTx.payoutBankDetails || state.profile.bankDetails;
        const hasBank = Boolean(bank && bank.accountNumber);
        const isBankMethod = payoutTx.method === 'Bank Transfer';
        const payeeName = (isBankMethod && bank?.holderName) || state.profile.name;
        const allBankSummary = bank
          ? `Name: ${bank.holderName}\nBank: ${bank.bankName}\nA/C: ${bank.accountNumber}\nIFSC: ${bank.ifsc}\nAmount: ${formatINR(payoutTx.amount)}`
          : '';

        return (
          <div
            className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#18033b]/70 backdrop-blur-sm p-0 sm:p-4"
            onClick={() => setPayoutTx(null)}
          >
            <div
              className="animate-sheet-up w-full max-w-md max-h-[90vh] overflow-y-auto rounded-t-3xl sm:rounded-3xl bg-white p-5 shadow-2xl border border-purple-200 space-y-4"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-10 w-10 items-center justify-center rounded-2xl purple-card-glossy text-amber-300">
                    <Send className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="font-display text-lg font-extrabold text-[#1f0647]">
                      Send Withdrawal Payout
                    </h3>
                    <p className="text-xs text-purple-700">
                      {payoutTx.method || 'Payout'} · {payeeName}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setPayoutTx(null)}
                  aria-label="Close payout modal"
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-purple-100 text-purple-900 cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Amount Banner */}
              <div className="purple-card-glossy rounded-2xl p-4 text-center text-white">
                <p className="text-xs font-semibold text-purple-100">Amount to Send to User</p>
                <p className="font-display text-3xl font-black text-[#ffe135] tabular-nums mt-0.5">
                  {formatINR(payoutTx.amount)}
                </p>
                <p className="text-[11px] text-purple-200 mt-1 truncate">
                  {payoutTx.subtitle}
                </p>
              </div>

              {/* Bank Transfer Details (if bank withdrawal or details available) */}
              {hasBank && (
                <div className="rounded-2xl bg-purple-50 border border-purple-200 p-3.5 space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1.5 text-xs font-extrabold text-[#2b0c59]">
                      <Landmark className="h-4 w-4 text-[#5b0ee3]" />
                      <span>User Bank Account Details</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => copyText(allBankSummary, 'All bank details copied!')}
                      className="inline-flex items-center gap-1 rounded-lg bg-white border border-purple-200 px-2.5 py-1 text-[11px] font-extrabold text-[#5b0ee3] cursor-pointer"
                    >
                      <Copy className="h-3 w-3" />
                      <span>Copy All</span>
                    </button>
                  </div>
                  <div className="space-y-1.5 text-xs">
                    {[
                      { label: 'Holder', value: bank.holderName },
                      { label: 'Bank', value: bank.bankName },
                      { label: 'A/C No.', value: bank.accountNumber },
                      { label: 'IFSC', value: bank.ifsc },
                    ].map((row) => (
                      <div
                        key={row.label}
                        className="flex items-center justify-between gap-2 rounded-xl bg-white px-3 py-1.5 border border-purple-100"
                      >
                        <span className="font-semibold text-purple-700">{row.label}</span>
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="font-extrabold text-[#1f0647] truncate">{row.value}</span>
                          <button
                            type="button"
                            onClick={() => copyText(row.value, `${row.label} copied!`)}
                            aria-label={`Copy ${row.label}`}
                            className="text-[#5b0ee3] hover:text-[#3b079c] shrink-0 cursor-pointer"
                          >
                            <Copy className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Direct UPI App Pay Launcher */}
              {upiId ? (
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between rounded-2xl bg-purple-50 border border-purple-200 px-3.5 py-2.5">
                    <div className="min-w-0">
                      <p className="text-[10px] font-bold uppercase text-purple-700">User UPI ID</p>
                      <p className="text-xs font-extrabold text-[#1f0647] truncate">{upiId}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => copyText(upiId, 'User UPI ID copied!')}
                      className="inline-flex items-center gap-1 rounded-xl bg-white border border-purple-200 px-2.5 py-1.5 text-[11px] font-extrabold text-[#5b0ee3] shrink-0 cursor-pointer"
                    >
                      <Copy className="h-3 w-3" />
                      <span>Copy</span>
                    </button>
                  </div>

                  {/* Auto-Generated Payout QR Code for Scan & Pay */}
                  <div className="flex items-center gap-3 rounded-2xl bg-purple-50/80 border border-purple-200 p-3">
                    <div className="shrink-0 rounded-xl bg-white p-1.5 border border-purple-200 shadow-sm">
                      <UpiQrCode
                        upiId={upiId}
                        payeeName={payeeName}
                        amount={payoutTx.amount}
                        note={`PT Money Withdrawal ${payoutTx.id}`}
                        sizeClass="h-28 w-28"
                        alt="User payout UPI QR"
                      />
                    </div>
                    <div className="flex-1 min-w-0 space-y-1">
                      <p className="text-xs font-extrabold text-[#1f0647]">
                        Scan to Pay {formatINR(payoutTx.amount)}
                      </p>
                      <p className="text-[11px] font-semibold text-purple-900/75 leading-snug">
                        User ki UPI ID se exact amount wala QR auto-generate ho gaya hai. Doosre phone se scan karke seedha pay kar sakte hain.
                      </p>
                    </div>
                  </div>

                  <p className="flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-purple-800">
                    <Smartphone className="h-3.5 w-3.5 text-[#5b0ee3]" />
                    <span>Pay Direct from Your Phone App</span>
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    <a
                      href={buildPayoutUpiUrl('upi', upiId, payeeName, payoutTx.amount, `PT Money Withdrawal ${payoutTx.id}`)}
                      className="soft-white-card flex items-center justify-between rounded-2xl px-3.5 py-2.5 text-xs font-extrabold text-[#1f0647] hover:border-purple-400"
                    >
                      <span>Any UPI App</span>
                      <ExternalLink className="h-3.5 w-3.5 text-[#5b0ee3]" />
                    </a>
                    <a
                      href={buildPayoutUpiUrl('tez', upiId, payeeName, payoutTx.amount, `PT Money Withdrawal ${payoutTx.id}`)}
                      className="soft-white-card flex items-center justify-between rounded-2xl px-3.5 py-2.5 text-xs font-extrabold text-[#1f0647] hover:border-purple-400"
                    >
                      <span>Google Pay</span>
                      <ExternalLink className="h-3.5 w-3.5 text-[#2563eb]" />
                    </a>
                    <a
                      href={buildPayoutUpiUrl('phonepe', upiId, payeeName, payoutTx.amount, `PT Money Withdrawal ${payoutTx.id}`)}
                      className="soft-white-card flex items-center justify-between rounded-2xl px-3.5 py-2.5 text-xs font-extrabold text-[#1f0647] hover:border-purple-400"
                    >
                      <span>PhonePe</span>
                      <ExternalLink className="h-3.5 w-3.5 text-[#6d1cf5]" />
                    </a>
                    <a
                      href={buildPayoutUpiUrl('paytmmp', upiId, payeeName, payoutTx.amount, `PT Money Withdrawal ${payoutTx.id}`)}
                      className="soft-white-card flex items-center justify-between rounded-2xl px-3.5 py-2.5 text-xs font-extrabold text-[#1f0647] hover:border-purple-400"
                    >
                      <span>Paytm</span>
                      <ExternalLink className="h-3.5 w-3.5 text-[#00baf2]" />
                    </a>
                  </div>
                </div>
              ) : (
                !hasBank && (
                  <p className="rounded-xl bg-amber-50 border border-amber-200 px-3 py-2 text-xs font-semibold text-amber-800">
                    Is request mein UPI ID saved nahi hai. User se details confirm karke transfer karein, phir neeche confirm button dabayein.
                  </p>
                )
              )}

              {/* Optional UTR Input */}
              <div>
                <label
                  htmlFor="payout-utr"
                  className="block text-xs font-extrabold text-[#2b0c59] mb-1"
                >
                  UTR / Transaction Ref No. (Optional)
                </label>
                <input
                  id="payout-utr"
                  type="text"
                  placeholder="e.g. 432198765432"
                  value={utrDraft}
                  onChange={(e) => setUtrDraft(e.target.value)}
                  className="w-full rounded-xl bg-purple-50 border border-purple-200 px-3.5 py-2.5 text-sm font-bold text-[#1f0647] outline-none focus:border-[#6414ec]"
                />
              </div>

              {/* Action Buttons */}
              <div className="space-y-2 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    onAdminApproveWithdrawal(payoutTx.id, utrDraft);
                    setPayoutTx(null);
                    setUtrDraft('');
                  }}
                  className="gold-btn-glossy flex w-full items-center justify-center gap-2 rounded-full py-3.5 text-sm font-extrabold text-[#2b0c59] cursor-pointer"
                >
                  <CheckCircle2 className="h-4 w-4" />
                  <span>Confirm Paid &amp; Approve</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onAdminRejectWithdrawal(payoutTx.id);
                    setPayoutTx(null);
                    setUtrDraft('');
                  }}
                  className="flex w-full items-center justify-center gap-1.5 rounded-full bg-rose-50 border border-rose-200 py-2.5 text-xs font-extrabold text-rose-600 hover:bg-rose-100 cursor-pointer"
                >
                  <XCircle className="h-4 w-4" />
                  <span>Reject &amp; Refund to Wallet</span>
                </button>
              </div>
            </div>
          </div>
        );
      })()}

      {/* Full-size Recharge Screenshot Preview Modal */}
      {previewShot && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-[#18033b]/80 backdrop-blur-sm p-4"
          onClick={() => setPreviewShot(null)}
        >
          <div
            className="animate-sheet-up relative w-full max-w-md rounded-3xl bg-white p-4 shadow-2xl border border-purple-200 space-y-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-2">
              <p className="font-display text-sm font-extrabold text-[#1f0647] truncate">
                Payment Screenshot · {previewShot.title}
              </p>
              <button
                type="button"
                onClick={() => setPreviewShot(null)}
                aria-label="Close screenshot preview"
                className="flex h-8 w-8 items-center justify-center rounded-full bg-purple-100 text-purple-900 shrink-0 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <img
              src={previewShot.url}
              alt="Full size payment screenshot"
              className="w-full max-h-[70vh] object-contain rounded-2xl border border-purple-100 bg-purple-50"
            />
          </div>
        </div>
      )}
    </div>
  );
}
