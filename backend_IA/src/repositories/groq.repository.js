import fetchJson from './fetch-json.js';

const GROQ_CHAT_COMPLETIONS_URL = 'https://api.groq.com/openai/v1/chat/completions';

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

    const result = await fetchJson(GROQ_CHAT_COMPLETIONS_URL, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: process.env.GROQ_MODEL || 'llama-3.3-70b-versatile',
        messages,
        temperature: 0.3,
        max_tokens: 800
      })
    });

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
