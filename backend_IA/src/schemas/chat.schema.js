const datePattern = /^\d{4}-\d{2}-\d{2}$/;
const allowedHistoryRoles = new Set(['user', 'assistant']);

function isValidDate(value) {
  if (typeof value !== 'string' || !datePattern.test(value)) return false;
  const parsed = new Date(`${value}T00:00:00.000Z`);
  return Number.isFinite(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
}

function invalidRequest(message) {
  const error = new Error(message);
  error.statusCode = 400;
  return error;
}

export default function validateChatRequest(req, res, next) {
  const body = req.body;
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return next(invalidRequest('El cuerpo de la solicitud no es válido.'));
  }

  const {
    slug,
    message,
    history = [],
    checkInDate = null,
    checkOutDate = null
  } = body;

  if (
    typeof slug !== 'string'
    || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/i.test(slug)
    || slug.length > 160
  ) {
    return next(invalidRequest('El alojamiento indicado no es válido.'));
  }
  if (typeof message !== 'string' || !message.trim() || message.length > 1200) {
    return next(invalidRequest('Escribe una pregunta de hasta 1200 caracteres.'));
  }
  if (!Array.isArray(history) || history.length > 8) {
    return next(invalidRequest('El historial de conversación no es válido.'));
  }

  const validHistory = history.every((entry) => (
    entry
    && typeof entry === 'object'
    && allowedHistoryRoles.has(entry.role)
    && typeof entry.content === 'string'
    && entry.content.trim().length > 0
    && entry.content.length <= 1200
  ));
  if (!validHistory) {
    return next(invalidRequest('El historial contiene mensajes no válidos.'));
  }

  const hasCheckIn = checkInDate !== null && checkInDate !== '';
  const hasCheckOut = checkOutDate !== null && checkOutDate !== '';
  if (hasCheckIn !== hasCheckOut) {
    return next(invalidRequest('Indica las dos fechas de la estancia.'));
  }
  if (
    hasCheckIn
    && (
      !isValidDate(checkInDate)
      || !isValidDate(checkOutDate)
      || checkOutDate <= checkInDate
    )
  ) {
    return next(invalidRequest('Las fechas de la estancia no son válidas.'));
  }

  req.chatRequest = {
    slug,
    message: message.trim(),
    history: history.map(({ role, content }) => ({
      role,
      content: content.trim()
    })),
    checkInDate: hasCheckIn ? checkInDate : null,
    checkOutDate: hasCheckOut ? checkOutDate : null
  };
  return next();
}
