const jwt = require('jsonwebtoken');

/**
 * Reads JWT from httpOnly cookie "token" or Authorization: Bearer <jwt>.
 * Normalizes req.user to always have {_id, id, role}.
 */
module.exports = function requireAuth(req, res, next) {
  try {
    const hdr = req.headers.authorization || '';
    const bearer = hdr.startsWith('Bearer ') ? hdr.slice(7) : null;
    const token = (req.cookies && req.cookies.token) || bearer;
    if (!token) return res.status(401).json({ message: 'Not authenticated' });

    const payload = jwt.verify(token, process.env.JWT_SECRET);
    const u = payload.user || payload;        // handle both {user:{...}} and flat tokens
    const id = u.id || u._id;
    const role = u.role;

    if (!id) return res.status(401).json({ message: 'Not authenticated' });

    req.user = { _id: id, id, role };         // expose both for old/new code
    return next();
  } catch (e) {
    return res.status(401).json({ message: 'Not authenticated' });
  }
};
