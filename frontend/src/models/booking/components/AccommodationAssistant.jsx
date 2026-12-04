import { useEffect, useRef, useState } from 'react';
import assistantService from '../services/assistantService';

const suggestions = [
  '¿Qué servicios constan en el alojamiento?',
  '¿Qué tiempo hará durante mi estancia?',
  '¿Qué lugares de interés hay cerca del alojamiento?',
  'Propón un plan con una alternativa si llueve.'
];

function renderInlineText(text, keyPrefix) {
  return text.split(/(\*\*[^*]+\*\*)/g).map((part, index) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return <strong key={`${keyPrefix}-${index}`}>{part.slice(2, -2)}</strong>;
    }
    return part;
  });
}

function splitTableRow(line) {
  return line
    .trim()
    .replace(/^\|/, '')
    .replace(/\|$/, '')
    .split('|')
    .map((cell) => cell.trim());
}

function isTableSeparator(line) {
  const cells = splitTableRow(line);
  return cells.length > 1 && cells.every((cell) => /^:?-{3,}:?$/.test(cell));
}

function renderTable(rows, key) {
  const headers = rows[0];
  const columnCount = Math.max(headers.length, ...rows.slice(1).map((row) => row.length));

  return (
    <div className="booking-assistant-table-wrap" key={key}>
      <table className="booking-assistant-table">
        <thead>
          <tr>
            {Array.from({ length: columnCount }, (_, index) => (
              <th scope="col" key={`${key}-header-${index}`}>
                {renderInlineText(headers[index] || '', `${key}-header-${index}`)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.slice(1).map((row, rowIndex) => (
            <tr key={`${key}-row-${rowIndex}`}>
              {Array.from({ length: columnCount }, (_, columnIndex) => (
                <td key={`${key}-cell-${rowIndex}-${columnIndex}`}>
                  {renderInlineText(row[columnIndex] || '', `${key}-cell-${rowIndex}-${columnIndex}`)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function renderAssistantContent(content) {
  const blocks = [];
  let paragraph = [];
  let listItems = [];
  let listType = 'ul';

  function flushParagraph() {
    if (paragraph.length === 0) return;
    const key = `paragraph-${blocks.length}`;
    blocks.push(
      <p key={key}>{renderInlineText(paragraph.join(' '), key)}</p>
    );
    paragraph = [];
  }

  function flushList() {
    if (listItems.length === 0) return;
    const List = listType;
    const key = `list-${blocks.length}`;
    blocks.push(
      <List key={key}>
        {listItems.map((item, index) => (
          <li key={`${key}-${index}`}>
            {renderInlineText(item, `${key}-${index}`)}
          </li>
        ))}
      </List>
    );
    listItems = [];
  }

  const lines = content.split(/\r?\n/);
  for (let index = 0; index < lines.length;) {
    const line = lines[index];
    const text = line.trim();

    if (text.includes('|') && isTableSeparator(lines[index + 1]?.trim() || '')) {
      flushParagraph();
      flushList();
      const rows = [splitTableRow(text)];
      index += 2;
      while (index < lines.length && lines[index].trim().includes('|')) {
        rows.push(splitTableRow(lines[index]));
        index += 1;
      }
      blocks.push(renderTable(rows, `table-${blocks.length}`));
      continue;
    }

    const unorderedItem = text.match(/^[-*]\s+(.+)$/);
    const orderedItem = text.match(/^\d+[.)]\s+(.+)$/);
    const item = unorderedItem || orderedItem;

    if (item) {
      flushParagraph();
      const nextListType = orderedItem ? 'ol' : 'ul';
      if (listItems.length > 0 && listType !== nextListType) {
        flushList();
      }
      listType = nextListType;
      listItems.push(item[1]);
      index += 1;
      continue;
    }

    if (!text) {
      flushParagraph();
      flushList();
      index += 1;
      continue;
    }

    flushList();
    paragraph.push(text);
    index += 1;
  }

  flushParagraph();
  flushList();
  return blocks;
}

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
                <p className="booking-assistant-message-author">
                  {entry.role === 'user' ? 'Tú' : 'BuuQueen'}
                </p>
                <div className="booking-assistant-message-content">
                  {entry.role === 'assistant'
                    ? renderAssistantContent(entry.content)
                    : <p>{entry.content}</p>}
                </div>
                {entry.sources?.length > 0 && (
                  <footer className="booking-assistant-sources">
                    <span>Fuentes consultadas</span>
                    {entry.sources
                      .map((source) => `${source.purpose} (${source.name})`)
                      .join(' · ')}
                  </footer>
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
          onKeyDown={(event) => {
            if (
              event.key === 'Enter' &&
              !event.shiftKey &&
              !event.nativeEvent.isComposing
            ) {
              event.preventDefault();
              event.currentTarget.form?.requestSubmit();
            }
          }}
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
