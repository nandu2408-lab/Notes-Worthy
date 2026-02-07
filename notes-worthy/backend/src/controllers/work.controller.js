import { db } from '../firebaseAdmin.js';
import logger from '../utils/logger.js';

export const createWork = async (req, res) => {
  try {
    const { title, instruction, type, maxMarks, dueDate, submissionLink, teacherSection } = req.body;
    
    if (!['Assessment', 'Assignment'].includes(type)) {
        return res.status(400).json({ message: "Type must be 'Assessment' or 'Assignment'" });
    }

    const teacherDoc = await db.collection('teachers').doc(req.uid).get();
    if (!teacherDoc.exists) return res.status(403).json({ message: "Teacher not found" });
    const teacherData = teacherDoc.data();

    const newWork = {
      title,
      instruction, 
      type,  
      maxMarks: Number(maxMarks),
      dueDate: new Date(dueDate),
      submissionLink: submissionLink || "",
      
      teacherName: `${teacherData.firstName || ''} ${teacherData.lastName || ''}`.trim(),
      teacherSection: teacherSection || teacherData.section || "",
      
      subjectName: teacherData.subjectName || "",
      subjectCode: teacherData.subjectCode || "",
      
      teacherId: req.uid,
      createdAt: new Date()
    };

    const docRef = await db.collection('classwork').add(newWork);
    logger.info(`${type} created: ${title} for ${newWork.subjectCode}`);
    
    res.status(201).json({ id: docRef.id, ...newWork });
  } catch (error) {
    logger.error('Create Work Error', error);
    res.status(500).json({ error: error.message });
  }
};

// --- 2. GET WORK (Assessment/Assignment) ---
export const getWork = async (req, res) => {
  try {
    const { subjectCode, type, section } = req.query;
    
    if (!subjectCode) {
      return res.status(400).json({ message: "subjectCode is required" });
    }

    let query = db.collection('classwork')
      .where('subjectCode', '==', subjectCode);

    if (type && type !== 'All') {
        query = query.where('type', '==', type);
    }

    if (section && section !== 'All') {
      query = query.where('teacherSection', 'in', [section, 'All', '']);
    }

    const snapshot = await query.orderBy('createdAt', 'desc').get();
    
    const workList = [];
    snapshot.forEach(doc => {
      workList.push({ id: doc.id, ...doc.data() });
    });
    
    res.status(200).json(workList);

  } catch (error) {
    console.error("Get Work Error:", error);
    res.status(500).json({ error: error.message });
  }
};

// --- 3. DELETE WORK ---
export const deleteWork = async (req, res) => {
  try {
    const { id } = req.params;

    if (!id) {
      return res.status(400).json({ message: "Work ID is required" });
    }

    // Check if document exists (Optional, but good for error handling)
    const docRef = db.collection('classwork').doc(id);
    const docSnap = await docRef.get();

    if (!docSnap.exists) {
      return res.status(404).json({ message: "Work item not found" });
    }

    // Verify ownership if needed (e.g., check if req.uid === doc.data().teacherId)
    // For now, assuming middleware handles role checks (Teacher Only)
    
    await docRef.delete();

    res.status(200).json({ message: "Deleted successfully" });

  } catch (error) {
    console.error("Delete Work Error:", error);
    res.status(500).json({ error: error.message });
  }
};