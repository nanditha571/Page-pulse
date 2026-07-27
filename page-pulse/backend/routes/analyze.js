const express = require('express');
const { analyzeUrl } = require('../utils/analyzePage');
const { validateHttpUrl, createApiError } = require('../utils/errors');

const router = express.Router();

router.post('/analyze', async (req, res, next) => {
  try {
    const { url } = req.body || {};
    const normalizedUrl = validateHttpUrl(url);
    const result = await analyzeUrl(normalizedUrl);

    res.json(result);
  } catch (error) {
    if (error && error.isApiError) {
      res.status(error.statusCode).json({
        error: error.error,
        message: error.message,
      });
      return;
    }

    next(createApiError(500, 'Server error', 'Unable to analyze the page.'));
  }
});

module.exports = router;
