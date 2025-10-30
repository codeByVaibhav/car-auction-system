const HttpError = require('../utils/httpError');

function errorHandler(err, req, res, next) {
  if (err instanceof HttpError) {
    return res.status(err.status).json({
      success: false,
      message: err.message,
      details: err.details,
    });
  }
  console.error(err);
  return res.status(500).json({ success: false, message: 'Internal Server Error' });
}

module.exports = errorHandler;
