export default function assistantErrorHandler(error, req, res, next) {
  if (res.headersSent) {
    return next(error);
  }

  const providedStatusCode = error.statusCode || error.status;
  const statusCode = Number.isInteger(providedStatusCode)
    && providedStatusCode >= 400
    && providedStatusCode < 600
    ? providedStatusCode
    : 500;
  if (statusCode >= 500) {
    console.error('Error en el backend del asistente:', error.message);
  }

  return res.status(statusCode).json({
    message: error.publicMessage || (
      statusCode >= 500
        ? 'No se pudo completar la consulta al asistente.'
        : error.message
    )
  });
}
