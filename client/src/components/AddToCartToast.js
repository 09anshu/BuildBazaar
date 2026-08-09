import React from 'react';
import { Check } from 'lucide-react';

const AddToCartToast = ({ show, count }) => {
  return (
    <div
      role="status"
      aria-live="polite"
      className={`fixed top-4 left-1/2 z-[100] flex -translate-x-1/2 items-center gap-3 whitespace-nowrap rounded-lg border border-[#e4e4de] bg-white px-4 py-2.5 shadow-[0_2px_10px_rgba(0,0,0,0.14)] transition-all duration-200 ease-out dark:border-[#3a3a36] dark:bg-[#2a2a27] pointer-events-none ${
        show ? 'translate-y-4 scale-100 opacity-100' : '-translate-y-3 scale-95 opacity-0'
      }`}
    >
      <div className="flex h-[30px] w-[30px] shrink-0 items-center justify-center rounded-full bg-[#eaf3de] dark:bg-[#173404]">
        <Check className="h-4 w-4 text-[#27500a] dark:text-[#c0dd97]" strokeWidth={3} />
      </div>
      <div>
        <p className="m-0 text-[13px] font-medium text-[#1a1a1a] dark:text-[#f0f0ec]">Added to cart</p>
      </div>
    </div>
  );
};

export default AddToCartToast;
