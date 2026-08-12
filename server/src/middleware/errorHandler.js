// Central error handler — converts known errors to clean JSON responses.
export function notFound(req, res, next) {
  res.status(404).json({ message: `Route not found: ${req.method} ${req.originalUrl}` });
}

// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, next) {
  // Mongoose validation errors
  if (err.name === 'ValidationError') {
    const fields = Object.values(err.errors).map((e) => e.message);
    return res.status(400).json({ message: 'Validation failed.', errors: fields });
  }

  // Duplicate key (e.g. email already registered)
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue || {})[0] || 'field';
    return res.status(409).json({ message: `${field} already exists.` });
  }

  // Invalid ObjectId
  if (err.name === 'CastError') {
    return res.status(400).json({ message: 'Invalid id.' });
  }

  console.error(err);
  res.status(err.status || 500).json({ message: err.message || 'Server error.' });
}
