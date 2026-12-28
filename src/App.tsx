import React, { useEffect, useRef, useState } from 'react';
import {
  AdminConfig,
  AppSettings,
  AppState,
  EarningPlan,
  RouteId,
  SpinSlice,
  TaskItem,
  VipTier,
} from './types';
import { formatINR, INITIAL_STATE, nowLabel } from './data/initialData';
import { isPlanClaimedToday } from './utils/planClaim';
import {
  BottomNav,
  DesktopSidebar,
  QuickActionSheet,
  SupportModal,
  Toast,
} from './components/Layout';
import { HomeScreen } from './components/screens/HomeScreen';
import { EarningPlanScreen } from './components/screens/EarningPlanScreen';
import { SpinWinScreen } from './components/screens/SpinWinScreen';
import { RechargeScreen } from './components/screens/RechargeScreen';
import { WithdrawalScreen } from './components/screens/WithdrawalScreen';
import { TeamScreen } from './components/screens/TeamScreen';
import { ActivePlanScreen } from './components/screens/ActivePlanScreen';
import { InviteFriendsScreen } from './components/screens/InviteFriendsScreen';
import { TasksScreen } from './components/screens/TasksScreen';
import { TelegramScreen } from './components/screens/TelegramScreen';
import { BlogScreen } from './components/screens/BlogScreen';
import { AccountScreen } from './components/screens/AccountScreen';
import { VipUpgradeScreen } from './components/screens/VipUpgradeScreen';
import { NotificationsScreen } from './components/screens/NotificationsScreen';
import { SettingsScreen } from './components/screens/SettingsScreen';
import { AdminPanelScreen } from './components/screens/AdminPanelScreen';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { AuthScreen } from './components/screens/AuthScreen';
import {
  auth,
  loadOrCreateUserCloudProfile,
  signOutUser,
  testConnection,
  updateUserCloudWallet,
} from './lib/firebase';
import { playCoinTap, playWinChime } from './utils/sound';

const STORAGE_KEY = 'earnvault_app_state_v1';

function loadState(): AppState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_STATE;
    const parsed = JSON.parse(raw) as Partial<AppState>;
    return {
      ...INITIAL_STATE,
      ...parsed,
      profile: {
        ...INITIAL_STATE.profile,
        ...(parsed.profile || {}),
        bankDetails: {
          ...INITIAL_STATE.profile.bankDetails,
          ...(parsed.profile?.bankDetails || {}),
        },
      },
      settings: {
        ...INITIAL_STATE.settings,
        ...(parsed.settings || {}),
      },
      plans:
        Array.isArray(parsed.plans) && parsed.plans.length > 0
          ? parsed.plans
          : INITIAL_STATE.plans,
      spinSlices:
        Array.isArray(parsed.spinSlices) && parsed.spinSlices.length > 0
          ? parsed.spinSlices
          : INITIAL_STATE.spinSlices,
      adminConfig: {
        ...INITIAL_STATE.adminConfig,
        ...(parsed.adminConfig || {}),
      },
    };
  } catch {
    return INITIAL_STATE;
  }
}

function isStandaloneAdminUrl(): boolean {
  if (typeof window === 'undefined') return false;
  const path = window.location.pathname.replace(/\/+$/, '').toLowerCase();
  const hash = window.location.hash.replace(/^#\/?/, '').toLowerCase();
  const params = new URLSearchParams(window.location.search);
  return (
    path === '/admin' ||
    path.endsWith('/admin') ||
    hash === 'admin' ||
    params.get('panel') === 'admin'
  );
}

export default function App() {
  const [state, setState] = useState<AppState>(() => loadState());
  const [authReady, setAuthReady] = useState(false);
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [route, setRoute] = useState<RouteId>('home');
  const [quickOpen, setQuickOpen] = useState(false);
  const [supportOpen, setSupportOpen] = useState(false);
  const [standaloneAdmin, setStandaloneAdmin] = useState<boolean>(() => isStandaloneAdminUrl());
  const [toast, setToast] = useState<string | null>(null);
  const toastTimer = useRef<number | null>(null);
  const hydratedUidRef = useRef<string | null>(null);
  const syncTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const onUrlChange = () => setStandaloneAdmin(isStandaloneAdminUrl());
    window.addEventListener('hashchange', onUrlChange);
    window.addEventListener('popstate', onUrlChange);
    return () => {
      window.removeEventListener('hashchange', onUrlChange);
      window.removeEventListener('popstate', onUrlChange);
    };
  }, []);

  const exitStandaloneAdmin = () => {
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      url.hash = '';
      url.searchParams.delete('panel');
      if (url.pathname.toLowerCase().endsWith('/admin')) {
        url.pathname = url.pathname.replace(/\/admin\/?$/i, '/') || '/';
      }
      window.history.replaceState({}, '', url.pathname + url.search);
    }
    setStandaloneAdmin(false);
    setRoute('home');
  };

  useEffect(() => {
    void testConnection();
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);
      if (user) {
        setState((prev) => ({
          ...prev,
          profile: {
            ...prev.profile,
            name: user.displayName || prev.profile.name,
            email: user.email || prev.profile.email,
            avatar: user.photoURL || prev.profile.avatar,
          },
        }));
        try {
          const cloud = await loadOrCreateUserCloudProfile(user, {
            vipLevel: state.profile.vipLevel,
            rechargeBalance: state.rechargeBalance,
            productIncome: state.productIncome,
            spinEarnings: state.spinEarnings,
            teamIncome: state.teamIncome,
            referralCode: state.profile.referralCode,
          });
          if (cloud) {
            hydratedUidRef.current = user.uid;
            setState((prev) => ({
              ...prev,
              profile: {
                ...prev.profile,
                name: cloud.displayName || prev.profile.name,
                email: cloud.email || prev.profile.email,
                avatar: cloud.photoURL || prev.profile.avatar,
                referralCode: cloud.referralCode || prev.profile.referralCode,
                vipLevel: cloud.vipLevel,
              },
              rechargeBalance: cloud.rechargeBalance,
              productIncome: cloud.productIncome,
              spinEarnings: cloud.spinEarnings,
              teamIncome: cloud.teamIncome,
            }));
          }
        } catch {
          // Structured error already logged by handleFirestoreError
        }
      } else {
        hydratedUidRef.current = null;
      }
      setAuthReady(true);
    });
    const readyFallback = window.setTimeout(() => {
      setAuthReady(true);
    }, 2500);
    return () => {
      window.clearTimeout(readyFallback);
      unsubscribe();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  // Debounced sync of wallet summary fields back to Firestore for the signed-in user
  useEffect(() => {
    if (!firebaseUser || hydratedUidRef.current !== firebaseUser.uid) return;
    if (syncTimerRef.current) window.clearTimeout(syncTimerRef.current);
    syncTimerRef.current = window.setTimeout(() => {
      void updateUserCloudWallet(firebaseUser, {
        displayName: state.profile.name,
        photoURL: firebaseUser.photoURL || undefined,
        vipLevel: state.profile.vipLevel,
        rechargeBalance: state.rechargeBalance,
        productIncome: state.productIncome,
        spinEarnings: state.spinEarnings,
        teamIncome: state.teamIncome,
      }).catch(() => {
        // Structured error already logged
      });
    }, 1200);
    return () => {
      if (syncTimerRef.current) window.clearTimeout(syncTimerRef.current);
    };
  }, [
    firebaseUser,
    state.profile.name,
    state.profile.vipLevel,
    state.rechargeBalance,
    state.productIncome,
    state.spinEarnings,
    state.teamIncome,
  ]);

  const showToast = (msg: string) => {
    setToast(msg);
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => {
      setToast(null);
    }, 2600);
  };

  const navigate = (next: RouteId) => {
    setRoute(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCopy = (text: string, label: string) => {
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
    playCoinTap(state.settings.soundEffects);
    showToast(label);
  };

  const handleShare = (url: string) => {
    const shareText = `Join me on PT Money and earn daily rewards! Use my referral link: ${url}`;
    if (navigator.share) {
      navigator
        .share({
          title: 'Join PT Money',
          text: shareText,
          url,
        })
        .catch(() => {
          handleCopy(url, 'Invite link copied to share!');
        });
    } else {
      handleCopy(url, 'Invite link copied to share!');
    }
  };

  const pushNotification = (
    prev: AppState,
    title: string,
    body: string,
    category: 'rewards' | 'transactions' | 'system',
  ) => [
    {
      id: `n-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      title,
      body,
      category,
      timestamp: 'Just now',
      read: false,
    },
    ...prev.notifications,
  ].slice(0, 25);

  const handleRecharge = (
    amount: number,
    methodName: string,
    utrNumber: string,
    screenshotDataUrl?: string,
  ) => {
    playWinChime(state.settings.soundEffects);
    setState((prev) => ({
      ...prev,
      transactions: [
        {
          id: `tx-${Date.now()}`,
          type: 'recharge',
          title: 'Wallet Recharge',
          subtitle: `Via ${methodName} · UTR: ${utrNumber}`,
          amount,
          direction: 'credit',
          status: 'Pending',
          method: methodName,
          timestamp: nowLabel(),
          utrNumber,
          screenshotDataUrl,
        },
        ...prev.transactions,
      ],
      notifications: pushNotification(
        prev,
        `Recharge Proof Submitted (${formatINR(amount)})`,
        `UTR ${utrNumber} received. Admin will verify & credit your wallet shortly.`,
        'transactions',
      ),
    }));
    showToast(`Payment proof submitted! UTR: ${utrNumber}`);
  };

  const handleWithdraw = ({
    amount,
    method,
    accountInfo,
    bankDetails,
    upiId,
  }: {
    amount: number;
    method: 'bank' | 'upi';
    accountInfo: string;
    bankDetails?: AppState['profile']['bankDetails'];
    upiId?: string;
  }): boolean => {
    const available = state.rechargeBalance + state.productIncome;
    if (amount > available) {
      showToast('Insufficient available balance.');
      return false;
    }

    playCoinTap(state.settings.soundEffects);
    setState((prev) => {
      // Deduct from productIncome first, then rechargeBalance
      const fromProduct = Math.min(prev.productIncome, amount);
      const fromRecharge = Number((amount - fromProduct).toFixed(2));
      return {
        ...prev,
        productIncome: Number((prev.productIncome - fromProduct).toFixed(2)),
        rechargeBalance: Number((prev.rechargeBalance - fromRecharge).toFixed(2)),
        totalWithdrawn: Number((prev.totalWithdrawn + amount).toFixed(2)),
        profile: {
          ...prev.profile,
          bankDetails: bankDetails ? bankDetails : prev.profile.bankDetails,
          upiId: upiId !== undefined ? upiId : prev.profile.upiId,
        },
        transactions: [
          {
            id: `tx-${Date.now()}`,
            type: 'withdrawal',
            title: method === 'bank' ? 'Bank Withdrawal' : 'UPI Withdrawal',
            subtitle: `To ${accountInfo}`,
            amount,
            direction: 'debit',
            status: 'Processing',
            method: method === 'bank' ? 'Bank Transfer' : 'UPI',
            timestamp: nowLabel(),
            payoutUpiId: method === 'upi' ? upiId : undefined,
            payoutBankDetails: method === 'bank' ? bankDetails : undefined,
          },
          ...prev.transactions,
        ],
        notifications: pushNotification(
          prev,
          `Withdrawal Requested (${formatINR(amount)})`,
          `Your request to ${accountInfo} is processing (24–48 hours).`,
          'transactions',
        ),
      };
    });
    showToast(`Withdrawal request for ${formatINR(amount)} submitted!`);
    return true;
  };

  const handlePurchasePlan = (plan: EarningPlan): boolean => {
    if (plan.status === 'expired') {
      showToast('This plan has expired.');
      return false;
    }
    if (state.rechargeBalance < plan.price) {
      showToast(`Need ${formatINR(plan.price - state.rechargeBalance)} more balance.`);
      return false;
    }

    playWinChime(state.settings.soundEffects);
    setState((prev) => ({
      ...prev,
      rechargeBalance: Number((prev.rechargeBalance - plan.price).toFixed(2)),
      ownedPlans: [
        {
          id: `own-${Date.now()}`,
          planId: plan.id,
          name: plan.name,
          image: plan.image,
          price: plan.price,
          dailyIncome: plan.dailyIncome,
          totalIncome: plan.totalIncome,
          cycleDays: plan.cycleDays,
          daysCompleted: 0,
          status: 'active',
          purchasedAt: nowLabel().split(',')[0],
          lastClaimedAt: null,
          lastClaimedIso: null,
        },
        ...prev.ownedPlans,
      ],
      transactions: [
        {
          id: `tx-${Date.now()}`,
          type: 'plan',
          title: `Activated ${plan.name}`,
          subtitle: `${plan.cycleDays}-day earning cycle`,
          amount: plan.price,
          direction: 'debit',
          status: 'Completed',
          method: 'Recharge Wallet',
          timestamp: nowLabel(),
        },
        ...prev.transactions,
      ],
      notifications: pushNotification(
        prev,
        `${plan.name} Activated!`,
        `Collect ${formatINR(plan.dailyIncome)} daily for the next ${plan.cycleDays} days.`,
        'rewards',
      ),
    }));
    showToast(`${plan.name} activated! Open My Plans to collect income.`);
    return true;
  };

  const handleCollectPlanIncome = (ownedPlanId: string) => {
    const plan = state.ownedPlans.find((p) => p.id === ownedPlanId);
    if (!plan || plan.status !== 'active') return;
    if (isPlanClaimedToday(plan)) {
      showToast('Aaj ka income collect ho chuka hai! Kal dobara collect karein.');
      return;
    }
    const claimTime = new Date();
    const claimIso = claimTime.toISOString();
    const claimLabel = nowLabel();
    playWinChime(state.settings.soundEffects);
    setState((prev) => {
      const current = prev.ownedPlans.find((p) => p.id === ownedPlanId);
      if (!current || current.status !== 'active' || isPlanClaimedToday(current, claimTime)) {
        return prev;
      }
      const nextDay = current.daysCompleted + 1;
      const updated = prev.ownedPlans.map((p) => {
        if (p.id !== ownedPlanId) return p;
        return {
          ...p,
          daysCompleted: nextDay,
          status: nextDay >= p.cycleDays ? ('expired' as const) : ('active' as const),
          lastClaimedAt: claimLabel,
          lastClaimedIso: claimIso,
        };
      });
      return {
        ...prev,
        ownedPlans: updated,
        productIncome: Number((prev.productIncome + current.dailyIncome).toFixed(2)),
        todayEarned: Number((prev.todayEarned + current.dailyIncome).toFixed(2)),
        transactions: [
          {
            id: `tx-${Date.now()}`,
            type: 'income',
            title: `${current.name} Daily Income`,
            subtitle: `Day ${nextDay} of ${current.cycleDays}`,
            amount: current.dailyIncome,
            direction: 'credit',
            status: 'Completed',
            method: 'Earning Plan',
            timestamp: claimLabel,
          },
          ...prev.transactions,
        ],
      };
    });
    showToast(`Collected ${formatINR(plan.dailyIncome)} into Product Income! Next collect tomorrow.`);
  };

  const handleRecordSpinWin = (slice: SpinSlice) => {
    setState((prev) => ({
      ...prev,
      spinsLeft: Math.max(0, prev.spinsLeft - 1),
      spinEarnings: Number((prev.spinEarnings + slice.amount).toFixed(2)),
      rechargeBalance: Number((prev.rechargeBalance + slice.amount).toFixed(2)),
      todayEarned: Number((prev.todayEarned + slice.amount).toFixed(2)),
      spinHistory: [
        {
          id: `spin-${Date.now()}`,
          amount: slice.amount,
          label: slice.label,
          timestamp: nowLabel(),
        },
        ...prev.spinHistory,
      ],
      transactions: [
        {
          id: `tx-${Date.now()}`,
          type: 'spin',
          title: 'Spin & Win Reward',
          subtitle: `Won ${slice.label} on Lucky Wheel`,
          amount: slice.amount,
          direction: 'credit',
          status: 'Completed',
          method: 'Spin Wheel',
          timestamp: nowLabel(),
        },
        ...prev.transactions,
      ],
      notifications: pushNotification(
        prev,
        `You Won ${formatINR(slice.amount)} on Spin & Win!`,
        'Prize added instantly to your Spin Earnings & Recharge Balance.',
        'rewards',
      ),
    }));
  };

  const handleBonusSpin = () => {
    playCoinTap(state.settings.soundEffects);
    setState((prev) => ({ ...prev, spinsLeft: prev.spinsLeft + 1 }));
    showToast('1 Daily Bonus Spin added!');
  };

  const handleCompleteTask = (taskId: string) => {
    const task = state.tasks.find((t) => t.id === taskId);
    if (!task || task.completed) return;
    playWinChime(state.settings.soundEffects);
    setState((prev) => {
      const doneAfter = prev.tasks.filter((t) => t.completed).length + 1;
      return {
        ...prev,
        tasks: prev.tasks.map((t) => (t.id === taskId ? { ...t, completed: true } : t)),
        rechargeBalance: Number((prev.rechargeBalance + task.reward).toFixed(2)),
        todayEarned: Number((prev.todayEarned + task.reward).toFixed(2)),
        streakDays: task.id === 't-checkin' ? prev.streakDays + 1 : prev.streakDays,
        transactions: [
          {
            id: `tx-${Date.now()}`,
            type: 'task',
            title: `Task Reward: ${task.title}`,
            subtitle: `${doneAfter}/${prev.tasks.length} tasks done today`,
            amount: task.reward,
            direction: 'credit',
            status: 'Completed',
            method: 'Daily Task',
            timestamp: nowLabel(),
          },
          ...prev.transactions,
        ],
      };
    });
    showToast(`Claimed +${formatINR(task.reward)} task reward!`);
  };

  const handleClaimInviteBonus = () => {
    const bonus = Math.max(1, Number(state.adminConfig.referralBonus) || 100);
    playWinChime(state.settings.soundEffects);
    setState((prev) => ({
      ...prev,
      inviteClaimedCount: prev.inviteClaimedCount + 1,
      teamIncome: Number((prev.teamIncome + bonus).toFixed(2)),
      rechargeBalance: Number((prev.rechargeBalance + bonus).toFixed(2)),
      transactions: [
        {
          id: `tx-${Date.now()}`,
          type: 'referral',
          title: 'Invite Friends Bonus',
          subtitle: 'Milestone referral reward claimed',
          amount: bonus,
          direction: 'credit',
          status: 'Completed',
          method: 'Referral',
          timestamp: nowLabel(),
        },
        ...prev.transactions,
      ],
      notifications: pushNotification(
        prev,
        `${formatINR(bonus)} Referral Bonus Credited!`,
        'Thanks for inviting active members to PT Money.',
        'rewards',
      ),
    }));
    showToast(`${formatINR(bonus)} referral bonus added to your wallet!`);
  };

  const handleUpgradeVip = (tier: VipTier): boolean => {
    if (state.rechargeBalance < tier.upgradeCost) {
      showToast('Please recharge to upgrade to this VIP tier.');
      return false;
    }
    playWinChime(state.settings.soundEffects);
    setState((prev) => ({
      ...prev,
      rechargeBalance: Number((prev.rechargeBalance - tier.upgradeCost).toFixed(2)),
      spinsLeft: prev.spinsLeft + tier.dailySpins,
      profile: {
        ...prev.profile,
        vipLevel: tier.level,
      },
      transactions: [
        {
          id: `tx-${Date.now()}`,
          type: 'vip',
          title: `Upgraded to ${tier.name}`,
          subtitle: `${tier.dailySpins} daily spins unlocked`,
          amount: tier.upgradeCost,
          direction: 'debit',
          status: 'Completed',
          method: 'Recharge Wallet',
          timestamp: nowLabel(),
        },
        ...prev.transactions,
      ],
      notifications: pushNotification(
        prev,
        `Welcome to ${tier.name}!`,
        `You unlocked ${tier.dailySpins} daily spins and ${tier.level1Rate} Level 1 commission.`,
        'rewards',
      ),
    }));
    showToast(`Upgraded to ${tier.name}!`);
    return true;
  };

  const handleJoinTelegram = () => {
    playCoinTap(state.settings.soundEffects);
    setState((prev) => ({
      ...prev,
      telegramJoined: true,
    }));
    showToast('Joined Official PT Money Telegram Channel!');
  };

  const handleMarkRead = (id: string) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
    }));
  };

  const handleMarkAllRead = () => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, read: true })),
    }));
    showToast('All notifications marked as read.');
  };

  const handleDeleteNotification = (id: string) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.filter((n) => n.id !== id),
    }));
    showToast('Notification deleted.');
  };

  const handleClearAllNotifications = () => {
    setState((prev) => ({
      ...prev,
      notifications: [],
    }));
    showToast('All notifications deleted.');
  };

  const handleUpdateProfile = (name: string, phone: string, email: string) => {
    playCoinTap(state.settings.soundEffects);
    setState((prev) => ({
      ...prev,
      profile: {
        ...prev.profile,
        name,
        phone,
        email,
      },
    }));
    showToast('Profile updated successfully!');
  };

  const handleSavePayoutDetails = (payload: {
    bankDetails?: AppState['profile']['bankDetails'];
    upiId?: string;
  }) => {
    playCoinTap(state.settings.soundEffects);
    setState((prev) => ({
      ...prev,
      profile: {
        ...prev.profile,
        bankDetails: payload.bankDetails ? payload.bankDetails : prev.profile.bankDetails,
        upiId: payload.upiId !== undefined ? payload.upiId : prev.profile.upiId,
      },
    }));
    showToast(payload.bankDetails ? 'Bank details saved!' : 'UPI details saved!');
  };

  const handleUpdateSettings = (patch: Partial<AppSettings>) => {
    setState((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        ...patch,
      },
    }));
  };

  const handleResetDemo = () => {
    window.localStorage.removeItem(STORAGE_KEY);
    setState((prev) => ({
      ...INITIAL_STATE,
      profile: {
        ...INITIAL_STATE.profile,
        name: firebaseUser?.displayName || INITIAL_STATE.profile.name,
        email: firebaseUser?.email || INITIAL_STATE.profile.email,
        avatar: firebaseUser?.photoURL || INITIAL_STATE.profile.avatar,
      },
    }));
    navigate('home');
    showToast('Wallet data restored to defaults.');
  };

  const handleGoogleSuccess = (user: User) => {
    playWinChime(state.settings.soundEffects);
    setFirebaseUser(user);
    setRoute('home');
    showToast(`Welcome, ${user.displayName || user.email || 'Member'}!`);
  };

  const handleLogout = async () => {
    try {
      await signOutUser();
      setFirebaseUser(null);
      hydratedUidRef.current = null;
      setRoute('home');
      showToast('Logged out successfully.');
    } catch {
      showToast('Unable to log out right now. Please try again.');
    }
  };

  const handleAdminAdjustBalance = (
    field: 'rechargeBalance' | 'productIncome' | 'spinEarnings' | 'teamIncome',
    delta: number,
    reason: string,
  ) => {
    if (!Number.isFinite(delta) || delta === 0) return;
    const isCredit = delta > 0;
    const absAmount = Math.abs(delta);
    const labelMap: Record<typeof field, string> = {
      rechargeBalance: 'Recharge Balance',
      productIncome: 'Product Income',
      spinEarnings: 'Spin Earnings',
      teamIncome: 'Team Income',
    };
    setState((prev) => ({
      ...prev,
      [field]: Math.max(0, Number((prev[field] + delta).toFixed(2))),
      transactions: [
        {
          id: `tx-adm-${Date.now()}`,
          type: isCredit ? 'income' : 'withdrawal',
          title: `Admin ${isCredit ? 'Credit' : 'Debit'} (${labelMap[field]})`,
          subtitle: reason || 'Manual admin adjustment',
          amount: absAmount,
          direction: isCredit ? 'credit' : 'debit',
          status: 'Completed',
          method: 'Admin Panel',
          timestamp: nowLabel(),
        },
        ...prev.transactions,
      ],
      notifications: pushNotification(
        prev,
        `Wallet ${isCredit ? 'Credited' : 'Debited'} by Admin`,
        `${isCredit ? '+' : '-'}${formatINR(absAmount)} in ${labelMap[field]} · ${reason || 'Admin update'}`,
        'transactions',
      ),
    }));
    showToast(`${isCredit ? 'Added' : 'Deducted'} ${formatINR(absAmount)} (${labelMap[field]})`);
  };

  const handleAdminApproveWithdrawal = (txId: string, utrNumber?: string) => {
    const target = state.transactions.find((t) => t.id === txId);
    if (!target) return;
    const cleanUtr = utrNumber?.trim() || undefined;
    const paidTimestamp = nowLabel();
    setState((prev) => ({
      ...prev,
      transactions: prev.transactions.map((t) =>
        t.id === txId
          ? {
              ...t,
              status: 'Completed',
              utrNumber: cleanUtr,
              paidAt: paidTimestamp,
            }
          : t,
      ),
      notifications: pushNotification(
        prev,
        `Withdrawal Paid (${formatINR(target.amount)})`,
        `Your payout (${target.subtitle}) has been sent & completed${cleanUtr ? ` · UTR: ${cleanUtr}` : ''}.`,
        'transactions',
      ),
    }));
    showToast(
      cleanUtr
        ? `Paid ${formatINR(target.amount)} · UTR ${cleanUtr}`
        : `Withdrawal of ${formatINR(target.amount)} marked Paid!`,
    );
  };

  const handleAdminRejectWithdrawal = (txId: string) => {
    const target = state.transactions.find((t) => t.id === txId);
    if (!target || target.status === 'Rejected') return;
    setState((prev) => ({
      ...prev,
      rechargeBalance: Number((prev.rechargeBalance + target.amount).toFixed(2)),
      totalWithdrawn: Math.max(0, Number((prev.totalWithdrawn - target.amount).toFixed(2))),
      transactions: [
        {
          id: `tx-ref-${Date.now()}`,
          type: 'recharge',
          title: 'Withdrawal Refund',
          subtitle: `Rejected payout refunded (${target.subtitle})`,
          amount: target.amount,
          direction: 'credit',
          status: 'Completed',
          method: 'Admin Refund',
          timestamp: nowLabel(),
        },
        ...prev.transactions.map((t) =>
          t.id === txId ? { ...t, status: 'Rejected' as const } : t,
        ),
      ],
      notifications: pushNotification(
        prev,
        `Withdrawal Rejected & Refunded`,
        `${formatINR(target.amount)} has been refunded to your Recharge Balance.`,
        'transactions',
      ),
    }));
    showToast(`Rejected & refunded ${formatINR(target.amount)} to Recharge Balance.`);
  };

  const handleAdminAddPlan = (plan: EarningPlan) => {
    setState((prev) => ({
      ...prev,
      plans: [plan, ...prev.plans],
    }));
    showToast(`Added plan "${plan.name}".`);
  };

  const handleAdminUpdatePlan = (plan: EarningPlan) => {
    setState((prev) => ({
      ...prev,
      plans: prev.plans.map((p) => (p.id === plan.id ? plan : p)),
    }));
    showToast(`Updated plan "${plan.name}".`);
  };

  const handleAdminDeletePlan = (planId: string) => {
    setState((prev) => ({
      ...prev,
      plans: prev.plans.filter((p) => p.id !== planId),
    }));
    showToast('Plan removed from catalog.');
  };

  const handleAdminUpdateUser = (patch: {
    name?: string;
    vipLevel?: number;
    spinsLeft?: number;
    streakDays?: number;
    rechargeBalance?: number;
    productIncome?: number;
    spinEarnings?: number;
    teamIncome?: number;
  }) => {
    setState((prev) => ({
      ...prev,
      profile: {
        ...prev.profile,
        name: patch.name !== undefined ? patch.name : prev.profile.name,
        vipLevel: patch.vipLevel !== undefined ? patch.vipLevel : prev.profile.vipLevel,
      },
      spinsLeft: patch.spinsLeft !== undefined ? Math.max(0, patch.spinsLeft) : prev.spinsLeft,
      streakDays: patch.streakDays !== undefined ? Math.max(0, patch.streakDays) : prev.streakDays,
      rechargeBalance:
        patch.rechargeBalance !== undefined
          ? Math.max(0, patch.rechargeBalance)
          : prev.rechargeBalance,
      productIncome:
        patch.productIncome !== undefined ? Math.max(0, patch.productIncome) : prev.productIncome,
      spinEarnings:
        patch.spinEarnings !== undefined ? Math.max(0, patch.spinEarnings) : prev.spinEarnings,
      teamIncome:
        patch.teamIncome !== undefined ? Math.max(0, patch.teamIncome) : prev.teamIncome,
    }));
    showToast('User profile & limits updated.');
  };

  const handleAdminUpdateSpinSlices = (slices: SpinSlice[]) => {
    setState((prev) => ({
      ...prev,
      spinSlices: slices,
    }));
    showToast('Spin wheel prizes & odds saved!');
  };

  const handleAdminAddTask = (task: TaskItem) => {
    setState((prev) => ({
      ...prev,
      tasks: [...prev.tasks, task],
    }));
    showToast(`Added daily task "${task.title}".`);
  };

  const handleAdminDeleteTask = (taskId: string) => {
    setState((prev) => ({
      ...prev,
      tasks: prev.tasks.filter((t) => t.id !== taskId),
    }));
    showToast('Daily task deleted.');
  };

  const handleAdminResetTasks = () => {
    setState((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) => ({ ...t, completed: false })),
    }));
    showToast('All daily tasks reset for user.');
  };

  const handleAdminResetSpins = (count: number) => {
    setState((prev) => ({
      ...prev,
      spinsLeft: Math.max(0, count),
    }));
    showToast(`Spins left set to ${Math.max(0, count)}.`);
  };

  const handleAdminBroadcastNotification = (
    title: string,
    body: string,
    category: 'rewards' | 'transactions' | 'system',
  ) => {
    setState((prev) => ({
      ...prev,
      notifications: pushNotification(prev, title, body, category),
    }));
    showToast('Notification broadcasted to user inbox!');
  };

  const handleAdminUpdateConfig = (patch: Partial<AdminConfig>) => {
    setState((prev) => ({
      ...prev,
      adminConfig: {
        ...prev.adminConfig,
        ...patch,
      },
    }));
    showToast('App configuration saved!');
  };

  const handleAdminApproveRecharge = (txId: string) => {
    const target = state.transactions.find((t) => t.id === txId);
    if (!target || target.status === 'Completed') return;
    setState((prev) => ({
      ...prev,
      rechargeBalance: Number((prev.rechargeBalance + target.amount).toFixed(2)),
      transactions: prev.transactions.map((t) =>
        t.id === txId ? { ...t, status: 'Completed' as const, paidAt: nowLabel() } : t,
      ),
      notifications: pushNotification(
        prev,
        `Recharge Approved (+${formatINR(target.amount)})`,
        `Your payment${target.utrNumber ? ` (UTR: ${target.utrNumber})` : ''} has been verified & added to Recharge Balance.`,
        'transactions',
      ),
    }));
    showToast(`Approved & credited ${formatINR(target.amount)}!`);
  };

  const handleAdminRejectRecharge = (txId: string) => {
    const target = state.transactions.find((t) => t.id === txId);
    if (!target || target.status === 'Rejected') return;
    setState((prev) => ({
      ...prev,
      transactions: prev.transactions.map((t) =>
        t.id === txId ? { ...t, status: 'Rejected' as const } : t,
      ),
      notifications: pushNotification(
        prev,
        `Recharge Rejected (${formatINR(target.amount)})`,
        `Payment proof${target.utrNumber ? ` (UTR: ${target.utrNumber})` : ''} could not be verified. Contact support if paid.`,
        'transactions',
      ),
    }));
    showToast(`Recharge request of ${formatINR(target.amount)} rejected.`);
  };

  const unreadCount = state.notifications.filter((n) => !n.read).length;

  if (standaloneAdmin) {
    return (
      <div className="min-h-screen w-full bg-[#f3ebff] lg:px-6 lg:py-4">
        <div className="mx-auto w-full max-w-5xl lg:rounded-3xl lg:bg-[#f6f0ff] lg:border lg:border-purple-200/80 lg:shadow-[0_14px_40px_-14px_rgba(74,6,194,0.22)] overflow-x-clip">
          <AdminPanelScreen
            state={state}
            onNavigate={exitStandaloneAdmin}
            onSupport={() => setSupportOpen(true)}
            onNotify={showToast}
            onAdminAdjustBalance={handleAdminAdjustBalance}
            onAdminApproveWithdrawal={handleAdminApproveWithdrawal}
            onAdminRejectWithdrawal={handleAdminRejectWithdrawal}
            onAdminApproveRecharge={handleAdminApproveRecharge}
            onAdminRejectRecharge={handleAdminRejectRecharge}
            onAdminAddPlan={handleAdminAddPlan}
            onAdminUpdatePlan={handleAdminUpdatePlan}
            onAdminDeletePlan={handleAdminDeletePlan}
            onAdminUpdateUser={handleAdminUpdateUser}
            onAdminUpdateSpinSlices={handleAdminUpdateSpinSlices}
            onAdminAddTask={handleAdminAddTask}
            onAdminDeleteTask={handleAdminDeleteTask}
            onAdminResetTasks={handleAdminResetTasks}
            onAdminResetSpins={handleAdminResetSpins}
            onAdminBroadcastNotification={handleAdminBroadcastNotification}
            onAdminUpdateConfig={handleAdminUpdateConfig}
            onAdminResetAppData={handleResetDemo}
          />
        </div>
        <SupportModal
          open={supportOpen}
          onClose={() => setSupportOpen(false)}
          onNavigateTelegram={exitStandaloneAdmin}
        />
        <Toast message={toast} />
      </div>
    );
  }

  if (!authReady) {
    return (
      <div className="min-h-screen w-full purple-hero-bg flex flex-col items-center justify-center text-white gap-3">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl gold-btn-glossy text-[#2b0c59] font-display text-2xl font-black animate-pulse">
          PT
        </div>
        <p className="font-display text-base font-bold text-purple-100">Loading PT Money...</p>
      </div>
    );
  }

  if (!firebaseUser) {
    return (
      <>
        <AuthScreen onSuccess={handleGoogleSuccess} />
        <Toast message={toast} />
      </>
    );
  }

  const renderScreen = () => {
    switch (route) {
      case 'home':
        return <HomeScreen state={state} unreadCount={unreadCount} onNavigate={navigate} />;
      case 'plans':
        return (
          <EarningPlanScreen
            state={state}
            onNavigate={navigate}
            onSupport={() => setSupportOpen(true)}
            onPurchasePlan={handlePurchasePlan}
            onCollectPlanIncome={handleCollectPlanIncome}
          />
        );
      case 'spin':
        return (
          <SpinWinScreen
            state={state}
            onNavigate={navigate}
            onSupport={() => setSupportOpen(true)}
            onRecordSpinWin={handleRecordSpinWin}
            onWatchAdBonusSpin={handleBonusSpin}
          />
        );
      case 'recharge':
        return (
          <RechargeScreen
            state={state}
            onNavigate={navigate}
            onSupport={() => setSupportOpen(true)}
            onRecharge={handleRecharge}
          />
        );
      case 'withdrawal':
        return (
          <WithdrawalScreen
            state={state}
            onNavigate={navigate}
            onSupport={() => setSupportOpen(true)}
            onWithdraw={handleWithdraw}
            onSavePayoutDetails={handleSavePayoutDetails}
          />
        );
      case 'team':
        return (
          <TeamScreen
            state={state}
            onNavigate={navigate}
            onSupport={() => setSupportOpen(true)}
            onCopy={handleCopy}
            onShare={handleShare}
          />
        );
      case 'active-plans':
        return (
          <ActivePlanScreen
            state={state}
            onNavigate={navigate}
            onSupport={() => setSupportOpen(true)}
            onCollectPlanIncome={handleCollectPlanIncome}
          />
        );
      case 'invite':
        return (
          <InviteFriendsScreen
            state={state}
            onNavigate={navigate}
            onSupport={() => setSupportOpen(true)}
            onCopy={handleCopy}
            onShare={handleShare}
            onClaimInviteBonus={handleClaimInviteBonus}
          />
        );
      case 'tasks':
        return (
          <TasksScreen
            state={state}
            onNavigate={navigate}
            onSupport={() => setSupportOpen(true)}
            onCompleteTask={handleCompleteTask}
          />
        );
      case 'telegram':
        return (
          <TelegramScreen
            state={state}
            onNavigate={navigate}
            onSupport={() => setSupportOpen(true)}
            onJoinTelegram={handleJoinTelegram}
          />
        );
      case 'blog':
        return <BlogScreen onNavigate={navigate} onSupport={() => setSupportOpen(true)} />;
      case 'account':
        return (
          <AccountScreen
            state={state}
            unreadCount={unreadCount}
            onNavigate={navigate}
            onSupport={() => setSupportOpen(true)}
            onLogout={handleLogout}
          />
        );
      case 'vip':
        return (
          <VipUpgradeScreen
            state={state}
            onNavigate={navigate}
            onSupport={() => setSupportOpen(true)}
            onUpgradeVip={handleUpgradeVip}
          />
        );
      case 'notifications':
        return (
          <NotificationsScreen
            state={state}
            onNavigate={navigate}
            onSupport={() => setSupportOpen(true)}
            onMarkRead={handleMarkRead}
            onMarkAllRead={handleMarkAllRead}
            onDeleteNotification={handleDeleteNotification}
            onClearAll={handleClearAllNotifications}
          />
        );
      case 'settings':
        return (
          <SettingsScreen
            state={state}
            onNavigate={navigate}
            onSupport={() => setSupportOpen(true)}
            onUpdateProfile={handleUpdateProfile}
            onUpdateSettings={handleUpdateSettings}
            onResetDemo={handleResetDemo}
          />
        );
      default:
        return <HomeScreen state={state} unreadCount={unreadCount} onNavigate={navigate} />;
    }
  };

  return (
    <div className="min-h-screen w-full bg-[#f3ebff] lg:flex">
      <DesktopSidebar
        activeRoute={route}
        onNavigate={navigate}
        unreadCount={unreadCount}
        rechargeBalance={state.rechargeBalance}
        vipLevel={state.profile.vipLevel}
        userName={state.profile.name}
        avatar={state.profile.avatar}
      />

      <main className="flex-1 min-w-0 pb-24 lg:pb-8 lg:px-6 lg:py-4">
        <div className="mx-auto w-full max-w-5xl lg:rounded-3xl lg:bg-[#f6f0ff] lg:border lg:border-purple-200/80 lg:shadow-[0_14px_40px_-14px_rgba(74,6,194,0.22)] overflow-x-clip">
          {renderScreen()}
        </div>
      </main>

      <BottomNav
        activeRoute={route}
        onNavigate={navigate}
        onOpenQuick={() => setQuickOpen(true)}
      />

      <QuickActionSheet
        open={quickOpen}
        onClose={() => setQuickOpen(false)}
        onNavigate={navigate}
      />

      <SupportModal
        open={supportOpen}
        onClose={() => setSupportOpen(false)}
        onNavigateTelegram={() => navigate('telegram')}
      />

      <Toast message={toast} />
    </div>
  );
}
