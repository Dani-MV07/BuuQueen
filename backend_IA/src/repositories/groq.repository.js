import fetchJson from './fetch-json.js';

const GROQ_CHAT_COMPLETIONS_URL = 'https://api.groq.com/openai/v1/chat/completions';
const DEFAULT_GROQ_MODEL = 'openai/gpt-oss-20b';

function assertConfigured() {
  if (!process.env.GROQ_API_KEY) {
    const error = new Error('GROQ_API_KEY no está configurada.');
    error.statusCode = 503;
    error.publicMessage = 'El asistente de IA todavía no está configurado.';
    throw error;
  }
}

const groqRepository = {
  assertConfigured,

  async complete(messages) {
    assertConfigured();

    let result;
    try {
      result = await fetchJson(GROQ_CHAT_COMPLETIONS_URL, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          model: process.env.GROQ_MODEL || DEFAULT_GROQ_MODEL,
          messages,
          temperature: 0.3,
          max_completion_tokens: 800
        })
      }, 'Groq');
    } catch (error) {
      const requestError = new Error(error.message);
      requestError.cause = error;
      requestError.statusCode = error.upstreamStatus === 401 || error.upstreamStatus === 403
        ? 503
        : 502;
      requestError.publicMessage = error.upstreamStatus === 401 || error.upstreamStatus === 403
        ? 'Groq rechazó la API key configurada. Comprueba GROQ_API_KEY en backend_IA/.env.'
        : error.upstreamStatus === 400
          ? 'Groq rechazó el modelo o los parámetros configurados. Comprueba GROQ_MODEL en backend_IA/.env.'
          : error.upstreamStatus === 404
            ? 'Groq no encuentra el modelo configurado o tu cuenta no tiene acceso. Revisa GROQ_MODEL en backend_IA/.env.'
          : error.upstreamStatus === 429
            ? 'Groq ha alcanzado el límite de uso. Espera un momento e inténtalo de nuevo.'
            : error.publicMessage || 'Groq no está disponible para completar la consulta.';
      throw requestError;
    }

    const answer = result.choices?.[0]?.message?.content;
    if (typeof answer !== 'string' || !answer.trim()) {
      const error = new Error('Groq devolvió una respuesta vacía.');
      error.statusCode = 502;
      error.publicMessage = 'El asistente no pudo generar una respuesta.';
      throw error;
    }

    return answer.trim();
  }
};

export default groqRepository;
