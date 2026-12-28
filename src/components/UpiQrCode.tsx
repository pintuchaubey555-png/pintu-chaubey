import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';

export function buildStandardUpiUri({
  upiId,
  payeeName,
  amount,
  note,
}: {
  upiId: string;
  payeeName?: string;
  amount?: number;
  note?: string;
}): string {
  const params = new URLSearchParams({
    pa: upiId.trim(),
    pn: (payeeName || 'PT Money').trim(),
    cu: 'INR',
  });
  if (amount && Number.isFinite(amount) && amount > 0) {
    params.set('am', amount.toFixed(2));
  }
  if (note && note.trim()) {
    params.set('tn', note.trim());
  }
  return `upi://pay?${params.toString()}`;
}

export function UpiQrCode({
  upiId,
  payeeName = 'PT Money',
  amount,
  note,
  sizeClass = 'h-36 w-36',
  alt = 'UPI QR Code',
}: {
  upiId: string;
  payeeName?: string;
  amount?: number;
  note?: string;
  sizeClass?: string;
  alt?: string;
}) {
  const [dataUrl, setDataUrl] = useState<string>('');
  const valid = Boolean(upiId && upiId.trim().includes('@'));

  useEffect(() => {
    let active = true;
    if (!valid) {
      setDataUrl('');
      return () => {
        active = false;
      };
    }
    const uri = buildStandardUpiUri({ upiId, payeeName, amount, note });
    QRCode.toDataURL(uri, {
      width: 360,
      margin: 2,
      errorCorrectionLevel: 'M',
      color: {
        dark: '#1f0647',
        light: '#ffffff',
      },
    })
      .then((url) => {
        if (active) setDataUrl(url);
      })
      .catch(() => {
        if (active) setDataUrl('');
      });
    return () => {
      active = false;
    };
  }, [valid, upiId, payeeName, amount, note]);

  if (!valid) {
    return (
      <div
        className={`${sizeClass} flex items-center justify-center rounded-xl bg-purple-50 border border-dashed border-purple-300 text-center p-2 text-[10px] font-bold text-purple-700`}
      >
        Valid UPI ID dalein (e.g. name@ybl)
      </div>
    );
  }

  if (!dataUrl) {
    return (
      <div
        className={`${sizeClass} flex items-center justify-center rounded-xl bg-purple-50 border border-purple-200 text-[10px] font-bold text-purple-600 animate-pulse`}
      >
        Generating...
      </div>
    );
  }

  return (
    <img
      src={dataUrl}
      alt={alt}
      className={`${sizeClass} object-contain rounded-xl bg-white`}
    />
  );
}
