import express from 'express';
import { db } from '../firebaseAdmin.js'; 

const router = express.Router();

router.get('/by-section', async (req, res) => {
  try {
    const { section } = req.query;
    
    if (!section) {
      return res.status(400).json({ message: "Section parameter is required" });
    }

    const snapshot = await db.collection('teachers')
      .where('section', '==', section)
      .get();

    const teachers = [];
    snapshot.forEach(doc => {
      teachers.push({ id: doc.id, ...doc.data() });
    });

    res.status(200).json(teachers);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;