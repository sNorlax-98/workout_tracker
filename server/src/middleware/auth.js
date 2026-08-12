import { verifyToken } from '../utils/jwt.js';

// Protects routes: requires a valid "Authorization: Bearer <token>" header.
// Attaches the authenticated user's id to req.user.
export function requireAuth(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;

  if (!token) {
    return res.status(401).json({ message: 'Authentication required.' });
  }

  try {
    const payload = verifyToken(token);
    req.user = { id: payload.sub };
    next();
  } catch {
    return res.status(401).json({ message: 'Invalid or expired token.' });
  }
}
