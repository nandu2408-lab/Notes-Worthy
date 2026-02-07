import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  Megaphone, 
  Search, 
  Calendar, 
  User, 
  AlertTriangle, 
  Loader, 
  Trash2,
  CheckCircle2
} from 'lucide-react';
import { auth, db } from '../../firebase';
import { onAuthStateChanged } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { motion, AnimatePresence } from 'framer-motion';

const Notice = () => {
  const [notices, setNotices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  
  const [userData, setUserData] = useState(null);
  const [userSection, setUserSection] = useState("A"); // Default for unrecognized users (Students)

  // 1. Get User Profile (TEACHERS & CR ONLY)
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        try {
          let foundUser = null;
          let role = null;
          let section = "A";

          // STEP 1: Check Teacher
          let userSnap = await getDoc(doc(db, 'teachers', user.uid));
          
          if (userSnap.exists()) {
            role = 'teacher';
          } else {
            // STEP 2: Check CR
            // We DO NOT check 'students' collection as requested
            userSnap = await getDoc(doc(db, 'cr', user.uid));
            if (userSnap.exists()) role = 'cr';
          }

          // If found (Teacher or CR)
          if (userSnap.exists()) {
            const data = userSnap.data();
            foundUser = { ...data, uid: user.uid, role: role };
            section = data.section || "A";
            
            setUserData(foundUser);
            setUserSection(section);
          } 
          
          // Always fetch notices (even if user not found, we fetch for default "A")
          fetchNotices(section);

        } catch (error) {
          console.error("Error:", error);
          setLoading(false);
        }
      } else {
        setLoading(false);
      }
    });
    return () => unsubscribe();
  }, []);

  const fetchNotices = async (section) => {
    try {
      const URL = `${import.meta.env.VITE_URL}/api/notice`;
      const response = await axios.get(URL, { params: { section: section } });
      setNotices(response.data);
    } catch (error) {
      console.error("Failed to fetch notices:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (noticeId) => {
    if (!window.confirm("Are you sure you want to delete this notice?")) return;

    try {
      const token = await auth.currentUser.getIdToken();
      await axios.delete(`${import.meta.env.VITE_URL}/api/notice/${noticeId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setNotices(prev => prev.filter(n => n.id !== noticeId));
      alert("Notice deleted.");
    } catch (error) {
      console.error("Delete Failed:", error);
      alert("Failed to delete. Access Denied.");
    }
  };

  const filteredNotices = notices.filter(notice => 
    notice.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    notice.description.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const formatDate = (timestamp) => {
    if (!timestamp) return '';
    const date = new Date(timestamp._seconds ? timestamp._seconds * 1000 : timestamp);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
  };

  if (loading) return <div className="flex h-64 w-full items-center justify-center"><Loader className="animate-spin text-primary h-8 w-8" /></div>;

  return (
    <div className="w-full space-y-6 p-1">
      <div className="flex flex-col md:flex-row gap-4 justify-between items-center">
        <div className="relative w-full">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-text/50" />
          <input 
            type="text" 
            placeholder="Search notices..." 
            value={searchTerm} 
            onChange={(e) => setSearchTerm(e.target.value)} 
            className="w-full pl-9 pr-4 py-2 bg-secondary border border-accent rounded-xl text-sm focus:ring-2 focus:ring-primary outline-none" 
          />
        </div>
      </div>

      <div className="grid gap-4">
        <AnimatePresence>
          {filteredNotices.length > 0 ? (
            filteredNotices.map((notice, index) => {
              const isUrgent = notice.type === 'Urgent';
              return (
                <motion.div
                  layout
                  key={notice.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                  transition={{ delay: index * 0.05 }}
                  className={`relative p-5 rounded-xl border transition-all hover:shadow-lg flex flex-col gap-3
                    ${isUrgent 
                      ? 'bg-red-500/5 border-red-500/30 hover:border-red-500/50' 
                      : 'bg-secondary border-accent/50 hover:border-primary/50'
                    }`}
                >
                  {/* DELETE BUTTON: ONLY TEACHERS CAN SEE THIS */}
                  {userData && userData.role === 'teacher' && (
                    <button
                      onClick={(e) => { e.stopPropagation(); handleDelete(notice.id); }}
                      className="absolute top-4 right-4 p-2 bg-bg/50 hover:bg-red-500/10 text-text/40 hover:text-red-500 rounded-full transition-all"
                      title="Delete Notice (Teacher Action)"
                    >
                      <Trash2 size={16} />
                    </button>
                  )}

                  <div className="flex flex-wrap items-center gap-2 pr-8">
                    {isUrgent && (
                      <span className="flex items-center gap-1 text-[10px] uppercase font-bold px-2 py-1 bg-red-500/10 text-red-500 rounded border border-red-500/20">
                        <AlertTriangle size={12} /> Urgent
                      </span>
                    )}
                    <span className="text-xs text-text/50 flex items-center gap-1">
                      <Calendar size={12} /> {formatDate(notice.createdAt)}
                    </span>
                  </div>

                  <div>
                    <h3 className="text-lg font-bold text-text mb-1">{notice.title}</h3>
                    <p className="text-sm text-text/80 whitespace-pre-wrap">{notice.description}</p>
                  </div>
                </motion.div>
              );
            })
          ) : (
            <div className="text-center py-12 opacity-50">
              <CheckCircle2 className="h-12 w-12 mx-auto mb-3 text-text/30" />
              <p>All caught up! No notices found.</p>
            </div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default Notice;