import React, { useState, useEffect, useCallback } from 'react';
import { Clock, Copy, Check } from 'lucide-react';

const OfferBannerCard = ({ offer }) => {
  const [copied, setCopied] = useState(false);
  const [timeLeft, setTimeLeft] = useState('');

  // Calculate remaining time from offer.validUntil
  const calcTimeLeft = useCallback(() => {
    if (!offer.validUntil) return '';
    const diff = new Date(offer.validUntil) - new Date();
    if (diff <= 0) return '00:00:00';
    const totalHours = Math.floor(diff / 3600000);
    const m = Math.floor((diff % 3600000) / 60000);
    const s = Math.floor((diff % 60000) / 1000);
    if (totalHours >= 24) {
      const days = Math.floor(totalHours / 24);
      const h = totalHours % 24;
      return `${days}d ${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
    }
    return `${String(totalHours).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }, [offer.validUntil]);

  useEffect(() => {
    setTimeLeft(calcTimeLeft());
    const interval = setInterval(() => {
      setTimeLeft(calcTimeLeft());
    }, 1000);
    return () => clearInterval(interval);
  }, [calcTimeLeft]);

  const handleCopy = async (e) => {
    e.stopPropagation();
    if (!offer.discountCode) return;
    try {
      await navigator.clipboard.writeText(offer.discountCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // Fallback for older browsers
      const textarea = document.createElement('textarea');
      textarea.value = offer.discountCode;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    }
  };

  return (
    <div className="flex items-center gap-4 shrink-0 whitespace-nowrap">
      {/* Pulsing green dot */}
      <span className="relative flex h-2.5 w-2.5 shrink-0">
        <span className="absolute inset-0 rounded-full bg-green-500 animate-ping opacity-60" />
        <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-green-600" />
      </span>

      {/* Live offer label */}
      <span className="font-bold text-sm text-[#2d2d2d]">Live offer</span>

      {/* Title pill */}
      <span className="text-xs font-medium text-gray-600 bg-[#f4f4f4] border border-gray-200 px-2.5 py-1 rounded-full">
        {offer.title}
      </span>

      {/* Code pill with copy */}
      {offer.discountCode && (
        <span className="inline-flex items-center gap-1.5 text-xs font-bold font-mono text-[#5B21B6] bg-[#EDE6FD] px-2.5 py-1.5 rounded-full">
          Code: {offer.discountCode}
          <button
            onClick={handleCopy}
            className="p-0 border-none bg-transparent cursor-pointer text-[#5B21B6] flex items-center hover:opacity-70 transition-opacity"
            aria-label="Copy code"
          >
            {copied ? (
              <Check className="h-3.5 w-3.5" />
            ) : (
              <Copy className="h-3.5 w-3.5" />
            )}
          </button>
        </span>
      )}

      {/* Timer — inline */}
      {offer.validUntil && timeLeft && (
        <div className="flex items-center gap-1.5 text-xs text-gray-500">
          <Clock className="h-3.5 w-3.5" />
          <span>Ends in</span>
          <strong className="font-mono font-bold text-[#2d2d2d] tabular-nums">
            {timeLeft}
          </strong>
        </div>
      )}
    </div>
  );
};

export default OfferBannerCard;
