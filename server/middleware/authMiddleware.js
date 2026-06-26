import jwt from 'jsonwebtoken';
import User from '../models/User.js';

export const protect = async (req, res, next) => {
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    try {
      token = req.headers.authorization.split(' ')[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'SOVEREIGN_SECRET_KEY');
      
      // Handle Hardcoded Command Administrator
      if (decoded.id === 'COMMAND_ADMIN_01') {
        req.user = { _id: 'COMMAND_ADMIN_01', name: 'Command Administrator', role: 'admin' };
      } else {
        req.user = await User.findById(decoded.id).select('-password');
      }
      
      if (!req.user) {
        return res.status(401).json({ message: 'Institutional Clearance Revoked: User not found' });
      }
      next();
    } catch (error) {
      console.error('[ SECURITY ]: Authorization handshake failed.');
      res.status(401).json({ message: 'Unauthorized: Security token rejected' });
    }
  }

  if (!token) {
    res.status(401).json({ message: 'Unauthorized: No institutional token provided' });
  }
};

export const admin = (req, res, next) => {
  if (req.user && req.user.role === 'admin') {
    next();
  } else {
    res.status(403).json({ message: 'Clearance Failure: Administrative privileges required' });
  }
};

export const candidate = (req, res, next) => {
  if (req.user && req.user.role === 'candidate') {
    next();
  } else {
    res.status(403).json({ message: 'Clearance Failure: Candidate privileges required' });
  }
};
