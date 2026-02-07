import express from 'express';
import { createNote, getNotes, deleteNote } from '../controllers/notes.controller.js';
import { verifyToken } from '../middleware/auth.js'; 

const router = express.Router();

router.get('/', getNotes); 
router.post('/', verifyToken, createNote);
router.delete('/:id',  verifyToken, deleteNote);

export default router;