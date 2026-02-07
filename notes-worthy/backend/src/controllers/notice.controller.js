import { db } from '../firebaseAdmin.js';
import logger from '../utils/logger.js';

// --- CREATE NOTICE ---
export const createNotice = async (req, res) => {
  try {
    const { title, description, sectionInput, urgency } = req.body; 

    if (!title || !description) {
      return res.status(400).json({ message: "Title and Description are required." });
    }

    let uploaderInfo = {};
    let uploaderSection = null; 

    // 1. Identify User (Teacher or CR)
    const teacherDoc = await db.collection('teachers').doc(req.uid).get();

    if (teacherDoc.exists) {
      const teacherData = teacherDoc.data();
      uploaderSection = teacherData.section; 
      
      uploaderInfo = {
        authorName: `${teacherData.firstName || ''} ${teacherData.lastName || ''}`.trim(),
        authorRole: 'Teacher',
        uploaderId: req.uid
      };
    } else {
      const crDoc = await db.collection('cr').doc(req.uid).get();
      
      if (crDoc.exists) {
        const crData = crDoc.data();
        uploaderSection = crData.section; 

        uploaderInfo = {
          authorName: `${crData.firstName || ''} ${crData.lastName || ''}`.trim(),
          authorRole: 'CR',
          uploaderId: req.uid
        };
      } else {
        return res.status(403).json({ message: "Unauthorized: Only Teachers or CRs can post notices." });
      }
    }

    // 2. Determine Scope (Section vs All)
    let finalSection = 'All'; 

    if (sectionInput === 'section') {
      if (!uploaderSection) {
        return res.status(400).json({ message: "Could not determine your section to post this notice." });
      }
      finalSection = uploaderSection; 
    } else {
      finalSection = 'All';
    }

    // 3. Save to DB
    const newNotice = {
      title,
      description,
      section: finalSection,
      type: urgency, 
      createdAt: new Date(),
      ...uploaderInfo
    };

    const docRef = await db.collection('notices').add(newNotice);

    logger.info(`Notice created by ${uploaderInfo.authorRole} for section ${finalSection}: ${title}`);

    res.status(201).json({ 
      id: docRef.id, 
      message: "Notice posted successfully",
      ...newNotice 
    });

  } catch (error) {
    logger.error('Create Notice Error', error);
    res.status(500).json({ error: error.message });
  }
};

// --- GET NOTICES ---
export const getNotices = async (req, res) => {
  try {
    const { section } = req.query; 
    let query = db.collection('notices');

    if (section) {
      query = query.where('section', 'in', [section, 'All']);
    }

    try {
      const snapshot = await query.orderBy('createdAt', 'desc').get();
      
      if (snapshot.empty) {
        return res.status(200).json([]);
      }

      const notices = [];
      snapshot.forEach(doc => {
        notices.push({ id: doc.id, ...doc.data() });
      });

      res.status(200).json(notices);

    } catch (queryError) {
      if (queryError.code === 5 || queryError.message.includes('requires an index')) {
        console.error(queryError.message);
        return res.status(500).json({ error: "Database Index Missing. Check server logs." });
      }
      throw queryError;
    }

  } catch (error) {
    logger.error('Get Notices Error', error);
    res.status(500).json({ error: error.message });
  }
};

// --- DELETE NOTICE ---
export const deleteNotice = async (req, res) => {
  try {
    const { id } = req.params;
    const uid = req.uid;

    if (!id) return res.status(400).json({ message: "Notice ID is required." });

    const noticeRef = db.collection('notices').doc(id);
    const noticeDoc = await noticeRef.get();

    if (!noticeDoc.exists) {
      return res.status(404).json({ message: "Notice not found." });
    }

    const teacherDoc = await db.collection('teachers').doc(uid).get();
    const isTeacher = teacherDoc.exists;

    const noticeData = noticeDoc.data();
    
    if (!isTeacher && noticeData.uploaderId !== uid) {
      logger.warn(`Unauthorized delete attempt by ${uid} on notice ${id}`);
      return res.status(403).json({ message: "Unauthorized. Only Teachers or the original author can delete this." });
    }

    await noticeRef.delete();
    
    logger.info(`Notice ${id} deleted by user ${uid} (Teacher: ${isTeacher})`);
    res.status(200).json({ message: "Notice deleted successfully." });

  } catch (error) {
    logger.error('Delete Notice Error', error);
    res.status(500).json({ error: error.message });
  }
};