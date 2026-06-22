import React from 'react';
import PropTypes from 'prop-types';
import { Navbar } from './Navbar.jsx';
import { Footer } from './Footer.jsx';
import { ToastContainer } from './ui/Toast.jsx';

/**
 * Layout — application shell that wraps every page.
 * Renders the sticky Navbar at top, page content in a flex-1 main area,
 * the Footer at bottom, and the ToastContainer for notifications.
 *
 * NO sidebar per PRD FR-009.
 *
 * @param {{ children: React.ReactNode }} props
 * @returns {React.ReactElement}
 */
export function Layout({ children }) {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />
      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
        {children}
      </main>
      <Footer />
      <ToastContainer />
    </div>
  );
}

Layout.propTypes = {
  children: PropTypes.node.isRequired,
};

export default Layout;
