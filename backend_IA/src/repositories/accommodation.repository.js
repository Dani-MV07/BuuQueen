import fetchJson from './fetch-json.js';

const DEFAULT_BOOKING_API_URL = 'http://localhost:3000/api';

const accommodationRepository = {
  async getBySlug(slug, token) {
    const apiUrl = (process.env.BOOKING_API_URL || DEFAULT_BOOKING_API_URL).replace(/\/$/, '');
    const url = `${apiUrl}/accommodations/slug/${encodeURIComponent(slug)}`;

    try {
      return await fetchJson(url, {
        headers: { Authorization: `Bearer ${token}` }
      }, 'API principal de alojamientos');
    } catch (error) {
      if (error.upstreamStatus === 401 || error.upstreamStatus === 403) {
        const authError = new Error('La sesión no es válida o no permite consultar este alojamiento.');
        authError.statusCode = error.upstreamStatus;
        throw authError;
      }
      if (error.upstreamStatus === 404) {
        const notFoundError = new Error('No se encontró el alojamiento indicado.');
        notFoundError.statusCode = 404;
        throw notFoundError;
      }
      throw error;
    }
  }
};

export default accommodationRepository;
