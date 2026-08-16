import api from './api';

export const atsService = {
  /**
   * Performs ATS audit analysis on resume text vs job description
   */
  async analyzeATS(resumeText, jobTitle = '', jobDescription) {
    const response = await api.post('/ats/analyze', {
      resume_text: resumeText,
      job_title: jobTitle,
      job_description: jobDescription,
    });
    return response.data;
  },

  /**
   * Optimizes resume content strictly based on source resume facts
   */
  async optimizeResume(resumeText, jobDescription) {
    const response = await api.post('/ats/optimize', {
      resume_text: resumeText,
      job_description: jobDescription,
    });
    return response.data;
  },
};
