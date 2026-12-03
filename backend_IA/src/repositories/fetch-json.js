const DEFAULT_TIMEOUT_MS = 10000;

export default async function fetchJson(url, options = {}) {
  const configuredTimeout = Number(process.env.EXTERNAL_REQUEST_TIMEOUT_MS);
  const timeoutMs = Number.isInteger(configuredTimeout) && configuredTimeout > 0
    ? configuredTimeout
    : DEFAULT_TIMEOUT_MS;

  let response;
  try {
    response = await fetch(url, {
      ...options,
      signal: AbortSignal.timeout(timeoutMs)
    });
  } catch (error) {
    const requestError = new Error('No se pudo conectar con un servicio externo.');
    requestError.publicMessage = error.name === 'TimeoutError'
      ? 'La consulta a un servicio externo agotó el tiempo de espera.'
      : 'Un servicio externo no está disponible en este momento.';
    requestError.cause = error;
    throw requestError;
  }

  if (!response.ok) {
    let message = 'El servicio externo rechazó la consulta.';
    try {
      const body = await response.json();
      if (typeof body.message === 'string' && body.message.trim()) {
        message = body.message;
      }
    } catch {
      // Some upstream error responses do not include a JSON body.
    }

    const upstreamError = new Error(message);
    upstreamError.upstreamStatus = response.status;
    upstreamError.statusCode = 502;
    upstreamError.publicMessage = 'Un servicio externo no pudo completar la consulta.';
    throw upstreamError;
  }

  try {
    return await response.json();
  } catch (error) {
    const parseError = new Error('Un servicio externo devolvió datos no válidos.');
    parseError.publicMessage = 'Un servicio externo devolvió una respuesta no válida.';
    parseError.cause = error;
    throw parseError;
  }
}
