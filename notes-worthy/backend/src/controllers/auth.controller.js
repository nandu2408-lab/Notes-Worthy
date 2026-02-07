import { auth, db } from '../firebaseAdmin.js';
import axios from 'axios';
import logger from '../utils/logger.js';

// --- 1. REGISTER TEACHER ---
export const registerTeacher = async (req, res) => {
  try {
    const { 
      firstName, middleName, lastName, 
      dob, gender, phone, email, 
      section, subjectName, subjectCode 
    } = req.body;

    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ message: "Missing or invalid token" });
    }
    const token = authHeader.split('Bearer ')[1];
    const decodedToken = await auth.verifyIdToken(token);
    const uid = decodedToken.uid;

    const now = new Date();
    await db.collection('teachers').doc(uid).set({
      firstName,
      middleName: middleName || "",
      lastName,
      dob,
      gender,
      phone,
      email,
      section: section || "",
      subjectName,
      subjectCode,
      role: 'teacher',
      joinedAt: now
    });

    logger.info(`Teacher registered: ${email} (${subjectCode})`);

    res.status(201).json({ 
      message: "Teacher profile created successfully", 
      uid: uid,
      role: 'teacher'
    });

  } catch (error) {
    logger.error('Teacher Registration Error', error);
    res.status(500).json({ error: error.message });
  }
};

// --- 2. REGISTER CR ---
export const registerCR = async (req, res) => {
  try {
    const { 
      firstName, middleName, lastName, 
      dob, gender, phone, email, 
      section 
    } = req.body;

    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ message: "Missing or invalid token" });
    }
    const token = authHeader.split('Bearer ')[1];
    const decodedToken = await auth.verifyIdToken(token);
    const uid = decodedToken.uid;

    const now = new Date();
    
    // UPDATED: Using collection "cr"
    await db.collection('cr').doc(uid).set({
      firstName,
      middleName: middleName || "",
      lastName,
      dob,
      gender,
      phone,
      email,
      section: section || "", 
      role: 'cr', // Lowercase role consistency
      joinedAt: now
    });

    logger.info(`CR registered: ${email} for Section ${section}`);

    res.status(201).json({ 
      message: "CR profile created successfully", 
      uid: uid,
      role: 'cr'
    });

  } catch (error) {
    logger.error('CR Registration Error', error);
    res.status(500).json({ error: error.message });
  }
};

// --- 3. UNIFIED LOGIN ---
export const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const apiKey = process.env.FIREBASE_API_KEY;
    
    const url = `https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=${apiKey}`;
    const response = await axios.post(url, {
      email,
      password,
      returnSecureToken: true
    });

    const uid = response.data.localId;
    const token = response.data.idToken;

    // 1. Check Teachers
    let userDoc = await db.collection('teachers').doc(uid).get();
    let role = 'teacher';
    let userData = null;

    if (userDoc.exists) {
        userData = userDoc.data();
    } else {
        // 2. Not a teacher? Check CR collection "cr"
        userDoc = await db.collection('cr').doc(uid).get();
        if (userDoc.exists) {
            role = 'cr';
            userData = userDoc.data();
        }
    }

    if (!userData) {
        return res.status(403).json({ message: "Access Denied: User profile not found." });
    }
    
    logger.info(`${role.toUpperCase()} logged in: ${email}`);

    res.status(200).json({ 
      message: "Login successful",
      token: token,
      uid: uid,
      role: role, 
      firstName: userData.firstName,
      lastName: userData.lastName,
      section: userData.section,
      subjectCode: userData.subjectCode || null 
    });

  } catch (error) {
    logger.error('Login Error', error);
    res.status(401).json({ message: "Invalid credentials", error: error.message });
  }
};