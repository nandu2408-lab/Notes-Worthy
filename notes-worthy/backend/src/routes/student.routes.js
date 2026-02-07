import express from 'express';
import { getAllStudents } from '../controllers/student.controller.js';
import { verifyToken } from '../middleware/auth.js'; 

const router = express.Router();
router.use(verifyToken);
router.get('/all', verifyToken, getAllStudents);

export default router;