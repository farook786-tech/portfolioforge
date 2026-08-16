import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  Sparkles,
  Layers,
  FileText,
  CheckCircle2,
  Eye,
  Menu,
  X,
  Zap
} from 'lucide-react';

export default function Navbar() {
  const location = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 10);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { name: 'AI Portfolio', path: '/ai-portfolio', icon: Sparkles },
    { name: 'Manual Builder', path: '/manual-portfolio', icon: Layers },
    { name: 'Resume Maker', path: '/resume-builder', icon: FileText },
    { name: 'ATS Checker', path: '/ats-checker', icon: CheckCircle2 },
    { name: 'Live Preview', path: '/portfolio-preview', icon: Eye },
  ];

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'bg-[#060608]/90 backdrop-blur-xl border-b border-[#28283A]/80 shadow-2xl shadow-black/60'
          : 'bg-[#060608]/70 backdrop-blur-md border-b border-[#28283A]/40'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Brand Logo */}
        <Link
          to="/"
          className="flex items-center gap-2.5 group cursor-pointer"
          onClick={() => setMobileMenuOpen(false)}
        >
          <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-primary to-amber-500 flex items-center justify-center shadow-lg shadow-orange-500/20 group-hover:scale-105 transition-transform">
            <Zap className="w-4 h-4 text-white fill-white" />
          </div>
          <div className="flex flex-col">
            <span className="font-display font-bold text-base tracking-tight text-white group-hover:text-primary-light transition-colors">
              PortfolioForge
            </span>
          </div>
        </Link>

        {/* Desktop Nav Items */}
        <div className="hidden md:flex items-center gap-1.5 bg-[#0E0E12]/80 border border-[#28283A]/80 p-1.5 rounded-xl backdrop-blur-md">
          {navLinks.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold font-display transition-all ${
                  isActive
                    ? 'bg-gradient-to-r from-primary to-primary-dark text-white shadow-md shadow-orange-500/25'
                    : 'text-[#6E6E82] hover:text-[#F0F0F4] hover:bg-[#16161C]'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-white' : 'text-[#6E6E82]'}`} />
                {item.name}
              </Link>
            );
          })}
        </div>

        {/* Action Button */}
        <div className="hidden lg:flex items-center gap-3">
          <Link
            to="/ai-portfolio"
            className="btn-primary text-xs !py-2 !px-4 flex items-center gap-1.5 shadow-md shadow-orange-500/20"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Create AI Portfolio</span>
          </Link>
        </div>

        {/* Mobile Menu Toggle */}
        <div className="md:hidden flex items-center">
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 rounded-lg bg-[#16161C] border border-[#28283A] text-[#F0F0F4] hover:text-primary transition-colors"
            aria-label="Toggle navigation menu"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-[#0E0E12] border-b border-[#28283A] px-4 py-4 space-y-2 animate-in fade-in slide-in-from-top-4 duration-200">
          {navLinks.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => setMobileMenuOpen(false)}
                className={`flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-primary text-white font-semibold'
                    : 'text-[#6E6E82] hover:bg-[#16161C] hover:text-white'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{item.name}</span>
              </Link>
            );
          })}
          <div className="pt-2 border-t border-[#28283A]">
            <Link
              to="/ai-portfolio"
              onClick={() => setMobileMenuOpen(false)}
              className="w-full btn-primary text-xs !py-2.5 justify-center flex items-center gap-1.5"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Create AI Portfolio</span>
            </Link>
          </div>
        </div>
      )}
    </nav>
  );
}
