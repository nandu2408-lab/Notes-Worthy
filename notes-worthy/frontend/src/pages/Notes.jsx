import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Upload, X, Plus, User, FileText, CheckCircle, Loader, CloudUpload } from 'lucide-react';
import { auth, db } from '../firebase';
import { onAuthStateChanged } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";

// --- PDF.JS CONFIGURATION ---
import * as pdfjsLib from 'pdfjs-dist';
import pdfWorker from 'pdfjs-dist/build/pdf.worker.mjs?url';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorker;

const Notes = () => {
  const CLOUD_NAME = import.meta.env.VITE_CLOUD_NAME;
  const UPLOAD_PRESET = import.meta.env.VITE_UPLOAD_PRESET;
  const BACKEND_API_URL = `${import.meta.env.VITE_URL}/api/notes`;
  const FETCH_TEACHERS_URL = `${import.meta.env.VITE_URL}/api/teachers/by-section`;

  const [userData, setUserData] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [loading, setLoading] = useState(false);
  const [teachersList, setTeachersList] = useState([]);
  const [fetchingTeachers, setFetchingTeachers] = useState(false);
  const [subTopicInput, setSubTopicInput] = useState('');
  const [file, setFile] = useState(null);
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    noteName: '',
    topicName: '',
    subTopicsCovered: [],
    targetTeacherName: '',
    subjectName: ''
  });

  const isCR = userData?.role === 'cr';

  // --- AUTH OBSERVER ---
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setAuthLoading(true);
      if (currentUser) {
        try {
          const teacherRef = doc(db, 'teachers', currentUser.uid);
          const teacherSnap = await getDoc(teacherRef);
          if (teacherSnap.exists()) {
            setUserData({ ...teacherSnap.data(), uid: currentUser.uid, role: 'teacher' });
          } else {
            const crRef = doc(db, 'cr', currentUser.uid);
            const crSnap = await getDoc(crRef);
            if (crSnap.exists()) {
              setUserData({ ...crSnap.data(), uid: currentUser.uid, role: 'cr' });
            } else {
              setUserData(null);
            }
          }
        } catch (error) {
          console.error("FIREBASE ERROR:", error);
        }
      } else {
        setUserData(null);
      }
      setAuthLoading(false);
    });
    return () => unsubscribe();
  }, []);

  // --- FETCH TEACHERS (FOR CRs) ---
  useEffect(() => {
    if (isCR && userData?.section) {
      const fetchTeachers = async () => {
        setFetchingTeachers(true);
        try {
          const response = await axios.get(`${FETCH_TEACHERS_URL}?section=${userData.section}`);
          setTeachersList(response.data);
        } catch (error) {
          console.error("Failed to load teachers", error);
        } finally {
          setFetchingTeachers(false);
        }
      };
      fetchTeachers();
    }
  }, [isCR, userData]);

  // --- HELPERS ---
  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleTeacherSelect = (e) => {
    const selectedIndex = e.target.value;
    if (selectedIndex === "") {
      setFormData({ ...formData, targetTeacherName: '', subjectName: '' });
      return;
    }
    const selectedTeacher = teachersList[selectedIndex];
    setFormData({
      ...formData,
      targetTeacherName: selectedTeacher.firstName,
      subjectName: selectedTeacher.subjectName
    });
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  };

  const extractTextFromPDF = async (pdfFile) => {
    try {
      const arrayBuffer = await pdfFile.arrayBuffer();
      const pdf = await pdfjsLib.getDocument(arrayBuffer).promise;
      let fullText = "";
      const maxPages = Math.min(pdf.numPages, 10); 

      for (let i = 1; i <= maxPages; i++) {
        const page = await pdf.getPage(i);
        const textContent = await page.getTextContent();
        const pageText = textContent.items.map((item) => item.str).join(" ");
        fullText += pageText + "\n";
      }
      return fullText;
    } catch (error) {
      console.error("PDF Extraction Failed:", error);
      return ""; 
    }
  };

  const handleAddSubTopic = (e) => {
    if (e.key === 'Enter' && subTopicInput.trim() !== '') {
      e.preventDefault();
      setFormData({
        ...formData,
        subTopicsCovered: [...formData.subTopicsCovered, subTopicInput.trim()]
      });
      setSubTopicInput('');
    }
  };

  const removeSubTopic = (index) => {
    const newTopics = formData.subTopicsCovered.filter((_, i) => i !== index);
    setFormData({ ...formData, subTopicsCovered: newTopics });
  };

  // --- SUBMIT LOGIC ---
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file) return alert("Please select a PDF file.");
    if (isCR && (!formData.targetTeacherName || !formData.subjectName)) {
      return alert("Please select a teacher from the list.");
    }

    setLoading(true);

    try {
      if (!auth.currentUser) throw new Error("User not authenticated");
      const token = await auth.currentUser.getIdToken();

      // Start Background Extraction
      const textExtractionPromise = extractTextFromPDF(file);

      // Start Cloudinary Upload
      const uploadData = new FormData();
      uploadData.append("file", file);
      uploadData.append("upload_preset", UPLOAD_PRESET);

      const cloudinaryRes = await axios.post(
        `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/auto/upload`,
        uploadData
      );

      // Wait for AI text content
      const textData = await textExtractionPromise;

      const payload = {
        noteName: formData.noteName,
        topicName: formData.topicName,
        subTopicsCovered: formData.subTopicsCovered,
        pdfUrl: cloudinaryRes.data.secure_url,
        textFile: textData, 
        teacherSection: userData.section,
        targetTeacherName: isCR ? formData.targetTeacherName : undefined,
        subjectName: isCR ? formData.subjectName : undefined
      };

      await axios.post(BACKEND_API_URL, payload, {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      alert('Note Published Successfully!');
      setFormData({ noteName: '', topicName: '', subTopicsCovered: [], targetTeacherName: '', subjectName: '' });
      setFile(null);

    } catch (error) {
      console.error('Error:', error);
      alert('Upload Failed. Please try again.');
    } finally {
      setLoading(false);
      navigate("/dashboard");
    }
  };

  // --- RENDER STATES ---
  if (authLoading) return <div className="min-h-screen bg-bg flex items-center justify-center"><Loader className="animate-spin h-10 w-10 text-primary" /></div>;

  if (!userData) return <div className="min-h-screen bg-bg flex items-center justify-center"><div className="text-center"><h2 className="text-2xl font-bold text-text mb-2">Access Denied</h2><p className="text-text/70">Please log in.</p></div></div>;

  return (
    <div className="min-h-screen bg-bg flex items-center justify-center p-4">
      <motion.div
        initial={{ scale: 0.95, y: 20, opacity: 0 }}
        animate={{ scale: 1, y: 0, opacity: 1 }}
        transition={{ type: "spring", stiffness: 200, damping: 20 }}
        className="w-full max-w-md bg-secondary p-8 rounded-3xl shadow-xl border border-accent"
      >
        <div className="p-6 md:p-8 pb-0 text-center relative">
          <div className="bg-primary/20 w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4 backdrop-blur-sm">
            <CloudUpload className=" text-primary h-8 w-8" />
          </div>
          <h2 className="text-xl md:text-2xl font-bold text-text mb-2">Upload Notes</h2>
          <p className="text-text/70 text-sm">
            {isCR ? `Posting for Section ${userData.section}` : `Welcome, ${userData.firstName}`}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="p-6 md:p-8 space-y-4 md:space-y-6">
          {isCR && (
            <div className="p-4 bg-primary/10 rounded-lg border border-primary/20 space-y-2">
              <label className="block text-sm font-medium text-text mb-1">Select Teacher & Subject</label>
              <div className="relative">
                <User className="absolute left-3 top-3 h-5 w-5 text-text/60" />
                <select onChange={handleTeacherSelect} className="w-full pl-10 pr-4 py-2 border border-accent rounded-lg focus:ring-2 focus:ring-primary outline-none bg-bg/10 text-text appearance-none" defaultValue="">
                  <option value="" disabled className="bg-secondary text-text">-- Select a Teacher --</option>
                  {fetchingTeachers ? <option disabled>Loading...</option> : teachersList.map((t, i) => <option key={i} value={i} className="bg-bg text-black">{t.firstName} {t.lastName} - {t.subjectName}</option>)}
                </select>
              </div>
              {formData.subjectName && <p className="text-xs text-text/80 font-medium mt-1">Posting for: <span className="font-bold">{formData.subjectName}</span></p>}
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-text mb-1">Note Title</label>
            <div className="relative">
              <FileText className="absolute left-3 top-3 h-5 w-5 text-text/60" />
              <input type="text" name="noteName" value={formData.noteName} onChange={handleInputChange} placeholder="e.g. Thermodynamics Ch-1" className="w-full pl-10 pr-4 py-2 bg-bg/10 border border-accent rounded-lg text-text placeholder:text-text/50 focus:ring-2 focus:ring-primary outline-none transition" required />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-text mb-1">Topic / Unit</label>
            <input type="text" name="topicName" value={formData.topicName} onChange={handleInputChange} placeholder="e.g. Heat Transfer" className="w-full px-4 py-2 bg-bg/10 border border-accent rounded-lg text-text placeholder:text-text/50 focus:ring-2 focus:ring-primary outline-none transition" required />
          </div>

          <div>
            <label className="block text-sm font-medium text-text mb-1">Sub-topics (Press Enter)</label>
            <div className="flex items-center space-x-2 mb-2">
              <input type="text" value={subTopicInput} onChange={(e) => setSubTopicInput(e.target.value)} onKeyDown={handleAddSubTopic} className="flex-1 px-4 py-2 bg-bg/10 border border-accent rounded-lg text-text placeholder:text-text/50 focus:ring-2 focus:ring-primary outline-none transition" />
              <button type="button" onClick={() => handleAddSubTopic({ key: 'Enter', preventDefault: () => { } })} className="p-2 bg-primary/20 rounded-lg hover:bg-primary/30 transition shrink-0"><Plus className="h-5 w-5 text-text" /></button>
            </div>
            <div className="flex flex-wrap gap-2">
              {formData.subTopicsCovered.map((topic, index) => (
                <span key={index} className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-primary/20 text-text">
                  {topic}
                  <button type="button" onClick={() => removeSubTopic(index)} className="ml-2 hover:text-text/70"><X className="h-3 w-3" /></button>
                </span>
              ))}
            </div>
          </div>

          <div className={`border-2 border-dashed rounded-lg p-4 md:p-6 text-center transition-colors ${file ? 'border-primary bg-primary/10' : 'border-accent hover:border-primary bg-bg/5'}`}>
            <input type="file" accept="application/pdf" onChange={handleFileChange} className="hidden" id="file-upload" />
            <label htmlFor="file-upload" className="cursor-pointer flex flex-col items-center justify-center">
              {file ? <><CheckCircle className="h-8 w-8 text-primary mb-2" /><span className="text-sm font-medium text-text break-all">{file.name}</span></> : <><Upload className="h-8 w-8 text-text/60 mb-2" /><span className="text-sm text-text/80">Click to upload PDF</span></>}
            </label>
          </div>

          <motion.button 
            whileHover={{ scale: 1.02 }} 
            whileTap={{ scale: 0.98 }} 
            disabled={loading} 
            className="w-full bg-primary text-text py-4 rounded-xl font-bold text-lg hover:bg-primary/90 shadow-lg shadow-primary/30 transition-all flex items-center justify-center gap-2 mt-6 disabled:opacity-70"
          >
            {loading ? <><Loader className="animate-spin h-5 w-5" /> Publishing...</> : "Publish Note"}
          </motion.button>
        </form>
      </motion.div>
    </div>
  );
};

export default Notes;