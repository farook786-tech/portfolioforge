import React from 'react';

/**
 * Normalizes external links to ensure valid https:// protocol and clean display.
 */
function cleanLink(url) {
  if (!url) return '';
  const trimmed = url.trim().replace(/[.,)\]|>]+$/, '');
  if (!trimmed) return '';
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

/**
 * High-performance, ATS-compliant, single-column resume template.
 * Designed with standard typography, zero decorative boxes/pill borders,
 * clear hierarchical headers, selectable text, and clean wrapping.
 */
export default function ResumePreview({ data = {}, template = 'ats-classic' }) {
  const name = data.name || 'Your Full Name';
  const title = data.title || '';

  // Extract contact links
  const email = data.email?.trim() || '';
  const phone = data.phone?.trim() || '';
  const location = data.location?.trim() || '';
  const linkedin = cleanLink(data.linkedin);
  const github = cleanLink(data.github);
  const website = cleanLink(data.website);

  const contactItems = [];
  if (email) {
    contactItems.push(
      <a key="email" href={`mailto:${email}`} className="text-[#111] hover:underline" style={{ overflowWrap: 'anywhere', wordBreak: 'break-word' }}>
        {email}
      </a>
    );
  }
  if (phone) {
    contactItems.push(
      <a key="phone" href={`tel:${phone.replace(/[^+\d]/g, '')}`} className="text-[#111] hover:underline whitespace-nowrap">
        {phone}
      </a>
    );
  }
  if (location) {
    contactItems.push(<span key="loc" className="whitespace-nowrap">{location}</span>);
  }
  if (linkedin) {
    const displayLinkedin = linkedin.replace(/^https?:\/\/(www\.)?linkedin\.com\/in\//i, 'linkedin.com/in/').replace(/\/$/, '');
    contactItems.push(
      <a key="li" href={linkedin} target="_blank" rel="noopener noreferrer" className="text-[#111] hover:underline" style={{ overflowWrap: 'anywhere', wordBreak: 'break-word' }}>
        {displayLinkedin}
      </a>
    );
  }
  if (github) {
    const displayGithub = github.replace(/^https?:\/\/(www\.)?github\.com\//i, 'github.com/').replace(/\/$/, '');
    contactItems.push(
      <a key="gh" href={github} target="_blank" rel="noopener noreferrer" className="text-[#111] hover:underline" style={{ overflowWrap: 'anywhere', wordBreak: 'break-word' }}>
        {displayGithub}
      </a>
    );
  }
  if (website) {
    const displayWeb = website.replace(/^https?:\/\/(www\.)?/i, '').replace(/\/$/, '');
    contactItems.push(
      <a key="web" href={website} target="_blank" rel="noopener noreferrer" className="text-[#111] hover:underline" style={{ overflowWrap: 'anywhere', wordBreak: 'break-word' }}>
        {displayWeb}
      </a>
    );
  }

  // Combine regular experience and internships into unified chronological sections
  const allExperience = [
    ...(data.experience || []).map(e => ({ ...e, isInternship: false })),
    ...(data.internships || []).map(i => ({ ...i, isInternship: true }))
  ];

  const hasSummary = Boolean(data.summary?.trim());
  const hasSkills = Boolean(data.skills && data.skills.length > 0);
  const hasExperience = allExperience.length > 0;
  const hasProjects = Boolean(data.projects && data.projects.length > 0);
  const hasEducation = Boolean(data.education && data.education.length > 0);
  const hasCertifications = Boolean(data.certifications && data.certifications.length > 0);
  const hasLanguages = Boolean(data.languages && data.languages.length > 0);
  const hasAchievements = Boolean(data.achievements && data.achievements.length > 0);

  return (
    <div
      id="resume-document"
      className="bg-white text-[#111] p-4 sm:p-8 md:p-12 shadow-xl max-w-[800px] w-full mx-auto min-h-[600px] sm:min-h-[1050px] font-sans text-[11px] sm:text-[11.5px] leading-normal break-words"
      style={{ fontFamily: "'DM Sans', Arial, Helvetica, sans-serif" }}
    >
      {/* ── HEADER ──────────────────────────────────────────────────────── */}
      <header className="resume-header border-b border-[#222] pb-3 mb-4 text-left">
        <h1 className="resume-name text-2xl sm:text-3xl font-bold tracking-tight text-[#111] mb-1">
          {name}
        </h1>
        {title && (
          <div className="resume-title text-[13px] font-semibold text-[#374151] mb-2">
            {title}
          </div>
        )}
        {contactItems.length > 0 && (
          <div className="resume-contact text-[11px] text-[#4b5563] flex flex-wrap items-center gap-x-2.5 gap-y-1.5 leading-normal">
            {contactItems.map((item, idx) => (
              <span key={idx} className="resume-contact-item inline-flex items-center">
                {item}
                {idx < contactItems.length - 1 && (
                  <span className="resume-contact-sep ml-2.5 text-[#9ca3af] select-none" aria-hidden="true">
                    •
                  </span>
                )}
              </span>
            ))}
          </div>
        )}
      </header>

      {/* ── PROFESSIONAL SUMMARY ────────────────────────────────────────── */}
      {hasSummary && (
        <section className="resume-section mb-4">
          <h2 className="resume-section-title text-[12px] font-bold uppercase tracking-wider text-[#111] border-b border-[#333] pb-0.5 mb-2">
            Professional Summary
          </h2>
          <p className="resume-summary text-[11.5px] text-[#1f2937] leading-relaxed text-justify">
            {data.summary}
          </p>
        </section>
      )}

      {/* ── TECHNICAL SKILLS ────────────────────────────────────────────── */}
      {hasSkills && (
        <section className="resume-section mb-4">
          <h2 className="resume-section-title text-[12px] font-bold uppercase tracking-wider text-[#111] border-b border-[#333] pb-0.5 mb-2">
            Technical Skills
          </h2>
          <div className="resume-skills text-[11.5px] text-[#1f2937] leading-relaxed">
            {data.skills.join(', ')}
          </div>
        </section>
      )}

      {/* ── WORK & EXPERIENCE ───────────────────────────────────────────── */}
      {hasExperience && (
        <section className="resume-section mb-4">
          <h2 className="resume-section-title text-[12px] font-bold uppercase tracking-wider text-[#111] border-b border-[#333] pb-0.5 mb-2.5">
            Work Experience
          </h2>
          <div className="space-y-3">
            {allExperience.map((exp, idx) => {
              const roleTitle = exp.role || 'Role';
              const dateRange = [exp.startDate, exp.endDate].filter(Boolean).join(' – ');
              return (
                <div key={idx} className="resume-item" style={{ pageBreakInside: 'avoid' }}>
                  <div className="resume-item-header flex justify-between items-baseline flex-wrap gap-1">
                    <span className="resume-item-title font-bold text-[12px] text-[#111]">
                      {roleTitle} {exp.isInternship && <span className="font-normal text-[10.5px] text-[#4b5563]">(Internship)</span>}
                    </span>
                    {dateRange && (
                      <span className="resume-item-date text-[11px] font-medium text-[#4b5563] whitespace-nowrap">
                        {dateRange}
                      </span>
                    )}
                  </div>
                  {(exp.company || exp.location) && (
                    <div className="resume-item-sub text-[11px] italic text-[#374151] mb-1">
                      {[exp.company, exp.location].filter(Boolean).join(' — ')}
                    </div>
                  )}
                  {exp.description && (
                    <p className="resume-item-desc text-[11px] text-[#1f2937] leading-relaxed mb-1">
                      {exp.description}
                    </p>
                  )}
                  {exp.achievements && exp.achievements.length > 0 && (
                    <ul className="resume-bullets list-disc list-outside ml-4 text-[11px] text-[#1f2937] space-y-0.5">
                      {exp.achievements.map((ach, aIdx) => (
                        <li key={aIdx}>{ach}</li>
                      ))}
                    </ul>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* ── KEY PROJECTS ────────────────────────────────────────────────── */}
      {hasProjects && (
        <section className="resume-section mb-4">
          <h2 className="resume-section-title text-[12px] font-bold uppercase tracking-wider text-[#111] border-b border-[#333] pb-0.5 mb-2.5">
            Key Projects
          </h2>
          <div className="space-y-2.5">
            {data.projects.map((proj, idx) => {
              const techString = Array.isArray(proj.technologies)
                ? proj.technologies.join(', ')
                : proj.technologies;
              const projLink = cleanLink(proj.github || proj.demo);

              return (
                <div key={idx} className="resume-item" style={{ pageBreakInside: 'avoid' }}>
                  <div className="resume-item-header flex justify-between items-baseline flex-wrap gap-1">
                    <span className="resume-item-title font-bold text-[12px] text-[#111]">
                      {proj.name}
                      {techString && <span className="font-normal text-[11px] text-[#4b5563]"> | {techString}</span>}
                    </span>
                    {projLink && (
                      <a href={projLink} target="_blank" rel="noopener noreferrer" className="text-[10.5px] text-[#2563eb] hover:underline">
                        View Project &rarr;
                      </a>
                    )}
                  </div>
                  {proj.description && (
                    <p className="resume-item-desc text-[11px] text-[#1f2937] leading-relaxed mt-0.5">
                      {proj.description}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* ── EDUCATION ───────────────────────────────────────────────────── */}
      {hasEducation && (
        <section className="resume-section mb-4">
          <h2 className="resume-section-title text-[12px] font-bold uppercase tracking-wider text-[#111] border-b border-[#333] pb-0.5 mb-2">
            Education
          </h2>
          <div className="space-y-2">
            {data.education.map((edu, idx) => {
              const institution = edu.institution || edu.school || '';
              const grade = edu.grade || edu.cgpa || '';
              return (
                <div key={idx} className="resume-item flex justify-between items-baseline flex-wrap gap-1" style={{ pageBreakInside: 'avoid' }}>
                  <div>
                    <span className="resume-item-title font-bold text-[12px] text-[#111]">
                      {edu.degree}
                    </span>
                    {edu.field && <span className="text-[11.5px] text-[#374151]"> in {edu.field}</span>}
                    {institution && <span className="text-[11px] text-[#4b5563]"> — {institution}</span>}
                    {grade && <span className="text-[10.5px] text-[#4b5563]"> (CGPA/Grade: {grade})</span>}
                  </div>
                  {edu.year && (
                    <span className="resume-item-date text-[11px] font-medium text-[#4b5563] whitespace-nowrap">
                      {edu.year}
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* ── CERTIFICATIONS ──────────────────────────────────────────────── */}
      {hasCertifications && (
        <section className="resume-section mb-4">
          <h2 className="resume-section-title text-[12px] font-bold uppercase tracking-wider text-[#111] border-b border-[#333] pb-0.5 mb-2">
            Certifications
          </h2>
          <div className="space-y-1.5">
            {data.certifications.map((cert, idx) => {
              const certName = typeof cert === 'string' ? cert : (cert.name || '');
              const certIssuer = typeof cert === 'object' ? (cert.issuer || '') : '';
              const certYear = typeof cert === 'object' ? (cert.year || '') : '';
              return (
                <div key={idx} className="resume-item flex justify-between items-baseline flex-wrap gap-1" style={{ pageBreakInside: 'avoid' }}>
                  <div>
                    <span className="font-bold text-[11.5px] text-[#111]">{certName}</span>
                    {certIssuer && <span className="text-[11px] text-[#4b5563]"> — {certIssuer}</span>}
                  </div>
                  {certYear && <span className="text-[10.5px] text-[#4b5563] whitespace-nowrap">{certYear}</span>}
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* ── SPOKEN LANGUAGES ────────────────────────────────────────────── */}
      {hasLanguages && (
        <section className="resume-section mb-4">
          <h2 className="resume-section-title text-[12px] font-bold uppercase tracking-wider text-[#111] border-b border-[#333] pb-0.5 mb-2">
            Languages
          </h2>
          <div className="resume-languages text-[11.5px] text-[#1f2937]">
            {data.languages.map((l) => (typeof l === 'object' ? `${l.name}${l.proficiency ? ` (${l.proficiency})` : ''}` : l)).join('  •  ')}
          </div>
        </section>
      )}

      {/* ── ACHIEVEMENTS & AWARDS ───────────────────────────────────────── */}
      {hasAchievements && (
        <section className="resume-section">
          <h2 className="resume-section-title text-[12px] font-bold uppercase tracking-wider text-[#111] border-b border-[#333] pb-0.5 mb-2">
            Honors & Achievements
          </h2>
          <div className="space-y-1.5">
            {data.achievements.map((ach, idx) => {
              const achTitle = typeof ach === 'string' ? ach : (ach.title || '');
              const achOrg = typeof ach === 'object' ? (ach.organization || '') : '';
              const achYear = typeof ach === 'object' ? (ach.year || '') : '';
              const achDesc = typeof ach === 'object' ? (ach.description || '') : '';
              return (
                <div key={idx} className="resume-item" style={{ pageBreakInside: 'avoid' }}>
                  <div className="flex justify-between items-baseline flex-wrap gap-1">
                    <span className="font-bold text-[11.5px] text-[#111]">
                      {achTitle} {achOrg && <span className="font-normal text-[11px] text-[#4b5563]">({achOrg})</span>}
                    </span>
                    {achYear && <span className="text-[10.5px] text-[#4b5563]">{achYear}</span>}
                  </div>
                  {achDesc && <p className="text-[11px] text-[#374151] mt-0.5">{achDesc}</p>}
                </div>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
