import express from 'express';
import { registerTeacher, registerCR, login } from '../controllers/auth.controller.js';

const router = express.Router();

router.post('/signup', registerTeacher);

router.post('/signup/cr', registerCR);

router.post('/login', login);

export default router;