import React, { useState } from 'react';
import {
  Plus,
  Trash2,
  ChevronUp,
  ChevronDown,
  Eye,
  EyeOff,
  GripVertical,
  Award,
  BookOpen,
  Briefcase,
  GraduationCap,
  Layers,
  Sparkles,
  Languages,
  Code2,
  FileText,
  Check
} from 'lucide-react';

/* =========================================================
   1. EXPERIENCE LIST
   ========================================================= */
export function ExperienceList({ items = [], onChange }) {
  const handleAdd = () => {
    onChange([
      ...items,
      { company: '', role: '', startDate: '', endDate: '', location: '', description: '', achievements: [] }
    ]);
  };

  const handleUpdate = (index, field, value) => {
    const next = [...items];
    next[index] = { ...next[index], [field]: value };
    onChange(next);
  };

  const handleRemove = (index) => {
    onChange(items.filter((_, i) => i !== index));
  };

  const handleMove = (index, direction) => {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= items.length) return;
    const next = [...items];
    const temp = next[index];
    next[index] = next[targetIndex];
    next[targetIndex] = temp;
    onChange(next);
  };

  return (
    <div className="space-y-3">
      {items.map((exp, idx) => (
        <div key={idx} className="bg-[#16161C] border border-[#28283A] rounded-xl p-3.5 relative space-y-3">
          <div className="flex items-center justify-between border-b border-[#28283A]/60 pb-2">
            <span className="text-xs font-bold text-primary uppercase tracking-wider">
              Experience #{idx + 1}
            </span>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => handleMove(idx, -1)}
                disabled={idx === 0}
                className="p-1 rounded text-[#6E6E82] hover:text-white disabled:opacity-30"
                title="Move Up"
              >
                <ChevronUp className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => handleMove(idx, 1)}
                disabled={idx === items.length - 1}
                className="p-1 rounded text-[#6E6E82] hover:text-white disabled:opacity-30"
                title="Move Down"
              >
                <ChevronDown className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => handleRemove(idx)}
                className="p-1 rounded text-rose-400 hover:bg-rose-950/40"
                title="Delete Experience"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div>
              <label className="block text-[10px] uppercase font-bold text-[#6E6E82] mb-1">Company</label>
              <input
                className="form-input text-xs !py-1.5"
                placeholder="Google / Stripe / Tech Corp"
                value={exp.company || ''}
                onChange={(e) => handleUpdate(idx, 'company', e.target.value)}
              />
            </div>
            <div>
              <label className="block text-[10px] uppercase font-bold text-[#6E6E82] mb-1">Job Title / Role</label>
              <input
                className="form-input text-xs !py-1.5"
                placeholder="Senior Software Engineer"
                value={exp.role || ''}
                onChange={(e) => handleUpdate(idx, 'role', e.target.value)}
              />
            </div>
            <div>
              <label className="block text-[10px] uppercase font-bold text-[#6E6E82] mb-1">Location</label>
              <input
                className="form-input text-xs !py-1.5"
                placeholder="San Francisco, CA / Remote"
                value={exp.location || ''}
                onChange={(e) => handleUpdate(idx, 'location', e.target.value)}
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[10px] uppercase font-bold text-[#6E6E82] mb-1">Start Date</label>
                <input
                  className="form-input text-xs !py-1.5"
                  placeholder="Jan 2022"
                  value={exp.startDate || ''}
                  onChange={(e) => handleUpdate(idx, 'startDate', e.target.value)}
                />
              </div>
              <div>
                <label className="block text-[10px] uppercase font-bold text-[#6E6E82] mb-1">End Date</label>
                <input
                  className="form-input text-xs !py-1.5"
                  placeholder="Present"
                  value={exp.endDate || ''}
                  onChange={(e) => handleUpdate(idx, 'endDate', e.target.value)}
                />
              </div>
            </div>
          </div>

          <div>
            <label className="block text-[10px] uppercase font-bold text-[#6E6E82] mb-1">Description</label>
            <textarea
              className="form-input text-xs !py-1.5"
              rows={2}
              placeholder="Responsibilities, architecture, and impact..."
              value={exp.description || ''}
              onChange={(e) => handleUpdate(idx, 'description', e.target.value)}
            />
          </div>
        </div>
      ))}

      <button
        type="button"
        onClick={handleAdd}
        className="btn-secondary text-xs w-full py-2 flex items-center justify-center gap-1.5"
      >
        <Plus className="w-3.5 h-3.5" /> Add Experience
      </button>
    </div>
  );
}

/* =========================================================
   2. INTERNSHIPS LIST
   ========================================================= */
export function InternshipsList({ items = [], onChange }) {
  const handleAdd = () => {
    onChange([
      ...items,
      { company: '', role: '', startDate: '', endDate: '', duration: '', location: '', description: '', skills: [], achievements: [] }
    ]);
  };

  const handleUpdate = (index, field, value) => {
    const next = [...items];
    next[index] = { ...next[index], [field]: value };
    onChange(next);
  };

  const handleRemove = (index) => {
    onChange(items.filter((_, i) => i !== index));
  };

  const handleMove = (index, direction) => {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= items.length) return;
    const next = [...items];
    const temp = next[index];
    next[index] = next[targetIndex];
    next[targetIndex] = temp;
    onChange(next);
  };

  return (
    <div className="space-y-3">
      {items.map((intern, idx) => (
        <div key={idx} className="bg-[#16161C] border border-[#28283A] rounded-xl p-3.5 relative space-y-3">
          <div className="flex items-center justify-between border-b border-[#28283A]/60 pb-2">
            <span className="text-xs font-bold text-amber-400 uppercase tracking-wider">
              Internship #{idx + 1}
            </span>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => handleMove(idx, -1)}
                disabled={idx === 0}
                className="p-1 rounded text-[#6E6E82] hover:text-white disabled:opacity-30"
                title="Move Up"
              >
                <ChevronUp className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => handleMove(idx, 1)}
                disabled={idx === items.length - 1}
                className="p-1 rounded text-[#6E6E82] hover:text-white disabled:opacity-30"
                title="Move Down"
              >
                <ChevronDown className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => handleRemove(idx)}
                className="p-1 rounded text-rose-400 hover:bg-rose-950/40"
                title="Delete Internship"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div>
              <label className="block text-[10px] uppercase font-bold text-[#6E6E82] mb-1">Company / Organization</label>
              <input
                className="form-input text-xs !py-1.5"
                placeholder="XYZ Technologies"
                value={intern.company || ''}
                onChange={(e) => handleUpdate(idx, 'company', e.target.value)}
              />
            </div>
            <div>
              <label className="block text-[10px] uppercase font-bold text-[#6E6E82] mb-1">Internship Role</label>
              <input
                className="form-input text-xs !py-1.5"
                placeholder="AI / ML Engineering Intern"
                value={intern.role || ''}
                onChange={(e) => handleUpdate(idx, 'role', e.target.value)}
              />
            </div>
            <div>
              <label className="block text-[10px] uppercase font-bold text-[#6E6E82] mb-1">Duration / Dates</label>
              <input
                className="form-input text-xs !py-1.5"
                placeholder="June 2025 – July 2025"
                value={intern.duration || [intern.startDate, intern.endDate].filter(Boolean).join(' – ')}
                onChange={(e) => handleUpdate(idx, 'duration', e.target.value)}
              />
            </div>
            <div>
              <label className="block text-[10px] uppercase font-bold text-[#6E6E82] mb-1">Skills / Tools (comma separated)</label>
              <input
                className="form-input text-xs !py-1.5"
                placeholder="Python, PyTorch, Scikit-Learn"
                value={Array.isArray(intern.skills) ? intern.skills.join(', ') : (intern.skills || '')}
                onChange={(e) => handleUpdate(idx, 'skills', e.target.value.split(',').map(s => s.trim()).filter(Boolean))}
              />
            </div>
          </div>

          <div>
            <label className="block text-[10px] uppercase font-bold text-[#6E6E82] mb-1">Description & Key Contributions</label>
            <textarea
              className="form-input text-xs !py-1.5"
              rows={2}
              placeholder="Summary of projects, mentoring, and technical achievements during internship..."
              value={intern.description || ''}
              onChange={(e) => handleUpdate(idx, 'description', e.target.value)}
            />
          </div>
        </div>
      ))}

      <button
        type="button"
        onClick={handleAdd}
        className="btn-secondary text-xs w-full py-2 flex items-center justify-center gap-1.5 text-amber-400"
      >
        <Plus className="w-3.5 h-3.5" /> Add Internship
      </button>
    </div>
  );
}

/* =========================================================
   3. EDUCATION LIST
   ========================================================= */
export function EducationList({ items = [], onChange }) {
  const handleAdd = () => {
    onChange([
      ...items,
      { institution: '', degree: '', field: '', year: '', grade: '' }
    ]);
  };

  const handleUpdate = (index, field, value) => {
    const next = [...items];
    next[index] = { ...next[index], [field]: value };
    onChange(next);
  };

  const handleRemove = (index) => {
    onChange(items.filter((_, i) => i !== index));
  };

  const handleMove = (index, direction) => {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= items.length) return;
    const next = [...items];
    const temp = next[index];
    next[index] = next[targetIndex];
    next[targetIndex] = temp;
    onChange(next);
  };

  return (
    <div className="space-y-3">
      {items.map((edu, idx) => (
        <div key={idx} className="bg-[#16161C] border border-[#28283A] rounded-xl p-3.5 relative space-y-3">
          <div className="flex items-center justify-between border-b border-[#28283A]/60 pb-2">
            <span className="text-xs font-bold text-primary uppercase tracking-wider">
              Education #{idx + 1}
            </span>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => handleMove(idx, -1)}
                disabled={idx === 0}
                className="p-1 rounded text-[#6E6E82] hover:text-white disabled:opacity-30"
                title="Move Up"
              >
                <ChevronUp className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => handleMove(idx, 1)}
                disabled={idx === items.length - 1}
                className="p-1 rounded text-[#6E6E82] hover:text-white disabled:opacity-30"
                title="Move Down"
              >
                <ChevronDown className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => handleRemove(idx)}
                className="p-1 rounded text-rose-400 hover:bg-rose-950/40"
                title="Delete Education"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div>
              <label className="block text-[10px] uppercase font-bold text-[#6E6E82] mb-1">Institution / University</label>
              <input
                className="form-input text-xs !py-1.5"
                placeholder="University / College"
                value={edu.institution || edu.school || ''}
                onChange={(e) => handleUpdate(idx, 'institution', e.target.value)}
              />
            </div>
            <div>
              <label className="block text-[10px] uppercase font-bold text-[#6E6E82] mb-1">Degree</label>
              <input
                className="form-input text-xs !py-1.5"
                placeholder="B.S. in Computer Science"
                value={edu.degree || ''}
                onChange={(e) => handleUpdate(idx, 'degree', e.target.value)}
              />
            </div>
            <div>
              <label className="block text-[10px] uppercase font-bold text-[#6E6E82] mb-1">Field of Study</label>
              <input
                className="form-input text-xs !py-1.5"
                placeholder="Computer Science & Engineering"
                value={edu.field || ''}
                onChange={(e) => handleUpdate(idx, 'field', e.target.value)}
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[10px] uppercase font-bold text-[#6E6E82] mb-1">Year / Dates</label>
                <input
                  className="form-input text-xs !py-1.5"
                  placeholder="2020 – 2024"
                  value={edu.year || ''}
                  onChange={(e) => handleUpdate(idx, 'year', e.target.value)}
                />
              </div>
              <div>
                <label className="block text-[10px] uppercase font-bold text-[#6E6E82] mb-1">CGPA / Grade</label>
                <input
                  className="form-input text-xs !py-1.5"
                  placeholder="3.9 GPA / 88%"
                  value={edu.grade || edu.cgpa || ''}
                  onChange={(e) => handleUpdate(idx, 'grade', e.target.value)}
                />
              </div>
            </div>
          </div>
        </div>
      ))}

      <button
        type="button"
        onClick={handleAdd}
        className="btn-secondary text-xs w-full py-2 flex items-center justify-center gap-1.5"
      >
        <Plus className="w-3.5 h-3.5" /> Add Education
      </button>
    </div>
  );
}

/* =========================================================
   4. PROJECTS LIST
   ========================================================= */
export function ProjectsList({ items = [], onChange }) {
  const handleAdd = () => {
    onChange([
      ...items,
      { name: '', role: '', description: '', technologies: '', github: '', demo: '', achievements: [] }
    ]);
  };

  const handleUpdate = (index, field, value) => {
    const next = [...items];
    next[index] = { ...next[index], [field]: value };
    onChange(next);
  };

  const handleRemove = (index) => {
    onChange(items.filter((_, i) => i !== index));
  };

  const handleMove = (index, direction) => {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= items.length) return;
    const next = [...items];
    const temp = next[index];
    next[index] = next[targetIndex];
    next[targetIndex] = temp;
    onChange(next);
  };

  return (
    <div className="space-y-3">
      {items.map((proj, idx) => (
        <div key={idx} className="bg-[#16161C] border border-[#28283A] rounded-xl p-3.5 relative space-y-3">
          <div className="flex items-center justify-between border-b border-[#28283A]/60 pb-2">
            <span className="text-xs font-bold text-primary uppercase tracking-wider">
              Project #{idx + 1}
            </span>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => handleMove(idx, -1)}
                disabled={idx === 0}
                className="p-1 rounded text-[#6E6E82] hover:text-white disabled:opacity-30"
                title="Move Up"
              >
                <ChevronUp className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => handleMove(idx, 1)}
                disabled={idx === items.length - 1}
                className="p-1 rounded text-[#6E6E82] hover:text-white disabled:opacity-30"
                title="Move Down"
              >
                <ChevronDown className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => handleRemove(idx)}
                className="p-1 rounded text-rose-400 hover:bg-rose-950/40"
                title="Delete Project"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="space-y-2.5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div>
                <label className="block text-[10px] uppercase font-bold text-[#6E6E82] mb-1">Project Name</label>
                <input
                  className="form-input text-xs !py-1.5"
                  placeholder="CloudPulse Monitoring Engine"
                  value={proj.name || ''}
                  onChange={(e) => handleUpdate(idx, 'name', e.target.value)}
                />
              </div>
              <div>
                <label className="block text-[10px] uppercase font-bold text-[#6E6E82] mb-1">Role in Project</label>
                <input
                  className="form-input text-xs !py-1.5"
                  placeholder="Lead Architect / Full-Stack Developer"
                  value={proj.role || ''}
                  onChange={(e) => handleUpdate(idx, 'role', e.target.value)}
                />
              </div>
            </div>

            <div>
              <label className="block text-[10px] uppercase font-bold text-[#6E6E82] mb-1">Description</label>
              <textarea
                className="form-input text-xs !py-1.5"
                rows={2}
                placeholder="Features, architecture, problems solved, and results..."
                value={proj.description || ''}
                onChange={(e) => handleUpdate(idx, 'description', e.target.value)}
              />
            </div>

            <div>
              <label className="block text-[10px] uppercase font-bold text-[#6E6E82] mb-1">Tech Stack (comma-separated)</label>
              <input
                className="form-input text-xs !py-1.5"
                placeholder="React, TypeScript, FastAPI, PostgreSQL"
                value={Array.isArray(proj.technologies) ? proj.technologies.join(', ') : (proj.technologies || '')}
                onChange={(e) => handleUpdate(idx, 'technologies', e.target.value)}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div>
                <label className="block text-[10px] uppercase font-bold text-[#6E6E82] mb-1">GitHub URL</label>
                <input
                  className="form-input text-xs !py-1.5"
                  placeholder="https://github.com/..."
                  value={proj.github || ''}
                  onChange={(e) => handleUpdate(idx, 'github', e.target.value)}
                />
              </div>
              <div>
                <label className="block text-[10px] uppercase font-bold text-[#6E6E82] mb-1">Live Demo URL</label>
                <input
                  className="form-input text-xs !py-1.5"
                  placeholder="https://myproject.dev"
                  value={proj.demo || ''}
                  onChange={(e) => handleUpdate(idx, 'demo', e.target.value)}
                />
              </div>
            </div>
          </div>
        </div>
      ))}

      <button
        type="button"
        onClick={handleAdd}
        className="btn-secondary text-xs w-full py-2 flex items-center justify-center gap-1.5"
      >
        <Plus className="w-3.5 h-3.5" /> Add Project
      </button>
    </div>
  );
}

/* =========================================================
   5. CERTIFICATIONS LIST
   ========================================================= */
export function CertificationsList({ items = [], onChange }) {
  const handleAdd = () => {
    onChange([
      ...items,
      { name: '', issuer: '', year: '', date: '', credentialId: '', url: '' }
    ]);
  };

  const handleUpdate = (index, field, value) => {
    const next = [...items];
    next[index] = { ...next[index], [field]: value };
    onChange(next);
  };

  const handleRemove = (index) => {
    onChange(items.filter((_, i) => i !== index));
  };

  const handleMove = (index, direction) => {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= items.length) return;
    const next = [...items];
    const temp = next[index];
    next[index] = next[targetIndex];
    next[targetIndex] = temp;
    onChange(next);
  };

  return (
    <div className="space-y-3">
      {items.map((cert, idx) => (
        <div key={idx} className="bg-[#16161C] border border-[#28283A] rounded-xl p-3.5 relative space-y-3">
          <div className="flex items-center justify-between border-b border-[#28283A]/60 pb-2">
            <span className="text-xs font-bold text-cyan-400 uppercase tracking-wider">
              Certification #{idx + 1}
            </span>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => handleMove(idx, -1)}
                disabled={idx === 0}
                className="p-1 rounded text-[#6E6E82] hover:text-white disabled:opacity-30"
              >
                <ChevronUp className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => handleMove(idx, 1)}
                disabled={idx === items.length - 1}
                className="p-1 rounded text-[#6E6E82] hover:text-white disabled:opacity-30"
              >
                <ChevronDown className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => handleRemove(idx)}
                className="p-1 rounded text-rose-400 hover:bg-rose-950/40"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div>
              <label className="block text-[10px] uppercase font-bold text-[#6E6E82] mb-1">Certification Name</label>
              <input
                className="form-input text-xs !py-1.5"
                placeholder="AWS Solutions Architect / Oracle Certified"
                value={cert.name || ''}
                onChange={(e) => handleUpdate(idx, 'name', e.target.value)}
              />
            </div>
            <div>
              <label className="block text-[10px] uppercase font-bold text-[#6E6E82] mb-1">Issuing Organization</label>
              <input
                className="form-input text-xs !py-1.5"
                placeholder="Amazon Web Services / Google / Oracle"
                value={cert.issuer || ''}
                onChange={(e) => handleUpdate(idx, 'issuer', e.target.value)}
              />
            </div>
            <div>
              <label className="block text-[10px] uppercase font-bold text-[#6E6E82] mb-1">Date / Year</label>
              <input
                className="form-input text-xs !py-1.5"
                placeholder="2026 / Dec 2025"
                value={cert.year || cert.date || ''}
                onChange={(e) => handleUpdate(idx, 'year', e.target.value)}
              />
            </div>
            <div>
              <label className="block text-[10px] uppercase font-bold text-[#6E6E82] mb-1">Credential ID (Optional)</label>
              <input
                className="form-input text-xs !py-1.5"
                placeholder="AWS-SAA-10394"
                value={cert.credentialId || ''}
                onChange={(e) => handleUpdate(idx, 'credentialId', e.target.value)}
              />
            </div>
          </div>

          <div>
            <label className="block text-[10px] uppercase font-bold text-[#6E6E82] mb-1">Credential URL (Optional)</label>
            <input
              className="form-input text-xs !py-1.5"
              placeholder="https://..."
              value={cert.url || ''}
              onChange={(e) => handleUpdate(idx, 'url', e.target.value)}
            />
          </div>
        </div>
      ))}

      <button
        type="button"
        onClick={handleAdd}
        className="btn-secondary text-xs w-full py-2 flex items-center justify-center gap-1.5 text-cyan-400"
      >
        <Plus className="w-3.5 h-3.5" /> Add Certification
      </button>
    </div>
  );
}

/* =========================================================
   6. ACHIEVEMENTS LIST
   ========================================================= */
export function AchievementsList({ items = [], onChange }) {
  const handleAdd = () => {
    onChange([
      ...items,
      { title: '', organization: '', year: '', description: '' }
    ]);
  };

  const handleUpdate = (index, field, value) => {
    const next = [...items];
    next[index] = { ...next[index], [field]: value };
    onChange(next);
  };

  const handleRemove = (index) => {
    onChange(items.filter((_, i) => i !== index));
  };

  const handleMove = (index, direction) => {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= items.length) return;
    const next = [...items];
    const temp = next[index];
    next[index] = next[targetIndex];
    next[targetIndex] = temp;
    onChange(next);
  };

  return (
    <div className="space-y-3">
      {items.map((ach, idx) => (
        <div key={idx} className="bg-[#16161C] border border-[#28283A] rounded-xl p-3.5 relative space-y-3">
          <div className="flex items-center justify-between border-b border-[#28283A]/60 pb-2">
            <span className="text-xs font-bold text-yellow-400 uppercase tracking-wider">
              Achievement #{idx + 1}
            </span>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => handleMove(idx, -1)}
                disabled={idx === 0}
                className="p-1 rounded text-[#6E6E82] hover:text-white disabled:opacity-30"
              >
                <ChevronUp className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => handleMove(idx, 1)}
                disabled={idx === items.length - 1}
                className="p-1 rounded text-[#6E6E82] hover:text-white disabled:opacity-30"
              >
                <ChevronDown className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => handleRemove(idx)}
                className="p-1 rounded text-rose-400 hover:bg-rose-950/40"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div>
              <label className="block text-[10px] uppercase font-bold text-[#6E6E82] mb-1">Achievement / Award Title</label>
              <input
                className="form-input text-xs !py-1.5"
                placeholder="Hackathon 1st Place / Dean's List / Leadership Award"
                value={ach.title || ''}
                onChange={(e) => handleUpdate(idx, 'title', e.target.value)}
              />
            </div>
            <div>
              <label className="block text-[10px] uppercase font-bold text-[#6E6E82] mb-1">Organization / Issuer</label>
              <input
                className="form-input text-xs !py-1.5"
                placeholder="Global AI Challenge / University"
                value={ach.organization || ''}
                onChange={(e) => handleUpdate(idx, 'organization', e.target.value)}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <div>
              <label className="block text-[10px] uppercase font-bold text-[#6E6E82] mb-1">Year</label>
              <input
                className="form-input text-xs !py-1.5"
                placeholder="2025"
                value={ach.year || ''}
                onChange={(e) => handleUpdate(idx, 'year', e.target.value)}
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-[10px] uppercase font-bold text-[#6E6E82] mb-1">Description</label>
              <input
                className="form-input text-xs !py-1.5"
                placeholder="Awarded among 100+ global participants for innovative software design"
                value={ach.description || ''}
                onChange={(e) => handleUpdate(idx, 'description', e.target.value)}
              />
            </div>
          </div>
        </div>
      ))}

      <button
        type="button"
        onClick={handleAdd}
        className="btn-secondary text-xs w-full py-2 flex items-center justify-center gap-1.5 text-yellow-400"
      >
        <Plus className="w-3.5 h-3.5" /> Add Achievement
      </button>
    </div>
  );
}

/* =========================================================
   7. LANGUAGES LIST
   ========================================================= */
export function LanguagesList({ items = [], onChange }) {
  const handleAdd = () => {
    onChange([
      ...items,
      { name: '', proficiency: 'Fluent / Professional' }
    ]);
  };

  const handleUpdate = (index, field, value) => {
    const next = items.map((item, i) => {
      if (i !== index) return item;
      if (typeof item === 'string') {
        return field === 'name' ? value : { name: item, [field]: value };
      }
      return { ...item, [field]: value };
    });
    onChange(next);
  };

  const handleRemove = (index) => {
    onChange(items.filter((_, i) => i !== index));
  };

  return (
    <div className="space-y-3">
      {items.map((lang, idx) => {
        const nameVal = typeof lang === 'string' ? lang : (lang?.name || '');
        const profVal = typeof lang === 'string' ? 'Proficient' : (lang?.proficiency || 'Professional');

        return (
          <div key={idx} className="bg-[#16161C] border border-[#28283A] rounded-xl p-3 flex items-center gap-3">
            <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div>
                <label className="block text-[10px] uppercase font-bold text-[#6E6E82] mb-1">Language</label>
                <input
                  className="form-input text-xs !py-1.5"
                  placeholder="English, Spanish, French, German, Japanese..."
                  value={nameVal}
                  onChange={(e) => handleUpdate(idx, 'name', e.target.value)}
                />
              </div>
              <div>
                <label className="block text-[10px] uppercase font-bold text-[#6E6E82] mb-1">Proficiency Level</label>
                <input
                  className="form-input text-xs !py-1.5"
                  placeholder="Native / Fluent / Professional / Intermediate"
                  value={profVal}
                  onChange={(e) => handleUpdate(idx, 'proficiency', e.target.value)}
                />
              </div>
            </div>
            <button
              type="button"
              onClick={() => handleRemove(idx)}
              className="p-2 rounded text-rose-400 hover:bg-rose-950/40 mt-3"
              title="Delete Language"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        );
      })}

      <button
        type="button"
        onClick={handleAdd}
        className="btn-secondary text-xs w-full py-2 flex items-center justify-center gap-1.5 text-emerald-400"
      >
        <Plus className="w-3.5 h-3.5" /> Add Language
      </button>
    </div>
  );
}

/* =========================================================
   8. CUSTOM SECTIONS LIST
   ========================================================= */
export function CustomSectionsList({ items = [], onChange }) {
  const handleAddSection = () => {
    const id = `custom_${Date.now()}`;
    onChange([
      ...items,
      {
        id,
        title: 'Volunteering & Open Source',
        description: 'Contributions, community engagement, and publications',
        items: [
          { title: 'Open Source Contributor', subtitle: 'React / Python Ecosystem', date: '2024 – Present', description: 'Active contributor to popular developer libraries' }
        ]
      }
    ]);
  };

  const handleUpdateSection = (index, field, value) => {
    const next = [...items];
    next[index] = { ...next[index], [field]: value };
    onChange(next);
  };

  const handleRemoveSection = (index) => {
    onChange(items.filter((_, i) => i !== index));
  };

  const handleAddItemToSection = (sectionIndex) => {
    const next = [...items];
    const currentSection = next[sectionIndex];
    currentSection.items = [
      ...(currentSection.items || []),
      { title: '', subtitle: '', date: '', description: '' }
    ];
    onChange(next);
  };

  const handleUpdateSectionItem = (sectionIndex, itemIndex, field, value) => {
    const next = [...items];
    const currentSection = next[sectionIndex];
    const newItems = [...(currentSection.items || [])];
    newItems[itemIndex] = { ...newItems[itemIndex], [field]: value };
    currentSection.items = newItems;
    onChange(next);
  };

  const handleRemoveSectionItem = (sectionIndex, itemIndex) => {
    const next = [...items];
    const currentSection = next[sectionIndex];
    currentSection.items = (currentSection.items || []).filter((_, i) => i !== itemIndex);
    onChange(next);
  };

  return (
    <div className="space-y-5">
      {items.map((sec, sIdx) => (
        <div key={sec.id || sIdx} className="bg-[#16161C] border border-[#28283A] rounded-xl p-4 space-y-3.5">
          <div className="flex items-center justify-between border-b border-[#28283A] pb-2.5">
            <div className="flex-1 mr-3">
              <label className="block text-[10px] uppercase font-bold text-purple-400 mb-1">Custom Section Title</label>
              <input
                className="form-input text-xs font-bold"
                placeholder="e.g. Publications / Volunteering / Research"
                value={sec.title || ''}
                onChange={(e) => handleUpdateSection(sIdx, 'title', e.target.value)}
              />
            </div>
            <button
              type="button"
              onClick={() => handleRemoveSection(sIdx)}
              className="p-1.5 rounded text-rose-400 hover:bg-rose-950/40 self-end mb-1"
              title="Delete Entire Section"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>

          <div>
            <label className="block text-[10px] uppercase font-bold text-[#6E6E82] mb-1">Section Subtitle / Description</label>
            <input
              className="form-input text-xs !py-1.5"
              placeholder="Brief description of this section..."
              value={sec.description || ''}
              onChange={(e) => handleUpdateSection(sIdx, 'description', e.target.value)}
            />
          </div>

          <div className="space-y-2.5 pt-2">
            <div className="text-[11px] font-bold text-[#6E6E82] uppercase tracking-wider">
              Section Items ({(sec.items || []).length})
            </div>

            {(sec.items || []).map((item, iIdx) => (
              <div key={iIdx} className="bg-[#0E0E12] border border-[#28283A] rounded-lg p-3 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold text-[#6E6E82] uppercase">Item #{iIdx + 1}</span>
                  <button
                    type="button"
                    onClick={() => handleRemoveSectionItem(sIdx, iIdx)}
                    className="text-rose-400 hover:text-rose-300"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <div>
                    <input
                      className="form-input text-xs !py-1"
                      placeholder="Title (e.g. Lead Volunteer)"
                      value={item.title || ''}
                      onChange={(e) => handleUpdateSectionItem(sIdx, iIdx, 'title', e.target.value)}
                    />
                  </div>
                  <div>
                    <input
                      className="form-input text-xs !py-1"
                      placeholder="Subtitle / Organization"
                      value={item.subtitle || ''}
                      onChange={(e) => handleUpdateSectionItem(sIdx, iIdx, 'subtitle', e.target.value)}
                    />
                  </div>
                  <div>
                    <input
                      className="form-input text-xs !py-1"
                      placeholder="Date / Year"
                      value={item.date || ''}
                      onChange={(e) => handleUpdateSectionItem(sIdx, iIdx, 'date', e.target.value)}
                    />
                  </div>
                </div>
                <div>
                  <textarea
                    className="form-input text-xs !py-1"
                    rows={1}
                    placeholder="Details or contribution summary..."
                    value={item.description || ''}
                    onChange={(e) => handleUpdateSectionItem(sIdx, iIdx, 'description', e.target.value)}
                  />
                </div>
              </div>
            ))}

            <button
              type="button"
              onClick={() => handleAddItemToSection(sIdx)}
              className="btn-secondary text-[11px] w-full py-1.5 flex items-center justify-center gap-1 border-dashed"
            >
              <Plus className="w-3 h-3" /> Add Item to {sec.title || 'Section'}
            </button>
          </div>
        </div>
      ))}

      <button
        type="button"
        onClick={handleAddSection}
        className="btn-secondary text-xs w-full py-2.5 flex items-center justify-center gap-1.5 text-purple-400"
      >
        <Plus className="w-3.5 h-3.5" /> + Add New Custom Section
      </button>
    </div>
  );
}

/* =========================================================
   9. SECTION MANAGER (ORDER & VISIBILITY)
   ========================================================= */
export const SECTION_METADATA = {
  about: { title: 'About Me', icon: FileText, desc: 'Professional bio and background summary' },
  skills: { title: 'Skills & Technologies', icon: Code2, desc: 'Categorized technical and tool stack' },
  experience: { title: 'Work Experience', icon: Briefcase, desc: 'Full-time and contract employment timeline' },
  internships: { title: 'Internships', icon: Award, desc: 'Early-career and practical industry internships' },
  projects: { title: 'Featured Projects', icon: Layers, desc: 'Selected software and engineering systems' },
  education: { title: 'Education', icon: GraduationCap, desc: 'Degrees, universities, and qualifications' },
  certifications: { title: 'Certifications', icon: Sparkles, desc: 'Professional credentials and badges' },
  achievements: { title: 'Honors & Achievements', icon: Award, desc: 'Hackathons, awards, and recognitions' },
  languages: { title: 'Languages', icon: Languages, desc: 'Spoken languages and proficiency' },
  custom: { title: 'Custom Sections', icon: BookOpen, desc: 'Custom categories (Volunteering, Research, etc.)' }
};

export function SectionManager({ sectionOrder = [], sectionVisibility = {}, onOrderChange, onVisibilityChange, onAddSectionClick }) {
  const allKnownSections = ['about', 'skills', 'experience', 'internships', 'projects', 'education', 'certifications', 'achievements', 'languages', 'custom'];
  
  // Ensure all known sections are in the order array
  const activeOrder = sectionOrder && sectionOrder.length > 0 ? sectionOrder : allKnownSections;
  const mergedOrder = [...activeOrder];
  allKnownSections.forEach(s => {
    if (!mergedOrder.includes(s)) mergedOrder.push(s);
  });

  const handleMove = (index, direction) => {
    const target = index + direction;
    if (target < 0 || target >= mergedOrder.length) return;
    const next = [...mergedOrder];
    const temp = next[index];
    next[index] = next[target];
    next[target] = temp;
    onOrderChange(next);
  };

  const handleToggle = (sectionKey) => {
    const current = sectionVisibility[sectionKey] !== false;
    onVisibilityChange({
      ...sectionVisibility,
      [sectionKey]: !current
    });
  };

  return (
    <div className="space-y-3">
      <div className="text-xs text-[#6E6E82] leading-relaxed pb-1 border-b border-[#28283A]">
        Drag or use arrows to reorder sections. Use the eye icon to show or hide sections without deleting their data.
      </div>

      <div className="space-y-2">
        {mergedOrder.map((key, idx) => {
          const meta = SECTION_METADATA[key] || { title: key, icon: Layers, desc: '' };
          const Icon = meta.icon;
          const isVisible = sectionVisibility[key] !== false;

          return (
            <div
              key={key}
              className={`flex items-center justify-between p-3 rounded-xl border transition-all ${
                isVisible
                  ? 'bg-[#16161C] border-[#28283A] text-white'
                  : 'bg-[#0E0E12] border-[#202028] text-[#6E6E82] opacity-60'
              }`}
            >
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-[#0E0E12] border border-[#28283A] flex items-center justify-center text-primary">
                  <Icon className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-xs font-bold font-display flex items-center gap-2">
                    <span>{meta.title}</span>
                    <span className="text-[10px] font-mono text-[#6E6E82]">#{idx + 1}</span>
                  </div>
                  <div className="text-[10.5px] text-[#6E6E82]">{meta.desc}</div>
                </div>
              </div>

              <div className="flex items-center gap-1.5">
                {/* Visibility Toggle */}
                <button
                  type="button"
                  onClick={() => handleToggle(key)}
                  className={`p-1.5 rounded-lg border transition-colors ${
                    isVisible
                      ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20'
                      : 'border-[#28283A] bg-[#16161C] text-[#6E6E82] hover:text-white'
                  }`}
                  title={isVisible ? 'Visible in portfolio (Click to Hide)' : 'Hidden in portfolio (Click to Show)'}
                >
                  {isVisible ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                </button>

                {/* Reorder Controls */}
                <button
                  type="button"
                  onClick={() => handleMove(idx, -1)}
                  disabled={idx === 0}
                  className="p-1.5 rounded-lg border border-[#28283A] bg-[#16161C] text-[#6E6E82] hover:text-white disabled:opacity-20"
                  title="Move Up"
                >
                  <ChevronUp className="w-3.5 h-3.5" />
                </button>

                <button
                  type="button"
                  onClick={() => handleMove(idx, 1)}
                  disabled={idx === mergedOrder.length - 1}
                  className="p-1.5 rounded-lg border border-[#28283A] bg-[#16161C] text-[#6E6E82] hover:text-white disabled:opacity-20"
                  title="Move Down"
                >
                  <ChevronDown className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
