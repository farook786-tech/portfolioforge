import api from './api';

export const atsService = {
  /**
   * Performs ATS audit analysis on resume text vs target job description.
   * When jobDescription is omitted, performs a General Resume Quality Audit.
   */
  async analyzeATS(resumeText, jobTitle = '', jobDescription = '') {
    const response = await api.post('/ats/analyze', {
      resume_text: resumeText,
      job_title: jobTitle,
      job_description: jobDescription,
    });
    return response.data;
  },

  /**
   * Uploads and parses a PDF, DOCX, or TXT file directly through the backend ATS pipeline.
   */
  async analyzeFile(file, jobTitle = '', jobDescription = '') {
    const formData = new FormData();
    formData.append('file', file);
    if (jobTitle) formData.append('job_title', jobTitle);
    if (jobDescription) formData.append('job_description', jobDescription);

    const response = await api.post('/ats/analyze-file', formData);
    return response.data;
  },

  /**
   * Optimizes resume content strictly based on source resume facts
   */
  async optimizeResume(resumeText, jobDescription = '') {
    const response = await api.post('/ats/optimize', {
      resume_text: resumeText,
      job_description: jobDescription,
    });
    return response.data;
  },
};
