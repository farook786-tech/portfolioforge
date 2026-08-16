import React from 'react';
import { Link } from 'react-router-dom';
import { Zap, Sparkles, FileText, CheckCircle2, Github, Shield } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="border-t border-[#28283A]/70 bg-[#060608] relative z-10 pt-16 pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10 mb-12">
          {/* Brand Col */}
          <div className="space-y-4 md:col-span-1">
            <Link to="/" className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-primary to-amber-500 flex items-center justify-center shadow-md shadow-orange-500/20">
                <Zap className="w-4 h-4 text-white fill-white" />
              </div>
              <span className="font-display font-bold text-lg text-white">PortfolioForge</span>
            </Link>
            <p className="text-xs text-[#6E6E82] leading-relaxed">
              Build your professional identity in minutes with AI-powered portfolio websites, ATS-optimized resumes, and live previews.
            </p>
            <div className="flex items-center gap-2 text-xs text-emerald-400 bg-emerald-950/40 border border-emerald-800/40 px-2.5 py-1 rounded-full w-max">
              <Shield className="w-3.5 h-3.5" />
              <span>Zero-Exposure AI Security</span>
            </div>
          </div>

          {/* Creation Tools */}
          <div>
            <h4 className="font-display font-semibold text-xs tracking-wider uppercase text-white mb-4">
              Creation Tools
            </h4>
            <ul className="space-y-2.5 text-xs text-[#6E6E82]">
              <li>
                <Link to="/ai-portfolio" className="hover:text-primary transition-colors flex items-center gap-1.5">
                  <Sparkles className="w-3 h-3 text-primary" /> AI Portfolio Builder
                </Link>
              </li>
              <li>
                <Link to="/manual-portfolio" className="hover:text-primary transition-colors">
                  Manual Portfolio Builder
                </Link>
              </li>
              <li>
                <Link to="/resume-builder" className="hover:text-primary transition-colors flex items-center gap-1.5">
                  <FileText className="w-3 h-3 text-emerald-400" /> Professional Resume Maker
                </Link>
              </li>
              <li>
                <Link to="/ats-checker" className="hover:text-primary transition-colors flex items-center gap-1.5">
                  <CheckCircle2 className="w-3 h-3 text-cyan-400" /> ATS Resume Scanner
                </Link>
              </li>
            </ul>
          </div>

          {/* Supported Themes */}
          <div>
            <h4 className="font-display font-semibold text-xs tracking-wider uppercase text-white mb-4">
              Portfolio Themes
            </h4>
            <ul className="space-y-2 text-xs text-[#6E6E82]">
              <li><span className="text-[#8B5CF6] font-medium">Midnight</span> — Indigo & Violet</li>
              <li><span className="text-[#F97316] font-medium">Ember</span> — Sunset Orange</li>
              <li><span className="text-[#10B981] font-medium">Forest</span> — Emerald & Mint</li>
              <li><span className="text-[#06B6D4] font-medium">Ocean</span> — Cyan & Azure</li>
              <li><span className="text-[#F43F5E] font-medium">Rose</span> — Twilight Neon</li>
            </ul>
          </div>

          {/* Exports & Features */}
          <div>
            <h4 className="font-display font-semibold text-xs tracking-wider uppercase text-white mb-4">
              Export Formats
            </h4>
            <ul className="space-y-2 text-xs text-[#6E6E82]">
              <li>Standalone Clean HTML5</li>
              <li>ZIP Web Package (index.html)</li>
              <li>ATS-Optimized PDF</li>
              <li>Microsoft Word (.docx)</li>
              <li>Structured JSON Portfolio</li>
            </ul>
          </div>
        </div>

        <div className="border-t border-[#28283A]/50 pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#6E6E82]">
          <p>&copy; {new Date().getFullYear()} PortfolioForge. Production-ready AI Portfolio & Resume Architecture.</p>
          <div className="flex items-center gap-4">
            <span className="text-[#4A4A5A]">FastAPI &bull; React &bull; Tailwind &bull; OpenAI</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
