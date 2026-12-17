require('dotenv').config();

module.exports = {
  port: process.env.PORT || 5000,
  // the website, plus the origin the Android app's WebView serves itself from
  allowedOrigins: [process.env.CLIENT_URL || 'http://localhost:5173', 'https://localhost'],
  jwtSecret: process.env.JWT_SECRET,
  jwtExpires: process.env.JWT_EXPIRES || '7d',
  nodeEnv: process.env.NODE_ENV || 'development',
};
