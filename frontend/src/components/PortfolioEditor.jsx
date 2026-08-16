import React, { useState } from 'react';
import {
  User,
  FileText,
  Code2,
  Briefcase,
  Award,
  Layers,
  GraduationCap,
  Sparkles,
  Trophy,
  Languages,
  BookOpen,
  ListOrdered,
  Plus,
  ChevronDown,
  Check,
  Info
} from 'lucide-react';
import {
  ExperienceList,
  InternshipsList,
  EducationList,
  ProjectsList,
  CertificationsList,
  AchievementsList,
  LanguagesList,
  CustomSectionsList,
  SectionManager
} from './DynamicList';

const DEFAULT_SECTION_ORDER = ['about', 'skills', 'experience', 'internships', 'projects', 'education', 'certifications', 'achievements', 'languages', 'custom'];

const ADDABLE_SECTIONS = [
  { key: 'about', label: 'About', icon: FileText },
  { key: 'skills', label: 'Skills', icon: Code2 },
  { key: 'experience', label: 'Experience', icon: Briefcase },
  { key: 'internships', label: 'Internships', icon: Award },
  { key: 'education', label: 'Education', icon: GraduationCap },
  { key: 'projects', label: 'Projects', icon: Layers },
  { key: 'certifications', label: 'Certifications', icon: Sparkles },
  { key: 'achievements', label: 'Achievements', icon: Trophy },
  { key: 'languages', label: 'Languages', icon: Languages },
  { key: 'custom', label: 'Custom Section', icon: BookOpen }
];

const TABS = [
  { id: 'personal', label: 'Personal', icon: User },
  { id: 'about', label: 'About', icon: FileText },
  { id: 'skills', label: 'Skills', icon: Code2 },
  { id: 'experience', label: 'Experience', icon: Briefcase },
  { id: 'internships', label: 'Internships', icon: Award },
  { id: 'projects', label: 'Projects', icon: Layers },
  { id: 'education', label: 'Education', icon: GraduationCap },
  { id: 'certifications', label: 'Certifications', icon: Sparkles },
  { id: 'achievements', label: 'Achievements', icon: Trophy },
  { id: 'languages', label: 'Languages', icon: Languages },
  { id: 'custom', label: 'Custom', icon: BookOpen },
  { id: 'layout', label: 'Layout', icon: ListOrdered }
];

export default function PortfolioEditor({ data, onChange }) {
  const [activeTab, setActiveTab] = useState('personal');
  const [skillInput, setSkillInput] = useState('');
  const [showAddMenu, setShowAddMenu] = useState(false);

  const sectionOrder = data.sectionOrder && data.sectionOrder.length > 0 ? data.sectionOrder : DEFAULT_SECTION_ORDER;
  const sectionVisibility = data.sectionVisibility || {};

  const update = (fn) => {
    const next = fn(data);
    onChange(next);
  };

  const updateField = (field, value) => {
    update((prev) => ({ ...prev, [field]: value }));
  };

  const countFor = (key) => {
    const dataKey = key === 'custom' ? 'customSections' : key;
    const val = data[dataKey];
    return Array.isArray(val) ? val.length : (val ? 1 : 0);
  };

  const hasSectionKey = (key) => {
    return sectionOrder.includes(key) || (key === 'custom' && Array.isArray(data.customSections) && data.customSections.length > 0);
  };

  const handleAddSection = (key) => {
    const dataKey = key === 'custom' ? 'customSections' : key;
    let alreadyPresent = hasSectionKey(key);

    const next = {
      ...data,
      sectionOrder: alreadyPresent ? sectionOrder : [...sectionOrder, key],
      sectionVisibility: { ...sectionVisibility, [key]: true }
    };

    if (key === 'about') {
      if (typeof next.about !== 'string') next.about = '';
      alreadyPresent = alreadyPresent || Boolean(next.about);
    } else if (!Array.isArray(next[dataKey])) {
      next[dataKey] = [];
    }

    onChange(next);
    setShowAddMenu(false);

    // Jump to the editor tab for the section that was just added
    setActiveTab(key === 'custom' ? 'custom' : key);
  };

  const handleSkillAdd = (e) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      const val = skillInput.replace(',', '').trim();
      if (val && !(data.skills || []).includes(val)) {
        updateField('skills', [...(data.skills || []), val]);
        setSkillInput('');
      }
    }
  };

  const handleSkillRemove = (skillToRemove) => {
    updateField('skills', (data.skills || []).filter((s) => s !== skillToRemove));
  };

  const renderPersonal = () => (
    <div className="space-y-3.5">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label className="block text-[10px] uppercase font-bold text-[#6E6E82] mb-1">Full Name</label>
          <input className="form-input" value={data.name || ''} onChange={(e) => updateField('name', e.target.value)} />
        </div>
        <div>
          <label className="block text-[10px] uppercase font-bold text-[#6E6E82] mb-1">Job Title</label>
          <input className="form-input" value={data.title || ''} onChange={(e) => updateField('title', e.target.value)} />
        </div>
      </div>

      <div>
        <label className="block text-[10px] uppercase font-bold text-[#6E6E82] mb-1">Professional Summary</label>
        <textarea
          className="form-input"
          rows={3}
          value={data.summary || ''}
          onChange={(e) => updateField('summary', e.target.value)}
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label className="block text-[10px] uppercase font-bold text-[#6E6E82] mb-1">Email</label>
          <input className="form-input" type="email" value={data.email || ''} onChange={(e) => updateField('email', e.target.value)} />
        </div>
        <div>
          <label className="block text-[10px] uppercase font-bold text-[#6E6E82] mb-1">Phone</label>
          <input className="form-input" value={data.phone || ''} onChange={(e) => updateField('phone', e.target.value)} />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label className="block text-[10px] uppercase font-bold text-[#6E6E82] mb-1">Location</label>
          <input className="form-input" value={data.location || ''} onChange={(e) => updateField('location', e.target.value)} />
        </div>
        <div>
          <label className="block text-[10px] uppercase font-bold text-[#6E6E82] mb-1">Photo URL (optional)</label>
          <input className="form-input" value={data.photo || ''} onChange={(e) => updateField('photo', e.target.value)} />
        </div>
      </div>

      <div>
        <label className="block text-[10px] uppercase font-bold text-[#6E6E82] mb-1">Social / Professional Links</label>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-[10px] text-[#6E6E82] mb-1">LinkedIn</label>
            <input
              className="form-input"
              value={data.linkedin || ''}
              onChange={(e) => updateField('linkedin', e.target.value)}
              placeholder="linkedin.com/in/..."
            />
          </div>
          <div>
            <label className="block text-[10px] text-[#6E6E82] mb-1">GitHub</label>
            <input
              className="form-input"
              value={data.github || ''}
              onChange={(e) => updateField('github', e.target.value)}
              placeholder="github.com/..."
            />
          </div>
          <div>
            <label className="block text-[10px] text-[#6E6E82] mb-1">Website</label>
            <input
              className="form-input"
              value={data.website || ''}
              onChange={(e) => updateField('website', e.target.value)}
              placeholder="yourwebsite.dev"
            />
          </div>
        </div>
      </div>
    </div>
  );

  const renderAbout = () => (
    <div className="space-y-3">
      <div className="flex items-start gap-2 text-[11.5px] text-[#6E6E82] bg-[#16161C] border border-[#28283A] rounded-lg px-3 py-2.5 leading-relaxed">
        <Info className="w-3.5 h-3.5 flex-shrink-0 mt-0.5 text-primary" />
        <span>
          Shown as the &quot;About Me&quot; section. If left empty, your Professional Summary is used instead. Only factual content is shown &mdash; no placeholder filler.
        </span>
      </div>
      <div>
        <label className="block text-[10px] uppercase font-bold text-[#6E6E82] mb-1">About Me</label>
        <textarea
          className="form-input"
          rows={6}
          placeholder={(data.summary || 'Describe your professional background here...').trim()}
          value={data.about || ''}
          onChange={(e) => updateField('about', e.target.value)}
        />
      </div>
    </div>
  );

  const renderSkills = () => (
    <div className="space-y-3">
      <label className="block text-[10px] uppercase font-bold text-[#6E6E82] mb-1">Skills (Press Enter or comma to add)</label>
      <input
        className="form-input mb-2"
        placeholder="e.g. React, Python, Docker..."
        value={skillInput}
        onChange={(e) => setSkillInput(e.target.value)}
        onKeyDown={handleSkillAdd}
      />
      <div className="flex flex-wrap gap-1.5">
        {(data.skills || []).map((skill, idx) => (
          <span
            key={idx}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#16161C] border border-[#28283A] text-xs text-[#F0F0F4]"
          >
            {skill}
            <button
              type="button"
              onClick={() => handleSkillRemove(skill)}
              className="text-[#6E6E82] hover:text-rose-400"
            >
              &times;
            </button>
          </span>
        ))}
        {(!data.skills || data.skills.length === 0) && (
          <p className="text-xs text-[#6E6E82]">No skills added yet. Type above to add your first skill.</p>
        )}
      </div>
    </div>
  );

  const renderActiveTab = () => {
    switch (activeTab) {
      case 'personal':
        return renderPersonal();
      case 'about':
        return renderAbout();
      case 'skills':
        return renderSkills();
      case 'experience':
        return (
          <ExperienceList
            items={data.experience || []}
            onChange={(next) => updateField('experience', next)}
          />
        );
      case 'internships':
        return (
          <InternshipsList
            items={data.internships || []}
            onChange={(next) => updateField('internships', next)}
          />
        );
      case 'projects':
        return (
          <ProjectsList
            items={data.projects || []}
            onChange={(next) => updateField('projects', next)}
          />
        );
      case 'education':
        return (
          <EducationList
            items={data.education || []}
            onChange={(next) => updateField('education', next)}
          />
        );
      case 'certifications':
        return (
          <CertificationsList
            items={data.certifications || []}
            onChange={(next) => updateField('certifications', next)}
          />
        );
      case 'achievements':
        return (
          <AchievementsList
            items={data.achievements || []}
            onChange={(next) => updateField('achievements', next)}
          />
        );
      case 'languages':
        return (
          <LanguagesList
            items={data.languages || []}
            onChange={(next) => updateField('languages', next)}
          />
        );
      case 'custom':
        return (
          <CustomSectionsList
            items={data.customSections || []}
            onChange={(next) => updateField('customSections', next)}
          />
        );
      case 'layout':
        return (
          <SectionManager
            sectionOrder={sectionOrder}
            sectionVisibility={sectionVisibility}
            onOrderChange={(nextOrder) => updateField('sectionOrder', nextOrder)}
            onVisibilityChange={(nextVisibility) => updateField('sectionVisibility', nextVisibility)}
            onAddSectionClick={() => {
              setShowAddMenu(true);
              setActiveTab('personal');
            }}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div>
      {/* Toolbar */}
      <div className="flex items-center justify-between gap-3 mb-5 flex-wrap">
        <div>
          <h3 className="font-display font-bold text-base text-white">Edit Portfolio</h3>
          <p className="text-[11px] text-[#6E6E82]">Every change updates the live preview instantly &mdash; no AI call required.</p>
        </div>

        {/* + Add Section */}
        <div className="relative">
          <button
            type="button"
            onClick={() => setShowAddMenu(!showAddMenu)}
            className="btn-secondary text-xs !py-2 !px-3.5 flex items-center gap-1.5"
          >
            <Plus className="w-3.5 h-3.5 text-primary" />
            <span>Add Section</span>
            <ChevronDown className={`w-3 h-3 text-[#6E6E82] transition-transform ${showAddMenu ? 'rotate-180' : ''}`} />
          </button>

          {showAddMenu && (
            <div className="absolute right-0 mt-2 w-56 bg-[#0E0E12] border border-[#28283A] rounded-xl shadow-2xl p-1.5 z-50 animate-in fade-in zoom-in-95 duration-150">
              <div className="px-2 py-1.5 text-[10px] uppercase font-bold text-[#6E6E82] border-b border-[#28283A]">
                Add Section to Portfolio
              </div>
              <div className="max-h-72 overflow-y-auto py-1 space-y-0.5">
                {ADDABLE_SECTIONS.map((sec) => {
                  const Icon = sec.icon;
                  const already = hasSectionKey(sec.key);
                  return (
                    <button
                      key={sec.key}
                      type="button"
                      onClick={() => handleAddSection(sec.key)}
                      className="w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs transition-colors hover:bg-[#16161C] hover:text-white text-[#6E6E82]"
                    >
                      <div className="flex items-center gap-2">
                        <Icon className="w-3.5 h-3.5 text-primary" />
                        <span>{sec.label}</span>
                      </div>
                      {already ? (
                        <span className="text-[10px] text-emerald-400 flex items-center gap-0.5">
                          <Check className="w-3 h-3" /> Added
                        </span>
                      ) : (
                        <Plus className="w-3 h-3" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="flex border-b border-[#28283A] bg-[#0E0E12] px-2 sm:px-3 overflow-x-auto text-xs font-semibold rounded-lg">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          const count = tab.id === 'layout' ? null : countFor(tab.id);
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`py-3 px-3 border-b-2 font-display flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                isActive
                  ? 'border-primary text-primary font-bold'
                  : 'border-transparent text-[#6E6E82] hover:text-white'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
              {count !== null && count > 0 && (
                <span
                  className={`text-[9.5px] font-bold px-1.5 py-0.5 rounded-full ${
                    isActive ? 'bg-primary/20 text-primary' : 'bg-[#1E1E26] text-[#6E6E82]'
                  }`}
                >
                  {count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Content */}
      <div className="mt-5">{renderActiveTab()}</div>
    </div>
  );
}
