// Wraps async route handlers so rejected promises reach the error middleware
// instead of crashing Express 4.
export default function asyncHandler(fn) {
  return (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
}
