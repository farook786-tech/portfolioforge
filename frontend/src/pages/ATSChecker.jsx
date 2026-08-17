import React, { useState, useRef } from 'react';
import { Link } from 'react-router-dom';
import { useToast } from '../context/ToastContext';
import { atsService } from '../services/atsService';
import { resumeService } from '../services/resumeService';
import ScoreGauge from '../components/ScoreGauge';
import LoadingOverlay from '../components/LoadingOverlay';
import BackButton from '../components/BackButton';
import {
  CheckCircle2,
  Upload,
  Sparkles,
  AlertTriangle,
  Check,
  X,
  TrendingUp,
  FileCheck,
  Zap,
  Copy,
  ChevronRight,
  ShieldCheck,
  ArrowRight
} from 'lucide-react';

export default function ATSChecker() {
  const { toast } = useToast();

  const [resumeText, setResumeText] = useState('');
  const [jobTitle, setJobTitle] = useState('Senior Software Engineer');
  const [jobDescription, setJobDescription] = useState('');
  const [uploadedFileName, setUploadedFileName] = useState('');
  const [extractedChars, setExtractedChars] = useState(0);
  const [parseStatus, setParseStatus] = useState(null); // 'uploading' | 'extracting' | 'analyzing' | 'loaded' | null
  const [isParsing, setIsParsing] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isOptimizing, setIsOptimizing] = useState(false);
  const [activeTab, setActiveTab] = useState('keywords');

  const [analysisResult, setAnalysisResult] = useState(null);
  const [optimizedResume, setOptimizedResume] = useState(null);

  const abortControllerRef = useRef(null);

  // Resume File Upload with Progressive States & AbortController
  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Cancel any previous in-flight parse request
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    const controller = new AbortController();
    abortControllerRef.current = controller;

    setIsParsing(true);
    setUploadedFileName(file.name);
    setExtractedChars(0);
    setParseStatus('uploading');

    try {
      setParseStatus('extracting');
      const res = await resumeService.parseResumeFile(file, null, { signal: controller.signal });
      
      setParseStatus('analyzing');
      if (res.success && res.text) {
        setResumeText(res.text);
        const charCount = res.characters || res.text.length;
        setExtractedChars(charCount);
        setParseStatus('loaded');
        toast.success(`✓ Resume loaded successfully (${charCount.toLocaleString()} characters)`);
      } else {
        throw new Error(res.message || 'Unable to extract readable text from this resume.');
      }
    } catch (err) {
      if (err.name === 'AbortError' || err.code === 'ERR_CANCELED') {
        console.log('[ATS_PARSE_ABORTED] Previous file parse cancelled for new upload.');
        return;
      }
      console.error('[ATS_RESUME_PARSE_ERROR]', err);
      setParseStatus(null);
      setUploadedFileName('');
      setExtractedChars(0);
      toast.error(err.message || 'Failed to parse resume file. Please upload a text-based PDF, DOCX, or TXT file.');
    } finally {
      setIsParsing(false);
    }
  };

  // Run ATS Audit
  const handleAnalyze = async (e) => {
    if (e && e.preventDefault) e.preventDefault();

    if (!resumeText.trim()) {
      toast.error('Please upload a resume file (PDF, DOCX, TXT) or paste your resume text first.');
      return;
    }

    setIsAnalyzing(true);
    try {
      const res = await atsService.analyzeATS(resumeText, jobTitle, jobDescription);
      if (res.success && res.analysis) {
        setAnalysisResult(res.analysis);
        if (jobDescription.trim()) {
          toast.success('ATS job-match scan complete!');
        } else {
          toast.success('General ATS Resume Audit complete!');
        }
      } else {
        throw new Error(res.message || 'ATS analysis returned incomplete results.');
      }
    } catch (err) {
      console.error('[ATS_ANALYZE_ERROR]', err);
      toast.error(err.message || 'ATS analysis failed. Please verify your connection.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  // Run Zero-Hallucination Optimization
  const handleOptimize = async () => {
    if (!resumeText.trim()) {
      toast.error('Please upload or paste your resume text first.');
      return;
    }

    setIsOptimizing(true);
    try {
      const res = await atsService.optimizeResume(resumeText, jobDescription);
      if (res.success && res.optimized_resume) {
        setOptimizedResume(res.optimized_resume);
        setActiveTab('optimization');
        toast.success('Generated ATS-optimized resume content!');
      } else {
        throw new Error(res.message || 'Optimization could not be completed.');
      }
    } catch (err) {
      console.error('[ATS_OPTIMIZE_ERROR]', err);
      toast.error(err.message || 'Optimization failed.');
    } finally {
      setIsOptimizing(false);
    }
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    toast.success('Copied to clipboard!');
  };

  return (
    <div className="max-w-6xl mx-auto px-3 sm:px-4 py-6 sm:py-10 space-y-8">
      <BackButton to="/" label="Back to Home" />

      <LoadingOverlay
        isOpen={isAnalyzing}
        title="Running ATS Audit"
        stages={[
          'Auditing resume structure & contact readability...',
          'Matching technical keywords & skills taxonomy...',
          'Evaluating ATS format readability & score...',
          'Detecting missing high-impact qualifications...',
          'Synthesizing actionable recommendations...'
        ]}
      />

      <LoadingOverlay
        isOpen={isOptimizing}
        title="Optimizing Resume"
        stages={[
          'Re-framing achievements with high-impact action verbs...',
          'Aligning matched skills with target requirements...',
          'Strict zero-fabrication validation check...',
          'Finalizing ATS-tailored resume draft...'
        ]}
      />

      {/* Header */}
      <div className="text-center max-w-3xl mx-auto">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 text-xs font-semibold mb-3">
          <CheckCircle2 className="w-3.5 h-3.5" /> Smart Applicant Tracking System Scanner
        </div>
        <h1 className="font-display font-bold text-2xl sm:text-4xl text-white mb-2">
          ATS Resume Checker & Optimizer
        </h1>
        <p className="text-xs sm:text-sm text-[#6E6E82]">
          Scan your resume to discover matched keywords, uncover missing skills, and optimize your ATS score before applying.
        </p>
      </div>

      {/* Input Section */}
      <form onSubmit={handleAnalyze} noValidate className="glass-card p-5 sm:p-8 space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Resume Upload / Text */}
          <div className="space-y-3">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <label className="text-xs uppercase font-bold text-[#6E6E82] tracking-wider">
                1. Candidate Resume (PDF, DOCX, TXT)
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="file"
                  id="ats-resume-file"
                  accept=".pdf,.docx,.txt"
                  className="hidden"
                  onChange={handleFileUpload}
                />
                <label
                  htmlFor="ats-resume-file"
                  className="btn-secondary text-[11px] !py-1 !px-2.5 cursor-pointer inline-flex items-center gap-1"
                >
                  <Upload className="w-3 h-3" />
                  <span>{isParsing ? 'Parsing...' : (uploadedFileName ? 'Change File' : 'Upload File')}</span>
                </label>
              </div>
            </div>

            <textarea
              className="form-input font-mono text-xs leading-relaxed"
              rows={9}
              placeholder="Upload your resume (PDF/DOCX/TXT) or paste your raw resume text here..."
              value={resumeText}
              onChange={(e) => setResumeText(e.target.value)}
            />
            {isParsing && (
              <div className="text-[11px] text-cyan-400 flex items-center gap-1.5 animate-pulse">
                <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping inline-block flex-shrink-0" />
                <span>
                  {parseStatus === 'uploading' && 'Uploading resume...'}
                  {parseStatus === 'extracting' && 'Extracting resume text...'}
                  {parseStatus === 'analyzing' && 'Analyzing resume details...'}
                  {!parseStatus && 'Reading resume document...'}
                </span>
              </div>
            )}
            {!isParsing && parseStatus === 'loaded' && uploadedFileName && extractedChars > 0 && (
              <div className="text-[11px] text-emerald-400 flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 flex-shrink-0" />
                <span className="truncate">
                  ✓ Resume loaded successfully &bull; {uploadedFileName} ({extractedChars.toLocaleString()} characters extracted)
                </span>
              </div>
            )}
          </div>

          {/* Job Details */}
          <div className="space-y-3">
            <div>
              <label className="block text-xs uppercase font-bold text-[#6E6E82] tracking-wider mb-1.5">
                2. Target Job Title (Optional)
              </label>
              <input
                className="form-input text-xs"
                placeholder="e.g. Senior Software Engineer"
                value={jobTitle}
                onChange={(e) => setJobTitle(e.target.value)}
              />
            </div>

            <div>
              <label className="block text-xs uppercase font-bold text-[#6E6E82] tracking-wider mb-1.5">
                3. Target Job Description (Optional)
              </label>
              <textarea
                className="form-input font-mono text-xs leading-relaxed"
                rows={6}
                placeholder="(Optional) Paste job requirements for tailored keyword gap analysis, or leave blank for a General Resume Quality Audit..."
                value={jobDescription}
                onChange={(e) => setJobDescription(e.target.value)}
              />
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-[#28283A]">
          <div className="flex items-center gap-2 text-xs text-[#6E6E82]">
            <ShieldCheck className="w-4 h-4 text-emerald-400 flex-shrink-0" />
            <span>Strict Zero-Hallucination &bull; Grounded Deterministic Scoring</span>
          </div>

          <button
            type="submit"
            disabled={isAnalyzing || isParsing}
            className="btn-primary !py-2.5 !px-6 text-xs flex items-center gap-2 shadow-lg shadow-orange-500/20"
          >
            <Sparkles className="w-4 h-4" />
            <span>{isAnalyzing ? 'Scanning...' : 'Scan Resume'}</span>
          </button>
        </div>
      </form>

      {/* Analysis Dashboard Result */}
      {analysisResult && (
        <div className="space-y-8 animate-in fade-in duration-300">
          {/* Top Score Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Primary Gauge */}
            <div className="glass-card p-6 flex flex-col items-center justify-center text-center">
              <span className="text-xs uppercase font-bold text-[#6E6E82] tracking-wider mb-4">
                Overall ATS Score
              </span>
              <ScoreGauge score={analysisResult.ats_score} size={150} />
            </div>

            {/* Metric Breakdown */}
            <div className="glass-card p-6 md:col-span-2 flex flex-col justify-between space-y-4">
              <div className="flex items-center justify-between border-b border-[#28283A] pb-3">
                <span className="font-display font-bold text-sm text-white">
                  ATS Evaluation Breakdown
                </span>
                <span className="text-xs text-primary font-semibold">
                  {analysisResult.ats_score}/100 Match Index
                </span>
              </div>

              <div className="space-y-3">
                {[
                  { label: 'Keyword Match', score: analysisResult.keyword_match_score, color: 'bg-primary' },
                  { label: 'Skills & Tech Stack', score: analysisResult.skills_match_score, color: 'bg-cyan-400' },
                  { label: 'Experience Relevance', score: analysisResult.experience_match_score, color: 'bg-secondary' },
                  { label: 'Format & ATS Readability', score: analysisResult.formatting_score, color: 'bg-emerald-400' },
                ].map((metric, idx) => (
                  <div key={idx} className="space-y-1">
                    <div className="flex justify-between text-xs font-semibold">
                      <span className="text-[#6E6E82]">{metric.label}</span>
                      <span className="text-white">{metric.score}%</span>
                    </div>
                    <div className="w-full h-2 bg-[#16161C] rounded-full overflow-hidden border border-[#28283A]">
                      <div
                        className={`h-full ${metric.color} rounded-full transition-all duration-700`}
                        style={{ width: `${metric.score}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>

              <div className="pt-2 flex justify-end">
                <button
                  type="button"
                  onClick={handleOptimize}
                  disabled={isOptimizing}
                  className="btn-primary text-xs flex items-center gap-1.5 !py-2 !px-4"
                >
                  <Zap className="w-3.5 h-3.5 text-amber-300 fill-amber-300" />
                  <span>Optimize My Resume</span>
                </button>
              </div>
            </div>
          </div>

          {/* Analysis Tabs */}
          <div className="glass-card overflow-hidden">
            <div className="flex border-b border-[#28283A] bg-[#0E0E12] px-4 overflow-x-auto text-xs font-semibold">
              {[
                { id: 'keywords', label: 'Matched & Missing Keywords' },
                { id: 'strengths', label: 'Strengths & Weaknesses' },
                { id: 'recommendations', label: 'Improvement Steps' },
                { id: 'sections', label: 'Section Analysis' },
                ...(optimizedResume ? [{ id: 'optimization', label: 'Optimized Version' }] : [])
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`py-3.5 px-4 border-b-2 font-display transition-colors whitespace-nowrap ${
                    activeTab === tab.id
                      ? 'border-cyan-400 text-cyan-400 font-bold'
                      : 'border-transparent text-[#6E6E82] hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="p-6">
              {/* Keywords Tab */}
              {activeTab === 'keywords' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-in fade-in duration-200">
                  {/* Matched */}
                  <div className="space-y-3">
                    <div className="flex items-center gap-2 text-emerald-400 font-display font-bold text-sm">
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Matched Keywords ({analysisResult.matched_keywords?.length || 0})</span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {(analysisResult.matched_keywords || []).map((kw, i) => (
                        <span
                          key={i}
                          className="px-2.5 py-1 rounded-md bg-emerald-950/40 border border-emerald-800/40 text-emerald-300 text-xs font-medium"
                        >
                          {kw}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Missing */}
                  <div className="space-y-3">
                    <div className="flex items-center gap-2 text-rose-400 font-display font-bold text-sm">
                      <AlertTriangle className="w-4 h-4" />
                      <span>Missing High-Impact Keywords ({analysisResult.missing_keywords?.length || 0})</span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {(analysisResult.missing_keywords || []).map((kw, i) => (
                        <span
                          key={i}
                          className="px-2.5 py-1 rounded-md bg-rose-950/40 border border-rose-800/40 text-rose-300 text-xs font-medium"
                        >
                          + {kw}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* Strengths & Weaknesses */}
              {activeTab === 'strengths' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-in fade-in duration-200">
                  <div className="space-y-3">
                    <h3 className="font-display font-bold text-sm text-emerald-400 flex items-center gap-2">
                      <Check className="w-4 h-4" /> Key Strengths
                    </h3>
                    <ul className="space-y-2 text-xs text-[#F0F0F4]">
                      {(analysisResult.strengths || []).map((s, i) => (
                        <li key={i} className="flex items-start gap-2 bg-[#16161C] p-3 rounded-lg border border-[#28283A]">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 mt-1.5 flex-shrink-0" />
                          <span>{s}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="space-y-3">
                    <h3 className="font-display font-bold text-sm text-rose-400 flex items-center gap-2">
                      <X className="w-4 h-4" /> Areas for Improvement
                    </h3>
                    <ul className="space-y-2 text-xs text-[#F0F0F4]">
                      {(analysisResult.weaknesses || []).map((w, i) => (
                        <li key={i} className="flex items-start gap-2 bg-[#16161C] p-3 rounded-lg border border-[#28283A]">
                          <span className="w-1.5 h-1.5 rounded-full bg-rose-400 mt-1.5 flex-shrink-0" />
                          <span>{w}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}

              {/* Recommendations */}
              {activeTab === 'recommendations' && (
                <div className="space-y-3 animate-in fade-in duration-200">
                  {(analysisResult.recommendations || []).map((rec, i) => (
                    <div
                      key={i}
                      className="bg-[#16161C] border border-[#28283A] rounded-xl p-4 flex items-start gap-3.5"
                    >
                      <div className="w-6 h-6 rounded-full bg-primary/20 text-primary flex items-center justify-center text-xs font-bold font-display flex-shrink-0 mt-0.5">
                        {i + 1}
                      </div>
                      <p className="text-xs text-[#F0F0F4] leading-relaxed">
                        {rec}
                      </p>
                    </div>
                  ))}
                </div>
              )}

              {/* Section Analysis */}
              {activeTab === 'sections' && (
                <div className="space-y-3 animate-in fade-in duration-200">
                  {(analysisResult.section_analysis || []).map((sec, i) => (
                    <div
                      key={i}
                      className="bg-[#16161C] border border-[#28283A] rounded-xl p-4 flex items-start justify-between gap-4"
                    >
                      <div className="space-y-1">
                        <div className="font-display font-bold text-sm text-white">
                          {sec.section}
                        </div>
                        <p className="text-xs text-[#6E6E82] leading-relaxed">
                          {sec.feedback}
                        </p>
                      </div>
                      <span className="text-xs font-bold text-emerald-400 px-2.5 py-1 rounded bg-[#0E0E12] border border-[#28283A] flex-shrink-0">
                        {sec.score}/100
                      </span>
                    </div>
                  ))}
                </div>
              )}

              {/* Optimized Resume Tab */}
              {activeTab === 'optimization' && optimizedResume && (
                <div className="space-y-5 animate-in fade-in duration-200">
                  <div className="flex items-center justify-between border-b border-[#28283A] pb-3">
                    <div>
                      <h3 className="font-display font-bold text-sm text-white">
                        AI-Optimized Content (Zero-Fabrication)
                      </h3>
                      <p className="text-[11px] text-[#6E6E82]">
                        Refined with high-impact action verbs using solely your original credentials.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => copyToClipboard(JSON.stringify(optimizedResume, null, 2))}
                      className="btn-secondary text-xs !py-1.5 !px-3 flex items-center gap-1.5"
                    >
                      <Copy className="w-3.5 h-3.5" /> Copy JSON
                    </button>
                  </div>

                  {optimizedResume.summary && (
                    <div className="bg-[#16161C] p-4 rounded-xl border border-[#28283A] space-y-2">
                      <div className="text-xs font-bold text-primary uppercase tracking-wider">
                        Optimized Professional Summary
                      </div>
                      <p className="text-xs text-[#F0F0F4] leading-relaxed">
                        {optimizedResume.summary}
                      </p>
                    </div>
                  )}

                  {optimizedResume.optimized_bullets && (
                    <div className="bg-[#16161C] p-4 rounded-xl border border-[#28283A] space-y-2">
                      <div className="text-xs font-bold text-cyan-400 uppercase tracking-wider">
                        Tailored Action Bullet Points
                      </div>
                      <ul className="space-y-2 text-xs text-[#F0F0F4]">
                        {optimizedResume.optimized_bullets.map((bullet, idx) => (
                          <li key={idx} className="flex items-start gap-2">
                            <ChevronRight className="w-3.5 h-3.5 text-cyan-400 flex-shrink-0 mt-0.5" />
                            <span>{bullet}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Non-Mandatory Discovery Footer */}
      <div className="bg-[#0E0E12]/60 border border-[#28283A] rounded-2xl p-5 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-orange-500/10 border border-orange-500/30 flex items-center justify-center text-primary">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <div className="text-xs font-bold text-white">Want to generate an interactive portfolio from this resume?</div>
            <div className="text-[11px] text-[#6E6E82]">Transform your credentials into an instant responsive portfolio website.</div>
          </div>
        </div>

        <Link
          to="/ai-portfolio"
          className="btn-primary text-xs !py-2 !px-4 flex items-center gap-1.5 flex-shrink-0"
        >
          <span>Create AI Portfolio</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>
    </div>
  );
}
