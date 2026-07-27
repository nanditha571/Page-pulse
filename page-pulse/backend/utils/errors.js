function createApiError(statusCode, error, message) {
  const apiError = new Error(message);
  apiError.statusCode = statusCode;
  apiError.error = error;
  apiError.isApiError = true;
  return apiError;
}

function validateHttpUrl(value) {
  if (typeof value !== 'string' || !value.trim()) {
    throw createApiError(400, 'Invalid URL', 'A valid URL is required.');
  }

  try {
    const parsedUrl = new URL(value.trim());

    if (!['http:', 'https:'].includes(parsedUrl.protocol)) {
      throw createApiError(400, 'Invalid URL', 'Only HTTP and HTTPS URLs are supported.');
    }

    return parsedUrl.toString();
  } catch (_error) {
    throw createApiError(400, 'Invalid URL', 'A valid HTTP or HTTPS URL is required.');
  }
}

module.exports = {
  createApiError,
  validateHttpUrl,
};
