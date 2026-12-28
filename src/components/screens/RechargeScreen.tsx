import React, { useRef, useState } from 'react';
import {
  CheckCircle2,
  ChevronRight,
  Clock,
  Copy,
  CreditCard,
  ImagePlus,
  Info,
  Landmark,
  Smartphone,
  Trash2,
  Wallet,
  X,
} from 'lucide-react';
import { AppState, RouteId } from '../../types';
import { formatINR } from '../../data/initialData';
import {
  BhimUpiAppIcon,
  GPayAppIcon,
  PaytmAppIcon,
  PaytmLogoMark,
  PhonePeAppIcon,
  UpiLogoMark,
} from '../Graphics';
import { PageHeader } from '../Layout';
import { LiveRechargeTicker } from '../LiveRechargeTicker';
import { UpiQrCode } from '../UpiQrCode';

function compressImageToDataUrl(file: File, maxWidth = 640, quality = 0.65): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read image'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image file'));
      img.onload = () => {
        const scale = Math.min(1, maxWidth / img.width);
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(img.width * scale));
        canvas.height = Math.max(1, Math.round(img.height * scale));
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(String(reader.result));
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

const METHODS = [
  { id: 'upi', name: 'UPI Payment', subtitle: '(Google Pay, PhonePe, Paytm)', kind: 'upi' as const },
  { id: 'paytm', name: 'Paytm', subtitle: '(Scan & Pay)', kind: 'paytm' as const },
  { id: 'card', name: 'Debit / Credit Card', subtitle: '(Visa, MasterCard)', kind: 'card' as const },
  { id: 'netbanking', name: 'Net Banking', subtitle: '(All Banks)', kind: 'bank' as const },
  { id: 'wallet', name: 'Wallet', subtitle: '(PhonePe, Amazon Pay etc.)', kind: 'wallet' as const },
];

const QUICK_AMOUNTS = [100, 415, 550, 710, 1000, 2000];

function buildUpiUrl(
  scheme: 'upi' | 'phonepe' | 'paytmmp' | 'tez',
  amount: number,
  methodLabel: string,
  upiId: string,
  merchantName: string,
): string {
  const params = new URLSearchParams({
    pa: upiId || 'ptmoney@upi',
    pn: merchantName || 'PT Money',
    am: amount.toFixed(2),
    cu: 'INR',
    tn: `Wallet Recharge (${methodLabel})`,
  });
  if (scheme === 'tez') {
    return `tez://upi/pay?${params.toString()}`;
  }
  return `${scheme}://pay?${params.toString()}`;
}

export function RechargeScreen({
  state,
  onNavigate,
  onSupport,
  onRecharge,
}: {
  state: AppState;
  onNavigate: (route: RouteId) => void;
  onSupport: () => void;
  onRecharge: (
    amount: number,
    methodName: string,
    utrNumber: string,
    screenshotDataUrl?: string,
  ) => void;
}) {
  const [selectedMethod, setSelectedMethod] = useState('upi');
  const [amountText, setAmountText] = useState('');
  const [error, setError] = useState('');
  const [pendingPayment, setPendingPayment] = useState<{ amount: number; methodId: string; methodName: string } | null>(null);
  const [paymentStep, setPaymentStep] = useState<'pay' | 'proof'>('pay');
  const [hasOpenedPaymentPage, setHasOpenedPaymentPage] = useState(false);
  const [chosenAppName, setChosenAppName] = useState('');
  const [utrInput, setUtrInput] = useState('');
  const [screenshotDataUrl, setScreenshotDataUrl] = useState<string>('');
  const [screenshotName, setScreenshotName] = useState('');
  const [proofError, setProofError] = useState('');
  const [uploadingShot, setUploadingShot] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [copiedUpi, setCopiedUpi] = useState(false);
  const [successReceipt, setSuccessReceipt] = useState<{ amount: number; method: string; utr: string; hasShot: boolean } | null>(null);

  const methodObj = METHODS.find((m) => m.id === selectedMethod) || METHODS[0];
  const rechargeHistory = state.transactions.filter((t) => t.type === 'recharge');
  const merchantUpiId = state.adminConfig.merchantUpiId || 'ptmoney@upi';
  const merchantName = state.adminConfig.merchantName || 'PT Money';
  const merchantQrDataUrl = state.adminConfig.merchantQrDataUrl || '';

  const handleCopyUpi = () => {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(merchantUpiId).catch(() => {});
    } else {
      const input = document.createElement('textarea');
      input.value = merchantUpiId;
      document.body.appendChild(input);
      input.select();
      try {
        document.execCommand('copy');
      } catch {
        // Ignore fallback failure
      }
      document.body.removeChild(input);
    }
    setCopiedUpi(true);
    window.setTimeout(() => setCopiedUpi(false), 1800);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numeric = Number(amountText);
    if (!Number.isFinite(numeric) || numeric < 100) {
      setError('Please enter a valid amount (minimum ₹100).');
      return;
    }
    if (numeric > 100000) {
      setError('Maximum single recharge limit is ₹1,00,000.');
      return;
    }
    setError('');
    setProofError('');
    setUtrInput('');
    setScreenshotDataUrl('');
    setScreenshotName('');
    setPaymentStep('pay');
    setHasOpenedPaymentPage(false);
    setChosenAppName('');
    setPendingPayment({
      amount: numeric,
      methodId: methodObj.id,
      methodName: methodObj.name,
    });
  };

  const handleScreenshotChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setProofError('Please upload a valid image screenshot (JPG / PNG).');
      return;
    }
    setUploadingShot(true);
    setProofError('');
    try {
      const dataUrl = await compressImageToDataUrl(file);
      setScreenshotDataUrl(dataUrl);
      setScreenshotName(file.name);
    } catch {
      setProofError('Screenshot upload failed. Please try another image.');
    } finally {
      setUploadingShot(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleConfirmPaid = () => {
    if (!pendingPayment) return;
    const cleanUtr = utrInput.trim();
    if (cleanUtr.length < 6) {
      setProofError('Please enter your UTR / Transaction Reference Number (min 6 characters).');
      return;
    }
    setProofError('');
    onRecharge(
      pendingPayment.amount,
      pendingPayment.methodName,
      cleanUtr,
      screenshotDataUrl || undefined,
    );
    setSuccessReceipt({
      amount: pendingPayment.amount,
      method: pendingPayment.methodName,
      utr: cleanUtr,
      hasShot: Boolean(screenshotDataUrl),
    });
    setPendingPayment(null);
    setAmountText('');
    setUtrInput('');
    setScreenshotDataUrl('');
    setScreenshotName('');
  };

  const renderMethodIcon = (kind: (typeof METHODS)[number]['kind']) => {
    if (kind === 'upi') return <UpiLogoMark />;
    if (kind === 'paytm') return <PaytmLogoMark />;
    if (kind === 'card') {
      return (
        <div className="flex h-11 w-16 shrink-0 items-center justify-center rounded-xl bg-purple-100 text-[#4f09d6]">
          <CreditCard className="h-7 w-7 fill-[#5b0ee3]/15" />
        </div>
      );
    }
    if (kind === 'bank') {
      return (
        <div className="flex h-11 w-16 shrink-0 items-center justify-center rounded-xl bg-purple-100 text-[#4f09d6]">
          <Landmark className="h-7 w-7" />
        </div>
      );
    }
    return (
      <div className="flex h-11 w-16 shrink-0 items-center justify-center rounded-xl bg-purple-100 text-[#4f09d6]">
        <Wallet className="h-7 w-7" />
      </div>
    );
  };

  return (
    <div className="pb-8">
      <PageHeader
        title="Recharge"
        onBack={() => onNavigate('home')}
        onSupport={onSupport}
      />

      <div className="p-3 lg:p-6 space-y-4">
        {/* Current Balance Hero Card */}
        <div className="purple-card-glossy flex items-center justify-center sm:justify-start gap-5 rounded-3xl px-6 py-5 text-white border border-purple-300/35">
          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-white/15">
            <Wallet className="h-11 w-11 text-white fill-white/95" />
          </div>
          <div>
            <p className="text-base font-semibold text-purple-100">Current Balance</p>
            <p className="font-display text-4xl font-black text-[#ffe135] tabular-nums leading-tight drop-shadow">
              {formatINR(state.rechargeBalance)}
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 lg:grid lg:grid-cols-12 lg:gap-6 lg:space-y-0">
          {/* Select Recharge Method */}
          <section className="space-y-2.5 lg:col-span-7">
            <h2 className="font-display text-lg font-extrabold text-[#1f0647]">
              Select Recharge Method
            </h2>
            <div className="space-y-2.5">
              {METHODS.map((m) => {
                const active = selectedMethod === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setSelectedMethod(m.id)}
                    className={`flex w-full items-center justify-between gap-3 rounded-2xl px-3.5 py-3 text-left transition cursor-pointer ${
                      active
                        ? 'bg-white border-2 border-[#6414ec] shadow-[0_6px_16px_-4px_rgba(92,13,230,0.28)]'
                        : 'soft-white-card hover:border-purple-300'
                    }`}
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      {renderMethodIcon(m.kind)}
                      <div className="min-w-0">
                        <p className="font-display text-base font-extrabold text-[#1f0647] truncate">
                          {m.name}
                        </p>
                        <p className="text-xs font-semibold text-purple-900/70 truncate">
                          {m.subtitle}
                        </p>
                        {m.id === 'upi' && (
                          <div className="mt-1.5 flex items-center gap-1.5">
                            <GPayAppIcon size="sm" />
                            <PhonePeAppIcon size="sm" />
                            <PaytmAppIcon size="sm" />
                            <BhimUpiAppIcon size="sm" />
                            <span className="text-[10px] font-bold text-purple-700">
                              Instant App Open
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                    <ChevronRight
                      className={`h-5 w-5 shrink-0 stroke-[2.6] transition ${
                        active ? 'text-[#5b0ee3] translate-x-0.5' : 'text-purple-400'
                      }`}
                    />
                  </button>
                );
              })}
            </div>
          </section>

          {/* Amount Input + Submit + Message */}
          <section className="space-y-4 lg:col-span-5">
            <div>
              <label
                htmlFor="recharge-amount"
                className="block font-display text-lg font-extrabold text-[#1f0647] mb-2"
              >
                Enter Amount
              </label>

              <div className="relative flex items-center rounded-2xl bg-white border-2 border-[#d4bbff] focus-within:border-[#6414ec] shadow-sm transition">
                <span className="pl-4 pr-2 font-display text-xl font-black text-[#1f0647]">₹</span>
                <input
                  id="recharge-amount"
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
              </div>

              <div className="mt-2.5 flex flex-wrap gap-2">
                {QUICK_AMOUNTS.map((amt) => (
                  <button
                    key={amt}
                    type="button"
                    onClick={() => {
                      setAmountText(String(amt));
                      setError('');
                    }}
                    className={`rounded-xl px-3 py-1.5 text-xs font-extrabold tabular-nums transition cursor-pointer ${
                      Number(amountText) === amt
                        ? 'purple-card-glossy text-white'
                        : 'bg-white border border-purple-200 text-[#4305a8] hover:bg-purple-50'
                    }`}
                  >
                    ₹{amt}
                  </button>
                ))}
              </div>

              {error && (
                <p className="mt-2 text-xs font-bold text-rose-600">{error}</p>
              )}
            </div>

            <button
              type="submit"
              className="purple-btn-glossy flex w-full items-center justify-center gap-2 rounded-full py-4 text-base font-display font-extrabold text-white cursor-pointer"
            >
              <span>Proceed to Pay</span>
              <ChevronRight className="h-5 w-5 stroke-[2.8]" />
            </button>

            {/* Real-time Live Recharges Feed */}
            <LiveRechargeTicker variant="full" />

            {/* Recharge Message Card */}
            <div className="lavender-info-card rounded-2xl p-4 space-y-2.5">
              <div className="flex items-center gap-2">
                <div className="flex h-6 w-6 items-center justify-center rounded-full bg-[#4c0bce] text-white shrink-0">
                  <Info className="h-4 w-4" />
                </div>
                <h3 className="font-display text-base font-extrabold text-[#1f0647]">
                  Recharge Message
                </h3>
              </div>
              <ul className="space-y-1.5 text-sm font-semibold text-[#240a4d]">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 fill-[#16a34a] text-white shrink-0" />
                  <span>Phone ke UPI app se direct pay karein.</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 fill-[#16a34a] text-white shrink-0" />
                  <span>Secure &amp; 100% Safe Payment.</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 fill-[#16a34a] text-white shrink-0" />
                  <span>In case of issue, contact support.</span>
                </li>
              </ul>
            </div>

            {/* Recent Recharge History */}
            {rechargeHistory.length > 0 && (
              <div className="soft-white-card rounded-2xl p-4 space-y-2.5">
                <h3 className="font-display text-sm font-extrabold text-[#1f0647]">
                  Recent Recharges
                </h3>
                <ul className="space-y-2">
                  {rechargeHistory.slice(0, 5).map((tx) => {
                    const statusStyle =
                      tx.status === 'Completed'
                        ? 'bg-emerald-100 text-emerald-700'
                        : tx.status === 'Rejected'
                          ? 'bg-rose-100 text-rose-600'
                          : 'bg-amber-100 text-amber-800';
                    return (
                      <li
                        key={tx.id}
                        className="flex items-center justify-between gap-2 rounded-xl bg-purple-50/80 px-3 py-2 text-xs"
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <p className="font-bold text-[#1f0647] truncate">{tx.method || 'UPI Payment'}</p>
                            <span className={`rounded-full px-1.5 py-0.5 text-[9px] font-extrabold shrink-0 ${statusStyle}`}>
                              {tx.status}
                            </span>
                          </div>
                          <p className="text-[10px] text-purple-700 truncate">
                            {tx.timestamp}
                            {tx.utrNumber ? ` · UTR: ${tx.utrNumber}` : ''}
                          </p>
                        </div>
                        <span className="font-display text-sm font-black text-[#4305a8] tabular-nums shrink-0">
                          +{formatINR(tx.amount)}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}
          </section>
        </form>
      </div>

      {/* Open Phone Payment App + Submit Proof Modal */}
      {pendingPayment && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#18033b]/65 backdrop-blur-sm p-0 sm:p-4"
          onClick={() => {
            setHasOpenedPaymentPage(false);
            setPendingPayment(null);
          }}
        >
          <div
            className="animate-sheet-up w-full max-w-md max-h-[92vh] overflow-y-auto rounded-t-3xl sm:rounded-3xl bg-white p-5 shadow-2xl border border-purple-200 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="flex h-10 w-10 items-center justify-center rounded-2xl purple-card-glossy text-white">
                  <Smartphone className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-display text-lg font-extrabold text-[#1f0647]">
                    {paymentStep === 'pay' ? 'Select UPI App to Pay' : 'Send UTR & Screenshot'}
                  </h3>
                  <p className="text-xs text-purple-700">
                    {paymentStep === 'pay'
                      ? `Step 1 of 2 · ${pendingPayment.methodName}`
                      : `Step 2 of 2 · ${chosenAppName || pendingPayment.methodName}`}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setHasOpenedPaymentPage(false);
                  setPendingPayment(null);
                }}
                aria-label="Close payment sheet"
                className="flex h-8 w-8 items-center justify-center rounded-full bg-purple-100 text-purple-900 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="purple-card-glossy rounded-2xl p-4 text-center text-white">
              <p className="text-xs font-semibold text-purple-100">Amount to Pay</p>
              <p className="font-display text-3xl font-black text-[#ffe135] tabular-nums mt-0.5">
                {formatINR(pendingPayment.amount)}
              </p>
              <div className="mt-1.5 inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-[11px] font-bold text-purple-100">
                <span className="truncate">UPI: {merchantUpiId}</span>
                <button
                  type="button"
                  onClick={handleCopyUpi}
                  className="inline-flex items-center gap-0.5 text-amber-300 hover:text-amber-200 cursor-pointer shrink-0"
                >
                  <Copy className="h-3 w-3" />
                  <span>{copiedUpi ? 'Copied' : 'Copy'}</span>
                </button>
              </div>
            </div>

            {paymentStep === 'pay' ? (
              <>
                {/* Auto-Generated Amount-Locked QR + Optional Admin-Uploaded QR */}
                <div className="flex flex-col items-center rounded-2xl bg-purple-50 border border-purple-200 p-3.5 text-center space-y-2.5">
                  <p className="text-[11px] font-extrabold uppercase tracking-wider text-purple-800">
                    Scan QR Code to Pay {formatINR(pendingPayment.amount)}
                  </p>
                  {merchantQrDataUrl ? (
                    <div className="grid grid-cols-2 gap-2.5 w-full">
                      <div className="flex flex-col items-center gap-1.5 rounded-2xl bg-white p-2 border border-purple-200 shadow-sm">
                        <UpiQrCode
                          upiId={merchantUpiId}
                          payeeName={merchantName}
                          amount={pendingPayment.amount}
                          note="PT Money Wallet Recharge"
                          sizeClass="h-32 w-32"
                          alt="Auto-generated UPI QR code"
                        />
                        <span className="text-[10px] font-extrabold text-[#5b0ee3]">
                          Auto QR (Exact ₹)
                        </span>
                      </div>
                      <div className="flex flex-col items-center gap-1.5 rounded-2xl bg-white p-2 border border-purple-200 shadow-sm">
                        <img
                          src={merchantQrDataUrl}
                          alt="Admin uploaded UPI QR code"
                          className="h-32 w-32 object-contain rounded-xl"
                        />
                        <span className="text-[10px] font-extrabold text-purple-700">
                          Uploaded QR
                        </span>
                      </div>
                    </div>
                  ) : (
                    <div className="rounded-2xl bg-white p-2 border border-purple-200 shadow-sm">
                      <UpiQrCode
                        upiId={merchantUpiId}
                        payeeName={merchantName}
                        amount={pendingPayment.amount}
                        note="PT Money Wallet Recharge"
                        sizeClass="h-44 w-44"
                        alt="Auto-generated UPI QR code"
                      />
                    </div>
                  )}
                  <p className="text-[11px] font-semibold text-purple-800/80">
                    {merchantName} · Scan with any UPI app or tap below
                  </p>
                </div>

                {/* Step 1: UPI App Icons */}
                <div className="space-y-2.5">
                  <p className="text-xs font-extrabold uppercase tracking-wider text-purple-800">
                    Tap Any UPI App to Complete Payment
                  </p>
                  <div className="grid grid-cols-2 gap-2.5">
                    <a
                      href={buildUpiUrl('tez', pendingPayment.amount, 'Google Pay', merchantUpiId, merchantName)}
                      onClick={() => {
                        setChosenAppName('Google Pay');
                        setHasOpenedPaymentPage(true);
                      }}
                      className="soft-white-card flex items-center gap-2.5 rounded-2xl px-3 py-3 text-xs font-extrabold text-[#1f0647] hover:border-purple-400 active:scale-[0.98] transition"
                    >
                      <GPayAppIcon />
                      <div className="min-w-0">
                        <p className="truncate">Google Pay</p>
                        <p className="text-[10px] font-semibold text-purple-600">Tap to pay</p>
                      </div>
                    </a>
                    <a
                      href={buildUpiUrl('phonepe', pendingPayment.amount, 'PhonePe', merchantUpiId, merchantName)}
                      onClick={() => {
                        setChosenAppName('PhonePe');
                        setHasOpenedPaymentPage(true);
                      }}
                      className="soft-white-card flex items-center gap-2.5 rounded-2xl px-3 py-3 text-xs font-extrabold text-[#1f0647] hover:border-purple-400 active:scale-[0.98] transition"
                    >
                      <PhonePeAppIcon />
                      <div className="min-w-0">
                        <p className="truncate">PhonePe</p>
                        <p className="text-[10px] font-semibold text-purple-600">Tap to pay</p>
                      </div>
                    </a>
                    <a
                      href={buildUpiUrl('paytmmp', pendingPayment.amount, 'Paytm', merchantUpiId, merchantName)}
                      onClick={() => {
                        setChosenAppName('Paytm');
                        setHasOpenedPaymentPage(true);
                      }}
                      className="soft-white-card flex items-center gap-2.5 rounded-2xl px-3 py-3 text-xs font-extrabold text-[#1f0647] hover:border-purple-400 active:scale-[0.98] transition"
                    >
                      <PaytmAppIcon />
                      <div className="min-w-0">
                        <p className="truncate">Paytm</p>
                        <p className="text-[10px] font-semibold text-purple-600">Tap to pay</p>
                      </div>
                    </a>
                    <a
                      href={buildUpiUrl('upi', pendingPayment.amount, pendingPayment.methodName, merchantUpiId, merchantName)}
                      onClick={() => {
                        setChosenAppName('Any UPI App');
                        setHasOpenedPaymentPage(true);
                      }}
                      className="soft-white-card flex items-center gap-2.5 rounded-2xl px-3 py-3 text-xs font-extrabold text-[#1f0647] hover:border-purple-400 active:scale-[0.98] transition"
                    >
                      <BhimUpiAppIcon />
                      <div className="min-w-0">
                        <p className="truncate">Any UPI App</p>
                        <p className="text-[10px] font-semibold text-purple-600">BHIM / All</p>
                      </div>
                    </a>
                  </div>
                  <p className="text-[11px] text-purple-800/80 leading-relaxed pt-0.5">
                    {hasOpenedPaymentPage
                      ? `Payment (${chosenAppName || pendingPayment.methodName}) complete karne ke baad neeche "Payment Ho Gaya — Enter UTR & Screenshot" button par tap karein.`
                      : 'Pehle kisi bhi UPI app par tap karke payment page par jayein — uske baad hi "Payment Ho Gaya — Enter UTR & Screenshot" option dikhega.'}
                  </p>
                </div>

                <div className="space-y-2 pt-1">
                  {hasOpenedPaymentPage && (
                    <button
                      type="button"
                      onClick={() => {
                        setPaymentStep('proof');
                      }}
                      className="gold-btn-glossy flex w-full items-center justify-center gap-2 rounded-full py-3.5 text-sm font-extrabold text-[#2b0c59] cursor-pointer"
                    >
                      <CheckCircle2 className="h-4 w-4" />
                      <span>Payment Ho Gaya — Enter UTR &amp; Screenshot</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setHasOpenedPaymentPage(false);
                      setPendingPayment(null);
                    }}
                    className="w-full rounded-full bg-purple-100 py-2.5 text-xs font-extrabold text-[#370394] hover:bg-purple-200 cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              </>
            ) : (
              <>
                {/* Step 2: UTR Number & Screenshot Proof (shown after payment) */}
                <div className="flex items-center justify-between gap-2 rounded-2xl bg-emerald-50 border border-emerald-200 px-3.5 py-2.5 text-xs font-bold text-emerald-900">
                  <span className="truncate">
                    Payment via <strong>{chosenAppName || pendingPayment.methodName}</strong>
                  </span>
                  <span className="shrink-0 rounded-full bg-white px-2 py-0.5 text-[10px] font-extrabold text-emerald-700 border border-emerald-200">
                    Step 2/2
                  </span>
                </div>

                <div className="rounded-2xl bg-purple-50/90 border border-purple-200 p-3.5 space-y-3">
                  <div>
                    <label
                      htmlFor="recharge-utr"
                      className="block text-xs font-bold text-[#2b0c59] mb-1"
                    >
                      UTR / Transaction Reference Number *
                    </label>
                    <input
                      id="recharge-utr"
                      type="text"
                      inputMode="text"
                      autoFocus
                      placeholder="Enter 12-digit UTR number"
                      value={utrInput}
                      onChange={(e) => {
                        setUtrInput(e.target.value);
                        if (proofError) setProofError('');
                      }}
                      className="w-full rounded-xl bg-white border border-purple-300 px-3.5 py-2.5 text-sm font-bold text-[#1f0647] placeholder:text-purple-400 outline-none focus:border-[#6414ec] tabular-nums"
                    />
                  </div>

                  <div>
                    <span className="block text-xs font-bold text-[#2b0c59] mb-1">
                      Payment Screenshot (Upload Proof)
                    </span>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleScreenshotChange}
                      className="hidden"
                    />
                    {screenshotDataUrl ? (
                      <div className="flex items-center gap-3 rounded-xl bg-white border border-emerald-300 p-2">
                        <img
                          src={screenshotDataUrl}
                          alt="Payment proof"
                          className="h-14 w-14 rounded-lg object-cover border border-purple-200 shrink-0"
                        />
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-extrabold text-emerald-700 truncate">
                            Screenshot attached
                          </p>
                          <p className="text-[10px] text-purple-700 truncate">{screenshotName}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setScreenshotDataUrl('');
                            setScreenshotName('');
                          }}
                          aria-label="Remove screenshot"
                          className="flex h-8 w-8 items-center justify-center rounded-lg bg-rose-50 text-rose-600 cursor-pointer shrink-0"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        disabled={uploadingShot}
                        onClick={() => fileInputRef.current?.click()}
                        className="flex w-full items-center justify-center gap-2 rounded-xl border-2 border-dashed border-purple-300 bg-white py-3.5 text-xs font-extrabold text-[#5208d6] hover:bg-purple-50 transition cursor-pointer disabled:opacity-60"
                      >
                        <ImagePlus className="h-4 w-4" />
                        <span>
                          {uploadingShot ? 'Uploading...' : 'Tap to Upload Payment Screenshot'}
                        </span>
                      </button>
                    )}
                  </div>

                  {proofError && (
                    <p className="text-xs font-bold text-rose-600">{proofError}</p>
                  )}
                </div>

                <div className="space-y-2 pt-1">
                  <button
                    type="button"
                    onClick={handleConfirmPaid}
                    className="gold-btn-glossy flex w-full items-center justify-center gap-2 rounded-full py-3.5 text-sm font-extrabold text-[#2b0c59] cursor-pointer"
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    <span>Submit UTR &amp; Screenshot</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setProofError('');
                      setPaymentStep('pay');
                    }}
                    className="w-full rounded-full bg-purple-100 py-2.5 text-xs font-extrabold text-[#370394] hover:bg-purple-200 cursor-pointer"
                  >
                    ← Back to Payment Apps
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* Confirmation Receipt Modal */}
      {successReceipt && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
          onClick={() => setSuccessReceipt(null)}
        >
          <div
            className="animate-sheet-up w-full max-w-xs rounded-3xl bg-white p-6 text-center shadow-2xl border border-purple-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-amber-100 text-amber-600">
              <Clock className="h-8 w-8" />
            </div>
            <h3 className="font-display text-xl font-extrabold text-[#1f0647]">
              Payment Proof Submitted
            </h3>
            <p className="font-display text-3xl font-black text-[#5208d6] mt-1 tabular-nums">
              {formatINR(successReceipt.amount)}
            </p>
            <p className="text-xs font-bold text-purple-800 mt-1.5">
              UTR: {successReceipt.utr}
              {successReceipt.hasShot ? ' · Screenshot Attached' : ''}
            </p>
            <p className="text-[11px] font-medium text-purple-700 mt-1.5">
              Payment verification ke baad amount jaldi aapke wallet mein add ho jayega. Status aap Recent Recharges ya Account History mein dekh sakte hain.
            </p>
            <div className="mt-5 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  setSuccessReceipt(null);
                  onNavigate('home');
                }}
                className="purple-btn-glossy rounded-full py-2.5 text-xs font-extrabold text-white cursor-pointer"
              >
                Go Home
              </button>
              <button
                type="button"
                onClick={() => setSuccessReceipt(null)}
                className="rounded-full bg-purple-100 py-2.5 text-xs font-extrabold text-[#370394] hover:bg-purple-200 cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
