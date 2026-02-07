import express from 'express';
import { createWork, getWork, deleteWork } from '../controllers/work.controller.js';
import { verifyTeacher } from '../middleware/auth.js';

const router = express.Router();

router.get('/', getWork);
router.post('/', verifyTeacher, createWork);
router.delete('/:id', verifyTeacher, deleteWork);

export default router;