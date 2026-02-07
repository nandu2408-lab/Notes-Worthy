import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  ClipboardList, 
  Search, 
  Calendar, 
  User, 
  Loader, 
  Trash2, 
  CheckCircle2, 
  Filter, 
  ExternalLink 
} from 'lucide-react';
import { auth, db } from '../../firebase';
import { onAuthStateChanged } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { motion, AnimatePresence } from 'framer-motion';

const SUBJECT_LIST = [
  { code: "BCA101", name: "C Programming" },
  { code: "BCA102", name: "Mathematics" },
  { code: "BCA103", name: "Digital Electronics" },
  { code: "BCA104", name: "Soft Skills" }
];

const Assessment = () => {
  const [workItems, setWorkItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [fetchingUser, setFetchingUser] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  // Default Subject
  const [selectedSubject, setSelectedSubject] = useState(SUBJECT_LIST[0].code);
  
  const [userData, setUserData] = useState(null);

  // 1. GET USER PROFILE
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        try {
          let role = null;
          let foundData = null;

          const teacherRef = doc(db, 'teachers', user.uid);
          const teacherSnap = await getDoc(teacherRef);

          if (teacherSnap.exists()) {
            role = 'teacher';
            const data = teacherSnap.data();
            foundData = { ...data, uid: user.uid, role };

            // Lock Teacher to their subject
            const teacherSubject = data.subject || data.subjectCode;
            if (teacherSubject) {
              setSelectedSubject(teacherSubject);
            }
          } else {
            const crRef = doc(db, 'cr', user.uid);
            const crSnap = await getDoc(crRef);
            if (crSnap.exists()) {
               role = 'cr';
               foundData = { ...crSnap.data(), uid: user.uid, role };
            }
          }

          setUserData(foundData);
        } catch (error) {
          console.error("Auth Error:", error);
        }
      }
      setFetchingUser(false);
    });
    return () => unsubscribe();
  }, []);

  // 2. GET ASSIGNMENTS
  useEffect(() => {
    if (!fetchingUser && selectedSubject) {
      fetchWork();
    }
  }, [selectedSubject, fetchingUser]);

  const fetchWork = async () => {
    setLoading(true);
    try {
      const URL = `${import.meta.env.VITE_URL}/api/work`; 
      
      // Explicitly fetch 'Assessment' type
      const params = { 
        subjectCode: selectedSubject,
        type: 'Assessment' 
      };

      const response = await axios.get(URL, { params });
      setWorkItems(response.data);
    } catch (error) {
      console.error("Failed to fetch assessments:", error);
    } finally {
      setLoading(false);
    }
  };

  // 3. DELETE (Teacher Only)
  const handleDelete = async (workId) => {
    if (userData?.role !== 'teacher') {
      alert("Permission Denied: Only teachers can delete assessments.");
      return;
    }

    if (!window.confirm("Are you sure you want to delete this assessment?")) return;

    try {
      const token = await auth.currentUser.getIdToken();
      await axios.delete(`${import.meta.env.VITE_URL}/api/work/${workId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setWorkItems(prev => prev.filter(w => w.id !== workId));
    } catch (error) {
      console.error("Delete Failed:", error);
      alert("Failed to delete. You might not have permission.");
    }
  };

  // 4. SEARCH FILTER
  const filteredAssessments = workItems.filter((work) => {
    if (!searchTerm) return true;
    const lowerTerm = searchTerm.toLowerCase();
    return (
      work.title?.toLowerCase().includes(lowerTerm) ||
      work.description?.toLowerCase().includes(lowerTerm)
    );
  });

  const formatDate = (timestamp) => {
    if (!timestamp) return '';
    const date = new Date(timestamp._seconds ? timestamp._seconds * 1000 : timestamp);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  if (fetchingUser) return <div className="flex h-64 items-center justify-center"><Loader className="animate-spin text-primary" /></div>;

  return (
    <div className="w-full space-y-6 p-1">
      
      {/* Search Header */}
      <div className="flex flex-col md:flex-row gap-4 justify-between items-center">
        <div className="relative w-full">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-text/50" />
          <input 
            type="text" 
            placeholder="Search assessments..." 
            value={searchTerm} 
            onChange={(e) => setSearchTerm(e.target.value)} 
            className="w-full pl-9 pr-4 py-2 bg-secondary border border-accent rounded-xl text-sm focus:ring-2 focus:ring-primary outline-none" 
          />
        </div>
      </div>

      {/* Subject Filter Bar */}
      {userData?.role === 'cr' && (
        <div className="flex flex-col md:flex-row gap-4 justify-between items-center bg-secondary/30 p-4 rounded-xl border border-accent/20">
          <div className="flex flex-col gap-1 w-full md:w-auto">
            <>
              <label className="text-xs font-bold text-text/60 uppercase tracking-wider ml-1">Subject</label>
              <div className="relative">
                
                <select
                  value={selectedSubject}
                  onChange={(e) => setSelectedSubject(e.target.value)}
                  className="appearance-none w-full md:w-64 px-4 py-2 bg-secondary border border-accent rounded-lg text-sm font-medium focus:ring-2 focus:ring-primary outline-none cursor-pointer"
                >
                  {SUBJECT_LIST.map((sub) => (
                    <option key={sub.code} value={sub.code}>
                      {sub.code} - {sub.name}
                    </option>
                  ))}
                </select>
                <div className="absolute right-3 top-2.5 pointer-events-none text-text/50">
                  <Filter size={14} />
                </div>
              </div>
            </>
          </div>
        </div>
      )}

      {/* Assessment List */}
      <div className="min-h-75">
        {loading ? (
           <div className="flex h-40 w-full items-center justify-center"><Loader className="animate-spin text-primary h-8 w-8" /></div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <AnimatePresence mode='popLayout'>
              {filteredAssessments.length > 0 ? (
                filteredAssessments.map((work, index) => (
                  <motion.div
                    layout
                    key={work.id}
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    transition={{ delay: index * 0.05 }}
                    className="group relative bg-secondary border border-accent/50 rounded-2xl p-5 hover:border-primary/50 hover:shadow-lg transition-all flex flex-col justify-between"
                  >
                    
                    <div>
                      <div className="flex justify-between items-start mb-3">
                        {/* 1. Replaced "Assessment" Badge with Max Marks */}
                        <span className="text-[10px] uppercase font-bold px-2 py-1 rounded border bg-primary/10 text-primary border-primary/20">
                          Max Marks: {work.maxMarks || "N/A"}
                        </span>

                        {userData?.role === 'teacher' && (
                          <button
                            onClick={(e) => { e.stopPropagation(); handleDelete(work.id); }}
                            className="text-text/20 hover:text-red-500 transition-colors cursor-pointer"
                            title="Delete Assessment"
                          >
                            <Trash2 className="h-5 w-5" />
                          </button>
                        )}
                      </div>

                      <h3 className="font-bold text-lg text-text leading-tight mb-2">{work.title}</h3>
                      <p className="text-sm text-text/70 line-clamp-3 mb-4">{work.description || work.instruction}</p>
                    </div>

                    <div className="pt-4 border-t border-accent/30 flex items-center justify-between">
                       {/* 2. Added "Due: " Label */}
                       <span className="text-xs text-text/50 flex items-center gap-1">
                          <Calendar size={12} /> Due: {formatDate(work.dueDate)}
                       </span>

                       {work.submissionLink && (
                         <a 
                           href={work.submissionLink}
                           target="_blank"
                           rel="noopener noreferrer"
                           className="flex items-center gap-1 px-3 py-1.5 bg-primary text-text text-xs font-bold rounded-lg hover:bg-primary/90 transition shadow-sm active:scale-95"
                         >
                           View Link <ExternalLink size={12} />
                         </a>
                       )}
                    </div>
                  </motion.div>
                ))
              ) : (
                <div className="col-span-full text-center py-12 opacity-50">
                  <CheckCircle2 className="h-12 w-12 mx-auto mb-3 text-text/30" />
                  <p>No assessments found for {selectedSubject}.</p>
                </div>
              )}
            </AnimatePresence>
          </div>
        )}
      </div>
    </div>
  );
};

export default Assessment;