import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  FileText, 
  Search, 
  Calendar, 
  User, 
  ExternalLink, 
  Loader, 
  Trash2 
} from 'lucide-react';
import { auth, db } from '../../firebase';
import { onAuthStateChanged } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { motion, AnimatePresence } from 'framer-motion';

const Notes = () => {
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  
  const [userSection, setUserSection] = useState(null);
  const [userData, setUserData] = useState(null);

  // 1. Get User Profile
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        try {
          let foundUser = null;
          let userSection = "A"; // Default

          let userSnap = await getDoc(doc(db, 'teachers', user.uid));
          if (!userSnap.exists()) userSnap = await getDoc(doc(db, 'cr', user.uid));

          if (userSnap.exists()) {
            const data = userSnap.data();
            foundUser = { ...data, uid: user.uid };
            userSection = data.section || "A";
            
            setUserData(foundUser);
            setUserSection(userSection);
            fetchNotes(userSection);
          } else {
            console.error("User profile not found");
            setLoading(false);
          }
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

  const fetchNotes = async (section) => {
    try {
      const URL = `${import.meta.env.VITE_URL}/api/notes`;
      const response = await axios.get(URL, { params: { section: section } });
      setNotes(response.data);
    } catch (error) {
      console.error("Failed to fetch notes:", error);
    } finally {
      setLoading(false);
    }
  };

  // --- DELETE FUNCTION ---
  const handleDelete = async (noteId) => {
    if (!window.confirm("Are you sure you want to delete this note permanently?")) return;

    try {
      const token = await auth.currentUser.getIdToken();
      
      await axios.delete(`${import.meta.env.VITE_URL}/api/notes/${noteId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      setNotes(prev => prev.filter(n => n.id !== noteId));
      
    } catch (error) {
      console.error("Delete Failed:", error);
      alert("Failed to delete. You might not be the owner.");
    }
  };

  const formatDate = (timestamp) => {
    if (!timestamp) return '';
    const date = new Date(timestamp._seconds ? timestamp._seconds * 1000 : timestamp);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  // --- FILTER LOGIC (SEARCH ONLY) ---
  const filteredNotes = notes.filter((note) => {
    if (!searchTerm) return true;
    const lowerTerm = searchTerm.toLowerCase();
    return (
      note.noteName?.toLowerCase().includes(lowerTerm) ||
      note.subjectName?.toLowerCase().includes(lowerTerm) ||
      note.topicName?.toLowerCase().includes(lowerTerm) ||
      note.subjectCode?.toLowerCase().includes(lowerTerm)
    );
  });

  if (loading) return <div className="flex h-64 w-full items-center justify-center"><Loader className="animate-spin text-primary h-8 w-8" /></div>;

  return (
    <div className="w-full space-y-6 p-1">
      <div className="flex flex-col md:flex-row gap-4 justify-between items-center">
        <div className="relative w-full">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-text/50" />
          <input 
            type="text" 
            placeholder="Search notes..." 
            value={searchTerm} 
            onChange={(e) => setSearchTerm(e.target.value)} 
            className="w-full pl-9 pr-4 py-2 bg-secondary border border-accent rounded-xl text-sm focus:ring-2 focus:ring-primary outline-none" 
          />
        </div>
      </div>

      {/* Notes Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <AnimatePresence mode='popLayout'>
          {filteredNotes.length > 0 ? (
            filteredNotes.map((note, index) => {
              const isOwner = userData && (userData.uid === note.internalUploaderId || userData.uid === note.teacherId);
              
              return (
                <motion.div
                  layout
                  key={note.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ delay: index * 0.05 }}
                  className="bg-secondary border border-accent/50 rounded-2xl p-5 hover:border-primary/50 transition-all hover:shadow-lg group flex flex-col justify-between relative"
                >
                  
                  <div>
                    <div className="flex justify-between items-start mb-3">
                      <span></span>
                      
                      {/* Replaced FileText with Trash2 here */}
                      {isOwner ? (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDelete(note.id);
                          }}
                          className="transition-colors text-text/20 hover:text-red-500 cursor-pointer"
                          title="Delete Note"
                        >
                          <Trash2 className="h-8 w-8" />
                        </button>
                      ) : (
                        // Optional: Keep FileText for non-owners or render nothing
                        <FileText className="text-text/20 h-8 w-8 opacity-50" />
                      )}
                    </div>

                    <h3 className="font-bold text-lg text-text leading-tight mb-1">{note.noteName}</h3>
                    <p className="text-sm text-text/60 font-medium mb-3">{note.topicName}</p>

                    <div className="flex flex-wrap gap-1 mb-4">
                      {note.subTopicsCovered?.slice(0, 3).map((tag, i) => (
                        <span key={i} className="text-[10px] px-2 py-0.5 bg-bg rounded-md text-text/60 border border-accent">{tag}</span>
                      ))}
                      {note.subTopicsCovered?.length > 3 && (
                        <span className="text-[10px] px-2 py-0.5 text-text/40">+{note.subTopicsCovered.length - 3} more</span>
                      )}
                    </div>
                  </div>

                  <div className="mt-4 pt-4 border-t border-accent/50 flex items-center justify-between">
                    <div className="flex flex-col">
                      <span className="text-xs text-text/50 flex items-center gap-1 mt-0.5"><Calendar size={10} /> {formatDate(note.createdAt)}</span>
                    </div>
                    <a href={note.pdfUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 px-4 py-2 bg-primary text-text text-xs font-bold rounded-lg hover:bg-primary/90 transition shadow-sm active:scale-95">
                      Open PDF <ExternalLink size={12} />
                    </a>
                  </div>
                </motion.div>
              );
            })
          ) : (
            <div className="col-span-full text-center py-12 opacity-50">
              <FileText className="h-12 w-12 mx-auto mb-3 text-text/30" />
              <p>No notes found matching "{searchTerm}".</p>
            </div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default Notes;