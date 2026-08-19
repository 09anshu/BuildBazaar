import React from 'react';
import { Link } from 'react-router-dom';

const Footer = () => {
  return (
    <footer className="bg-surface-container-highest w-full py-xl mt-xl border-t border-outline-variant">
      <div className="max-w-[1280px] mx-auto px-4 md:px-margin-desktop grid grid-cols-1 md:grid-cols-4 gap-gutter text-on-surface font-body-md">
        
        <div className="col-span-1 md:col-span-4 mb-sm flex items-center gap-3">
          <img src="/buildbazaarlogo.svg" alt="BuildBazaar Logo" className="h-8 w-auto" />
          <span className="font-headline-md text-headline-md font-bold text-primary">BuildBazaar</span>
        </div>

        <div>
          <p className="text-on-surface-variant mb-xs">© {new Date().getFullYear()} BuildBazaar Industrial Supply. All rights reserved.</p>
        </div>

        <div className="flex flex-col space-y-xs">
          <Link to="/info/terms" className="text-on-surface-variant hover:underline transition-all">Terms of Service</Link>
          <Link to="/info/privacy" className="text-on-surface-variant hover:underline transition-all">Privacy Policy</Link>
        </div>

        <div className="flex flex-col space-y-xs">
          <Link to="/info/shipping-rates" className="text-on-surface-variant hover:underline transition-all">Shipping Rates & Policies</Link>
          <Link to="/contact" className="text-on-surface-variant hover:underline transition-all">Contact</Link>
        </div>

      </div>
    </footer>
  );
};

export default Footer;
