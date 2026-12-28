import React, { useState } from 'react';
import {
  CheckCircle2,
  ChevronRight,
  Landmark,
  Pencil,
  Wallet,
  X,
} from 'lucide-react';
import { AppState, RouteId } from '../../types';
import { formatINR } from '../../data/initialData';
import { UpiLogoMark } from '../Graphics';
import { PageHeader } from '../Layout';
import { LiveWithdrawalTicker } from '../LiveWithdrawalTicker';

export function WithdrawalScreen({
  state,
  onNavigate,
  onSupport,
  onWithdraw,
  onSavePayoutDetails,
}: {
  state: AppState;
  onNavigate: (route: RouteId) => void;
  onSupport: () => void;
  onWithdraw: (params: {
    amount: number;
    method: 'bank' | 'upi';
    accountInfo: string;
    bankDetails?: { holderName: string; accountNumber: string; ifsc: string; bankName: string };
    upiId?: string;
  }) => boolean;
  onSavePayoutDetails: (payload: {
    bankDetails?: { holderName: string; accountNumber: string; ifsc: string; bankName: string };
    upiId?: string;
  }) => void;
}) {
  const [method, setMethod] = useState<'bank' | 'upi'>('bank');
  const [amountText, setAmountText] = useState('');
  const [error, setError] = useState('');

  // Modal state for Bank Details / UPI Details
  const [activeModal, setActiveModal] = useState<'bank' | 'upi' | null>(null);
  const [modalEditing, setModalEditing] = useState(false);
  const [modalError, setModalError] = useState('');

  // Draft fields inside modals
  const savedBank = state.profile.bankDetails;
  const savedUpi = state.profile.upiId;

  const [holderName, setHolderName] = useState(savedBank.holderName || state.profile.name);
  const [bankName, setBankName] = useState(savedBank.bankName);
  const [accountNumber, setAccountNumber] = useState(savedBank.accountNumber);
  const [ifsc, setIfsc] = useState(savedBank.ifsc);
  const [upiDraft, setUpiDraft] = useState(savedUpi);

  const hasSavedBank = Boolean(
    savedBank.holderName.trim() &&
      savedBank.accountNumber.trim().length >= 8 &&
      savedBank.ifsc.trim().length >= 6,
  );
  const hasSavedUpi = Boolean(savedUpi.trim().includes('@'));

  const availableBalance = state.rechargeBalance + state.productIncome;

  const openBankModal = () => {
    setMethod('bank');
    setModalError('');
    setHolderName(savedBank.holderName || state.profile.name);
    setBankName(savedBank.bankName);
    setAccountNumber(savedBank.accountNumber);
    setIfsc(savedBank.ifsc);
    setModalEditing(!hasSavedBank);
    setActiveModal('bank');
  };

  const openUpiModal = () => {
    setMethod('upi');
    setModalError('');
    setUpiDraft(savedUpi);
    setModalEditing(!hasSavedUpi);
    setActiveModal('upi');
  };

  const handleSaveBank = (e: React.FormEvent) => {
    e.preventDefault();
    if (!holderName.trim() || accountNumber.trim().length < 8 || ifsc.trim().length < 6) {
      setModalError('Please enter valid Holder Name, Account Number and IFSC Code.');
      return;
    }
    setModalError('');
    onSavePayoutDetails({
      bankDetails: {
        holderName: holderName.trim(),
        bankName: bankName.trim(),
        accountNumber: accountNumber.trim(),
        ifsc: ifsc.trim().toUpperCase(),
      },
    });
    setModalEditing(false);
    setActiveModal(null);
  };

  const handleSaveUpi = (e: React.FormEvent) => {
    e.preventDefault();
    if (!upiDraft.trim().includes('@')) {
      setModalError('Please enter a valid UPI ID (example: name@oksbi).');
      return;
    }
    setModalError('');
    onSavePayoutDetails({ upiId: upiDraft.trim() });
    setModalEditing(false);
    setActiveModal(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numeric = Number(amountText);
    if (!Number.isFinite(numeric) || numeric < 100) {
      setError('Minimum withdrawal amount is ₹100.');
      return;
    }
    if (numeric > availableBalance) {
      setError(`Insufficient balance. Available: ${formatINR(availableBalance)}.`);
      return;
    }
    if (method === 'bank' && !hasSavedBank) {
      setError('Please tap "Bank Details" and save your bank account first.');
      openBankModal();
      return;
    }
    if (method === 'upi' && !hasSavedUpi) {
      setError('Please tap "UPI Details" and save your UPI ID first.');
      openUpiModal();
      return;
    }

    setError('');
    const ok = onWithdraw({
      amount: numeric,
      method,
      accountInfo:
        method === 'bank'
          ? `Bank ••••${savedBank.accountNumber.slice(-4)}`
          : savedUpi.trim(),
      bankDetails: method === 'bank' ? savedBank : undefined,
      upiId: method === 'upi' ? savedUpi.trim() : undefined,
    });
    if (ok) {
      setAmountText('');
    }
  };

  return (
    <div className="pb-8">
      <PageHeader
        title="Withdrawal"
        onBack={() => onNavigate('home')}
        onSupport={onSupport}
      />

      <div className="p-3 lg:p-6 space-y-4">
        {/* Available Balance Hero Card */}
        <div className="purple-card-glossy flex items-center justify-center sm:justify-start gap-5 rounded-3xl px-6 py-5 text-white border border-purple-300/35">
          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-white/15">
            <Wallet className="h-11 w-11 text-white fill-white/95" />
          </div>
          <div>
            <p className="text-base font-semibold text-purple-100">Available Balance</p>
            <p className="font-display text-4xl font-black text-[#ffe135] tabular-nums leading-tight drop-shadow">
              {formatINR(availableBalance)}
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 lg:grid lg:grid-cols-12 lg:gap-6 lg:space-y-0">
          {/* Select Method Buttons (details live INSIDE each button, edit via modal) */}
          <section className="space-y-3 lg:col-span-6">
            <h2 className="font-display text-lg font-extrabold text-[#1f0647]">
              Select Withdrawal Method
            </h2>

            {/* Bank Details Button */}
            <button
              type="button"
              onClick={openBankModal}
              className={`flex w-full items-center justify-between gap-3 rounded-2xl p-4 text-left transition cursor-pointer ${
                method === 'bank'
                  ? 'bg-white border-2 border-[#6414ec] shadow-[0_6px_16px_-4px_rgba(92,13,230,0.28)]'
                  : 'soft-white-card hover:border-purple-300'
              }`}
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="flex h-12 w-14 shrink-0 items-center justify-center rounded-xl bg-purple-100 text-[#4f09d6]">
                  <Landmark className="h-8 w-8" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <p className="font-display text-base font-extrabold text-[#1f0647]">
                      Bank Details
                    </p>
                    {hasSavedBank && (
                      <CheckCircle2 className="h-4 w-4 fill-emerald-500 text-white shrink-0" />
                    )}
                  </div>
                  {hasSavedBank ? (
                    <div className="mt-0.5 space-y-0.5">
                      <p className="text-xs font-bold text-emerald-700 truncate">
                        {savedBank.holderName}
                        {savedBank.bankName ? ` · ${savedBank.bankName}` : ''}
                      </p>
                      <p className="text-[11px] font-semibold text-purple-800/80 truncate tabular-nums">
                        A/C ••••{savedBank.accountNumber.slice(-4)} · IFSC {savedBank.ifsc}
                      </p>
                    </div>
                  ) : (
                    <p className="text-xs font-semibold text-purple-900/75">
                      Tap to add your Bank Account details
                    </p>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                {hasSavedBank && (
                  <span className="rounded-lg bg-purple-100 px-2 py-1 text-[10px] font-extrabold text-[#5b0ee3]">
                    Change
                  </span>
                )}
                <ChevronRight
                  className={`h-5 w-5 stroke-[2.6] ${
                    method === 'bank' ? 'text-[#5b0ee3]' : 'text-purple-400'
                  }`}
                />
              </div>
            </button>

            {/* UPI Details Button */}
            <button
              type="button"
              onClick={openUpiModal}
              className={`flex w-full items-center justify-between gap-3 rounded-2xl p-4 text-left transition cursor-pointer ${
                method === 'upi'
                  ? 'bg-white border-2 border-[#6414ec] shadow-[0_6px_16px_-4px_rgba(92,13,230,0.28)]'
                  : 'soft-white-card hover:border-purple-300'
              }`}
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <UpiLogoMark />
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <p className="font-display text-base font-extrabold text-[#1f0647]">
                      UPI Details
                    </p>
                    {hasSavedUpi && (
                      <CheckCircle2 className="h-4 w-4 fill-emerald-500 text-white shrink-0" />
                    )}
                  </div>
                  {hasSavedUpi ? (
                    <p className="text-xs font-bold text-emerald-700 truncate mt-0.5">
                      {savedUpi}
                    </p>
                  ) : (
                    <p className="text-xs font-semibold text-purple-900/75">
                      Tap to add UPI ID (Google Pay, PhonePe, Paytm)
                    </p>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                {hasSavedUpi && (
                  <span className="rounded-lg bg-purple-100 px-2 py-1 text-[10px] font-extrabold text-[#5b0ee3]">
                    Change
                  </span>
                )}
                <ChevronRight
                  className={`h-5 w-5 stroke-[2.6] ${
                    method === 'upi' ? 'text-[#5b0ee3]' : 'text-purple-400'
                  }`}
                />
              </div>
            </button>

            {/* Amount + Submit right beneath buttons on desktop & mobile */}
            <div className="pt-1 space-y-3">
              <div>
                <label
                  htmlFor="withdraw-amount"
                  className="block font-display text-lg font-extrabold text-[#1f0647] mb-2"
                >
                  Enter Amount
                </label>
                <div className="relative flex items-center rounded-2xl bg-white border-2 border-[#d4bbff] focus-within:border-[#6414ec] shadow-sm">
                  <span className="pl-4 pr-2 font-display text-xl font-black text-[#1f0647]">₹</span>
                  <input
                    id="withdraw-amount"
                    type="number"
                    min={100}
                    step="1"
                    inputMode="numeric"
                    placeholder="Enter Amount (Min ₹100)"
                    value={amountText}
                    onChange={(e) => {
                      setAmountText(e.target.value);
                      if (error) setError('');
                    }}
                    className="w-full bg-transparent py-3.5 pr-4 text-base font-bold text-[#1f0647] placeholder:text-purple-400 placeholder:font-semibold outline-none tabular-nums"
                  />
                  {availableBalance >= 100 && (
                    <button
                      type="button"
                      onClick={() => setAmountText(String(Math.floor(availableBalance)))}
                      className="mr-3 rounded-lg bg-purple-100 px-2.5 py-1 text-[11px] font-extrabold text-[#4c0bce] hover:bg-purple-200 cursor-pointer"
                    >
                      MAX
                    </button>
                  )}
                </div>
                {error && <p className="mt-2 text-xs font-bold text-rose-600">{error}</p>}
              </div>

              <button
                type="submit"
                className="purple-btn-glossy w-full rounded-full py-4 text-base font-display font-extrabold text-white cursor-pointer"
              >
                Request Withdrawal
              </button>
            </div>
          </section>

          {/* Real-time Withdrawal Feed filling down to bottom */}
          <section className="space-y-4 lg:col-span-6">
            <LiveWithdrawalTicker variant="full" />
          </section>
        </form>
      </div>

      {/* Bank Details Modal */}
      {activeModal === 'bank' && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#18033b]/65 backdrop-blur-sm p-0 sm:p-4"
          onClick={() => setActiveModal(null)}
        >
          <div
            className="animate-sheet-up w-full max-w-md rounded-t-3xl sm:rounded-3xl bg-white p-5 shadow-2xl border border-purple-200 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="flex h-10 w-10 items-center justify-center rounded-2xl purple-card-glossy text-white">
                  <Landmark className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-display text-lg font-extrabold text-[#1f0647]">
                    Bank Details
                  </h3>
                  <p className="text-xs text-purple-700">
                    {modalEditing ? 'Enter & save your bank account' : 'Saved bank account'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setActiveModal(null)}
                aria-label="Close bank details"
                className="flex h-8 w-8 items-center justify-center rounded-full bg-purple-100 text-purple-900 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {!modalEditing && hasSavedBank ? (
              <div className="space-y-3">
                <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-4 space-y-2 text-xs">
                  <div className="flex justify-between gap-2">
                    <span className="font-semibold text-emerald-800">Account Holder</span>
                    <span className="font-extrabold text-[#1f0647]">{savedBank.holderName}</span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="font-semibold text-emerald-800">Bank Name</span>
                    <span className="font-extrabold text-[#1f0647]">{savedBank.bankName || '—'}</span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="font-semibold text-emerald-800">Account Number</span>
                    <span className="font-extrabold text-[#1f0647] tabular-nums">
                      {savedBank.accountNumber}
                    </span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="font-semibold text-emerald-800">IFSC Code</span>
                    <span className="font-extrabold text-[#1f0647]">{savedBank.ifsc}</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      setModalError('');
                      setModalEditing(true);
                    }}
                    className="flex items-center justify-center gap-1.5 rounded-full bg-purple-100 py-3 text-xs font-extrabold text-[#4305a8] hover:bg-purple-200 cursor-pointer"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    <span>Change</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveModal(null)}
                    className="purple-btn-glossy rounded-full py-3 text-xs font-extrabold text-white cursor-pointer"
                  >
                    Done
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSaveBank} className="space-y-3">
                <input
                  type="text"
                  placeholder="Account Holder Name"
                  value={holderName}
                  onChange={(e) => setHolderName(e.target.value)}
                  className="w-full rounded-xl bg-purple-50/70 border border-purple-200 px-3.5 py-2.5 text-sm font-semibold text-[#1f0647] placeholder:text-purple-400 outline-none focus:border-[#6414ec]"
                />
                <input
                  type="text"
                  placeholder="Bank Name (e.g. SBI, HDFC)"
                  value={bankName}
                  onChange={(e) => setBankName(e.target.value)}
                  className="w-full rounded-xl bg-purple-50/70 border border-purple-200 px-3.5 py-2.5 text-sm font-semibold text-[#1f0647] placeholder:text-purple-400 outline-none focus:border-[#6414ec]"
                />
                <input
                  type="text"
                  inputMode="numeric"
                  placeholder="Account Number"
                  value={accountNumber}
                  onChange={(e) => setAccountNumber(e.target.value)}
                  className="w-full rounded-xl bg-purple-50/70 border border-purple-200 px-3.5 py-2.5 text-sm font-semibold text-[#1f0647] placeholder:text-purple-400 outline-none focus:border-[#6414ec] tabular-nums"
                />
                <input
                  type="text"
                  placeholder="IFSC Code"
                  value={ifsc}
                  onChange={(e) => setIfsc(e.target.value.toUpperCase())}
                  className="w-full rounded-xl bg-purple-50/70 border border-purple-200 px-3.5 py-2.5 text-sm font-semibold text-[#1f0647] placeholder:text-purple-400 outline-none focus:border-[#6414ec] uppercase"
                />
                {modalError && <p className="text-xs font-bold text-rose-600">{modalError}</p>}
                <button
                  type="submit"
                  className="gold-btn-glossy w-full rounded-full py-3.5 text-sm font-extrabold text-[#2b0c59] cursor-pointer"
                >
                  Save Bank Details
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {/* UPI Details Modal */}
      {activeModal === 'upi' && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#18033b]/65 backdrop-blur-sm p-0 sm:p-4"
          onClick={() => setActiveModal(null)}
        >
          <div
            className="animate-sheet-up w-full max-w-md rounded-t-3xl sm:rounded-3xl bg-white p-5 shadow-2xl border border-purple-200 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <UpiLogoMark />
                <div>
                  <h3 className="font-display text-lg font-extrabold text-[#1f0647]">
                    UPI Details
                  </h3>
                  <p className="text-xs text-purple-700">
                    {modalEditing ? 'Enter & save your UPI ID' : 'Saved UPI ID'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setActiveModal(null)}
                aria-label="Close UPI details"
                className="flex h-8 w-8 items-center justify-center rounded-full bg-purple-100 text-purple-900 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {!modalEditing && hasSavedUpi ? (
              <div className="space-y-3">
                <div className="flex items-center gap-3 rounded-2xl bg-emerald-50 border border-emerald-200 p-4">
                  <CheckCircle2 className="h-6 w-6 fill-emerald-500 text-white shrink-0" />
                  <div className="min-w-0">
                    <p className="text-[11px] font-bold uppercase text-emerald-800">Saved UPI ID</p>
                    <p className="font-display text-base font-extrabold text-[#1f0647] truncate">
                      {savedUpi}
                    </p>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      setModalError('');
                      setModalEditing(true);
                    }}
                    className="flex items-center justify-center gap-1.5 rounded-full bg-purple-100 py-3 text-xs font-extrabold text-[#4305a8] hover:bg-purple-200 cursor-pointer"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    <span>Change</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveModal(null)}
                    className="purple-btn-glossy rounded-full py-3 text-xs font-extrabold text-white cursor-pointer"
                  >
                    Done
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSaveUpi} className="space-y-3">
                <input
                  type="text"
                  autoFocus
                  placeholder="Enter UPI ID (e.g. pintu@ybl)"
                  value={upiDraft}
                  onChange={(e) => {
                    setUpiDraft(e.target.value);
                    if (modalError) setModalError('');
                  }}
                  className="w-full rounded-xl bg-purple-50/70 border border-purple-200 px-3.5 py-3 text-sm font-semibold text-[#1f0647] placeholder:text-purple-400 outline-none focus:border-[#6414ec]"
                />
                {modalError && <p className="text-xs font-bold text-rose-600">{modalError}</p>}
                <button
                  type="submit"
                  className="gold-btn-glossy w-full rounded-full py-3.5 text-sm font-extrabold text-[#2b0c59] cursor-pointer"
                >
                  Save UPI Details
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
