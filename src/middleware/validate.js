const { validationResult } = require('express-validator');
const HttpError = require('../utils/httpError');

function validate(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return next(new HttpError(400, 'Validation error', errors.array()));
  }
  next();
}

module.exports = validate;
