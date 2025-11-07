const jwt = require('jsonwebtoken');

// Authentication Middleware, Verify JWT Token
const verifyToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  
  let token = null;
  if (authHeader) {
    if (authHeader.startsWith('Bearer ')) {
      token = authHeader.split(' ')[1];
    } else {
      token = authHeader;
    }
  }
  
  if (!token) {
    return res.status(403).json({ error: 'Access denied. No token provided.' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET_KEY);
    req.user = decoded;
    next();
  } catch (err) {
    return res.status(403).json({ error: 'Invalid or expired token' });
  }
};

// Check if user is Admin
const verifyAdmin = (req, res, next) => {
  if (!req.user) {
    return res.status(403).json({ error: 'Access denied. Please authenticate first.' });
  }

  if (req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Admin access required' });
  }
  
  next();
};

// Check if user is Admin or accessing their own data
const verifyAdminOrOwner = (req, res, next) => {
  if (!req.user) {
    return res.status(403).json({ error: 'Access denied. Please authenticate first.' });
  }

  const userId = req.params.id || req.params.userId;
  
  // Admin can access any user's data, regular users can only access their own
  if (req.user.role === 'admin' || req.user.userId.toString() === userId.toString()) {
    next();
  } else {
    return res.status(403).json({ error: 'Access denied. You can only access your own data.' });
  }
};

module.exports = { verifyToken, verifyAdmin, verifyAdminOrOwner };
