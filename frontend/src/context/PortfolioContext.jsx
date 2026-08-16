import React, { createContext, useContext, useState, useEffect } from 'react';

const PortfolioContext = createContext(null);

export const defaultPortfolioData = {
  // Personal info — intentionally empty. Missing resume information stays missing.
  // Never populate these with fake/demo values that would pollute a real extraction.
  name: '',
  title: '',
  summary: '',
  about: '',
  email: '',
  phone: '',
  location: '',
  linkedin: '',
  github: '',
  website: '',
  photo: '',
  // Content sections — empty by default
  skills: [],
  experience: [],
  internships: [],
  education: [],
  projects: [],
  certifications: [],
  achievements: [],
  languages: [],
  customSections: [],
  // Layout structure — these structural defaults are fine to keep
  sectionOrder: [
    'about',
    'skills',
    'experience',
    'internships',
    'projects',
    'education',
    'certifications',
    'achievements',
    'languages',
    'custom'
  ],
  sectionVisibility: {
    about: true,
    skills: true,
    experience: true,
    internships: true,
    projects: true,
    education: true,
    certifications: true,
    achievements: true,
    languages: true,
    custom: true
  }
};

// Missing resume information must remain empty by default.


export const PortfolioProvider = ({ children }) => {
  const [portfolioData, setPortfolioData] = useState(() => {
    const cached = localStorage.getItem('pf_portfolio_data');
    if (cached) {
      try {
        const parsed = JSON.parse(cached);
        return {
          ...defaultPortfolioData,
          ...parsed,
          sectionOrder: parsed.sectionOrder || defaultPortfolioData.sectionOrder,
          sectionVisibility: {
            ...defaultPortfolioData.sectionVisibility,
            ...(parsed.sectionVisibility || {})
          }
        };
      } catch (e) {
        console.error('Failed to parse cached portfolio:', e);
      }
    }
    return defaultPortfolioData;
  });

  const [theme, setTheme] = useState(() => {
    return localStorage.getItem('pf_theme') || 'midnight';
  });

  const [creationMode, setCreationMode] = useState('ai'); // 'ai' or 'manual'

  // Persist locally
  useEffect(() => {
    localStorage.setItem('pf_portfolio_data', JSON.stringify(portfolioData));
  }, [portfolioData]);

  useEffect(() => {
    localStorage.setItem('pf_theme', theme);
  }, [theme]);

  const updateField = (field, value) => {
    setPortfolioData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const resetPortfolio = () => {
    setPortfolioData(defaultPortfolioData);
    setTheme('midnight');
  };

  const updateSectionOrder = (newOrder) => {
    setPortfolioData((prev) => ({ ...prev, sectionOrder: newOrder }));
  };

  const toggleSectionVisibility = (sectionKey) => {
    setPortfolioData((prev) => ({
      ...prev,
      sectionVisibility: {
        ...(prev.sectionVisibility || {}),
        [sectionKey]: prev.sectionVisibility?.[sectionKey] !== false,
      },
    }));
  };

  const addSection = (sectionKey) => {
    setPortfolioData((prev) => {
      const defaultOrder = defaultPortfolioData.sectionOrder;
      const dataKey = sectionKey === 'custom' ? 'customSections' : sectionKey;
      const order = (prev.sectionOrder || defaultOrder).includes(sectionKey)
        ? prev.sectionOrder || defaultOrder
        : [...(prev.sectionOrder || defaultOrder), sectionKey];

      const next = {
        ...prev,
        sectionOrder: order,
        sectionVisibility: {
          ...(prev.sectionVisibility || {}),
          [sectionKey]: true,
        },
      };

      if (dataKey === 'about') {
        if (typeof next.about !== 'string') next.about = '';
      } else if (!Array.isArray(next[dataKey])) {
        next[dataKey] = [];
      }

      return next;
    });
  };

  return (
    <PortfolioContext.Provider
      value={{
        portfolioData,
        setPortfolioData,
        theme,
        setTheme,
        creationMode,
        setCreationMode,
        updateField,
        resetPortfolio,
        updateSectionOrder,
        toggleSectionVisibility,
        addSection,
      }}
    >
      {children}
    </PortfolioContext.Provider>
  );
};

export const usePortfolio = () => {
  const context = useContext(PortfolioContext);
  if (!context) {
    throw new Error('usePortfolio must be used within a PortfolioProvider');
  }
  return context;
};
