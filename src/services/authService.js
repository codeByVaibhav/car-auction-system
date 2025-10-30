const jwt = require('jsonwebtoken');
const config = require('../config/env');

const STATIC_USER = { username: 'Admin', password: 'Admin' };

function generateToken(username, password) {
  if (username !== STATIC_USER.username || password !== STATIC_USER.password) {
    return null;
  }
  const payload = { sub: 'admin', role: 'admin', username };
  const token = jwt.sign(payload, config.jwtSecret, { expiresIn: '1h' });
  return token;
}

module.exports = { generateToken };
