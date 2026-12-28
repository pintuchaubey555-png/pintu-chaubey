import React from 'react';
import {
  ArrowLeft,
  ArrowUpRight,
  Bell,
  BookOpen,
  CheckSquare,
  Crown,
  Gift,
  Headphones,
  Home,
  Layers,
  MessageCircle,
  Plus,
  Send,
  Settings,
  Sparkles,
  TrendingUp,
  User,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import { RouteId } from '../types';
import { formatINR } from '../data/initialData';

export function PageHeader({
  title,
  onBack,
  onSupport,
  rightSlot,
}: {
  title: string;
  onBack: () => void;
  onSupport: () => void;
  rightSlot?: React.ReactNode;
}) {
  return (
    <header className="purple-header-bar sticky top-0 z-30 flex h-14 items-center justify-between px-3 text-white lg:rounded-t-3xl">
      <button
        type="button"
        onClick={onBack}
        aria-label="Go back"
        className="flex h-10 w-10 items-center justify-center rounded-full hover:bg-white/15 active:scale-95 transition cursor-pointer shrink-0"
      >
        <ArrowLeft className="h-6 w-6 stroke-[2.5]" />
      </button>
      <h1 className="font-display text-lg sm:text-xl font-bold tracking-tight truncate px-2">
        {title}
      </h1>
      <div className="flex items-center gap-1 shrink-0">
        {rightSlot}
        <button
          type="button"
          onClick={onSupport}
          aria-label="Customer support"
          className="flex h-10 w-10 items-center justify-center rounded-full hover:bg-white/15 active:scale-95 transition cursor-pointer"
        >
          <Headphones className="h-5 w-5 stroke-[2.3]" />
        </button>
      </div>
    </header>
  );
}

export function BottomNav({
  activeRoute,
  onNavigate,
  onOpenQuick,
}: {
  activeRoute: RouteId;
  onNavigate: (route: RouteId) => void;
  onOpenQuick: () => void;
}) {
  const isHome = activeRoute === 'home';
  const isTasks = activeRoute === 'tasks';
  const isBlog = activeRoute === 'blog';
  const isAccount = activeRoute === 'account';

  const navBtn = (
    active: boolean,
    label: string,
    icon: React.ReactNode,
    onClick: () => void,
  ) => (
    <button
      type="button"
      onClick={onClick}
      className={`relative flex flex-col items-center justify-center gap-0.5 min-h-[48px] px-2 transition-all cursor-pointer ${
        active ? 'text-white' : 'text-[#4f19b5] hover:text-[#370394]'
      }`}
    >
      {active ? (
        <span className="flex flex-col items-center justify-center rounded-full purple-card-glossy px-4 py-1.5 -mt-3 shadow-lg border-2 border-white">
          {icon}
          <span className="text-[10px] font-bold leading-none mt-0.5 whitespace-nowrap">
            {label}
          </span>
        </span>
      ) : (
        <>
          {icon}
          <span className="text-[10px] font-semibold leading-none whitespace-nowrap">
            {label}
          </span>
        </>
      )}
    </button>
  );

  return (
    <nav
      aria-label="Bottom Navigation"
      className="fixed bottom-0 left-0 right-0 z-40 lg:hidden bg-white/95 backdrop-blur-md border-t border-purple-200 shadow-[0_-6px_24px_-8px_rgba(74,6,194,0.28)]"
      style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}
    >
      <div className="mx-auto grid max-w-lg grid-cols-5 items-center h-16 px-1">
        {navBtn(isHome, 'Home', <Home className="h-5 w-5 stroke-[2.3]" />, () => onNavigate('home'))}
        {navBtn(isTasks, 'Tasks', <CheckSquare className="h-5 w-5 stroke-[2.2]" />, () => onNavigate('tasks'))}

        {/* Center Floating + Button */}
        <div className="flex items-center justify-center">
          <button
            type="button"
            onClick={onOpenQuick}
            aria-label="Quick actions"
            className="purple-btn-glossy -mt-6 flex h-14 w-14 items-center justify-center rounded-full text-white border-[4px] border-white shadow-[0_8px_20px_-4px_rgba(74,6,194,0.65)] transition-transform active:scale-95 cursor-pointer"
          >
            <Plus className="h-7 w-7 stroke-[3]" />
          </button>
        </div>

        {navBtn(isBlog, 'Blog', <BookOpen className="h-5 w-5 stroke-[2.2]" />, () => onNavigate('blog'))}
        {navBtn(isAccount, 'Account', <User className="h-5 w-5 stroke-[2.2]" />, () => onNavigate('account'))}
      </div>
    </nav>
  );
}

interface SidebarItem {
  id: RouteId;
  label: string;
  icon: React.FC<{ className?: string }>;
  badge?: string | number;
}

export function DesktopSidebar({
  activeRoute,
  onNavigate,
  unreadCount,
  rechargeBalance,
  vipLevel,
  userName,
  avatar,
}: {
  activeRoute: RouteId;
  onNavigate: (route: RouteId) => void;
  unreadCount: number;
  rechargeBalance: number;
  vipLevel: number;
  userName: string;
  avatar: string;
}) {
  const primary: SidebarItem[] = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'plans', label: 'Earning Plan', icon: TrendingUp },
    { id: 'active-plans', label: 'My Plans', icon: Layers },
    { id: 'spin', label: 'Spin & Win', icon: Sparkles },
    { id: 'tasks', label: "Today's Task", icon: CheckSquare },
  ];

  const wallet: SidebarItem[] = [
    { id: 'recharge', label: 'Recharge', icon: Wallet },
    { id: 'withdrawal', label: 'Withdrawal', icon: ArrowUpRight },
    { id: 'team', label: 'My Team', icon: Users },
    { id: 'invite', label: 'Invite Friends', icon: Gift },
    { id: 'vip', label: 'VIP Upgrade', icon: Crown, badge: vipLevel > 0 ? `V${vipLevel}` : undefined },
  ];

  const more: SidebarItem[] = [
    { id: 'telegram', label: 'Telegram', icon: Send },
    { id: 'blog', label: 'Blog', icon: BookOpen },
    { id: 'account', label: 'Account', icon: User },
    { id: 'notifications', label: 'Notifications', icon: Bell, badge: unreadCount > 0 ? unreadCount : undefined },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  const renderGroup = (title: string, items: SidebarItem[]) => (
    <div className="mb-4">
      <p className="px-3 pb-1.5 text-[11px] font-semibold uppercase tracking-wider text-purple-200/75">
        {title}
      </p>
      <div className="space-y-0.5">
        {items.map((item) => {
          const Icon = item.icon;
          const active = activeRoute === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-sm font-semibold transition cursor-pointer ${
                active
                  ? 'bg-white text-[#4b07c7] shadow-md'
                  : 'text-purple-100 hover:bg-white/12 hover:text-white'
              }`}
            >
              <span className="flex items-center gap-2.5 whitespace-nowrap">
                <Icon className={`h-4 w-4 shrink-0 ${active ? 'text-[#5c0de6]' : 'text-purple-200'}`} />
                <span>{item.label}</span>
              </span>
              {item.badge !== undefined && (
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-bold tabular-nums ${
                    active ? 'bg-[#5c0de6] text-white' : 'bg-[#ff2e4c] text-white'
                  }`}
                >
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );

  return (
    <aside className="hidden lg:flex lg:w-64 lg:shrink-0 lg:flex-col purple-hero-bg text-white sticky top-0 h-screen overflow-y-auto no-scrollbar border-r border-purple-900/25 shadow-xl">
      <div className="p-4 border-b border-white/15">
        <div className="flex items-center gap-2.5 mb-4">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl gold-btn-glossy text-[#2b0c59] font-display font-black text-sm">
            PT
          </div>
          <span className="font-display text-xl font-extrabold tracking-tight">PT Money</span>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('account')}
          className="flex w-full items-center gap-2.5 rounded-2xl bg-white/12 p-2.5 hover:bg-white/18 transition cursor-pointer text-left"
        >
          <img
            src={avatar}
            alt={userName}
            referrerPolicy="no-referrer"
            className="h-10 w-10 rounded-full object-cover border-2 border-white/80 shrink-0"
          />
          <div className="min-w-0">
            <p className="text-sm font-bold truncate">{userName}</p>
            <p className="text-xs font-semibold text-amber-300 tabular-nums truncate">
              {formatINR(rechargeBalance)}
            </p>
          </div>
        </button>
      </div>

      <div className="flex-1 p-3">
        {renderGroup('Core', primary)}
        {renderGroup('Wallet & Team', wallet)}
        {renderGroup('Community & Profile', more)}
      </div>
    </aside>
  );
}

export function QuickActionSheet({
  open,
  onClose,
  onNavigate,
}: {
  open: boolean;
  onClose: () => void;
  onNavigate: (route: RouteId) => void;
}) {
  if (!open) return null;

  const actions: Array<{
    route: RouteId;
    title: string;
    subtitle: string;
    icon: React.ReactNode;
    accent: string;
  }> = [
    {
      route: 'recharge',
      title: 'Quick Recharge',
      subtitle: 'Add funds via UPI, Paytm or Card',
      icon: <Wallet className="h-5 w-5 text-white" />,
      accent: 'from-[#6d1cf5] to-[#4605b5]',
    },
    {
      route: 'withdrawal',
      title: 'Withdraw Funds',
      subtitle: 'Bank account or UPI transfer',
      icon: <ArrowUpRight className="h-5 w-5 text-white" />,
      accent: 'from-[#7c22f7] to-[#5811c9]',
    },
    {
      route: 'plans',
      title: 'Buy Earning Plan',
      subtitle: 'Daily income cycles from ₹415',
      icon: <TrendingUp className="h-5 w-5 text-white" />,
      accent: 'from-[#2563eb] to-[#1d4ed8]',
    },
    {
      route: 'spin',
      title: 'Spin & Win',
      subtitle: 'Win instant cash prizes up to ₹500',
      icon: <Sparkles className="h-5 w-5 text-[#2b0c59]" />,
      accent: 'from-[#ffe45e] to-[#f59e0b]',
    },
    {
      route: 'tasks',
      title: "Today's Tasks",
      subtitle: 'Complete 5 easy tasks for bonuses',
      icon: <CheckSquare className="h-5 w-5 text-white" />,
      accent: 'from-[#16a34a] to-[#15803d]',
    },
    {
      route: 'invite',
      title: 'Invite Friends',
      subtitle: 'Earn ₹100 per active invite',
      icon: <Gift className="h-5 w-5 text-white" />,
      accent: 'from-[#db2777] to-[#9d174d]',
    },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#18033b]/60 backdrop-blur-sm p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        className="animate-sheet-up w-full max-w-md rounded-t-3xl sm:rounded-3xl bg-[#faf6ff] p-5 shadow-2xl border border-purple-200"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mx-auto mb-3 h-1.5 w-10 rounded-full bg-purple-200 sm:hidden" />
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-display text-lg font-extrabold text-[#2a0861]">Quick Actions</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="flex h-8 w-8 items-center justify-center rounded-full bg-purple-100 text-purple-800 hover:bg-purple-200 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="grid grid-cols-2 gap-3">
          {actions.map((a) => (
            <button
              key={a.route}
              type="button"
              onClick={() => {
                onClose();
                onNavigate(a.route);
              }}
              className="soft-white-card flex flex-col items-start rounded-2xl p-3.5 text-left transition hover:border-purple-400 active:scale-[0.98] cursor-pointer"
            >
              <div className={`mb-2.5 flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br ${a.accent} shadow-md`}>
                {a.icon}
              </div>
              <p className="text-sm font-bold text-[#220752] leading-snug">{a.title}</p>
              <p className="text-[11px] text-purple-900/65 leading-snug mt-0.5">{a.subtitle}</p>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

export function SupportModal({
  open,
  onClose,
  onNavigateTelegram,
}: {
  open: boolean;
  onClose: () => void;
  onNavigateTelegram: () => void;
}) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#18033b]/60 backdrop-blur-sm p-4"
      onClick={onClose}
    >
      <div
        className="animate-sheet-up w-full max-w-sm rounded-3xl bg-white p-5 shadow-2xl border border-purple-200"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl purple-card-glossy text-white">
              <Headphones className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-display text-lg font-bold text-[#220752]">24/7 Support Desk</h2>
              <p className="text-xs text-purple-700">We reply within minutes</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close support"
            className="flex h-8 w-8 items-center justify-center rounded-full bg-purple-100 text-purple-900 hover:bg-purple-200 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="lavender-info-card rounded-2xl p-3.5 text-sm text-[#2c0a63] space-y-2 mb-4">
          <p className="font-semibold">Need help with Recharge, Withdrawal, or Plans?</p>
          <p className="text-xs text-purple-900/80">
            Reach our official Telegram helpdesk or drop an email to support@ptmoney.app with your Member ID.
          </p>
        </div>

        <div className="space-y-2.5">
          <button
            type="button"
            onClick={() => {
              onClose();
              onNavigateTelegram();
            }}
            className="purple-btn-glossy flex w-full items-center justify-center gap-2 rounded-2xl py-3 text-sm font-bold text-white cursor-pointer"
          >
            <Send className="h-4 w-4" />
            <span>Open Telegram Support</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            className="flex w-full items-center justify-center gap-2 rounded-2xl border border-purple-200 bg-purple-50 py-2.5 text-sm font-semibold text-purple-900 hover:bg-purple-100 cursor-pointer"
          >
            <MessageCircle className="h-4 w-4" />
            <span>Close</span>
          </button>
        </div>
      </div>
    </div>
  );
}

export function Toast({ message }: { message: string | null }) {
  if (!message) return null;
  return (
    <div
      role="status"
      className="animate-toast-in fixed bottom-20 lg:bottom-8 left-1/2 z-[60] -translate-x-1/2 rounded-full bg-[#240658] px-5 py-2.5 text-sm font-semibold text-white shadow-xl border border-purple-400/40 whitespace-nowrap max-w-[92vw] truncate"
    >
      {message}
    </div>
  );
}
