import api from './api';

export const portfolioService = {
  /**
   * Saves a portfolio to the database
   */
  async savePortfolio(name, title, theme, portfolioData) {
    const response = await api.post('/portfolio', {
      name,
      title,
      theme,
      portfolio_data: portfolioData,
    });
    return response.data;
  },

  /**
   * Retrieves a portfolio by ID
   */
  async getPortfolio(id) {
    const response = await api.get(`/portfolio/${id}`);
    return response.data;
  },

  /**
   * Lists all saved portfolios
   */
  async listPortfolios() {
    const response = await api.get('/portfolio');
    return response.data;
  },

  /**
   * Updates an existing portfolio
   */
  async updatePortfolio(id, name, title, theme, portfolioData) {
    const response = await api.put(`/portfolio/${id}`, {
      name,
      title,
      theme,
      portfolio_data: portfolioData,
    });
    return response.data;
  },

  /**
   * Deletes a portfolio by ID
   */
  async deletePortfolio(id) {
    const response = await api.delete(`/portfolio/${id}`);
    return response.data;
  },
};
