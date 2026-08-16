import React from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import BackgroundGlow from '../components/BackgroundGlow';
import ToastContainer from '../components/ToastContainer';

export default function MainLayout() {
  const location = useLocation();
  const isPreviewPage = location.pathname === '/portfolio-preview';

  return (
    <div className="relative min-h-screen flex flex-col justify-between overflow-x-hidden selection:bg-orange-500/30 selection:text-orange-200">
      <BackgroundGlow />
      {!isPreviewPage && <Navbar />}
      <ToastContainer />
      
      <main className={`flex-1 relative z-10 ${isPreviewPage ? 'pt-0' : 'pt-16'}`}>
        <Outlet />
      </main>

      {!isPreviewPage && <Footer />}
    </div>
  );
}
