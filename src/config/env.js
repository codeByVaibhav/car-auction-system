const path = require('path');
const fs = require('fs');
const dotenv = require('dotenv');

const envFile = path.resolve(process.cwd(), '.env');
if (fs.existsSync(envFile)) {
  dotenv.config({ path: envFile });
}

const config = {
  port: parseInt(process.env.PORT || '3000', 10),
  env: process.env.NODE_ENV || 'development',
  jwtSecret: process.env.JWT_SECRET || 'supersecret_change_me',
  databaseFile: process.env.DATABASE_FILE || path.resolve('.data', 'auction.db'),
};

module.exports = config;
