import React from 'react';

/**
 * Footer — simple site footer anchored to the bottom of the layout.
 */
export function Footer() {
  return (
    <footer className="bg-white border-t border-slate-200 mt-auto">
      <div className="max-w-7xl mx-auto px-4 py-6 text-center">
        <p className="text-slate-500 text-sm">
          &copy; {new Date().getFullYear()} FlavorVault. All rights reserved.
        </p>
        <p className="text-slate-400 text-xs mt-1">
          Built with React + Tailwind CSS
        </p>
      </div>
    </footer>
  );
}

export default Footer;
