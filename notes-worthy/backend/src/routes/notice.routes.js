import express from 'express';
import { createNotice, getNotices, deleteNotice } from '../controllers/notice.controller.js';
import { verifyToken } from '../middleware/auth.js';

const router = express.Router();

router.post('/create', verifyToken, createNotice);
router.get('/', getNotices);
router.delete('/:id', verifyToken, deleteNotice);

export default router;