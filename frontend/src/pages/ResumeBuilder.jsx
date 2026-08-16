import React, { useState, useRef } from 'react';
import { Link } from 'react-router-dom';
import { usePortfolio } from '../context/PortfolioContext';
import { useToast } from '../context/ToastContext';
import { resumeService } from '../services/resumeService';
import { downloadResumeDocx } from '../utils/docxExport';
import ResumePreview from '../components/ResumeTemplates';
import { ExperienceList, EducationList, ProjectsList } from '../components/DynamicList';
import BackButton from '../components/BackButton';
import {
  FileText,
  Save,
  Printer,
  FileCode,
  User,
  Briefcase,
  GraduationCap,
  Code2,
  Sparkles,
  CheckCircle2,
  ArrowRight,
  ArrowLeft
} from 'lucide-react';

export default function ResumeBuilder() {
  const { portfolioData, setPortfolioData } = usePortfolio();
  const { toast } = useToast();

  const [resumeData, setResumeData] = useState({ ...portfolioData });
  const [template, setTemplate] = useState('ats-classic');
  const [activeTab, setActiveTab] = useState('personal');
  const [skillInput, setSkillInput] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [isExportingDocx, setIsExportingDocx] = useState(false);

  const printFrameRef = useRef(null);

  const handlePersonalChange = (field, value) => {
    setResumeData((prev) => ({ ...prev, [field]: value }));
  };

  const handleAddSkill = (e) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      const val = skillInput.replace(',', '').trim();
      if (val && !resumeData.skills?.includes(val)) {
        setResumeData((prev) => ({
          ...prev,
          skills: [...(prev.skills || []), val]
        }));
        setSkillInput('');
      }
    }
  };

  const handleRemoveSkill = (skillToRemove) => {
    setResumeData((prev) => ({
      ...prev,
      skills: (prev.skills || []).filter((s) => s !== skillToRemove)
    }));
  };

  // PDF Export via high-fidelity print frame
  const handleExportPDF = () => {
    if (!resumeData.name?.trim()) {
      toast.error('Please provide your name before exporting.');
      return;
    }

    const element = document.getElementById('resume-document');
    if (!element) {
      toast.error('Resume preview element not ready.');
      return;
    }

    const htmlContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <title>${resumeData.name} - Resume</title>
        <link href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@600;700&family=DM+Sans:wght@400;500;700&display=swap" rel="stylesheet">
        <style>
          * { margin: 0; padding: 0; box-sizing: border-box; }
          body {
            font-family: 'DM Sans', Arial, sans-serif;
            color: #111;
            padding: 36px 40px;
            max-width: 800px;
            margin: 0 auto;
            font-size: 11.5px;
            line-height: 1.5;
          }
          h1, h2 { font-family: 'Space Grotesk', Arial, sans-serif; }
          @media print {
            body { padding: 12px 16px; }
            @page { margin: 0.5in; size: letter portrait; }
          }
        </style>
      </head>
      <body>
        ${element.innerHTML}
      </body>
      </html>
    `;

    const frame = printFrameRef.current;
    if (frame) {
      frame.srcdoc = htmlContent;
      frame.onload = () => {
        setTimeout(() => {
          try {
            frame.contentWindow.focus();
            frame.contentWindow.print();
            toast.success('Print dialog opened for PDF export.');
          } catch (e) {
            console.error(e);
            toast.error('Printing error. Please allow popups.');
          }
        }, 300);
      };
    }
  };

  // DOCX Export
  const handleExportDOCX = async () => {
    setIsExportingDocx(true);
    try {
      await downloadResumeDocx(resumeData);
      toast.success('Resume downloaded as Microsoft Word (.docx).');
    } catch (e) {
      console.error(e);
      toast.error('Failed to export DOCX.');
    } finally {
      setIsExportingDocx(false);
    }
  };

  // Save to Database
  const handleSaveResume = async () => {
    setIsSaving(true);
    try {
      const res = await resumeService.saveResume(
        resumeData,
        template,
        `${resumeData.name || 'User'} Resume`
      );
      if (res.id) {
        toast.success('Resume successfully saved to database!');
      }
    } catch (e) {
      console.error(e);
      toast.error(e.message || 'Failed to save resume.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="h-[calc(100vh-4rem)] flex flex-col overflow-hidden">
      {/* Hidden print iframe */}
      <iframe ref={printFrameRef} className="hidden" title="Print Frame" />

      {/* Top Header Bar */}
      <div className="h-14 border-b border-[#28283A] bg-[#0E0E12] px-4 sm:px-6 flex items-center justify-between flex-shrink-0 z-20">
        <div className="flex items-center gap-3">
          <Link
            to="/"
            className="flex items-center gap-1.5 text-xs text-[#6E6E82] hover:text-white transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Home</span>
          </Link>
          <span className="text-[#28283A]">|</span>
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-lg bg-emerald-500/20 flex items-center justify-center text-emerald-400">
              <FileText className="w-3.5 h-3.5" />
            </div>
            <h1 className="font-display font-bold text-xs sm:text-sm text-white">ATS Resume Maker</h1>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleSaveResume}
            disabled={isSaving}
            className="btn-secondary text-xs !py-1.5 !px-3 flex items-center gap-1.5"
          >
            <Save className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{isSaving ? 'Saving...' : 'Save'}</span>
          </button>
          <button
            type="button"
            onClick={handleExportDOCX}
            disabled={isExportingDocx}
            className="btn-secondary text-xs !py-1.5 !px-3 flex items-center gap-1.5"
          >
            <FileCode className="w-3.5 h-3.5 text-blue-400" />
            <span>DOCX</span>
          </button>
          <button
            type="button"
            onClick={handleExportPDF}
            className="btn-primary text-xs !py-1.5 !px-3 flex items-center gap-1.5"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Export PDF</span>
          </button>
        </div>
      </div>

      {/* Dual Pane Layout */}
      <div className="flex-1 flex flex-col lg:flex-row overflow-hidden">
        {/* Left Pane: Editor */}
        <div className="w-full lg:w-[480px] xl:w-[540px] flex-shrink-0 border-r border-[#28283A] bg-[#0E0E12] flex flex-col overflow-hidden">
          {/* Tab Bar */}
          <div className="flex border-b border-[#28283A] bg-[#16161C]/50 px-3 overflow-x-auto text-xs font-semibold">
            {[
              { id: 'personal', label: 'Personal', icon: User },
              { id: 'experience', label: 'Experience', icon: Briefcase },
              { id: 'education', label: 'Education', icon: GraduationCap },
              { id: 'skills', label: 'Skills & Tech', icon: Code2 },
              { id: 'projects', label: 'Projects', icon: Sparkles },
            ].map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`py-3 px-3 border-b-2 font-display flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                    isActive
                      ? 'border-emerald-400 text-emerald-400'
                      : 'border-transparent text-[#6E6E82] hover:text-white'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Form Content */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
            {activeTab === 'personal' && (
              <div className="space-y-3.5 animate-in fade-in duration-200">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] uppercase font-bold text-[#6E6E82] mb-1">Full Name</label>
                    <input
                      className="form-input text-xs"
                      value={resumeData.name || ''}
                      onChange={(e) => handlePersonalChange('name', e.target.value)}
                      placeholder="e.g. Jordan Lee"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] uppercase font-bold text-[#6E6E82] mb-1">Target Job Title</label>
                    <input
                      className="form-input text-xs"
                      value={resumeData.title || ''}
                      onChange={(e) => handlePersonalChange('title', e.target.value)}
                      placeholder="e.g. Senior Software Engineer"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] uppercase font-bold text-[#6E6E82] mb-1">Professional Summary</label>
                  <textarea
                    className="form-input text-xs"
                    rows={3}
                    value={resumeData.summary || ''}
                    onChange={(e) => handlePersonalChange('summary', e.target.value)}
                    placeholder="Concise overview of your technical background..."
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] uppercase font-bold text-[#6E6E82] mb-1">Email Address</label>
                    <input
                      className="form-input text-xs"
                      value={resumeData.email || ''}
                      onChange={(e) => handlePersonalChange('email', e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] uppercase font-bold text-[#6E6E82] mb-1">Phone Number</label>
                    <input
                      className="form-input text-xs"
                      value={resumeData.phone || ''}
                      onChange={(e) => handlePersonalChange('phone', e.target.value)}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] uppercase font-bold text-[#6E6E82] mb-1">Location</label>
                    <input
                      className="form-input text-xs"
                      value={resumeData.location || ''}
                      onChange={(e) => handlePersonalChange('location', e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] uppercase font-bold text-[#6E6E82] mb-1">Portfolio / Website</label>
                    <input
                      className="form-input text-xs"
                      value={resumeData.website || ''}
                      onChange={(e) => handlePersonalChange('website', e.target.value)}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] uppercase font-bold text-[#6E6E82] mb-1">LinkedIn URL</label>
                  <input
                    className="form-input text-xs"
                    value={resumeData.linkedin || ''}
                    onChange={(e) => handlePersonalChange('linkedin', e.target.value)}
                  />
                </div>
              </div>
            )}

            {activeTab === 'experience' && (
              <ExperienceList
                items={resumeData.experience || []}
                onChange={(next) => setResumeData((prev) => ({ ...prev, experience: next }))}
              />
            )}

            {activeTab === 'education' && (
              <EducationList
                items={resumeData.education || []}
                onChange={(next) => setResumeData((prev) => ({ ...prev, education: next }))}
              />
            )}

            {activeTab === 'skills' && (
              <div className="space-y-3 animate-in fade-in duration-200">
                <label className="block text-[10px] uppercase font-bold text-[#6E6E82] mb-1">
                  Skills (Type and press Enter)
                </label>
                <input
                  className="form-input text-xs mb-2"
                  placeholder="e.g. React, TypeScript, Python, AWS..."
                  value={skillInput}
                  onChange={(e) => setSkillInput(e.target.value)}
                  onKeyDown={handleAddSkill}
                />
                <div className="flex flex-wrap gap-1.5">
                  {(resumeData.skills || []).map((skill, idx) => (
                    <span
                      key={idx}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#16161C] border border-[#28283A] text-xs text-[#F0F0F4]"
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
                </div>
              </div>
            )}

            {activeTab === 'projects' && (
              <ProjectsList
                items={resumeData.projects || []}
                onChange={(next) => setResumeData((prev) => ({ ...prev, projects: next }))}
              />
            )}

            {/* Non-Mandatory Discovery Footer */}
            <div className="pt-6 border-t border-[#28283A]">
              <div className="bg-[#16161C] border border-[#28283A] rounded-xl p-4 flex items-center justify-between gap-3">
                <div className="text-xs">
                  <div className="font-bold text-white">Want to check your ATS match score?</div>
                  <div className="text-[#6E6E82] text-[11px]">Scan your resume against live job descriptions.</div>
                </div>
                <Link
                  to="/ats-checker"
                  className="btn-secondary text-xs !py-1.5 !px-3 flex items-center gap-1 flex-shrink-0"
                >
                  <span>Check ATS Score</span>
                  <ArrowRight className="w-3 h-3 text-cyan-400" />
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Right Pane: Live Document Preview */}
        <div className="flex-1 bg-[#121216] overflow-y-auto p-4 sm:p-8 flex justify-center items-start">
          <div className="w-full max-w-[800px] shadow-2xl">
            <ResumePreview data={resumeData} template={template} />
          </div>
        </div>
      </div>
    </div>
  );
}
