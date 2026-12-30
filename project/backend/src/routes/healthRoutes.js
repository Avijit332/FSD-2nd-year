const express = require('express');
const mongoose = require('mongoose');

const router = express.Router();

const DB_STATES = {
  0: 'disconnected',
  1: 'connected',
  2: 'connecting',
  3: 'disconnecting',
};

router.get('/', (_req, res) => {
  const readyState = mongoose.connection.readyState;
  res.json({
    success: true,
    message: 'CogniPlace API is running.',
    data: {
      status: 'ok',
      database: DB_STATES[readyState] || 'unknown',
      aiConfigured: Boolean((process.env.GEMINI_API_KEY || '').trim()),
      timestamp: new Date().toISOString(),
    },
  });
});

module.exports = router;
