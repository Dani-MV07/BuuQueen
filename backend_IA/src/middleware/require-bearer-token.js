export default function requireBearerToken(req, res, next) {
  const match = req.get('authorization')?.match(/^Bearer\s+(\S+)$/i);
  if (!match) {
    const error = new Error('Inicia sesión para consultar al asistente.');
    error.statusCode = 401;
    return next(error);
  }

  req.authToken = match[1];
  return next();
}
