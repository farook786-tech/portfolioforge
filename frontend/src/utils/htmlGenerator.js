import { PORTFOLIO_THEMES } from '../styles/themes.js';
import { normalizeExternalUrl } from './helpers.js';

function esc(s) {
  return String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function categorizeSkills(skills) {
  if (!skills || !skills.length) return {};

  const categories = {
    'Languages': [],
    'AI / ML': [],
    'Frameworks': [],
    'Data & Tools': [],
    'Other Skills': []
  };

  const techKeywords = ['python', 'javascript', 'typescript', 'java', 'c++', 'c#', 'c', 'go', 'golang', 'rust', 'ruby', 'php', 'swift', 'kotlin', 'sql', 'html', 'css', 'bash', 'shell', 'r', 'dart', 'scala', 'perl', 'matlab', 'haskell', 'lua'];
  const aiKeywords = ['ai', 'machine learning', 'deep learning', 'cnn', 'lstm', 'yolo', 'yolov8', 'nlp', 'llm', 'tensorflow', 'pytorch', 'keras', 'scikit-learn', 'opencv', 'data science', 'huggingface', 'rag', 'langchain', 'computer vision', 'onnx', 'neural'];
  const frameworkKeywords = ['react', 'vue', 'angular', 'next.js', 'fastapi', 'streamlit', 'flutter', 'flask', 'django', 'express', 'node.js', 'spring', 'asp.net', 'laravel', 'tailwind', 'bootstrap', 'svelte', 'electron', 'redux', 'graphql', 'zustand', 'vite', 'provider'];
  const toolKeywords = ['power bi', 'pandas', 'matplotlib', 'seaborn', 'numpy', 'git', 'github', 'docker', 'kubernetes', 'aws', 'azure', 'gcp', 'ci/cd', 'linux', 'terraform', 'jenkins', 'redis', 'postgresql', 'mongodb', 'mysql', 'sqlite', 'firebase', 'fcm', 'kafka', 'postman', 'figma', 'jira', 'ansible', 'helm'];

  skills.forEach((rawSkill) => {
    const s = String(rawSkill).trim();
    if (!s) return;
    const lower = s.toLowerCase();

    if (techKeywords.some((k) => lower === k || lower.startsWith(`${k} `) || lower.endsWith(` ${k}`))) {
      categories['Languages'].push(s);
    } else if (aiKeywords.some((k) => lower === k || lower.includes(k))) {
      categories['AI / ML'].push(s);
    } else if (frameworkKeywords.some((k) => lower === k || lower.includes(k))) {
      categories['Frameworks'].push(s);
    } else if (toolKeywords.some((k) => lower === k || lower.includes(k))) {
      categories['Data & Tools'].push(s);
    } else {
      categories['Other Skills'].push(s);
    }
  });

  const result = {};
  for (const [cat, list] of Object.entries(categories)) {
    if (list.length > 0) {
      result[cat] = list;
    }
  }

  return result;
}

export function generatePortfolioHtml(data, themeId = 'midnight') {
  const t = PORTFOLIO_THEMES[themeId] || PORTFOLIO_THEMES.midnight;
  const sectionOrder = data.sectionOrder || ['about', 'skills', 'experience', 'internships', 'projects', 'education', 'certifications', 'achievements', 'languages', 'custom'];
  const sectionVisibility = data.sectionVisibility || {};

  const isVisible = (secKey) => sectionVisibility[secKey] !== false;

  // 1. Hero & Contact Info
  const initialLetter = esc((data.name || 'U').charAt(0).toUpperCase());
  const photoAvatar = data.photo
    ? `<div class="avatar-wrapper"><img src="${esc(data.photo)}" alt="${esc(data.name || 'Profile')}" class="avatar-img" onerror="this.style.display='none';this.parentElement.innerHTML='<div class=\\'avatar-fallback\\'>${initialLetter}</div>'" /></div>`
    : `<div class="avatar-fallback">${initialLetter}</div>`;

  const contactLinks = [];
  if (data.email) {
    contactLinks.push(`
      <a href="mailto:${esc(data.email)}" class="contact-pill">
        <svg width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>
        <span>${esc(data.email)}</span>
      </a>
    `);
  }
  if (data.phone) {
    const cleanPhoneDigits = String(data.phone).replace(/[^+\d]/g, '');
    contactLinks.push(`
      <a href="tel:${esc(cleanPhoneDigits)}" class="contact-pill">
        <svg width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.79 19.79 0 0 1 2.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/></svg>
        <span>${esc(data.phone)}</span>
      </a>
    `);
  }
  if (data.location) {
    contactLinks.push(`
      <span class="contact-pill">
        <svg width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>
        <span>${esc(data.location)}</span>
      </span>
    `);
  }
  const normLinkedin = normalizeExternalUrl(data.linkedin);
  if (normLinkedin) {
    contactLinks.push(`
      <a href="${esc(normLinkedin)}" target="_blank" rel="noopener noreferrer" class="contact-pill">
        <svg width="14" height="14" fill="currentColor" viewBox="0 0 24 24"><path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z"/></svg>
        <span>LinkedIn</span>
      </a>
    `);
  }
  const normGithub = normalizeExternalUrl(data.github);
  if (normGithub) {
    contactLinks.push(`
      <a href="${esc(normGithub)}" target="_blank" rel="noopener noreferrer" class="contact-pill">
        <svg width="14" height="14" fill="currentColor" viewBox="0 0 24 24"><path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z"/></svg>
        <span>GitHub</span>
      </a>
    `);
  }
  const normWebsite = normalizeExternalUrl(data.website);
  if (normWebsite) {
    contactLinks.push(`
      <a href="${esc(normWebsite)}" target="_blank" rel="noopener noreferrer" class="contact-pill">
        <svg width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>
        <span>Website</span>
      </a>
    `);
  }

  // ── HERO TAGLINE vs. ABOUT SUMMARY SEPARATION ─────────────────────────
  const rawAbout = (data.about || '').trim();
  const rawSummary = (data.summary || '').trim();
  const fullAbout = rawAbout || (rawSummary.length > 100 ? rawSummary : '');

  let heroTagline = '';
  // If user provided an explicit distinct short summary tagline (<= 110 chars):
  if (rawSummary && rawSummary !== rawAbout && rawSummary.length <= 110 && !fullAbout.startsWith(rawSummary)) {
    heroTagline = rawSummary;
  } else {
    // Generate a short 1-sentence factual tagline using Title and top skills
    const skillsList = (data.skills || []).filter(Boolean);
    const topSkills = skillsList.slice(0, 3).join(', ');
    if (data.title && topSkills) {
      heroTagline = `${data.title} specializing in ${topSkills}.`;
    } else if (data.title) {
      heroTagline = `Professional ${data.title} dedicated to building modern engineering solutions.`;
    } else if (rawSummary && rawSummary.length <= 100) {
      heroTagline = rawSummary;
    }
  }

  // Section Renderers Map
  const renderedSections = {};
  const activeNavLinks = [];

  // ABOUT: Full professional summary (appears exactly once)
  const aboutText = fullAbout || rawAbout || rawSummary;
  if (aboutText && isVisible('about')) {
    activeNavLinks.push({ id: 'about', label: 'About' });
    renderedSections['about'] = `
      <section class="section" id="about">
        <h2 class="section-title">About Me</h2>
        <p class="section-subtitle">Professional background and career philosophy</p>
        <div class="about-card">
          <p class="about-text">${esc(aboutText)}</p>
        </div>
      </section>
    `;
  }

  // SKILLS
  const skillsArray = (data.skills || []).filter(Boolean);
  if (skillsArray.length && isVisible('skills')) {
    activeNavLinks.push({ id: 'skills', label: 'Skills' });
    const categorized = categorizeSkills(skillsArray);
    const categoryEntries = Object.entries(categorized);

    const skillsContent = categoryEntries.length > 1
      ? categoryEntries.map(([catTitle, items]) => `
          <div class="skill-category-block">
            <h3 class="skill-category-title">${esc(catTitle)}</h3>
            <div class="skills-grid">
              ${items.map(s => `<span class="skill-tag">${esc(s)}</span>`).join('')}
            </div>
          </div>
        `).join('')
      : `
        <div class="skills-grid">
          ${skillsArray.map(s => `<span class="skill-tag">${esc(s)}</span>`).join('')}
        </div>
      `;

    renderedSections['skills'] = `
      <section class="section" id="skills">
        <h2 class="section-title">Skills & Technologies</h2>
        <p class="section-subtitle">Languages, frameworks, systems, and engineering tools</p>
        <div class="skills-container space-y-5">
          ${skillsContent}
        </div>
      </section>
    `;
  }

  // ── WORK & EXPERIENCE (Strict Deduplication of Experience + Internships) ─
  const expItems = (data.experience || []).filter(e => e.company || e.role || e.description);
  const internItems = (data.internships || []).filter(i => i.company || i.role || i.description);

  const seenInternKeys = new Set();
  const dedupedInternItems = [];
  internItems.forEach(i => {
    const k = `${(i.company || '').toLowerCase().trim()}::${(i.role || '').toLowerCase().trim()}`;
    if (!seenInternKeys.has(k)) {
      seenInternKeys.add(k);
      dedupedInternItems.push({ ...i, _type: 'internship' });
    }
  });

  const dedupedExpItems = [];
  const seenExpKeys = new Set();
  expItems.forEach(e => {
    const k = `${(e.company || '').toLowerCase().trim()}::${(e.role || '').toLowerCase().trim()}`;
    if (/intern|internship|trainee|apprentice/i.test(e.role || '')) {
      if (!seenInternKeys.has(k)) {
        seenInternKeys.add(k);
        dedupedInternItems.push({ ...e, _type: 'internship' });
      }
      return;
    }
    if (!seenInternKeys.has(k) && !seenExpKeys.has(k)) {
      seenExpKeys.add(k);
      dedupedExpItems.push({ ...e, _type: 'experience' });
    }
  });

  const workItems = [...dedupedExpItems, ...dedupedInternItems];

  if (workItems.length && (isVisible('experience') || isVisible('internships'))) {
    activeNavLinks.push({ id: 'experience', label: 'Experience' });
    const workCards = workItems.map((item) => {
      const isIntern = item._type === 'internship';
      const dates = item.duration || [item.startDate, item.endDate].filter(Boolean).join(' — ');
      const achievements = (item.achievements || []).filter(Boolean).map((ach) => `<li>${esc(ach)}</li>`).join('');

      const skillsList = isIntern
        ? (Array.isArray(item.skills)
            ? item.skills
            : (item.skills || '').split(',').map(s => s.trim()).filter(Boolean))
        : [];
      const skillsTags = skillsList.map(s => `<span class="tech-tag">${esc(s)}</span>`).join('');

      return `
        <div class="timeline-card${isIntern ? ' internship-card' : ''}">
          <div class="timeline-dot${isIntern ? ' intern-dot' : ''}"></div>
          <div class="timeline-line"></div>
          <div class="timeline-header">
            <div>
              <div style="display:flex;align-items:center;gap:8px;">
                <h3 class="timeline-role">${esc(item.role || (isIntern ? 'Intern' : 'Role'))}</h3>
                ${isIntern ? `<span class="intern-badge">Internship</span>` : ''}
              </div>
              <span class="timeline-company${isIntern ? ' intern-company' : ''}">${esc(item.company || 'Company')}${item.location ? ` &bull; <span class="timeline-loc">${esc(item.location)}</span>` : ''}</span>
            </div>
            ${dates ? `<span class="timeline-date">${esc(dates)}</span>` : ''}
          </div>
          ${item.description ? `<p class="timeline-desc">${esc(item.description)}</p>` : ''}
          ${skillsTags ? `<div class="tech-tags-wrapper mt-2">${skillsTags}</div>` : ''}
          ${achievements ? `<ul class="timeline-achievements">${achievements}</ul>` : ''}
        </div>
      `;
    }).join('');

    renderedSections['experience'] = `
      <section class="section" id="experience">
        <h2 class="section-title">Work &amp; Experience</h2>
        <p class="section-subtitle">Professional career history, internships, and engineering achievements</p>
        <div class="timeline-container">
          ${workCards}
        </div>
      </section>
    `;
    renderedSections['internships'] = '';
  }

  // PROJECTS
  const projItems = (data.projects || []).filter(p => p.name || p.description);
  if (projItems.length && isVisible('projects')) {
    activeNavLinks.push({ id: 'projects', label: 'Projects' });
    const projectCards = projItems.map((proj) => {
      const techs = Array.isArray(proj.technologies)
        ? proj.technologies
        : (proj.technologies || '').split(',').map((s) => s.trim()).filter(Boolean);
      const techTags = techs.map((tech) => `<span class="tech-tag">${esc(tech)}</span>`).join('');

      const normProjGh = normalizeExternalUrl(proj.github);
      const githubLink = normProjGh
        ? `<a href="${esc(normProjGh)}" target="_blank" rel="noopener noreferrer" class="proj-link">
            <svg width="14" height="14" fill="currentColor" viewBox="0 0 24 24"><path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z"/></svg> Code
          </a>`
        : '';

      const normDemo = normalizeExternalUrl(proj.demo);
      const demoLink = normDemo
        ? `<a href="${esc(normDemo)}" target="_blank" rel="noopener noreferrer" class="proj-link live-demo">
            <svg width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M18 13v6a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2h6M15 3h6v6M10 14L21 3"/></svg> Live Demo
          </a>`
        : '';

      return `
        <div class="proj-card">
          <div>
            <div class="proj-header-row">
              <h3 class="proj-title">${esc(proj.name || 'Project')}</h3>
              ${proj.role ? `<span class="proj-role-badge">${esc(proj.role)}</span>` : ''}
            </div>
            ${proj.description ? `<p class="proj-desc">${esc(proj.description)}</p>` : ''}
          </div>
          <div>
            ${techTags ? `<div class="tech-tags-wrapper">${techTags}</div>` : ''}
            ${githubLink || demoLink ? `<div class="proj-links-bar">${githubLink}${demoLink}</div>` : ''}
          </div>
        </div>
      `;
    }).join('');

    renderedSections['projects'] = `
      <section class="section" id="projects">
        <h2 class="section-title">Featured Projects</h2>
        <p class="section-subtitle">Selected engineering systems, open-source repositories, and web applications</p>
        <div class="projects-grid">
          ${projectCards}
        </div>
      </section>
    `;
  }

  // EDUCATION
  const eduItems = (data.education || []).filter(e => e.institution || e.school || e.degree);
  if (eduItems.length && isVisible('education')) {
    activeNavLinks.push({ id: 'education', label: 'Education' });
    const eduCards = eduItems.map((edu) => {
      const inst = edu.institution || edu.school || '';
      const dates = edu.year || [edu.startDate, edu.endDate].filter(Boolean).join(' – ');
      const grade = edu.grade || edu.cgpa;

      return `
        <div class="edu-card">
          <div>
            <h4 class="edu-degree">${esc(edu.degree || 'Degree')}</h4>
            <p class="edu-school">${esc(inst)}${edu.field ? ` &bull; ${esc(edu.field)}` : ''}</p>
            ${grade ? `<span class="edu-grade-pill">${esc(grade)}</span>` : ''}
          </div>
          ${dates ? `<span class="edu-year">${esc(dates)}</span>` : ''}
        </div>
      `;
    }).join('');

    renderedSections['education'] = `
      <section class="section" id="education">
        <h2 class="section-title">Education</h2>
        <p class="section-subtitle">Academic qualifications, degrees, and university credentials</p>
        <div class="edu-container">
          ${eduCards}
        </div>
      </section>
    `;
  }

  // CERTIFICATIONS
  const certItems = (data.certifications || []).filter(c => c.name || c.issuer);
  if (certItems.length && isVisible('certifications')) {
    activeNavLinks.push({ id: 'certifications', label: 'Certifications' });
    const certCards = certItems.map((cert) => {
      const dates = cert.year || cert.date;
      const normCertUrl = normalizeExternalUrl(cert.url);
      const urlButton = normCertUrl
        ? `<a href="${esc(normCertUrl)}" target="_blank" rel="noopener noreferrer" class="cert-link">
            <svg width="12" height="12" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M18 13v6a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2h6M15 3h6v6M10 14L21 3"/></svg>
            Verify Credential
          </a>`
        : '';

      return `
        <div class="cert-card">
          <div class="cert-icon-box">
            <svg width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M12 15l-2 5l2 -2l2 2l-2 -5"/><path d="M12 3a6 6 0 1 0 0 12a6 6 0 0 0 0 -12"/></svg>
          </div>
          <div class="cert-details">
            <h4 class="cert-name">${esc(cert.name)}</h4>
            <p class="cert-issuer">${esc(cert.issuer || '')}${dates ? ` &bull; ${esc(dates)}` : ''}</p>
            ${cert.credentialId ? `<div class="cert-id font-mono">ID: ${esc(cert.credentialId)}</div>` : ''}
            ${urlButton}
          </div>
        </div>
      `;
    }).join('');

    renderedSections['certifications'] = `
      <section class="section" id="certifications">
        <h2 class="section-title">Certifications & Credentials</h2>
        <p class="section-subtitle">Verified industry certifications and specialized technical credentials</p>
        <div class="cert-grid">
          ${certCards}
        </div>
      </section>
    `;
  }

  // ACHIEVEMENTS
  const achItems = (data.achievements || []).filter(a => a.title || a.description);
  if (achItems.length && isVisible('achievements')) {
    activeNavLinks.push({ id: 'achievements', label: 'Achievements' });
    const achCards = achItems.map((ach) => `
      <div class="ach-card">
        <div class="ach-icon-box">
          <svg width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><circle cx="12" cy="8" r="7"/><polyline points="8.21 13.89 7 23 12 20 17 23 15.79 13.88"/></svg>
        </div>
        <div class="ach-details">
          <div class="ach-header">
            <h4 class="ach-title">${esc(ach.title)}</h4>
            ${ach.year ? `<span class="ach-year">${esc(ach.year)}</span>` : ''}
          </div>
          ${ach.organization ? `<p class="ach-org">${esc(ach.organization)}</p>` : ''}
          ${ach.description ? `<p class="ach-desc">${esc(ach.description)}</p>` : ''}
        </div>
      </div>
    `).join('');

    renderedSections['achievements'] = `
      <section class="section" id="achievements">
        <h2 class="section-title">Honors & Achievements</h2>
        <p class="section-subtitle">Hackathons, leadership awards, publications, and professional recognitions</p>
        <div class="ach-grid">
          ${achCards}
        </div>
      </section>
    `;
  }

  // LANGUAGES — only render SPOKEN/HUMAN languages
  const TECH_TERMS = new Set([
    'python', 'java', 'javascript', 'typescript', 'c++', 'c#', 'c', 'go', 'golang',
    'rust', 'ruby', 'php', 'swift', 'kotlin', 'sql', 'html', 'css', 'bash', 'shell',
    'r', 'dart', 'scala', 'perl', 'matlab', 'haskell', 'lua', 'fortran', 'cobol',
    'assembly', 'vba', 'groovy', 'elixir', 'clojure', 'f#', 'objective-c', 'julia'
  ]);
  const langItems = (data.languages || []).filter(lang => {
    const name = (typeof lang === 'string' ? lang : (lang.name || '')).trim();
    return name && !TECH_TERMS.has(name.toLowerCase());
  });
  if (langItems.length && isVisible('languages')) {
    activeNavLinks.push({ id: 'languages', label: 'Languages' });
    const langPills = langItems.map((lang) => {
      const name = typeof lang === 'string' ? lang : (lang.name || '');
      const prof = typeof lang === 'string' ? '' : (lang.proficiency || '');
      return `
        <div class="lang-card">
          <span class="lang-name">${esc(name)}</span>${prof ? ` <span class="lang-prof">&mdash; ${esc(prof)}</span>` : ''}
        </div>
      `;
    }).join('');

    renderedSections['languages'] = `
      <section class="section" id="languages">
        <h2 class="section-title">Languages</h2>
        <p class="section-subtitle">Spoken languages and professional communication proficiencies</p>
        <div class="lang-grid">
          ${langPills}
        </div>
      </section>
    `;
  }

  // CUSTOM SECTIONS
  const customList = (data.customSections || []).filter(cs => cs.title || (cs.items && cs.items.length));
  if (customList.length && isVisible('custom')) {
    const customSectionsHtml = customList.map((sec, idx) => {
      const secId = `custom-sec-${idx}`;
      if (sec.title) {
        activeNavLinks.push({ id: secId, label: sec.title });
      }

      const itemsHtml = (sec.items || []).map(item => `
        <div class="custom-item-card">
          <div class="custom-item-header">
            <div>
              <h4 class="custom-item-title">${esc(item.title || '')}</h4>
              ${item.subtitle ? `<span class="custom-item-subtitle">${esc(item.subtitle)}</span>` : ''}
            </div>
            ${item.date ? `<span class="timeline-date">${esc(item.date)}</span>` : ''}
          </div>
          ${item.description ? `<p class="timeline-desc">${esc(item.description)}</p>` : ''}
        </div>
      `).join('');

      return `
        <section class="section" id="${secId}">
          <h2 class="section-title">${esc(sec.title || 'Custom Section')}</h2>
          ${sec.description ? `<p class="section-subtitle">${esc(sec.description)}</p>` : ''}
          <div class="custom-items-container space-y-3">
            ${itemsHtml}
          </div>
        </section>
      `;
    }).join('');

    renderedSections['custom'] = customSectionsHtml;
  }

  // Assemble dynamic body sections strictly in the user's chosen sectionOrder
  const assembledSectionsHtml = sectionOrder
    .map((secKey) => renderedSections[secKey] || '')
    .filter(Boolean)
    .join('\n');

  // CTA link target (links to projects if visible, or work/experience, or first available section)
  const firstWorkSection = isVisible('projects') && projItems.length
    ? '#projects'
    : (workItems.length ? '#experience' : (activeNavLinks[0] ? `#${activeNavLinks[0].id}` : '#contact'));

  const hasContact = Boolean(data.email || data.phone || data.location || normLinkedin || normGithub || normWebsite);

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${esc(data.name || 'Portfolio')} — Professional Portfolio</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;600;700&family=DM+Sans:ital,opsz,wght@0,9..40,300;0,9..40,400;0,9..40,500;0,9..40,600;0,9..40,700;1,9..40,400&display=swap" rel="stylesheet">
  <style>
    :root {
      --primary: ${t.primary};
      --primary-rgb: ${t.primaryRgb};
      --bg: ${t.bg};
      --bg2: ${t.bg2};
      --text: ${t.text};
      --text-muted: ${t.textMuted};
      --card: ${t.card};
      --border: ${t.border};
      --gradient: ${t.gradient};
    }
    * { margin: 0; padding: 0; box-sizing: border-box; }
    html { scroll-behavior: smooth; }
    body {
      font-family: 'DM Sans', sans-serif;
      background-color: var(--bg);
      color: var(--text);
      line-height: 1.6;
      overflow-x: hidden;
      width: 100%;
      min-width: 0;
    }
    h1, h2, h3, h4 { font-family: 'Space Grotesk', sans-serif; }
    a { color: inherit; text-decoration: none; }

    /* Responsive Navigation - Sticky, Never overlaps */
    .nav {
      position: sticky;
      top: 0;
      left: 0;
      right: 0;
      min-height: 56px;
      height: auto;
      backdrop-filter: blur(16px);
      -webkit-backdrop-filter: blur(16px);
      background: var(--bg);
      background-color: rgba(var(--primary-rgb), 0.05);
      border-bottom: 1px solid var(--border);
      z-index: 100;
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 10px 24px;
      gap: 16px;
      width: 100%;
    }
    .nav-logo {
      font-weight: 700;
      font-size: 16px;
      font-family: 'Space Grotesk', sans-serif;
      letter-spacing: -0.02em;
      white-space: nowrap;
      flex-shrink: 0;
      color: var(--text);
    }
    .nav-links {
      display: flex;
      gap: 16px;
      font-size: 13px;
      font-weight: 500;
      color: var(--text-muted);
      flex-wrap: wrap;
      align-items: center;
    }
    .nav-links a {
      transition: color 0.2s;
    }
    .nav-links a:hover { color: var(--text); }

    /* Hero Section */
    .hero {
      min-height: min(85vh, 700px);
      display: flex;
      align-items: center;
      justify-content: center;
      text-align: center;
      padding: clamp(48px, 9vh, 96px) 20px clamp(36px, 6vh, 64px);
      position: relative;
      overflow: hidden;
      width: 100%;
    }
    .hero-glow {
      position: absolute;
      width: min(500px, 90vw);
      height: min(500px, 90vw);
      border-radius: 50%;
      background: rgba(var(--primary-rgb), 0.12);
      filter: blur(100px);
      top: 10%;
      left: 50%;
      transform: translateX(-50%);
      pointer-events: none;
    }
    .hero-content {
      position: relative;
      z-index: 2;
      max-width: 780px;
      width: 100%;
      margin: 0 auto;
      word-break: break-word;
      overflow-wrap: anywhere;
    }
    .avatar-wrapper {
      width: clamp(96px, 16vw, 128px);
      height: clamp(96px, 16vw, 128px);
      border-radius: 50%;
      border: 3px solid var(--primary);
      overflow: hidden;
      margin: 0 auto 20px;
      box-shadow: 0 0 30px rgba(var(--primary-rgb), 0.3);
      flex-shrink: 0;
    }
    .avatar-img { width: 100%; height: 100%; object-fit: cover; }
    .avatar-fallback {
      width: clamp(96px, 16vw, 128px);
      height: clamp(96px, 16vw, 128px);
      border-radius: 50%;
      background: var(--gradient);
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: clamp(36px, 6vw, 48px);
      font-weight: 700;
      color: #fff;
      margin: 0 auto 20px;
      border: 3px solid var(--primary);
      box-shadow: 0 0 30px rgba(var(--primary-rgb), 0.3);
      flex-shrink: 0;
    }
    .hero-name {
      font-size: clamp(26px, 5.5vw, 54px);
      font-weight: 700;
      line-height: 1.15;
      margin-bottom: 10px;
      word-break: break-word;
      overflow-wrap: anywhere;
    }
    .hero-title {
      font-size: clamp(15px, 2.5vw, 22px);
      color: var(--primary);
      font-weight: 600;
      margin-bottom: 16px;
      word-break: break-word;
      overflow-wrap: anywhere;
    }
    .hero-summary {
      font-size: clamp(13px, 1.8vw, 15px);
      color: var(--text-muted);
      max-width: 620px;
      margin: 0 auto 24px;
      line-height: 1.65;
      word-break: break-word;
      overflow-wrap: anywhere;
    }
    .hero-cta {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      padding: 12px 28px;
      background: var(--gradient);
      color: #fff;
      font-weight: 600;
      border-radius: 9px;
      font-family: 'Space Grotesk', sans-serif;
      font-size: 13.5px;
      box-shadow: 0 6px 20px rgba(var(--primary-rgb), 0.3);
      transition: transform 0.2s, box-shadow 0.2s;
    }
    .hero-cta:hover { transform: translateY(-2px); box-shadow: 0 10px 28px rgba(var(--primary-rgb), 0.4); }

    .contact-bar {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      justify-content: center;
      margin-top: 28px;
      max-width: 100%;
    }
    .contact-pill {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 6px 12px;
      background: var(--card);
      border: 1px solid var(--border);
      border-radius: 20px;
      font-size: 12px;
      color: var(--text-muted);
      transition: border-color 0.2s, color 0.2s;
      max-width: 100%;
      word-break: break-all;
    }
    .contact-pill:hover { border-color: var(--primary); color: var(--text); }

    /* Common Section Styles */
    .section {
      max-width: 860px;
      margin: 0 auto;
      padding: clamp(40px, 6vw, 64px) clamp(16px, 3vw, 24px);
      width: 100%;
    }
    .section-title {
      font-size: clamp(22px, 3.5vw, 28px);
      font-weight: 700;
      margin-bottom: 6px;
      position: relative;
      display: inline-block;
      word-break: break-word;
    }
    .section-title::after {
      content: '';
      position: absolute;
      left: 0;
      bottom: -4px;
      width: 40px;
      height: 3px;
      background: var(--primary);
      border-radius: 2px;
    }
    .section-subtitle {
      color: var(--text-muted);
      font-size: clamp(12.5px, 1.6vw, 13.5px);
      margin-bottom: 28px;
      line-height: 1.5;
    }

    /* About Card */
    .about-card {
      background: var(--card);
      border: 1px solid var(--border);
      border-radius: 14px;
      padding: clamp(18px, 3vw, 26px);
      font-size: clamp(13px, 1.6vw, 14.5px);
      line-height: 1.75;
      color: var(--text);
      word-break: break-word;
      overflow-wrap: anywhere;
    }
    .about-text {
      white-space: normal;
      word-break: break-word;
      overflow-wrap: anywhere;
    }

    /* Timeline Experience & Internships */
    .timeline-card {
      position: relative;
      padding-left: 26px;
      margin-bottom: 26px;
      word-break: break-word;
      overflow-wrap: anywhere;
    }
    .timeline-card:last-child {
      margin-bottom: 0;
    }
    .timeline-dot {
      position: absolute;
      left: 0;
      top: 6px;
      width: 10px;
      height: 10px;
      border-radius: 50%;
      background: var(--primary);
      border: 2px solid var(--bg);
    }
    .intern-dot { background: #FBBF24; }
    .timeline-line {
      position: absolute;
      left: 4.5px;
      top: 20px;
      bottom: -20px;
      width: 1.5px;
      background: var(--border);
    }
    .timeline-card:last-child .timeline-line {
      display: none;
    }
    .timeline-header {
      display: flex;
      justify-content: space-between;
      align-items: baseline;
      flex-wrap: wrap;
      gap: 4px;
      margin-bottom: 4px;
    }
    .timeline-role {
      font-size: clamp(14.5px, 2vw, 16px);
      font-weight: 700;
      word-break: break-word;
    }
    .timeline-company {
      font-size: 13.5px;
      color: var(--primary);
      font-weight: 600;
      display: block;
      margin-top: 2px;
      word-break: break-word;
    }
    .intern-company { color: #FBBF24; }
    .timeline-loc { font-weight: 400; color: var(--text-muted); font-size: 12px; }
    .timeline-date { font-size: 12px; color: var(--text-muted); white-space: nowrap; }
    .timeline-desc {
      font-size: 13.5px;
      color: var(--text-muted);
      margin-top: 6px;
      line-height: 1.6;
      word-break: break-word;
    }
    .timeline-achievements {
      margin-top: 8px;
      padding-left: 18px;
      font-size: 12.5px;
      color: var(--text-muted);
    }
    .timeline-achievements li {
      margin-bottom: 4px;
      word-break: break-word;
    }

    /* Education */
    .edu-container {
      display: flex;
      flex-direction: column;
      gap: 12px;
    }
    .edu-card {
      padding: clamp(14px, 2.5vw, 18px) clamp(16px, 3vw, 22px);
      background: var(--card);
      border: 1px solid var(--border);
      border-radius: 12px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 10px;
      word-break: break-word;
    }
    .edu-degree {
      font-size: clamp(14px, 1.8vw, 15px);
      font-weight: 600;
      word-break: break-word;
    }
    .edu-school {
      font-size: 13px;
      color: var(--text-muted);
      word-break: break-word;
    }
    .edu-year {
      font-size: 11.5px;
      color: var(--primary);
      font-weight: 600;
      background: rgba(var(--primary-rgb), 0.12);
      padding: 3px 12px;
      border-radius: 16px;
      white-space: nowrap;
    }
    .edu-grade-pill {
      display: inline-block;
      margin-top: 4px;
      font-size: 11px;
      color: var(--text-muted);
      background: rgba(255,255,255,0.05);
      border: 1px solid var(--border);
      padding: 1px 8px;
      border-radius: 6px;
    }

    /* Skills */
    .skill-category-block { margin-bottom: 20px; }
    .skill-category-title {
      font-size: 12.5px;
      font-weight: 700;
      color: var(--text-muted);
      text-transform: uppercase;
      letter-spacing: 0.05em;
      margin-bottom: 10px;
    }
    .skills-grid { display: flex; flex-wrap: wrap; gap: 8px; }
    .skill-tag {
      display: inline-block;
      padding: 6px 14px;
      border-radius: 20px;
      font-size: 12px;
      font-weight: 500;
      background: rgba(var(--primary-rgb), 0.1);
      color: var(--primary);
      border: 1px solid rgba(var(--primary-rgb), 0.2);
      transition: transform 0.2s;
      word-break: break-word;
    }
    .skill-tag:hover { transform: translateY(-1px); }

    /* Projects Grid */
    .projects-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(min(100%, 280px), 1fr));
      gap: 16px;
      width: 100%;
    }
    .proj-card {
      background: var(--card);
      border: 1px solid var(--border);
      border-radius: 14px;
      padding: clamp(16px, 2.5vw, 22px);
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      transition: transform 0.2s, border-color 0.2s, box-shadow 0.2s;
      word-break: break-word;
      overflow-wrap: anywhere;
    }
    .proj-card:hover {
      transform: translateY(-3px);
      border-color: var(--primary);
      box-shadow: 0 12px 30px rgba(0, 0, 0, 0.4);
    }
    .proj-header-row {
      display: flex;
      align-items: baseline;
      justify-content: space-between;
      gap: 8px;
      margin-bottom: 8px;
      flex-wrap: wrap;
    }
    .proj-title {
      font-size: 15.5px;
      font-weight: 700;
      word-break: break-word;
    }
    .proj-role-badge {
      font-size: 11px;
      color: var(--primary);
      background: rgba(var(--primary-rgb), 0.1);
      padding: 2px 8px;
      border-radius: 10px;
      font-weight: 600;
      white-space: nowrap;
    }
    .proj-desc {
      font-size: 13px;
      color: var(--text-muted);
      line-height: 1.6;
      margin-bottom: 16px;
      word-break: break-word;
    }
    .tech-tags-wrapper {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
      margin-bottom: 16px;
    }
    .tech-tag {
      padding: 2px 8px;
      border-radius: 6px;
      font-size: 11px;
      background: rgba(var(--primary-rgb), 0.1);
      color: var(--primary);
      font-weight: 500;
    }
    .proj-links-bar { display: flex; gap: 12px; margin-top: auto; flex-wrap: wrap; }
    .proj-link {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      font-size: 12px;
      font-weight: 600;
      color: var(--text-muted);
      transition: color 0.2s;
    }
    .proj-link:hover { color: var(--primary); }
    .proj-link.live-demo { color: var(--primary); }

    /* Certifications Grid */
    .cert-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(min(100%, 250px), 1fr));
      gap: 14px;
      width: 100%;
    }
    .cert-card {
      display: flex;
      gap: 14px;
      background: var(--card);
      border: 1px solid var(--border);
      border-radius: 12px;
      padding: 16px 18px;
      align-items: flex-start;
      transition: transform 0.2s;
      word-break: break-word;
    }
    .cert-card:hover { transform: translateY(-2px); border-color: var(--primary); }
    .cert-icon-box {
      width: 38px;
      height: 38px;
      border-radius: 10px;
      background: rgba(var(--primary-rgb), 0.12);
      color: var(--primary);
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }
    .cert-details { min-width: 0; flex: 1; }
    .cert-name { font-size: 14px; font-weight: 700; margin-bottom: 2px; word-break: break-word; }
    .cert-issuer { font-size: 12px; color: var(--text-muted); word-break: break-word; }
    .cert-id { font-size: 10.5px; color: var(--text-muted); margin-top: 4px; word-break: break-all; }
    .cert-link { display: inline-flex; align-items: center; gap: 4px; font-size: 11.5px; color: var(--primary); font-weight: 600; margin-top: 6px; }
    .cert-link:hover { text-decoration: underline; }

    /* Achievements Grid */
    .ach-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(min(100%, 250px), 1fr));
      gap: 14px;
      width: 100%;
    }
    .ach-card {
      display: flex;
      gap: 14px;
      background: var(--card);
      border: 1px solid var(--border);
      border-radius: 12px;
      padding: 16px 18px;
      align-items: flex-start;
      transition: transform 0.2s;
      word-break: break-word;
    }
    .ach-card:hover { transform: translateY(-2px); }
    .ach-icon-box {
      width: 38px;
      height: 38px;
      border-radius: 10px;
      background: rgba(251, 191, 36, 0.12);
      color: #FBBF24;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }
    .ach-details { min-width: 0; flex: 1; }
    .ach-header { display: flex; justify-content: space-between; align-items: baseline; gap: 8px; flex-wrap: wrap; }
    .ach-title { font-size: 14px; font-weight: 700; word-break: break-word; }
    .ach-year { font-size: 11px; color: #FBBF24; font-weight: 600; background: rgba(251, 191, 36, 0.1); padding: 1px 7px; border-radius: 10px; white-space: nowrap; }
    .ach-org { font-size: 12px; color: var(--primary); font-weight: 600; margin-top: 2px; word-break: break-word; }
    .ach-desc { font-size: 12.5px; color: var(--text-muted); margin-top: 4px; line-height: 1.5; word-break: break-word; }

    /* Languages Grid */
    .lang-grid { display: flex; flex-wrap: wrap; gap: 10px; }
    .lang-card {
      background: var(--card);
      border: 1px solid var(--border);
      border-radius: 10px;
      padding: 8px 16px;
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .lang-name { font-size: 13px; font-weight: 700; color: var(--text); }
    .lang-prof { font-size: 11.5px; color: var(--primary); font-weight: 500; }

    /* Internship badge */
    .intern-badge {
      display: inline-block;
      font-size: 10px;
      font-weight: 700;
      color: #92400E;
      background: rgba(251, 191, 36, 0.18);
      border: 1px solid rgba(251, 191, 36, 0.4);
      padding: 1px 8px;
      border-radius: 10px;
      letter-spacing: 0.03em;
      text-transform: uppercase;
    }

    /* Custom Section Items */
    .custom-items-container { display: flex; flex-direction: column; gap: 12px; }
    .custom-item-card {
      background: var(--card);
      border: 1px solid var(--border);
      border-radius: 12px;
      padding: 16px 20px;
      word-break: break-word;
    }
    .custom-item-header { display: flex; justify-content: space-between; align-items: baseline; gap: 8px; flex-wrap: wrap; }
    .custom-item-title { font-size: 15px; font-weight: 700; word-break: break-word; }
    .custom-item-subtitle { font-size: 13px; color: var(--primary); font-weight: 600; display: block; margin-top: 2px; }

    /* Contact Section */
    .contact-section-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(min(100%, 220px), 1fr));
      gap: 14px;
      width: 100%;
    }
    .contact-section-card {
      display: flex;
      align-items: center;
      gap: 14px;
      background: var(--card);
      border: 1px solid var(--border);
      border-radius: 12px;
      padding: 14px 18px;
      transition: border-color 0.2s, transform 0.2s;
      text-decoration: none;
      color: var(--text);
      word-break: break-all;
    }
    .contact-section-card:hover { border-color: var(--primary); transform: translateY(-2px); }
    .contact-section-icon {
      width: 38px;
      height: 38px;
      border-radius: 10px;
      background: rgba(var(--primary-rgb), 0.12);
      color: var(--primary);
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }
    .contact-section-label { font-size: 10.5px; color: var(--text-muted); text-transform: uppercase; letter-spacing: 0.06em; font-weight: 600; margin-bottom: 2px; }
    .contact-section-value { font-size: 13px; font-weight: 600; color: var(--text); word-break: break-all; }

    /* Footer */
    .footer {
      text-align: center;
      padding: 32px 20px;
      border-top: 1px solid var(--border);
      color: var(--text-muted);
      font-size: 12px;
    }

    /* Tablet Responsiveness */
    @media (max-width: 768px) {
      .nav {
        padding: 8px 16px;
        flex-direction: row;
        justify-content: space-between;
      }
      .nav-links {
        display: flex;
        overflow-x: auto;
        flex-wrap: nowrap;
        gap: 10px;
        max-width: 100%;
        padding-bottom: 2px;
        -webkit-overflow-scrolling: touch;
        scrollbar-width: none;
      }
      .nav-links::-webkit-scrollbar { display: none; }
      .nav-links a {
        white-space: nowrap;
        font-size: 12px;
        padding: 4px 8px;
        border-radius: 6px;
        background: rgba(255, 255, 255, 0.03);
      }
      .section { padding: 40px 16px; }
      .about-card { padding: 18px 20px; }
      .edu-card { padding: 14px 16px; flex-direction: column; align-items: flex-start; }
      .timeline-card { padding-left: 24px; margin-bottom: 24px; }
    }

    /* Mobile Responsiveness (320px - 480px) */
    @media (max-width: 480px) {
      .nav { padding: 6px 12px; }
      .nav-logo { font-size: 14.5px; }
      .hero { padding: 36px 12px 28px; }
      .section { padding: 32px 12px; }
      .projects-grid { grid-template-columns: 1fr; }
      .cert-grid { grid-template-columns: 1fr; }
      .ach-grid { grid-template-columns: 1fr; }
      .contact-section-grid { grid-template-columns: 1fr; }
      .contact-bar { gap: 6px; }
      .contact-pill { font-size: 11px; padding: 5px 10px; }
      .contact-section-card { padding: 12px 14px; }
      .cert-card, .ach-card { padding: 14px; }
      .proj-card { padding: 16px; }
    }
  </style>
</head>
<body>
  <nav class="nav">
    <div class="nav-logo">${esc(data.name || 'Portfolio')}</div>
    <div class="nav-links">
      ${activeNavLinks.map(link => `<a href="#${esc(link.id)}">${esc(link.label)}</a>`).join('\n      ')}
      ${hasContact ? `<a href="#contact">Contact</a>` : ''}
    </div>
  </nav>

  <header class="hero">
    <div class="hero-glow"></div>
    <div class="hero-content">
      ${photoAvatar}
      ${data.name ? `<h1 class="hero-name">${esc(data.name)}</h1>` : ''}
      ${data.title ? `<p class="hero-title">${esc(data.title)}</p>` : ''}
      ${heroTagline ? `<p class="hero-summary">${esc(heroTagline)}</p>` : ''}
      <a href="${esc(firstWorkSection)}" class="hero-cta">Explore Portfolio</a>
      ${contactLinks.length ? `<div class="contact-bar">${contactLinks.join('')}</div>` : ''}
    </div>
  </header>

  ${assembledSectionsHtml}

  ${hasContact ? `
  <!-- Contact Section -->
  <section class="section" id="contact">
    <h2 class="section-title">Get In Touch</h2>
    <p class="section-subtitle">Reach out via any of the channels below</p>
    <div class="contact-section-grid">
      ${data.email ? `
        <a href="mailto:${esc(data.email)}" class="contact-section-card">
          <div class="contact-section-icon">
            <svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>
          </div>
          <div>
            <div class="contact-section-label">Email</div>
            <div class="contact-section-value">${esc(data.email)}</div>
          </div>
        </a>
      ` : ''}
      ${data.phone ? `
        <a href="tel:${esc(String(data.phone).replace(/[^+\d]/g, ''))}" class="contact-section-card">
          <div class="contact-section-icon">
            <svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.79 19.79 0 0 1 2.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/></svg>
          </div>
          <div>
            <div class="contact-section-label">Phone</div>
            <div class="contact-section-value">${esc(data.phone)}</div>
          </div>
        </a>
      ` : ''}
      ${data.location ? `
        <div class="contact-section-card">
          <div class="contact-section-icon">
            <svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>
          </div>
          <div>
            <div class="contact-section-label">Location</div>
            <div class="contact-section-value">${esc(data.location)}</div>
          </div>
        </div>
      ` : ''}
      ${normLinkedin ? `
        <a href="${esc(normLinkedin)}" target="_blank" rel="noopener noreferrer" class="contact-section-card">
          <div class="contact-section-icon">
            <svg width="18" height="18" fill="currentColor" viewBox="0 0 24 24"><path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z"/></svg>
          </div>
          <div>
            <div class="contact-section-label">LinkedIn</div>
            <div class="contact-section-value">View Profile &rarr;</div>
          </div>
        </a>
      ` : ''}
      ${normGithub ? `
        <a href="${esc(normGithub)}" target="_blank" rel="noopener noreferrer" class="contact-section-card">
          <div class="contact-section-icon">
            <svg width="18" height="18" fill="currentColor" viewBox="0 0 24 24"><path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z"/></svg>
          </div>
          <div>
            <div class="contact-section-label">GitHub</div>
            <div class="contact-section-value">View Profile &rarr;</div>
          </div>
        </a>
      ` : ''}
      ${normWebsite ? `
        <a href="${esc(normWebsite)}" target="_blank" rel="noopener noreferrer" class="contact-section-card">
          <div class="contact-section-icon">
            <svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>
          </div>
          <div>
            <div class="contact-section-label">Website</div>
            <div class="contact-section-value">Visit &rarr;</div>
          </div>
        </a>
      ` : ''}
    </div>
  </section>
  ` : ''}

  <footer class="footer">
    <p>&copy; ${new Date().getFullYear()} ${esc(data.name || 'Portfolio')}. Crafted with PortfolioForge.</p>
  </footer>
</body>
</html>`;
}
