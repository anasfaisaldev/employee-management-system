import jwt from 'jsonwebtoken';
import User from '../models/User.js';

// protect: sirf logged-in user ko aage jane do.
// Frontend har request me header bhejta hai:  Authorization: Bearer <token>
export async function protect(req, res, next) {
  try {
    const header = req.headers.authorization || '';
    const token = header.startsWith('Bearer ') ? header.split(' ')[1] : null;
    if (!token) return res.status(401).json({ success: false, message: 'Please log in to continue.' });

    const decoded = jwt.verify(token, process.env.JWT_SECRET); // galat ya expired token pe error throw hota hai
    const user = await User.findById(decoded.id);              // role DB se taaza leta hai
    if (!user) return res.status(401).json({ success: false, message: 'This account no longer exists.' });

    req.user = user; // aage controllers me req.user use ho sakta hai
    next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
      return res.status(401).json({ success: false, message: 'Your session has expired. Please log in again.' });
    }
    next(error);
  }
}

// authorize('Admin'): sirf given roles allowed. protect ke BAAD lagana hai.
export const authorize = (...roles) => (req, res, next) => {
  if (!roles.includes(req.user.role)) {
    return res.status(403).json({ success: false, message: 'You do not have permission to perform this action.' });
  }
  next();
};
