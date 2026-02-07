import { db } from '../firebaseAdmin.js';
import logger from '../utils/logger.js';

export const getAllStudents = async (req, res) => {
  try {
    const requesterUid = req.uid; // From verifyToken middleware
    let filterSection = null;

    // 1. Identify the Requester (Teacher or CR)
    const teacherDoc = await db.collection('teachers').doc(requesterUid).get();
    
    if (teacherDoc.exists) {
      filterSection = teacherDoc.data().section; // e.g., "A"
    } else {
      const crDoc = await db.collection('cr').doc(requesterUid).get();
      if (crDoc.exists) {
        filterSection = crDoc.data().section;
      } else {
        return res.status(403).json({ message: "Unauthorized access." });
      }
    }

    // 2. Build Query based on Section
    let studentsQuery = db.collection('students');

    // If the user belongs to a specific section, filter by it.
    // If filterSection is missing/null, they might see all (or you can restrict it).
    if (filterSection) {
      studentsQuery = studentsQuery.where('section', '==', filterSection);
    }

    // Execute Query
    const snapshot = await studentsQuery.get();

    if (snapshot.empty) {
      return res.status(200).json([]);
    }

    const students = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));

    // Optional: Sort manually since Firestore 'where' + 'orderBy' requires an index
    students.sort((a, b) => (a.RollNo || '').localeCompare(b.RollNo || ''));

    res.status(200).json(students);

  } catch (error) {
    logger.error('Get All Students Error:', error);
    res.status(500).json({ message: "Failed to fetch student list", error: error.message });
  }
};

// ... keep getStudentProfile and updateStudentProfile as they were ...