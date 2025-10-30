const jwt = require('jsonwebtoken');
const config = require('../config/env');
const HttpError = require('../utils/httpError');

function authMiddleware(req, res, next) {
  const auth = req.headers['authorization'] || '';
  const [scheme, token] = auth.split(' ');
  if (scheme !== 'Bearer' || !token) {
    return next(new HttpError(401, 'Unauthorized'));
  }
  try {
    const payload = jwt.verify(token, config.jwtSecret);
    req.user = payload;
    next();
  } catch (e) {
    return next(new HttpError(401, 'Invalid token'));
  }
}

module.exports = authMiddleware;
