









// import jwt from 'jsonwebtoken';
// import User from '../models/User.js';

// // Protect routes - user ko login hona chahiye
// export const protect = async (req, res, next) => {
//   let token;

//   if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
//     try {
//       token = req.headers.authorization.split(' ')[1];
//       const decoded = jwt.verify(token, process.env.JWT_SECRET);
//       req.user = await User.findById(decoded.id).select('-password');
//       next();
//     } catch (error) {
//       console.error(error);
//       res.status(401).json({ message: 'Not authorized, token failed' });
//     }
//   }

//   if (!token) {
//     res.status(401).json({ message: 'Not authorized, no token' });
//   }
// };

// // Admin middleware - user admin hona chahiye
// export const admin = (req, res, next) => {
//   if (req.user && req.user.role === 'admin') {
//     next();
//   } else {
//     res.status(403).json({ message: 'Not authorized as admin' });
//   }
// };











import jwt from 'jsonwebtoken';
import User from '../models/User.js';

const getJwtSecret = () => {
  return process.env.JWT_SECRET || 'hfggdhgdfgjhgfdgfdgfdg';
};

// Protect routes - user ko login hona chahiye
export const protect = async (req, res, next) => {
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    try {
      token = req.headers.authorization.split(' ')[1];

      if (!token || token === 'null' || token === 'undefined') {
        return res.status(401).json({ message: 'Not authorized, invalid token' });
      }

      const decoded = jwt.verify(token, getJwtSecret());

      const userId = decoded.id || decoded._id || decoded.userId;
      req.user = await User.findById(userId).select('-password');

      if (!req.user) {
        return res.status(401).json({ message: 'Not authorized, user not found' });
      }

      return next();
    } catch (error) {
      console.error('JWT Verify Error:', error.message);
      return res.status(401).json({ message: 'Not authorized, token failed', error: error.message });
    }
  }

  return res.status(401).json({ message: 'Not authorized, no token' });
};

// Admin middleware - user admin hona chahiye
export const admin = (req, res, next) => {
  if (req.user && req.user.role === 'admin') {
    return next();
  }
  return res.status(403).json({ message: 'Not authorized as admin' });
};