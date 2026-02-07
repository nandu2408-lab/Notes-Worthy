import { auth, db } from '../firebaseAdmin.js';
import logger from '../utils/logger.js';

// 1. GENERIC VERIFICATION (Allows Teachers OR Students)
export const verifyToken = async (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    
    if (!token) {
      return res.status(401).json({ message: 'No token provided' });
    }

    const decodedToken = await auth.verifyIdToken(token);
    req.uid = decodedToken.uid;
    
    next();
  } catch (error) {
    logger.error(`Auth Error: ${error.message}`);
    return res.status(403).json({ message: 'Unauthorized: Invalid Token' });
  }
};

// 2. STRICT TEACHER VERIFICATION (Only Teachers)
export const verifyTeacher = async (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    
    if (!token) {
      return res.status(401).json({ message: 'No token provided' });
    }

    const decodedToken = await auth.verifyIdToken(token);
    req.uid = decodedToken.uid;

    const doc = await db.collection('teachers').doc(req.uid).get();
    if (!doc.exists) {
        return res.status(403).json({ message: 'Not a registered teacher' });
    }

    next();
  } catch (error) {
    logger.error(`Auth Error: ${error.message}`);
    return res.status(403).json({ message: 'Unauthorized' });
  }
};