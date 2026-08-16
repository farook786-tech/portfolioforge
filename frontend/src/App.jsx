import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { PortfolioProvider } from './context/PortfolioContext';
import { ToastProvider } from './context/ToastContext';
import MainLayout from './layouts/MainLayout';
import Home from './pages/Home';
import AIPortfolio from './pages/AIPortfolio';
import ManualPortfolio from './pages/ManualPortfolio';
import ResumeBuilder from './pages/ResumeBuilder';
import ATSChecker from './pages/ATSChecker';
import PortfolioPreview from './pages/PortfolioPreview';

export default function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <PortfolioProvider>
          <Routes>
            <Route element={<MainLayout />}>
              <Route path="/" element={<Home />} />
              <Route path="/ai-portfolio" element={<AIPortfolio />} />
              <Route path="/manual-portfolio" element={<ManualPortfolio />} />
              <Route path="/resume-builder" element={<ResumeBuilder />} />
              <Route path="/ats-checker" element={<ATSChecker />} />
              <Route path="/portfolio-preview" element={<PortfolioPreview />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Route>
          </Routes>
        </PortfolioProvider>
      </ToastProvider>
    </BrowserRouter>
  );
}
