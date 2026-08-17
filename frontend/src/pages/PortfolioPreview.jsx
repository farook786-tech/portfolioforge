import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { usePortfolio } from '../context/PortfolioContext';
import { useToast } from '../context/ToastContext';
import { portfolioService } from '../services/portfolioService';
import { generatePortfolioHtml } from '../utils/htmlGenerator';
import { downloadPortfolioHtmlFile, downloadPortfolioZip, slugify } from '../utils/helpers';
import { PORTFOLIO_THEMES } from '../styles/themes';
import EditPortfolioModal from '../components/EditPortfolioModal';
import confetti from 'canvas-confetti';
import {
  PenSquare,
  Palette,
  Download,
  FolderArchive,
  Save,
  Monitor,
  Tablet,
  Smartphone,
  ExternalLink,
  Check,
  Sparkles,
  ChevronDown,
  ArrowLeft
} from 'lucide-react';

export default function PortfolioPreview() {
  const { portfolioData, setPortfolioData, theme, setTheme } = usePortfolio();
  const { toast } = useToast();

  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isThemeOpen, setIsThemeOpen] = useState(false);
  const [deviceView, setDeviceView] = useState('desktop'); // desktop, tablet, mobile
  const [isSaving, setIsSaving] = useState(false);

  // Generate HTML on the fly from current state and active theme
  const srcDoc = useMemo(() => {
    return generatePortfolioHtml(portfolioData, theme);
  }, [portfolioData, theme]);

  const handleThemeChange = (newThemeKey) => {
    setTheme(newThemeKey);
    toast.info(`Applied ${PORTFOLIO_THEMES[newThemeKey]?.name || newThemeKey} theme`);
    setIsThemeOpen(false);
  };

  const handleSaveModal = (updatedData) => {
    // Live update: every edit flows straight into the preview. No toast spam per keystroke.
    setPortfolioData(updatedData);
  };

  // Save to SQLite backend
  const handleSaveToBackend = async () => {
    setIsSaving(true);
    try {
      const res = await portfolioService.savePortfolio(
        portfolioData.name || 'Untitled Portfolio',
        portfolioData.title || '',
        theme,
        portfolioData
      );
      if (res.id) {
        toast.success('Portfolio saved to cloud database!');
        confetti({
          particleCount: 50,
          spread: 60,
          origin: { y: 0.85 },
        });
      }
    } catch (e) {
      console.error(e);
      toast.error(e.message || 'Failed to save portfolio to database.');
    } finally {
      setIsSaving(false);
    }
  };

  // Download Standalone HTML
  const handleDownloadHtml = () => {
    try {
      downloadPortfolioHtmlFile(portfolioData, theme);
      toast.success('Downloaded standalone HTML file!');
      confetti({
        particleCount: 70,
        spread: 70,
        origin: { y: 0.7 },
      });
    } catch (e) {
      console.error(e);
      toast.error('Failed to download HTML file.');
    }
  };

  // Download ZIP
  const handleDownloadZip = async () => {
    try {
      toast.info('Generating ZIP archive...');
      await downloadPortfolioZip(portfolioData, theme);
      toast.success('ZIP package downloaded!');
    } catch (e) {
      console.error(e);
      toast.error('Failed to generate ZIP archive.');
    }
  };

  const deviceWidths = {
    desktop: 'w-full',
    tablet: 'w-full max-w-[768px]',
    mobile: 'w-full max-w-[390px]',
  };

  return (
    <div className="h-screen flex flex-col bg-[#060608] overflow-hidden">
      {/* Edit Modal */}
      <EditPortfolioModal
        isOpen={isEditOpen}
        onClose={() => setIsEditOpen(false)}
        portfolioData={portfolioData}
        onSave={handleSaveModal}
      />

      {/* Control Header Bar */}
      <div className="h-14 border-b border-[#28283A] bg-[#0E0E12] px-2.5 sm:px-6 flex items-center justify-between flex-shrink-0 z-20 gap-1.5 sm:gap-2">
        {/* Left: Home / Back Link & Window Dots */}
        <div className="flex items-center gap-1.5 sm:gap-2.5 min-w-0">
          <Link
            to="/"
            className="flex items-center gap-1 text-xs text-[#6E6E82] hover:text-white transition-colors flex-shrink-0"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Home</span>
          </Link>
          <span className="text-[#28283A] hidden sm:inline">|</span>
          <div className="hidden md:flex items-center gap-1.5 flex-shrink-0">
            <span className="w-2.5 h-2.5 rounded-full bg-rose-500/80 inline-block" />
            <span className="w-2.5 h-2.5 rounded-full bg-amber-500/80 inline-block" />
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500/80 inline-block" />
          </div>
          <div className="text-[11px] sm:text-xs text-[#6E6E82] font-mono truncate max-w-[90px] xs:max-w-[130px] sm:max-w-xs">
            {slugify(portfolioData.name || 'portfolio')}.html
          </div>
        </div>

        {/* Center: Device Switcher */}
        <div className="hidden sm:flex items-center bg-[#16161C] border border-[#28283A] rounded-lg p-0.5 flex-shrink-0">
          <button
            type="button"
            onClick={() => setDeviceView('desktop')}
            className={`p-1.5 rounded text-xs transition-colors ${
              deviceView === 'desktop' ? 'bg-[#28283A] text-white' : 'text-[#6E6E82] hover:text-white'
            }`}
            title="Desktop View"
          >
            <Monitor className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setDeviceView('tablet')}
            className={`p-1.5 rounded text-xs transition-colors ${
              deviceView === 'tablet' ? 'bg-[#28283A] text-white' : 'text-[#6E6E82] hover:text-white'
            }`}
            title="Tablet View"
          >
            <Tablet className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setDeviceView('mobile')}
            className={`p-1.5 rounded text-xs transition-colors ${
              deviceView === 'mobile' ? 'bg-[#28283A] text-white' : 'text-[#6E6E82] hover:text-white'
            }`}
            title="Mobile View"
          >
            <Smartphone className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Right Action Buttons */}
        <div className="flex items-center gap-1 sm:gap-2 flex-shrink-0">
          {/* Quick Edit Button */}
          <button
            type="button"
            onClick={() => setIsEditOpen(true)}
            className="btn-secondary text-xs !py-1.5 !px-2 sm:!px-3 flex items-center gap-1"
            title="Edit Portfolio Sections"
          >
            <PenSquare className="w-3.5 h-3.5 text-primary" />
            <span className="hidden xs:inline sm:inline">Edit</span>
          </button>

          {/* Theme Dropdown Toggle */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setIsThemeOpen(!isThemeOpen)}
              className="btn-secondary text-xs !py-1.5 !px-2 sm:!px-3 flex items-center gap-1"
              title="Change Portfolio Theme"
            >
              <Palette className="w-3.5 h-3.5 text-secondary" />
              <span className="hidden sm:inline">Theme</span>
              <ChevronDown className="w-3 h-3 text-[#6E6E82]" />
            </button>

            {isThemeOpen && (
              <div className="absolute right-0 mt-2 w-48 bg-[#0E0E12] border border-[#28283A] rounded-xl shadow-2xl p-1.5 z-50 animate-in fade-in zoom-in-95 duration-150">
                <div className="px-2 py-1.5 text-[10px] uppercase font-bold text-[#6E6E82] border-b border-[#28283A]">
                  Select Theme
                </div>
                <div className="max-h-60 overflow-y-auto py-1 space-y-0.5">
                  {Object.entries(PORTFOLIO_THEMES).map(([key, item]) => (
                    <button
                      key={key}
                      onClick={() => handleThemeChange(key)}
                      className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs transition-colors ${
                        theme === key ? 'bg-[#1E1E26] text-white font-bold' : 'text-[#6E6E82] hover:bg-[#16161C] hover:text-white'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.primary }} />
                        <span>{item.name}</span>
                      </div>
                      {theme === key && <Check className="w-3.5 h-3.5 text-primary" />}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Save to Backend */}
          <button
            type="button"
            onClick={handleSaveToBackend}
            disabled={isSaving}
            className="btn-secondary text-xs !py-1.5 !px-2 sm:!px-3 flex items-center gap-1"
            title="Save Portfolio to Database"
          >
            <Save className="w-3.5 h-3.5 text-cyan-400" />
            <span className="hidden md:inline">{isSaving ? 'Saving...' : 'Save'}</span>
          </button>

          {/* Download ZIP */}
          <button
            type="button"
            onClick={handleDownloadZip}
            className="btn-secondary text-xs !py-1.5 !px-2 sm:!px-2.5 flex items-center gap-1"
            title="Download ZIP archive with index.html and assets"
          >
            <FolderArchive className="w-3.5 h-3.5 text-amber-400" />
            <span className="hidden lg:inline">ZIP</span>
          </button>

          {/* Download HTML */}
          <button
            type="button"
            onClick={handleDownloadHtml}
            className="btn-primary text-xs !py-1.5 !px-2.5 sm:!px-4 flex items-center gap-1"
            title="Download Standalone HTML File"
          >
            <Download className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Download HTML</span>
            <span className="sm:hidden">HTML</span>
          </button>
        </div>
      </div>

      {/* Frame Container */}
      <div className="flex-1 bg-[#101014] p-1.5 sm:p-4 overflow-hidden flex justify-center items-center">
        <div className={`h-full ${deviceWidths[deviceView]} transition-all duration-300 rounded-lg sm:rounded-xl overflow-hidden shadow-2xl border border-[#28283A] bg-black`}>
          <iframe
            srcDoc={srcDoc}
            title="Live Portfolio Preview"
            className="w-full h-full border-none bg-black"
            sandbox="allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox"
          />
        </div>
      </div>
    </div>
  );
}
