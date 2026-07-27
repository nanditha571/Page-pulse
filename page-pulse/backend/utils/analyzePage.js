const axios = require('axios');
const { performance } = require('perf_hooks');
const { createApiError } = require('./errors');
const { parseHtml } = require('../parser');

const DEFAULT_TIMEOUT_MS = Number(process.env.ANALYZE_TIMEOUT_MS || 10000);

function isHtmlResponse(contentType) {
  if (!contentType) {
    return false;
  }

  return contentType.toLowerCase().includes('text/html') || contentType.toLowerCase().includes('application/xhtml+xml');
}

function createAxiosErrorMessage(error) {
  const code = error.code;

  if (code === 'ECONNABORTED') {
    return createApiError(504, 'Timeout', 'The request timed out before the website responded.');
  }

  if (code === 'ENOTFOUND' || code === 'EAI_AGAIN') {
    return createApiError(502, 'DNS failure', 'The domain name could not be resolved.');
  }

  if (!error.response) {
    return createApiError(502, 'Website unavailable', 'The website is unavailable or could not be reached.');
  }

  return createApiError(502, 'Website unavailable', 'The website returned an unexpected error.');
}

async function analyzeUrl(url) {
  const startedAt = performance.now();

  try {
    const response = await axios.get(url, {
      timeout: DEFAULT_TIMEOUT_MS,
      responseType: 'text',
      validateStatus: () => true,
      headers: {
        'User-Agent': 'Page Pulse Analyzer/1.0',
        Accept: 'text/html,application/xhtml+xml;q=0.9,*/*;q=0.8',
      },
    });

    const contentType = response.headers['content-type'];

    if (!isHtmlResponse(contentType)) {
      throw createApiError(415, 'Non-HTML page', 'The URL did not return an HTML document.');
    }

    const elapsed = Math.round(performance.now() - startedAt);
    const parsedMetrics = parseHtml(response.data || '');

    return {
      status: response.status,
      responseTime: elapsed,
      ...parsedMetrics,
    };
  } catch (error) {
    if (error.isApiError) {
      throw error;
    }

    throw createAxiosErrorMessage(error);
  }
}

module.exports = {
  analyzeUrl,
};
