import api from './api';

export const aiService = {
  /**
   * Extracts structured personal, experience, education, skills, projects, and certification
   * details directly from resume text.
   */
  async extractResume(resumeText, photo = '') {
    const response = await api.post('/ai/extract-resume', {
      resume_text: resumeText,
      photo,
    });
    return response.data;
  },

  /**
   * Generates structured portfolio JSON from profile and resume content
   */
  async generatePortfolio(profile, resumeText = '', theme = 'midnight') {
    const response = await api.post('/ai/generate-portfolio', {
      profile,
      resume_text: resumeText,
      theme,
    });
    return response.data;
  },
};
