import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Sparkles,
  Layers,
  FileText,
  CheckCircle2,
  ArrowRight,
  Zap,
  Palette,
  Download,
  ShieldCheck,
  Check,
  FileSearch,
  MonitorCheck
} from 'lucide-react';
import { PORTFOLIO_THEMES } from '../styles/themes';

export default function Home() {
  const navigate = useNavigate();

  const toolCards = [
    {
      title: 'AI Portfolio Builder',
      desc: 'Upload your resume and let AI create your professional portfolio automatically.',
      icon: Sparkles,
      color: 'from-orange-500 to-amber-500',
      accentColor: 'text-primary',
      path: '/ai-portfolio',
      btnText: 'Create AI Portfolio',
      badge: 'Fastest Workflow'
    },
    {
      title: 'Manual Portfolio Builder',
      desc: 'Build and customize your portfolio manually with complete control.',
      icon: Layers,
      color: 'from-indigo-500 to-purple-600',
      accentColor: 'text-indigo-400',
      path: '/manual-portfolio',
      btnText: 'Build Manually',
      badge: 'Full Granular Control'
    },
    {
      title: 'Resume Maker',
      desc: 'Create a professional, ATS-friendly resume from scratch.',
      icon: FileText,
      color: 'from-emerald-500 to-teal-600',
      accentColor: 'text-emerald-400',
      path: '/resume-builder',
      btnText: 'Create Resume',
      badge: 'ATS-Optimized'
    },
    {
      title: 'ATS Resume Checker',
      desc: 'Upload your existing resume and check how well it matches a target job.',
      icon: CheckCircle2,
      color: 'from-cyan-500 to-blue-600',
      accentColor: 'text-cyan-400',
      path: '/ats-checker',
      btnText: 'Check ATS Score',
      badge: 'Scan & Audit'
    }
  ];

  const userScenarios = [
    {
      title: 'I have a resume and want a portfolio.',
      solution: 'AI Portfolio Builder',
      desc: 'Upload your existing PDF or Word resume once. We extract all credentials and build a live portfolio in seconds.',
      path: '/ai-portfolio',
      icon: Sparkles,
      color: 'text-primary'
    },
    {
      title: 'I want to build my portfolio manually.',
      solution: 'Manual Builder',
      desc: 'Hand-craft every role, skill, and showcase project with full section reordering and live updates.',
      path: '/manual-portfolio',
      icon: Layers,
      color: 'text-secondary'
    },
    {
      title: 'I need an ATS-friendly resume.',
      solution: 'Resume Maker',
      desc: 'Draft a recruiter-approved resume with instant PDF and Word (.docx) export capabilities.',
      path: '/resume-builder',
      icon: FileText,
      color: 'text-emerald-400'
    },
    {
      title: 'I already have a resume and want to check ATS score.',
      solution: 'ATS Checker',
      desc: 'Audit your resume against specific job postings to discover missing keywords and optimize your match score.',
      path: '/ats-checker',
      icon: CheckCircle2,
      color: 'text-cyan-400'
    }
  ];

  return (
    <div className="space-y-24 pb-20">
      {/* Hero Section */}
      <section className="pt-16 pb-10 sm:pt-24 sm:pb-14 text-center max-w-5xl mx-auto px-4 relative">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-orange-500/10 border border-orange-500/20 text-primary text-xs font-semibold tracking-wide mb-6 animate-in fade-in duration-500">
          <Zap className="w-3.5 h-3.5" />
          <span>Professional Identity Toolkit</span>
        </div>

        <h1 className="font-display font-bold text-4xl sm:text-6xl lg:text-7xl tracking-tight leading-[1.08] mb-6">
          Build Your Professional <br />
          <span className="bg-gradient-to-r from-primary via-amber-400 to-secondary bg-clip-text text-transparent">
            Identity In Minutes
          </span>
        </h1>

        <p className="text-[#6E6E82] text-base sm:text-lg max-w-2xl mx-auto mb-12 leading-relaxed font-normal">
          Create an AI-powered portfolio, build an ATS-friendly resume, and showcase your professional identity — all in one independent toolkit.
        </p>

        {/* Section: Everything You Need to Build Your Professional Identity */}
        <div className="text-left mb-6 max-w-4xl mx-auto">
          <h2 className="font-display font-bold text-xl sm:text-2xl text-white">
            Everything You Need to Build Your Professional Identity
          </h2>
          <p className="text-xs sm:text-sm text-[#6E6E82] mt-1">
            Choose the specific tool you need today. Every tool operates completely independently.
          </p>
        </div>

        {/* 4 Tool Cards with 1-Click Launch */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 max-w-4xl mx-auto text-left">
          {toolCards.map((tool, idx) => {
            const Icon = tool.icon;
            return (
              <div
                key={idx}
                className="glass-card glow-box p-6 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div className={`w-11 h-11 rounded-xl bg-gradient-to-tr ${tool.color} flex items-center justify-center shadow-lg`}>
                      <Icon className="w-5 h-5 text-white" />
                    </div>
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#16161C] border border-[#28283A] text-[#6E6E82]">
                      {tool.badge}
                    </span>
                  </div>

                  <h3 className="font-display font-bold text-lg text-white mb-2">
                    {tool.title}
                  </h3>
                  <p className="text-xs text-[#6E6E82] leading-relaxed mb-6 font-normal">
                    {tool.desc}
                  </p>
                </div>

                <Link
                  to={tool.path}
                  className="btn-primary text-xs !py-2.5 !px-4 flex items-center justify-between group"
                >
                  <span>{tool.btnText}</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </Link>
              </div>
            );
          })}
        </div>
      </section>

      {/* Real User Scenarios Section */}
      <section className="max-w-5xl mx-auto px-4">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#16161C] border border-[#28283A] text-xs text-[#F0F0F4] font-semibold mb-3">
            <MonitorCheck className="w-3.5 h-3.5 text-primary" /> Tailored to Your Current Goal
          </div>
          <h2 className="font-display font-bold text-2xl sm:text-3xl text-white mb-2">
            What Do You Want to Accomplish?
          </h2>
          <p className="text-xs sm:text-sm text-[#6E6E82]">
            Select your scenario and launch straight into the right solution with zero friction.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {userScenarios.map((item, idx) => {
            const Icon = item.icon;
            return (
              <div
                key={idx}
                onClick={() => navigate(item.path)}
                className="bg-[#0E0E12] border border-[#28283A] hover:border-primary/40 rounded-xl p-5 cursor-pointer transition-all hover:bg-[#16161C] flex items-start gap-4 group"
              >
                <div className="w-10 h-10 rounded-lg bg-[#16161C] border border-[#28283A] flex items-center justify-center flex-shrink-0 group-hover:border-primary/50 transition-colors">
                  <Icon className={`w-5 h-5 ${item.color}`} />
                </div>
                <div className="flex-1 space-y-1">
                  <div className="text-xs font-bold text-[#6E6E82] uppercase tracking-wider">
                    {item.solution}
                  </div>
                  <h3 className="font-display font-bold text-sm text-white group-hover:text-primary transition-colors">
                    "{item.title}"
                  </h3>
                  <p className="text-xs text-[#6E6E82] leading-relaxed pt-1">
                    {item.desc}
                  </p>
                </div>
                <ArrowRight className="w-4 h-4 text-[#6E6E82] group-hover:text-white group-hover:translate-x-1 transition-all flex-shrink-0 mt-3" />
              </div>
            );
          })}
        </div>
      </section>

      {/* Themes Showcase Section */}
      <section className="max-w-6xl mx-auto px-4">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-500/10 border border-purple-500/20 text-secondary text-xs font-semibold mb-3">
            <Palette className="w-3.5 h-3.5" /> 8 Modern Aesthetics
          </div>
          <h2 className="font-display font-bold text-2xl sm:text-3xl text-white mb-2">
            Built-In Responsive Themes
          </h2>
          <p className="text-xs sm:text-sm text-[#6E6E82]">
            Standalone HTML portfolios export cleanly with self-contained CSS and instant 1-click theme switching.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {Object.entries(PORTFOLIO_THEMES).slice(0, 8).map(([key, theme]) => (
            <div
              key={key}
              style={{ backgroundColor: theme.bg }}
              className="border border-[#28283A] rounded-xl p-4 flex flex-col justify-between aspect-video relative overflow-hidden group hover:border-primary transition-colors"
            >
              <div>
                <div
                  className="h-1.5 w-12 rounded-full mb-2"
                  style={{ backgroundColor: theme.primary }}
                />
                <div
                  className="h-1 w-20 rounded-full opacity-30"
                  style={{ backgroundColor: theme.textMuted }}
                />
              </div>
              <div className="flex items-center justify-between pt-2 border-t border-white/5">
                <span className="text-xs font-bold font-display" style={{ color: theme.text }}>
                  {theme.name}
                </span>
                <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: theme.primary }} />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Call To Action */}
      <section className="max-w-4xl mx-auto px-4">
        <div className="glass-card glow-box p-8 sm:p-12 text-center relative overflow-hidden bg-gradient-to-b from-[#0E0E12] to-[#16161C]">
          <h2 className="font-display font-bold text-2xl sm:text-4xl text-white mb-3">
            Start With Any Tool Today
          </h2>
          <p className="text-xs sm:text-sm text-[#6E6E82] max-w-xl mx-auto mb-8 leading-relaxed">
            Whether you want an instant portfolio from your resume, a manual builder, an ATS score check, or a brand new resume.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <Link to="/ai-portfolio" className="btn-primary text-xs sm:text-sm !py-3 !px-6 flex items-center gap-2">
              <Sparkles className="w-4 h-4" /> Create AI Portfolio
            </Link>
            <Link to="/ats-checker" className="btn-secondary text-xs sm:text-sm !py-3 !px-6 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-cyan-400" /> Check ATS Score
            </Link>
            <Link to="/resume-builder" className="btn-secondary text-xs sm:text-sm !py-3 !px-6 flex items-center gap-2">
              <FileText className="w-4 h-4 text-emerald-400" /> Create Resume
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
