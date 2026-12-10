import { getAuthToken } from '../../../utils/authStorage';

const ASSISTANT_API_URL = (
  import.meta.env.VITE_ASSISTANT_API_URL || 'http://localhost:4000/api'
).replace(/\/$/, '');
const datePattern = /^\d{4}-\d{2}-\d{2}$/;

function hasValidStay(checkInDate, checkOutDate) {
  return (
    typeof checkInDate === 'string'
    && typeof checkOutDate === 'string'
    && datePattern.test(checkInDate)
    && datePattern.test(checkOutDate)
    && checkOutDate > checkInDate
  );
}

const assistantService = {
  async chat({ slug, message, history, checkInDate, checkOutDate }) {
    const token = getAuthToken();
    if (!token) {
      throw new Error('Inicia sesión para consultar al asistente.');
    }

    const validStay = hasValidStay(checkInDate, checkOutDate);
    let response;
    try {
      response = await fetch(`${ASSISTANT_API_URL}/assistant/chat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          slug,
          message,
          history,
          checkInDate: validStay ? checkInDate : null,
          checkOutDate: validStay ? checkOutDate : null
        })
      });
    } catch {
      throw new Error('No se pudo conectar con el asistente. Comprueba que el backend de IA esté iniciado.');
    }

    let result;
    try {
      result = await response.json();
    } catch {
      throw new Error('El asistente devolvió una respuesta no válida.');
    }

    if (!response.ok) {
      throw new Error(result?.message || 'No se pudo consultar al asistente.');
    }
    if (typeof result?.answer !== 'string' || !result.answer.trim()) {
      throw new Error('El asistente no devolvió una respuesta.');
    }

    return {
      answer: result.answer.trim(),
      sources: Array.isArray(result.sources) ? result.sources : []
    };
  }
};

export default assistantService;
