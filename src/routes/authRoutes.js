const express = require('express');
const { body } = require('express-validator');
const validate = require('../middleware/validate');
const { generateToken } = require('../services/authService');

const router = express.Router();

router.post(
  '/token',
  [body('username').isString().notEmpty(), body('password').isString().notEmpty()],
  validate,
  (req, res) => {
    const { username, password } = req.body;
    const token = generateToken(username, password);
    if (!token) return res.status(401).json({ success: false, message: 'Invalid credentials' });
    return res.json({ success: true, token });
  }
);

module.exports = router;
