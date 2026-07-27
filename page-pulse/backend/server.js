const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');

const analyzeRoute = require('./routes/analyze');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;
const allowedOrigins = (process.env.FRONTEND_URL || '')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.length === 0 || allowedOrigins.includes(origin)) {
        callback(null, true);
        return;
      }

      callback(new Error('CORS policy does not allow this origin.'));
    },
  })
);
app.use(express.json({ limit: '1mb' }));

app.get('/health', (_req, res) => {
  res.json({ status: 'ok' });
});

app.use('/', analyzeRoute);

app.use((req, res) => {
  res.status(404).json({
    error: 'Not found',
    message: `Route ${req.method} ${req.originalUrl} does not exist.`,
  });
});

app.use((error, _req, res, _next) => {
  const status = error.statusCode || 500;
  const message = error.message || 'Internal server error';

  res.status(status).json({
    error: error.error || 'Server error',
    message,
  });
});

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Page Pulse backend listening on port ${PORT}`);
  });
}

module.exports = app;
