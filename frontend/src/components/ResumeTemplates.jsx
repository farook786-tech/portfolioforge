import React from 'react';

export default function ResumePreview({ data, template = 'ats-classic' }) {
  const name = data.name || 'Your Name';
  const title = data.title || 'Professional Title';
  const contactParts = [
    data.email,
    data.phone,
    data.location,
    data.website,
    data.linkedin
  ].filter(Boolean);

  const contactString = contactParts.join('  |  ');

  return (
    <div
      id="resume-document"
      className="bg-white text-[#1a1a1a] p-8 sm:p-12 shadow-2xl rounded-sm max-w-[800px] mx-auto min-h-[1050px] font-sans text-[12.5px] leading-relaxed transition-all"
    >
      {/* Header */}
      <div className="border-b-2 border-[#1a1a1a] pb-3.5 mb-5">
        <h1 className="font-display font-bold text-2xl sm:text-3xl text-[#111] tracking-tight mb-1">
          {name}
        </h1>
        <div className="text-sm font-semibold text-[#444] mb-1.5">{title}</div>
        <div className="text-[11px] text-[#666]">{contactString || 'email@example.com | (555) 000-0000 | City, State'}</div>
      </div>

      {/* Professional Summary */}
      {data.summary && (
        <div className="mb-5">
          <h2 className="text-xs font-bold uppercase tracking-wider text-[#1a1a1a] border-b border-gray-300 pb-1 mb-2 font-display">
            Professional Summary
          </h2>
          <p className="text-[11.5px] text-[#333] leading-relaxed">{data.summary}</p>
        </div>
      )}

      {/* Work Experience */}
      {data.experience && data.experience.length > 0 && (
        <div className="mb-5">
          <h2 className="text-xs font-bold uppercase tracking-wider text-[#1a1a1a] border-b border-gray-300 pb-1 mb-2.5 font-display">
            Work Experience
          </h2>
          <div className="space-y-3.5">
            {data.experience.map((exp, idx) => (
              <div key={idx}>
                <div className="flex justify-between items-baseline flex-wrap gap-1">
                  <span className="font-bold text-[12px] text-[#111]">
                    {exp.role || 'Role'}
                  </span>
                  <span className="text-[10.5px] text-[#666] whitespace-nowrap">
                    {[exp.startDate, exp.endDate].filter(Boolean).join(' — ')}
                  </span>
                </div>
                <div className="text-[11px] italic text-[#444] mb-1">{exp.company}</div>
                {exp.description && (
                  <p className="text-[11px] text-[#333] leading-relaxed">{exp.description}</p>
                )}
                {exp.achievements && exp.achievements.length > 0 && (
                  <ul className="list-disc list-inside mt-1 text-[11px] text-[#333] space-y-0.5">
                    {exp.achievements.map((ach, aIdx) => (
                      <li key={aIdx}>{ach}</li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Education */}
      {data.education && data.education.length > 0 && (
        <div className="mb-5">
          <h2 className="text-xs font-bold uppercase tracking-wider text-[#1a1a1a] border-b border-gray-300 pb-1 mb-2 font-display">
            Education
          </h2>
          <div className="space-y-2">
            {data.education.map((edu, idx) => (
              <div key={idx} className="flex justify-between items-baseline flex-wrap gap-1">
                <div>
                  <span className="font-bold text-[12px] text-[#111]">{edu.degree}</span>
                  <span className="text-[11px] text-[#444]"> — {edu.institution || edu.school}</span>
                  {edu.field && <span className="text-[11px] text-[#555]"> ({edu.field})</span>}
                </div>
                <span className="text-[10.5px] text-[#666]">{edu.year}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Technical Skills */}
      {data.skills && data.skills.length > 0 && (
        <div className="mb-5">
          <h2 className="text-xs font-bold uppercase tracking-wider text-[#1a1a1a] border-b border-gray-300 pb-1 mb-2 font-display">
            Technical Skills
          </h2>
          <div className="flex flex-wrap gap-1.5">
            {data.skills.map((skill, idx) => (
              <span
                key={idx}
                className="inline-block px-2.5 py-0.5 border border-gray-300 rounded text-[10.5px] text-[#333] bg-gray-50"
              >
                {skill}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Selected Projects */}
      {data.projects && data.projects.length > 0 && (
        <div>
          <h2 className="text-xs font-bold uppercase tracking-wider text-[#1a1a1a] border-b border-gray-300 pb-1 mb-2 font-display">
            Key Projects
          </h2>
          <div className="space-y-2.5">
            {data.projects.map((proj, idx) => (
              <div key={idx}>
                <div className="flex justify-between items-baseline flex-wrap gap-1">
                  <span className="font-bold text-[12px] text-[#111]">{proj.name}</span>
                  {proj.technologies && (
                    <span className="text-[10.5px] text-[#666]">
                      [{Array.isArray(proj.technologies) ? proj.technologies.join(', ') : proj.technologies}]
                    </span>
                  )}
                </div>
                {proj.description && (
                  <p className="text-[11px] text-[#333] leading-relaxed">{proj.description}</p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
