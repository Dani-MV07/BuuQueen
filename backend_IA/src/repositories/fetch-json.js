const DEFAULT_TIMEOUT_MS = 10000;

function getUpstreamMessage(body) {
  const message = body?.message
    || body?.error?.message
    || body?.error_description
    || (typeof body?.error === 'string' ? body.error : null);
  return typeof message === 'string' && message.trim() ? message.trim() : null;
}

export default async function fetchJson(url, options = {}, source = 'servicio externo') {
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
    const requestError = new Error(`No se pudo conectar con ${source}.`);
    requestError.publicMessage = error.name === 'TimeoutError'
      ? `La consulta a ${source} agotó el tiempo de espera.`
      : `${source} no está disponible en este momento.`;
    requestError.cause = error;
    throw requestError;
  }

  if (!response.ok) {
    let upstreamMessage = null;
    try {
      const body = await response.json();
      upstreamMessage = getUpstreamMessage(body);
    } catch {
      // Some upstream error responses do not include a JSON body.
    }

    const details = upstreamMessage ? `: ${upstreamMessage}` : '';
    const upstreamError = new Error(
      `${source} rechazó la consulta (HTTP ${response.status})${details}`
    );
    upstreamError.upstreamStatus = response.status;
    upstreamError.upstreamMessage = upstreamMessage;
    upstreamError.upstreamSource = source;
    upstreamError.statusCode = 502;
    upstreamError.publicMessage = `${source} no pudo completar la consulta.`;
    throw upstreamError;
  }

  try {
    return await response.json();
  } catch (error) {
    const parseError = new Error(`${source} devolvió datos no válidos.`);
    parseError.publicMessage = `${source} devolvió una respuesta no válida.`;
    parseError.cause = error;
    throw parseError;
  }
}
