import React, { useState } from 'react';
import { CheckCircle2, Mail, ShieldCheck } from 'lucide-react';
import { signInWithGoogle } from '../../lib/firebase';
import type { User } from 'firebase/auth';

function GoogleLogoIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5 shrink-0" aria-hidden="true">
      <path
        fill="#EA4335"
        d="M12 10.2v3.9h5.5c-.2 1.2-1.5 3.6-5.5 3.6-3.3 0-6-2.7-6-6.1s2.7-6.1 6-6.1c1.9 0 3.1.8 3.9 1.5l2.6-2.5C16.8 2.9 14.6 2 12 2 6.5 2 2 6.5 2 12s4.5 10 10 10c5.8 0 9.6-4.1 9.6-9.8 0-.7-.1-1.2-.2-1.8H12z"
      />
      <path
        fill="#4285F4"
        d="M21.4 10.4c.1.5.2 1.1.2 1.8 0 5.7-3.8 9.8-9.6 9.8v-4.3c4 0 5.3-2.4 5.5-3.6H12v-3.9h9.4z"
      />
      <path
        fill="#FBBC05"
        d="M6 12c0-.7.1-1.4.4-2L3.3 7.6C2.5 9 2 10.5 2 12s.5 3 1.3 4.4L6.4 14c-.3-.6-.4-1.3-.4-2z"
      />
      <path
        fill="#34A853"
        d="M12 22c2.7 0 5-.9 6.6-2.4l-3.2-2.5c-.9.6-2 1-3.4 1-2.6 0-4.8-1.7-5.6-4.1L3.3 16.4C4.9 19.7 8.2 22 12 22z"
      />
    </svg>
  );
}

export function AuthScreen({
  onSuccess,
}: {
  onSuccess: (user: User) => void;
}) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleGoogleLogin = async () => {
    setError('');
    setLoading(true);
    try {
      const user = await signInWithGoogle();
      onSuccess(user);
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      if (msg.includes('popup-closed-by-user')) {
        setError('Sign-in popup band ho gaya. Dobara koshish karein.');
      } else if (msg.includes('popup-blocked')) {
        setError('Browser ne popup block kar diya. Popups allow karein aur dobara try karein.');
      } else if (msg.includes('network-request-failed')) {
        setError('Internet connection check karein aur dobara koshish karein.');
      } else {
        setError('Google login fail hua. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full purple-hero-bg flex flex-col items-center justify-center px-4 py-8">
      {/* PT Money Brand Lockup */}
      <div className="flex flex-col items-center mb-6 text-white text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl gold-btn-glossy text-[#2b0c59] font-display text-3xl font-black shadow-xl mb-3">
          PT
        </div>
        <h1 className="font-display text-3xl sm:text-4xl font-black tracking-tight leading-none">
          PT Money
        </h1>
        <p className="text-sm font-semibold text-purple-100 mt-1.5 max-w-xs">
          Earning plans, daily tasks, lucky spins &amp; wallet — all in one place
        </p>
      </div>

      {/* Main White/Lavender Purple Premium Card */}
      <div className="w-full max-w-[400px] rounded-[28px] bg-[#faf6ff] p-6 sm:p-7 shadow-[0_24px_60px_-14px_rgba(31,6,71,0.65)] border-2 border-purple-200 space-y-5">
        <div className="text-center space-y-1">
          <div className="mx-auto mb-2 flex h-12 w-12 items-center justify-center rounded-2xl bg-purple-100 text-[#5b0ee3]">
            <Mail className="h-6 w-6" />
          </div>
          <h2 className="font-display text-2xl font-black text-[#1f0647]">
            Login with Gmail
          </h2>
          <p className="text-xs sm:text-sm font-medium text-purple-900/75">
            Apne Google / Gmail account se turant sign in karein.
          </p>
        </div>

        {/* Highlights */}
        <ul className="lavender-info-card rounded-2xl p-4 space-y-2 text-xs sm:text-sm font-semibold text-[#240a4d]">
          <li className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 fill-[#16a34a] text-white shrink-0" />
            <span>One-tap secure Gmail login</span>
          </li>
          <li className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 fill-[#16a34a] text-white shrink-0" />
            <span>Profile &amp; wallet cloud sync</span>
          </li>
          <li className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 fill-[#16a34a] text-white shrink-0" />
            <span>Instant access to VIP, Spin &amp; Team</span>
          </li>
        </ul>

        {error && (
          <p className="rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-xs font-bold text-rose-600 text-center">
            {error}
          </p>
        )}

        {/* Primary Google / Gmail Sign-In Button */}
        <button
          type="button"
          disabled={loading}
          onClick={handleGoogleLogin}
          className="flex w-full items-center justify-center gap-3 rounded-full bg-white border-2 border-[#d4bbff] hover:border-[#6414ec] py-3.5 px-5 text-sm sm:text-base font-extrabold text-[#1f0647] shadow-[0_8px_20px_-6px_rgba(79,8,198,0.28)] active:scale-[0.985] disabled:opacity-60 transition cursor-pointer"
        >
          <GoogleLogoIcon />
          <span>{loading ? 'Opening Gmail...' : 'Continue with Google (Gmail)'}</span>
        </button>

        <div className="flex items-center justify-center gap-1.5 text-[11px] font-semibold text-purple-800/75 pt-1">
          <ShieldCheck className="h-4 w-4 text-[#5b0ee3]" />
          <span>Protected by Google Sign-In</span>
        </div>
      </div>
    </div>
  );
}
