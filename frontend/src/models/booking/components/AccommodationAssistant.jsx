import { useEffect, useRef, useState } from 'react';
import assistantService from '../services/assistantService';

const suggestions = [
  '¿Qué servicios constan en el alojamiento?',
  '¿Qué tiempo hará durante mi estancia?',
  'Propón un plan con una alternativa si llueve.'
];

export default function AccommodationAssistant({
  slug,
  checkInDate,
  checkOutDate
}) {
  const [messages, setMessages] = useState([]);
  const [draft, setDraft] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const conversationRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    const conversation = conversationRef.current;
    if (conversation) {
      conversation.scrollTop = conversation.scrollHeight;
    }
  }, [messages, loading]);

  async function sendMessage(event) {
    event.preventDefault();
    const message = draft.trim();
    if (!message || loading) return;

    const history = messages
      .slice(-8)
      .map(({ role, content }) => ({
        role,
        content: content.slice(0, 1200)
      }));

    setMessages((current) => [...current, { role: 'user', content: message }]);
    setDraft('');
    setError('');
    setLoading(true);

    try {
      const result = await assistantService.chat({
        slug,
        message,
        history,
        checkInDate,
        checkOutDate
      });
      setMessages((current) => [
        ...current,
        {
          role: 'assistant',
          content: result.answer,
          sources: result.sources
        }
      ]);
    } catch (requestError) {
      setMessages((current) => current.slice(0, -1));
      setDraft(message);
      setError(requestError.message);
    } finally {
      setLoading(false);
      inputRef.current?.focus();
    }
  }

  function chooseSuggestion(suggestion) {
    setDraft(suggestion);
    setError('');
    inputRef.current?.focus();
  }

  return (
    <section className="booking-assistant" aria-labelledby="booking-assistant-title">
      <header className="booking-assistant-heading">
        <p className="eyebrow">TIEMPO Y CONSERJE</p>
        <h2 id="booking-assistant-title">Planea tu estancia</h2>
        <p>
          Consulta el pronóstico, organiza planes según el tiempo o pregunta por
          los servicios que constan en la ficha del alojamiento.
        </p>
      </header>

      <div
        className="booking-assistant-conversation"
        ref={conversationRef}
        role="log"
        aria-live="polite"
        aria-relevant="additions"
        aria-label="Conversación con el asistente del alojamiento"
      >
        {messages.length === 0 ? (
          <div className="booking-assistant-welcome">
            <p>
              Puedo ayudarte a planificar tu estancia según el pronóstico
              disponible y responder sobre el alojamiento usando solo la
              información registrada.
            </p>
            <div className="booking-assistant-suggestions" aria-label="Preguntas sugeridas">
              {suggestions.map((suggestion) => (
                <button
                  type="button"
                  key={suggestion}
                  onClick={() => chooseSuggestion(suggestion)}
                  disabled={loading}
                >
                  {suggestion}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="booking-assistant-messages">
            {messages.map((entry, index) => (
              <article
                className={`booking-assistant-message is-${entry.role}`}
                key={`${entry.role}-${index}`}
              >
                <p>{entry.content}</p>
                {entry.sources?.length > 0 && (
                  <small>
                    Fuentes:{' '}
                    {entry.sources
                      .map((source) => `${source.purpose} (${source.name})`)
                      .join(' · ')}
                  </small>
                )}
              </article>
            ))}
          </div>
        )}
        {loading && (
          <p className="booking-assistant-loading" role="status">
            Consultando la información disponible…
          </p>
        )}
      </div>

      {error && (
        <p className="booking-assistant-error" role="alert">
          {error}
        </p>
      )}

      <form className="booking-assistant-form" onSubmit={sendMessage}>
        <label className="visually-hidden" htmlFor={`assistant-question-${slug}`}>
          Escribe tu pregunta
        </label>
        <textarea
          id={`assistant-question-${slug}`}
          ref={inputRef}
          value={draft}
          maxLength={1200}
          rows={2}
          onChange={(event) => {
            setDraft(event.target.value);
            if (error) setError('');
          }}
          placeholder="Pregunta sobre el alojamiento, el tiempo o tus planes..."
          disabled={loading}
        />
        <button
          className="button booking-assistant-send"
          type="submit"
          disabled={loading || !draft.trim()}
        >
          {loading ? 'Consultando…' : 'Enviar'}
        </button>
      </form>

      <p className="booking-assistant-note">
        {checkInDate && checkOutDate
          ? `Fechas seleccionadas: ${checkInDate} a ${checkOutDate}. La previsión depende de la disponibilidad de datos.`
          : 'El pronóstico depende de la disponibilidad de datos para las fechas elegidas.'}
      </p>
    </section>
  );
}
