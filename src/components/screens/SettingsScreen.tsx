import React, { useState } from 'react';
import {
  Bell,
  Lock,
  RotateCcw,
  Save,
  User,
  Volume2,
} from 'lucide-react';
import { AppSettings, AppState, RouteId } from '../../types';
import { PageHeader } from '../Layout';

function ToggleRow({
  label,
  subtitle,
  checked,
  onToggle,
}: {
  label: string;
  subtitle: string;
  checked: boolean;
  onToggle: () => void;
}) {
  return (
    <div className="flex items-center justify-between gap-3 py-3">
      <div className="min-w-0">
        <p className="text-sm font-extrabold text-[#1f0647]">{label}</p>
        <p className="text-xs text-purple-800/75">{subtitle}</p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={onToggle}
        className={`relative h-7 w-12 shrink-0 rounded-full transition-colors cursor-pointer ${
          checked ? 'bg-[#5b0ee3]' : 'bg-purple-200'
        }`}
      >
        <span
          className={`absolute top-1 left-1 h-5 w-5 rounded-full bg-white shadow transition-transform ${
            checked ? 'translate-x-5' : 'translate-x-0'
          }`}
        />
      </button>
    </div>
  );
}

export function SettingsScreen({
  state,
  onNavigate,
  onSupport,
  onUpdateProfile,
  onUpdateSettings,
  onResetDemo,
}: {
  state: AppState;
  onNavigate: (route: RouteId) => void;
  onSupport: () => void;
  onUpdateProfile: (name: string, phone: string, email: string) => void;
  onUpdateSettings: (patch: Partial<AppSettings>) => void;
  onResetDemo: () => void;
}) {
  const [name, setName] = useState(state.profile.name);
  const [phone, setPhone] = useState(state.profile.phone);
  const [email, setEmail] = useState(state.profile.email);
  const [confirmReset, setConfirmReset] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    onUpdateProfile(name.trim(), phone.trim(), email.trim());
  };

  return (
    <div className="pb-8">
      <PageHeader
        title="Settings"
        onBack={() => onNavigate('home')}
        onSupport={onSupport}
      />

      <div className="p-3 lg:p-6 space-y-4 lg:grid lg:grid-cols-12 lg:gap-5 lg:space-y-0">
        {/* Profile Edit Form */}
        <form
          onSubmit={handleSave}
          className="soft-white-card rounded-3xl p-5 space-y-3.5 lg:col-span-6"
        >
          <div className="flex items-center gap-2">
            <User className="h-5 w-5 text-[#5b0ee3]" />
            <h2 className="font-display text-base font-extrabold text-[#1f0647]">
              Profile Details
            </h2>
          </div>

          <div className="space-y-3">
            <div>
              <label htmlFor="set-name" className="block text-xs font-bold text-purple-800 mb-1">
                Full Name
              </label>
              <input
                id="set-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-xl bg-purple-50/70 border border-purple-200 px-3.5 py-2.5 text-sm font-semibold text-[#1f0647] outline-none focus:border-[#6414ec]"
              />
            </div>

            <div>
              <label htmlFor="set-phone" className="block text-xs font-bold text-purple-800 mb-1">
                Phone Number
              </label>
              <input
                id="set-phone"
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full rounded-xl bg-purple-50/70 border border-purple-200 px-3.5 py-2.5 text-sm font-semibold text-[#1f0647] outline-none focus:border-[#6414ec]"
              />
            </div>

            <div>
              <label htmlFor="set-email" className="block text-xs font-bold text-purple-800 mb-1">
                Email Address
              </label>
              <input
                id="set-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-xl bg-purple-50/70 border border-purple-200 px-3.5 py-2.5 text-sm font-semibold text-[#1f0647] outline-none focus:border-[#6414ec]"
              />
            </div>
          </div>

          <button
            type="submit"
            className="purple-btn-glossy flex w-full items-center justify-center gap-2 rounded-full py-3 text-sm font-extrabold text-white cursor-pointer"
          >
            <Save className="h-4 w-4" />
            <span>Save Profile</span>
          </button>
        </form>

        {/* Preferences & Security */}
        <div className="space-y-4 lg:col-span-6">
          <div className="soft-white-card rounded-3xl p-5">
            <div className="flex items-center gap-2 mb-1">
              <Bell className="h-5 w-5 text-[#5b0ee3]" />
              <h2 className="font-display text-base font-extrabold text-[#1f0647]">
                App Preferences
              </h2>
            </div>

            <div className="divide-y divide-purple-100">
              <ToggleRow
                label="Wheel & Reward Sounds"
                subtitle="Play audio ticks during Spin & Win"
                checked={state.settings.soundEffects}
                onToggle={() => onUpdateSettings({ soundEffects: !state.settings.soundEffects })}
              />
              <ToggleRow
                label="Push Notifications"
                subtitle="Alerts for recharge & withdrawal status"
                checked={state.settings.pushAlerts}
                onToggle={() => onUpdateSettings({ pushAlerts: !state.settings.pushAlerts })}
              />
              <ToggleRow
                label="Daily Reward Reminders"
                subtitle="Remind to claim tasks & free spins"
                checked={state.settings.rewardAlerts}
                onToggle={() => onUpdateSettings({ rewardAlerts: !state.settings.rewardAlerts })}
              />
              <ToggleRow
                label="App Lock Protection"
                subtitle="Require confirmation for withdrawals"
                checked={state.settings.biometricLock}
                onToggle={() => onUpdateSettings({ biometricLock: !state.settings.biometricLock })}
              />
            </div>
          </div>

          <div className="lavender-info-card rounded-3xl p-4 space-y-3">
            <div className="flex items-center gap-2 text-[#1f0647]">
              <Volume2 className="h-4 w-4 text-[#5b0ee3]" />
              <Lock className="h-4 w-4 text-[#5b0ee3]" />
              <h3 className="font-display text-sm font-extrabold">Reset Sample Wallet Data</h3>
            </div>
            <p className="text-xs text-purple-900/80">
              Restore the initial ₹20.00 balance, default plans, tasks, and notifications stored on this device.
            </p>
            {confirmReset ? (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setConfirmReset(false);
                    onResetDemo();
                  }}
                  className="flex-1 rounded-full bg-rose-600 py-2.5 text-xs font-extrabold text-white cursor-pointer"
                >
                  Confirm Reset
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="flex-1 rounded-full bg-white py-2.5 text-xs font-extrabold text-purple-900 cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="flex w-full items-center justify-center gap-2 rounded-full bg-white border border-purple-300 py-2.5 text-xs font-extrabold text-[#4305a8] hover:bg-purple-50 cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Reset App Data</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
