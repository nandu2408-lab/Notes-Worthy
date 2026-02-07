import express from 'express';
import cors from 'cors';
import { rateLimit } from 'express-rate-limit';

import authRoutes from './routes/auth.routes.js';
import notesRoutes from './routes/notes.routes.js';
import workRoutes from './routes/work.routes.js';
import teacherRoutes from './routes/teacher.routes.js';
import noticeRoutes from './routes/notice.routes.js';
import getAllStudents from './routes/student.routes.js';

const app = express();

app.use(rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 100,
}));

app.use(cors());
app.use(express.json());

app.set('trust proxy', 1);

app.use('/api/auth', authRoutes);
app.use('/api/notes', notesRoutes);
app.use('/api/work', workRoutes);
app.use('/api/notice', noticeRoutes); 
app.use('/api/teachers', teacherRoutes);
app.use('/api/student', getAllStudents);

app.get('/', (req, res) => res.send('Notes Worthy Backend Alive'));

export default app;