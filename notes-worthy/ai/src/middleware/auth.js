import admin from 'firebase-admin';

export const verifyToken = async (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];

    if (!token) {
      return res.status(401).json({ message: "No token provided." });
    }

    const decodedToken = await admin.auth().verifyIdToken(token);
    
    req.uid = decodedToken.uid; 
    req.email = decodedToken.email;

    next();
  } catch (error) {
    console.error("Token Verification Failed:", error);
    return res.status(403).json({ message: "Unauthorized", error: error.message });
  }
};