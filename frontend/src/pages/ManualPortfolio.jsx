import React from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { usePortfolio } from '../context/PortfolioContext';
import { useToast } from '../context/ToastContext';
import BackButton from '../components/BackButton';
import PortfolioEditor from '../components/PortfolioEditor';
import { normalizeExternalUrl } from '../utils/helpers';
import {
  Layers,
  Eye,
  ArrowRight,
  FileText
} from 'lucide-react';

export default function ManualPortfolio() {
  const navigate = useNavigate();
  const { portfolioData, setPortfolioData, setCreationMode } = usePortfolio();
  const { toast } = useToast();

  const handleGenerate = () => {
    if (!portfolioData.name?.trim() || !portfolioData.title?.trim()) {
      toast.error('Name and Job Title are required to build your portfolio.');
      return;
    }

    setPortfolioData((prev) => ({
      ...prev,
      linkedin: normalizeExternalUrl(prev.linkedin),
      github: normalizeExternalUrl(prev.github),
      website: normalizeExternalUrl(prev.website),
    }));
    setCreationMode('manual');
    toast.success('Portfolio built successfully!');
    navigate('/portfolio-preview');
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-6 sm:py-10">
      <BackButton to="/" label="Back to Home" />

      <div className="text-center mb-8">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-500/10 border border-purple-500/20 text-secondary text-xs font-semibold mb-3">
          <Layers className="w-3.5 h-3.5" /> Manual Portfolio Builder
        </div>
        <h1 className="font-display font-bold text-2xl sm:text-3xl text-white mb-2">
          Build Your Custom Portfolio
        </h1>
        <p className="text-xs sm:text-sm text-[#6E6E82]">
          Add, edit, delete and reorder every section &mdash; all without uploading a resume.
        </p>
      </div>

      <div className="glass-card p-6 sm:p-8">
        <PortfolioEditor
          data={portfolioData}
          onChange={setPortfolioData}
        />

        <div className="pt-6 border-t border-[#28283A] flex justify-end mt-6">
          <button
            type="button"
            onClick={handleGenerate}
            className="btn-primary !py-3 !px-8 text-sm flex items-center gap-2 shadow-xl shadow-orange-500/25"
          >
            <Eye className="w-4 h-4" />
            <span>View Portfolio Preview</span>
          </button>
        </div>
      </div>

      {/* Cross-Tool Discovery Card */}
      <div className="mt-8 bg-[#0E0E12]/60 border border-[#28283A] rounded-2xl p-5 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
            <FileText className="w-4 h-4" />
          </div>
          <div>
            <div className="text-xs font-bold text-white">Need an ATS-friendly resume to accompany your portfolio?</div>
            <div className="text-[11px] text-[#6E6E82]">Use our Resume Maker with live preview and instant Word/PDF downloads.</div>
          </div>
        </div>

        <Link
          to="/resume-builder"
          className="btn-secondary text-xs !py-2 !px-4 flex items-center gap-1.5 flex-shrink-0"
        >
          <span>Open Resume Maker</span>
          <ArrowRight className="w-3.5 h-3.5 text-emerald-400" />
        </Link>
      </div>
    </div>
  );
}
