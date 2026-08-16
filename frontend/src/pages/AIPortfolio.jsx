import React, { useState, useMemo } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { usePortfolio, defaultPortfolioData } from '../context/PortfolioContext';
import { useToast } from '../context/ToastContext';
import { aiService } from '../services/aiService';
import { resumeService } from '../services/resumeService';
import BackButton from '../components/BackButton';
import StepIndicator from '../components/StepIndicator';
import ThemeSelector from '../components/ThemeSelector';
import LoadingOverlay from '../components/LoadingOverlay';
import {
  ExperienceList,
  InternshipsList,
  EducationList,
  ProjectsList,
  CertificationsList,
  AchievementsList,
  LanguagesList
} from '../components/DynamicList';
import { normalizeExternalUrl } from '../utils/helpers';
import {
  Sparkles,
  Upload,
  FileText,
  Image,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  X,
  User,
  Check,
  Code2,
  Briefcase,
  GraduationCap,
  Award,
  Layers,
  HelpCircle,
  FileCode,
  AlertCircle,
  Trophy,
  Languages
} from 'lucide-react';

export default function AIPortfolio() {
  const navigate = useNavigate();
  const { portfolioData, setPortfolioData, theme, setTheme, setCreationMode } = usePortfolio();
  const { toast } = useToast();

  const [currentStep, setCurrentStep] = useState(1); // 1: Upload, 2: Review ("Here's What We Found"), 3: Theme
  const [inputMode, setInputMode] = useState('upload'); // 'upload' or 'paste'
  const [resumeFile, setResumeFile] = useState(null);
  const [photoFile, setPhotoFile] = useState(null);
  const [resumeText, setResumeText] = useState('');
  const [uploadedFileName, setUploadedFileName] = useState('');
  const [fileStats, setFileStats] = useState(null);
  const [photoPreview, setPhotoPreview] = useState(portfolioData.photo || '');
  const [isProcessing, setIsProcessing] = useState(false);
  const [processingStage, setProcessingStage] = useState('Analyzing Resume Document...');
  const [skillInput, setSkillInput] = useState('');
  const [activeReviewTab, setActiveReviewTab] = useState('personal');
  const [isDragging, setIsDragging] = useState(false);
  const [showRegenConfirm, setShowRegenConfirm] = useState(false);

  // State to store the deterministic rule-based fields extracted during parse.
  // These provide a guaranteed fallback for phone/linkedin/github if AI returns empty.
  const [ruleBasedFields, setRuleBasedFields] = useState({});

  // True when the current portfolio already holds content from a real extraction.
  // Compare against truly-empty defaultPortfolioData (not demo data).
  const hasUserContent = useMemo(() => {
    // If any meaningful personal/content field is non-empty, user has content
    return Boolean(
      portfolioData.name ||
      portfolioData.email ||
      portfolioData.phone ||
      portfolioData.summary ||
      (portfolioData.skills || []).length > 0 ||
      (portfolioData.experience || []).length > 0 ||
      (portfolioData.internships || []).length > 0 ||
      (portfolioData.education || []).length > 0 ||
      (portfolioData.projects || []).length > 0
    );
  }, [portfolioData]);

  const steps = [
    { title: 'Upload Resume' },
    { title: 'Review Extraction' },
    { title: 'Theme & Build' },
  ];

  // Handle Resume File Selection
  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    console.log("Resume:", file);
    console.log("Resume name:", file?.name);
    console.log("Resume type:", file?.type);
    console.log("Resume size:", file?.size);

    setResumeFile(file);
    setUploadedFileName(file.name);
    setFileStats({
      name: file.name,
      size: (file.size / 1024).toFixed(1) + ' KB',
      type: file.type || 'document'
    });
    toast.info(`Selected ${file.name}. Click 'Analyze & Extract Resume' to proceed.`);
  };

  // Drag and drop handlers
  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (!file) return;

    console.log("Resume dropped:", file);
    console.log("Resume name:", file?.name);
    console.log("Resume type:", file?.type);
    console.log("Resume size:", file?.size);

    setResumeFile(file);
    setUploadedFileName(file.name);
    setFileStats({
      name: file.name,
      size: (file.size / 1024).toFixed(1) + ' KB',
      type: file.type || 'document'
    });
    toast.info(`Loaded ${file.name}. Click 'Analyze & Extract Resume' to proceed.`);
  };

  // Handle Optional Photo Upload (kept strictly separate from resume)
  const handlePhotoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      toast.error('Please upload a valid image file (PNG, JPG, WebP).');
      return;
    }

    console.log("Profile photo:", file?.name);
    setPhotoFile(file);

    const reader = new FileReader();
    reader.onload = () => {
      setPhotoPreview(reader.result);
      setPortfolioData((prev) => ({ ...prev, photo: reader.result }));
      toast.success('Profile photo uploaded (Optional).');
    };
    reader.readAsDataURL(file);
  };

  const clearPhoto = () => {
    setPhotoFile(null);
    setPhotoPreview('');
    setPortfolioData((prev) => ({ ...prev, photo: '' }));
    toast.info('Profile photo removed. Text-based monogram will be used.');
  };

  // Step 1 -> Step 2: Complete Pipeline Execution
  const runExtraction = async () => {
    let extractedRawText = resumeText;

    let extractedBasicFields = {};

    if (inputMode === 'upload') {
      if (!resumeFile) {
        toast.error('Please select a resume file (PDF, DOCX, TXT) to upload.');
        return;
      }

      console.log("Resume:", resumeFile);
      console.log("Resume name:", resumeFile?.name);
      console.log("Resume type:", resumeFile?.type);
      console.log("Resume size:", resumeFile?.size);
      console.log("Profile photo:", photoFile?.name || 'None');

      setIsProcessing(true);
      setProcessingStage('Reading document & extracting text...');

      try {
        const parseRes = await resumeService.parseResumeFile(resumeFile, photoFile);
        
        if (!parseRes.success || !parseRes.text || parseRes.text.trim().length < 30) {
          throw new Error(parseRes.message || 'Unable to extract text from this resume. Please upload a text-based document.');
        }

        extractedRawText = parseRes.text;
        setResumeText(parseRes.text);
        if (parseRes.extracted_fields) {
          extractedBasicFields = parseRes.extracted_fields;
          setRuleBasedFields(parseRes.extracted_fields);
          console.log('[RULE_BASED] Captured basic fields:', parseRes.extracted_fields);
        }
        console.log('[RESUME_PARSE] Parsed successfully. Characters:', parseRes.characters, 'Pages/Blocks:', parseRes.pages);
      } catch (err) {
        console.error('[RESUME_PARSE] Error:', err);
        setIsProcessing(false);
        toast.error(err.message || 'Failed to extract text from resume file.');
        return;
      }
    } else {
      if (!resumeText.trim() || resumeText.trim().length < 30) {
        toast.error('Please paste your resume text (at least 30 characters).');
        return;
      }
      setIsProcessing(true);
    }

    // Phase 2: Send extracted text to AI for structured factual extraction
    setProcessingStage('Extracting verified credentials & structuring details...');

    try {
      console.log('[AI_EXTRACTION] Requesting structured extraction for text length:', extractedRawText.length);
      const aiRes = await aiService.extractResume(extractedRawText, photoPreview);

      if (aiRes.success && aiRes.extracted_data) {
        console.log('[AI_EXTRACTION] Structured extraction complete. Name:', aiRes.extracted_data.name, 'Skills:', aiRes.extracted_data.skills?.length);
        const extracted = aiRes.extracted_data;
        const currentRuleFields = { ...ruleBasedFields, ...extractedBasicFields };

        // ── PRIORITY MERGE LOGIC ──────────────────────────────────────────────
        // Data priority: rule-based (deterministic) > AI extraction > empty
        // RULE: An empty AI value MUST NEVER overwrite a valid rule-based value.
        // This ensures phone, LinkedIn, GitHub from the raw resume are always preserved.
        const mergeField = (aiValue, ruleValue) => {
          const ai = (aiValue || '').trim();
          return ai || (ruleValue || '').trim();
        };

        // Build clean extraction result using empty base (NOT demo data).
        const cleanExtracted = {
          // Structural defaults (section order, visibility) only
          sectionOrder: defaultPortfolioData.sectionOrder,
          sectionVisibility: { ...defaultPortfolioData.sectionVisibility },
          customSections: [],
          photo: photoPreview || extracted.photo || '',
          // AI extraction results — with rule-based fallback for key fields
          name: (extracted.name || currentRuleFields.name || '').trim(),
          title: (extracted.title || '').trim(),
          summary: (() => {
            const rawSum = (extracted.summary || '').trim();
            const rawAbout = (extracted.about || '').trim();
            if (rawSum && rawSum !== rawAbout && rawSum.length <= 110 && !rawAbout.startsWith(rawSum)) {
              return rawSum;
            }
            const candTitle = (extracted.title || currentRuleFields.title || '').trim();
            const candSkills = extracted.skills || [];
            const topSkills = candSkills.slice(0, 3).join(', ');
            if (candTitle && topSkills) {
              return `${candTitle} specializing in ${topSkills}.`;
            }
            if (candTitle) {
              return `Professional ${candTitle} dedicated to building modern engineering solutions.`;
            }
            if (rawAbout) {
              const first = rawAbout.split(/(?<=[.!?])\s+/)[0].trim();
              return first.length <= 100 ? first : first.slice(0, 97) + '...';
            }
            return '';
          })(),
          about: (extracted.about || extracted.summary || '').trim(),
          email: mergeField(extracted.email, currentRuleFields.email),
          location: mergeField(extracted.location, currentRuleFields.location),
          phone: mergeField(extracted.phone, currentRuleFields.phone),
          linkedin: normalizeExternalUrl(
            mergeField(extracted.linkedin, currentRuleFields.linkedin)
          ),
          github: normalizeExternalUrl(
            mergeField(extracted.github, currentRuleFields.github)
          ),
          website: normalizeExternalUrl(
            mergeField(extracted.website, currentRuleFields.website)
          ),
          skills: extracted.skills || [],
          experience: extracted.experience || [],
          internships: extracted.internships || [],
          education: extracted.education || [],
          projects: extracted.projects || [],
          certifications: extracted.certifications || [],
          achievements: extracted.achievements || [],
          languages: extracted.languages || [],
        };

        console.log('[MERGE] phone:', cleanExtracted.phone, '| linkedin:', cleanExtracted.linkedin, '| github:', cleanExtracted.github);
        setPortfolioData(cleanExtracted);
        toast.success('Resume successfully analyzed! Review your details below.');
        setCurrentStep(2);
      } else {
        throw new Error('AI extraction returned invalid data.');
      }
    } catch (err) {
      console.error('[AI_EXTRACTION] Error:', err);
      toast.error(err.message || 'AI extraction failed. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  // Step 1 -> Step 2: guard against silently overwriting manual edits.
  const handleStartExtraction = () => {
    if (hasUserContent) {
      setShowRegenConfirm(true);
      return;
    }
    runExtraction();
  };

  const handleConfirmRegenerate = () => {
    setShowRegenConfirm(false);
    runExtraction();
  };

  // Review Field Change
  const handleFieldChange = (field, value) => {
    setPortfolioData((prev) => ({ ...prev, [field]: value }));
  };

  // Skills Manager
  const handleAddSkill = (e) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      const val = skillInput.replace(',', '').trim();
      if (val && !portfolioData.skills?.includes(val)) {
        setPortfolioData((prev) => ({
          ...prev,
          skills: [...(prev.skills || []), val]
        }));
        setSkillInput('');
      }
    }
  };

  const handleRemoveSkill = (skillToRemove) => {
    setPortfolioData((prev) => ({
      ...prev,
      skills: (prev.skills || []).filter((s) => s !== skillToRemove)
    }));
  };

  // Final generation trigger
  const handleFinalGenerate = () => {
    setPortfolioData((prev) => ({
      ...prev,
      linkedin: normalizeExternalUrl(prev.linkedin),
      github: normalizeExternalUrl(prev.github),
      website: normalizeExternalUrl(prev.website),
    }));
    setCreationMode('ai');
    toast.success('Portfolio generated from your resume!');
    navigate('/portfolio-preview');
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-6 sm:py-10">
      <BackButton to="/" label="Back to Home" />

      <LoadingOverlay
        isOpen={isProcessing}
        title="Extracting Resume Details"
        stages={[
          'Reading Resume...',
          'Extracting Contact Information...',
          'Analyzing Sections...',
          'Extracting Experience & Internships...',
          'Extracting Projects...',
          'Extracting Skills...',
          'Extracting Education...',
          'Extracting Certifications...',
          'Generating Portfolio...'
        ]}
      />

      {/* Regeneration Safety Confirmation */}
      {showRegenConfirm && (
        <div className="fixed inset-0 z-[250] bg-black/75 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="bg-[#0E0E12] border border-[#28283A] rounded-2xl w-full max-w-md shadow-2xl overflow-hidden">
            <div className="px-6 pt-5 pb-4 border-b border-[#28283A] flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-amber-500/15 border border-amber-500/40 flex items-center justify-center flex-shrink-0">
                <AlertCircle className="w-4 h-4 text-amber-400" />
              </div>
              <div>
                <h3 className="font-display font-bold text-sm text-white">Regenerate Portfolio?</h3>
                <p className="text-[11px] text-[#6E6E82]">AI resume extraction</p>
              </div>
            </div>
            <div className="px-6 py-5">
              <p className="text-xs text-[#F0F0F4] leading-relaxed">
                Regenerating may replace your current content edits.
              </p>
              <p className="text-[11.5px] text-[#6E6E82] leading-relaxed mt-2">
                Any manual changes you made to this portfolio will be overwritten by a fresh extraction of the resume. This cannot be undone.
              </p>
            </div>
            <div className="px-6 py-4 border-t border-[#28283A] flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setShowRegenConfirm(false)}
                className="btn-secondary text-xs"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmRegenerate}
                className="btn-primary text-xs"
              >
                Regenerate
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="text-center mb-8">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-orange-500/10 border border-orange-500/20 text-primary text-xs font-semibold mb-3">
          <Sparkles className="w-3.5 h-3.5" /> AI Resume Pipeline
        </div>
        <h1 className="font-display font-bold text-2xl sm:text-4xl text-white mb-2">
          Turn Your Resume Into a Portfolio
        </h1>
        <p className="text-xs sm:text-sm text-[#6E6E82] max-w-2xl mx-auto leading-relaxed">
          Upload your resume and let AI extract your experience, skills, projects, education, certifications, and professional details to create your portfolio.
        </p>
      </div>

      <StepIndicator
        steps={steps}
        currentStep={currentStep}
        onStepClick={(s) => {
          if (s === 2 && !portfolioData.name && !resumeText) {
            toast.info('Please upload or extract your resume first.');
            return;
          }
          setCurrentStep(s);
        }}
      />

      <div className="glass-card p-6 sm:p-8">
        {/* =========================================================
            STEP 1: UPLOAD RESUME & BACKGROUND (PRIMARY SOURCE)
            ========================================================= */}
        {currentStep === 1 && (
          <div className="space-y-6 animate-in fade-in duration-300">
            {/* Mode Switcher */}
            <div className="flex items-center justify-between border-b border-[#28283A] pb-3">
              <div>
                <h2 className="font-display font-bold text-base text-white">Upload Your Resume</h2>
                <p className="text-xs text-[#6E6E82]">Supported files: PDF &bull; DOCX &bull; TXT (up to 10MB)</p>
              </div>

              <div className="flex items-center gap-1 bg-[#16161C] p-1 rounded-lg border border-[#28283A]">
                <button
                  type="button"
                  onClick={() => setInputMode('upload')}
                  className={`text-xs px-3 py-1 rounded-md font-semibold font-display transition-colors ${
                    inputMode === 'upload' ? 'bg-primary text-white' : 'text-[#6E6E82] hover:text-white'
                  }`}
                >
                  Upload File
                </button>
                <button
                  type="button"
                  onClick={() => setInputMode('paste')}
                  className={`text-xs px-3 py-1 rounded-md font-semibold font-display transition-colors ${
                    inputMode === 'paste' ? 'bg-primary text-white' : 'text-[#6E6E82] hover:text-white'
                  }`}
                >
                  Paste Text
                </button>
              </div>
            </div>

            {/* File Upload Mode */}
            {inputMode === 'upload' && (
              <div className="space-y-4">
                <div
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                  className={`border-2 border-dashed rounded-2xl p-8 text-center transition-all ${
                    isDragging
                      ? 'border-primary bg-primary/10 scale-[1.01]'
                      : 'border-[#28283A] hover:border-primary/60 bg-[#0E0E12]/60'
                  }`}
                >
                  <input
                    type="file"
                    id="resume-upload-input"
                    accept=".pdf,.docx,.txt"
                    className="hidden"
                    onChange={handleFileChange}
                  />
                  <label
                    htmlFor="resume-upload-input"
                    className="cursor-pointer flex flex-col items-center justify-center space-y-3"
                  >
                    <div className={`w-14 h-14 rounded-2xl bg-[#16161C] border ${isDragging ? 'border-primary text-primary' : 'border-[#28283A] text-primary'} flex items-center justify-center shadow-lg shadow-orange-500/10 transition-transform`}>
                      <Upload className="w-6 h-6" />
                    </div>
                    <div className="space-y-1">
                      <div className="text-sm font-bold text-white font-display">
                        {uploadedFileName ? uploadedFileName : 'Click to Upload Resume or Drag & Drop'}
                      </div>
                      <div className="text-xs text-[#6E6E82]">
                        Multi-page PDF &bull; Word DOCX with tables &bull; Plain text
                      </div>
                    </div>
                  </label>
                </div>

                {fileStats && (
                  <div className="bg-[#16161C] border border-[#28283A] rounded-xl p-3.5 flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2 text-emerald-400">
                      <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
                      <span className="font-semibold text-white">{fileStats.name}</span>
                      <span className="text-[#6E6E82]">({fileStats.size})</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setResumeFile(null);
                        setUploadedFileName('');
                        setFileStats(null);
                        setResumeText('');
                      }}
                      className="text-[#6E6E82] hover:text-rose-400 text-xs font-semibold"
                    >
                      Remove
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* Paste Text Mode */}
            {inputMode === 'paste' && (
              <div className="space-y-2">
                <label className="block text-[11px] uppercase font-bold text-[#6E6E82]">
                  Paste Complete Resume Content
                </label>
                <textarea
                  className="form-input font-mono text-xs leading-relaxed"
                  rows={9}
                  placeholder="Paste your resume text here (experience, skills, projects, education, certifications, achievements)..."
                  value={resumeText}
                  onChange={(e) => setResumeText(e.target.value)}
                />
              </div>
            )}

            {/* Optional Profile Photo (Completely Separate from Resume Document) */}
            <div className="pt-2">
              <div className="flex items-center justify-between mb-2">
                <label className="text-[11px] uppercase font-bold text-[#6E6E82]">
                  Add Profile Photo <span className="text-[#4A4A5A] lowercase">(optional)</span>
                </label>
              </div>

              <div className="flex items-center gap-4 bg-[#16161C] border border-[#28283A] p-3.5 rounded-xl">
                {photoPreview ? (
                  <div className="relative">
                    <img
                      src={photoPreview}
                      alt="Profile preview"
                      className="w-12 h-12 rounded-full object-cover border-2 border-primary"
                    />
                    <button
                      type="button"
                      onClick={clearPhoto}
                      className="absolute -top-1 -right-1 w-4 h-4 bg-rose-500 text-white rounded-full flex items-center justify-center text-[10px] hover:bg-rose-600"
                    >
                      <X className="w-2.5 h-2.5" />
                    </button>
                  </div>
                ) : (
                  <div className="w-12 h-12 rounded-full bg-[#0E0E12] border border-[#28283A] flex items-center justify-center text-[#6E6E82]">
                    <User className="w-5 h-5" />
                  </div>
                )}

                <div className="flex-1">
                  <input
                    type="file"
                    id="profile-photo-input"
                    accept="image/*"
                    className="hidden"
                    onChange={handlePhotoUpload}
                  />
                  <label
                    htmlFor="profile-photo-input"
                    className="btn-secondary text-xs cursor-pointer inline-flex items-center gap-1.5 !py-1 !px-3"
                  >
                    <Image className="w-3.5 h-3.5" />
                    <span>{photoPreview ? 'Change Photo' : 'Upload Photo'}</span>
                  </label>
                  <p className="text-[10.5px] text-[#6E6E82] mt-1">
                    If omitted, a clean text-based hero is rendered in your portfolio.
                  </p>
                </div>
              </div>
            </div>

            {/* Submit Step 1 */}
            <div className="pt-4 border-t border-[#28283A] flex items-center justify-between">
              <div className="text-[11px] text-[#6E6E82]">
                Zero-Fabrication Guarantee &bull; Never invents missing data
              </div>
              <button
                type="button"
                onClick={handleStartExtraction}
                disabled={isProcessing}
                className="btn-primary flex items-center gap-2"
              >
                <span>Analyze & Extract Resume</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* =========================================================
            STEP 2: EXTRACTION REVIEW SCREEN ("HERE'S WHAT WE FOUND")
            ========================================================= */}
        {currentStep === 2 && (
          <div className="space-y-6 animate-in fade-in duration-300">
            <div className="border-b border-[#28283A] pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <div className="inline-flex items-center gap-1.5 text-emerald-400 text-xs font-semibold mb-1">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Resume Successfully Analyzed
                </div>
                <h2 className="font-display font-bold text-lg text-white flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-primary" /> Here's What We Found
                </h2>
                <p className="text-xs text-[#6E6E82]">
                  Review and make optional edits to the extracted details before finalizing your portfolio.
                </p>
              </div>
            </div>

            {/* Review Section Tabs */}
            <div className="flex border-b border-[#28283A] bg-[#0E0E12] px-3 overflow-x-auto text-xs font-semibold rounded-lg">
              {[
                { id: 'personal', label: 'Personal Details', icon: User },
                { id: 'about', label: 'About', icon: FileText },
                { id: 'experience', label: `Experience (${portfolioData.experience?.length || 0})`, icon: Briefcase },
                { id: 'internships', label: `Internships (${portfolioData.internships?.length || 0})`, icon: Award },
                { id: 'projects', label: `Projects (${portfolioData.projects?.length || 0})`, icon: Layers },
                { id: 'education', label: `Education (${portfolioData.education?.length || 0})`, icon: GraduationCap },
                { id: 'skills', label: `Skills (${portfolioData.skills?.length || 0})`, icon: Code2 },
                { id: 'certifications', label: `Certifications (${portfolioData.certifications?.length || 0})`, icon: Award },
                { id: 'achievements', label: `Achievements (${portfolioData.achievements?.length || 0})`, icon: Trophy },
                { id: 'languages', label: `Languages (${portfolioData.languages?.length || 0})`, icon: Languages },
              ].map((tab) => {
                const Icon = tab.icon;
                const isActive = activeReviewTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveReviewTab(tab.id)}
                    className={`py-3 px-3.5 border-b-2 font-display flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                      isActive
                        ? 'border-primary text-primary font-bold'
                        : 'border-transparent text-[#6E6E82] hover:text-white'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Tab 1: Personal Details */}
            {activeReviewTab === 'personal' && (
              <div className="space-y-4 animate-in fade-in duration-200">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-[10px] uppercase font-bold text-[#6E6E82] mb-1">Full Name</label>
                    <input
                      className="form-input text-xs"
                      value={portfolioData.name || ''}
                      onChange={(e) => handleFieldChange('name', e.target.value)}
                      placeholder="e.g. Alex Morgan"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] uppercase font-bold text-[#6E6E82] mb-1">Professional Job Title</label>
                    <input
                      className="form-input text-xs"
                      value={portfolioData.title || ''}
                      onChange={(e) => handleFieldChange('title', e.target.value)}
                      placeholder="e.g. Senior Full-Stack Engineer"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] uppercase font-bold text-[#6E6E82] mb-1">Professional Bio / Summary</label>
                  <textarea
                    className="form-input text-xs leading-relaxed"
                    rows={3}
                    value={portfolioData.summary || ''}
                    onChange={(e) => handleFieldChange('summary', e.target.value)}
                    placeholder="Brief background summary..."
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-[10px] uppercase font-bold text-[#6E6E82] mb-1">Email</label>
                    <input
                      className="form-input text-xs"
                      type="email"
                      value={portfolioData.email || ''}
                      onChange={(e) => handleFieldChange('email', e.target.value)}
                      placeholder="email@example.com"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] uppercase font-bold text-[#6E6E82] mb-1">Phone</label>
                    <input
                      className="form-input text-xs"
                      value={portfolioData.phone || ''}
                      onChange={(e) => handleFieldChange('phone', e.target.value)}
                      placeholder="+1 (555) 000-0000"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-[10px] uppercase font-bold text-[#6E6E82] mb-1">Location</label>
                    <input
                      className="form-input text-xs"
                      value={portfolioData.location || ''}
                      onChange={(e) => handleFieldChange('location', e.target.value)}
                      placeholder="City, State / Country"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] uppercase font-bold text-[#6E6E82] mb-1">Website URL</label>
                    <input
                      className="form-input text-xs"
                      value={portfolioData.website || ''}
                      onChange={(e) => handleFieldChange('website', e.target.value)}
                      placeholder="https://yourwebsite.com"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-[10px] uppercase font-bold text-[#6E6E82] mb-1">LinkedIn URL</label>
                    <input
                      className="form-input text-xs"
                      value={portfolioData.linkedin || ''}
                      onChange={(e) => handleFieldChange('linkedin', e.target.value)}
                      placeholder="https://linkedin.com/in/username"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] uppercase font-bold text-[#6E6E82] mb-1">GitHub URL</label>
                    <input
                      className="form-input text-xs"
                      value={portfolioData.github || ''}
                      onChange={(e) => handleFieldChange('github', e.target.value)}
                      placeholder="https://github.com/username"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Tab 2: About */}
            {activeReviewTab === 'about' && (
              <div className="space-y-3 animate-in fade-in duration-200">
                <label className="block text-[10px] uppercase font-bold text-[#6E6E82] mb-1">About Me</label>
                <textarea
                  className="form-input text-xs leading-relaxed"
                  rows={5}
                  value={portfolioData.about || ''}
                  onChange={(e) => handleFieldChange('about', e.target.value)}
                  placeholder={portfolioData.summary || 'Describe your professional background here...'}
                />
                <p className="text-[10.5px] text-[#6E6E82]">
                  Used for the &quot;About Me&quot; portfolio section. If left empty, your Professional Summary is shown instead.
                </p>
              </div>
            )}

            {/* Tab 3: Experience */}
            {activeReviewTab === 'experience' && (
              <ExperienceList
                items={portfolioData.experience || []}
                onChange={(next) => setPortfolioData((prev) => ({ ...prev, experience: next }))}
              />
            )}

            {/* Tab 4: Internships */}
            {activeReviewTab === 'internships' && (
              <InternshipsList
                items={portfolioData.internships || []}
                onChange={(next) => setPortfolioData((prev) => ({ ...prev, internships: next }))}
              />
            )}

            {/* Tab 5: Projects */}
            {activeReviewTab === 'projects' && (
              <ProjectsList
                items={portfolioData.projects || []}
                onChange={(next) => setPortfolioData((prev) => ({ ...prev, projects: next }))}
              />
            )}

            {/* Tab 6: Education */}
            {activeReviewTab === 'education' && (
              <EducationList
                items={portfolioData.education || []}
                onChange={(next) => setPortfolioData((prev) => ({ ...prev, education: next }))}
              />
            )}

            {/* Tab 7: Skills */}
            {activeReviewTab === 'skills' && (
              <div className="space-y-3 animate-in fade-in duration-200">
                <label className="block text-[10px] uppercase font-bold text-[#6E6E82] mb-1">
                  Extracted Skills (Type and press Enter or comma to add more)
                </label>
                <input
                  className="form-input text-xs mb-2"
                  placeholder="e.g. React, Python, Docker..."
                  value={skillInput}
                  onChange={(e) => setSkillInput(e.target.value)}
                  onKeyDown={handleAddSkill}
                />
                <div className="flex flex-wrap gap-1.5">
                  {(portfolioData.skills || []).map((skill, idx) => (
                    <span
                      key={idx}
                      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#16161C] border border-[#28283A] text-xs text-[#F0F0F4]"
                    >
                      {skill}
                      <button
                        type="button"
                        onClick={() => handleRemoveSkill(skill)}
                        className="text-[#6E6E82] hover:text-rose-400"
                      >
                        &times;
                      </button>
                    </span>
                  ))}
                  {(!portfolioData.skills || portfolioData.skills.length === 0) && (
                    <p className="text-xs text-[#6E6E82]">No skills extracted. You can type above to add skills.</p>
                  )}
                </div>
              </div>
            )}

            {/* Tab 8: Certifications */}
            {activeReviewTab === 'certifications' && (
              <CertificationsList
                items={portfolioData.certifications || []}
                onChange={(next) => setPortfolioData((prev) => ({ ...prev, certifications: next }))}
              />
            )}

            {/* Tab 9: Achievements */}
            {activeReviewTab === 'achievements' && (
              <AchievementsList
                items={portfolioData.achievements || []}
                onChange={(next) => setPortfolioData((prev) => ({ ...prev, achievements: next }))}
              />
            )}

            {/* Tab 10: Languages */}
            {activeReviewTab === 'languages' && (
              <LanguagesList
                items={portfolioData.languages || []}
                onChange={(next) => setPortfolioData((prev) => ({ ...prev, languages: next }))}
              />
            )}

            {/* Step 2 Actions */}
            <div className="pt-6 border-t border-[#28283A] flex justify-between">
              <button
                type="button"
                onClick={() => setCurrentStep(1)}
                className="btn-secondary"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Back to Upload</span>
              </button>
              <button
                type="button"
                onClick={() => setCurrentStep(3)}
                className="btn-primary flex items-center gap-2"
              >
                <span>Continue to Theme</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* =========================================================
            STEP 3: THEME SELECTION & GENERATE
            ========================================================= */}
        {currentStep === 3 && (
          <div className="space-y-6 animate-in fade-in duration-300">
            <div className="border-b border-[#28283A] pb-4">
              <h2 className="font-display font-bold text-lg text-white">Choose Your Theme</h2>
              <p className="text-xs text-[#6E6E82]">
                Select a visual design style. You can also switch themes instantly inside the live preview later.
              </p>
            </div>

            <ThemeSelector
              selectedTheme={theme}
              onSelectTheme={(t) => setTheme(t)}
            />

            <div className="pt-6 border-t border-[#28283A] flex justify-between">
              <button
                type="button"
                onClick={() => setCurrentStep(2)}
                className="btn-secondary"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Back to Review</span>
              </button>
              <button
                type="button"
                onClick={handleFinalGenerate}
                className="btn-primary !py-3 !px-8 text-sm flex items-center gap-2 shadow-xl shadow-orange-500/25"
              >
                <Sparkles className="w-4 h-4" />
                <span>Generate My Portfolio</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Non-Mandatory Cross-Tool Discovery CTA */}
      <div className="mt-8 bg-[#0E0E12]/60 border border-[#28283A] rounded-2xl p-5 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
            <FileText className="w-4 h-4" />
          </div>
          <div>
            <div className="text-xs font-bold text-white">Looking to audit your resume for job applications?</div>
            <div className="text-[11px] text-[#6E6E82]">Run a free scan against live job descriptions to check your ATS match.</div>
          </div>
        </div>

        <Link
          to="/ats-checker"
          className="btn-secondary text-xs !py-2 !px-4 flex items-center gap-1.5 flex-shrink-0"
        >
          <span>Open ATS Checker</span>
          <ArrowRight className="w-3.5 h-3.5 text-cyan-400" />
        </Link>
      </div>
    </div>
  );
}
