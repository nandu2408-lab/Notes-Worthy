import { db } from '../firebaseAdmin.js';
import logger from '../utils/logger.js';

export const createNote = async (req, res) => {
  try {
    // 1. Input Validation - Added 'textFile'
    const { 
      noteName, 
      topicName, 
      subTopicsCovered, 
      pdfUrl, 
      textFile, // <--- Receive Extracted Text
      teacherSection, 
      targetTeacherName, 
      subjectName 
    } = req.body;

    let noteData = {};
    
    // 2. Check if the user is a Teacher
    const teacherDoc = await db.collection('teachers').doc(req.uid).get();

    if (teacherDoc.exists) {
      // --- SCENARIO A: TEACHER POSTING ---
      const teacherData = teacherDoc.data();
      
      noteData = {
        teacherName: `${teacherData.firstName || ''} ${teacherData.lastName || ''}`.trim(),
        subjectName: teacherData.subjectName || "",
        subjectCode: teacherData.subjectCode || "",
        teacherSection: teacherSection || teacherData.section || "",
        teacherId: req.uid, 
        internalUploaderId: req.uid 
      };

    } else {
      // --- SCENARIO B: CR POSTING ---
      const crDoc = await db.collection('cr').doc(req.uid).get();

      if (crDoc.exists) {
        const crData = crDoc.data();
        
        if (!targetTeacherName || !subjectName) {
          return res.status(400).json({ message: "CRs must provide Teacher Name and Subject Name." });
        }

        const crSection = crData.section; 

        // TRIPLE LOCK QUERY: Name + Section + Subject
        const teacherQuery = await db.collection('teachers')
          .where('firstName', '==', targetTeacherName)
          .where('section', '==', crSection)
          .where('subjectName', '==', subjectName)
          .limit(1)
          .get();

        if (teacherQuery.empty) {
          return res.status(404).json({ 
            message: `Teacher '${targetTeacherName}' for subject '${subjectName}' not found in section ${crSection}.` 
          });
        }

        const targetTeacherDoc = teacherQuery.docs[0];
        const targetTeacherData = targetTeacherDoc.data();

        noteData = {
          teacherName: `${targetTeacherData.firstName || ''} ${targetTeacherData.lastName || ''}`.trim(),
          subjectName: targetTeacherData.subjectName,
          subjectCode: targetTeacherData.subjectCode, 
          teacherSection: crSection,
          teacherId: targetTeacherDoc.id, 
          internalUploaderId: req.uid 
        };

      } else {
        return res.status(403).json({ message: "Unauthorized: Only Teachers or CRs can post notes." });
      }
    }

    // 3. Create the Note
    const newNote = {
      noteName,
      topicName: topicName || "",
      semester: "1st Semester",
      subTopicsCovered: Array.isArray(subTopicsCovered) ? subTopicsCovered : [],
      pdfUrl: pdfUrl || "",
      
      textFile: textFile || "", // <--- Save the text content here

      createdAt: new Date(),
      ...noteData 
    };

    const docRef = await db.collection('notes').add(newNote);
    
    res.status(201).json({ 
      id: docRef.id, 
      ...newNote 
    });

  } catch (error) {
    logger.error('Create Note Error', error);
    res.status(500).json({ error: error.message });
  }
};
// ... getNotes stays the same
export const getNotes = async (req, res) => {
  try {
    const { section } = req.query;

    let query = db.collection('notes');

    // Optional filters (e.g. ?section=A&subject=Math)
    if (section) {
      query = query.where('teacherSection', '==', section);
    }

    // Sort by newest first
    const snapshot = await query.orderBy('createdAt', 'desc').get();

    if (snapshot.empty) {
      return res.status(200).json([]);
    }

    const notes = [];
    snapshot.forEach(doc => {
      notes.push({ id: doc.id, ...doc.data() });
    });

    res.status(200).json(notes);
  } catch (error) {
    logger.error('Get Notes Error', error);
    res.status(500).json({ error: error.message });
  }
};

// --- DELETE NOTE ---
export const deleteNote = async (req, res) => {
  try {
    const { id } = req.params;
    const uid = req.uid;

    if (!id) return res.status(400).json({ message: "Note ID is required." });

    const noteRef = db.collection('notes').doc(id);
    const noteDoc = await noteRef.get();

    if (!noteDoc.exists) {
      return res.status(404).json({ message: "Note not found." });
    }

    const teacherDoc = await db.collection('teachers').doc(uid).get();
    const isTeacher = teacherDoc.exists;

    const noteData = noteDoc.data();
    
    if (!isTeacher && noteData.uploaderId !== uid) {
      logger.warn(`Unauthorized delete attempt by ${uid} on note ${id}`);
      return res.status(403).json({ message: "Unauthorized. Only Teachers or the original author can delete this." });
    }

    await noteRef.delete();
    
    logger.info(`Note ${id} deleted by user ${uid} (Teacher: ${isTeacher})`);
    res.status(200).json({ message: "Note deleted successfully." });

  } catch (error) {
    logger.error('Delete Note Error', error);
    res.status(500).json({ error: error.message });
  }
};