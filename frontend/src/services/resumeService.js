import api from './api';

export const resumeService = {
  /**
   * Uploads and parses a PDF, DOCX, or TXT file across all pages.
   * Sends multipart FormData with field 'file' and optional 'profile_photo'.
   */
  async parseResumeFile(file, profilePhoto = null) {
    const formData = new FormData();
    formData.append('file', file);

    if (profilePhoto && profilePhoto instanceof File) {
      formData.append('profile_photo', profilePhoto);
    }

    console.log('[RESUME_UPLOAD] FormData prepared for POST /api/resume/parse:');
    for (const [key, value] of formData.entries()) {
      console.log(`  FormData entry -> [${key}]:`, value?.name || value);
    }

    const response = await api.post('/resume/parse', formData);
    return response.data;
  },

  /**
   * Debug parse endpoint (development only)
   */
  async debugParseResumeFile(file) {
    const formData = new FormData();
    formData.append('file', file);

    const response = await api.post('/resume/debug-parse', formData);
    return response.data;
  },

  /**
   * Saves a resume to the database
   */
  async saveResume(resumeData, template = 'ats-classic', name = 'My Resume') {
    const response = await api.post('/resume', {
      name,
      template,
      resume_data: resumeData,
    });
    return response.data;
  },

  /**
   * Retrieves a resume by ID
   */
  async getResume(id) {
    const response = await api.get(`/resume/${id}`);
    return response.data;
  },

  /**
   * Updates a resume
   */
  async updateResume(id, resumeData, template, name) {
    const response = await api.put(`/resume/${id}`, {
      name,
      template,
      resume_data: resumeData,
    });
    return response.data;
  },

  /**
   * Requests backend DOCX file export
   */
  async exportDocx(resumeData) {
    const response = await api.post('/resume/export-docx', resumeData, {
      responseType: 'blob',
    });
    return response.data;
  },
};
