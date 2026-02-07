import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { toast } from "react-toastify";
import { ClipboardCheck, Loader, Link as LinkIcon } from "lucide-react";
import axios from "axios";

import { auth, db } from "../firebase"; 
import { doc, getDoc } from "firebase/firestore";
import { onAuthStateChanged } from "firebase/auth";

export default function Assessment() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  
  // Auth Loading State
  const [checkingAuth, setCheckingAuth] = useState(true); 
  const [isTeacher, setIsTeacher] = useState(false);

  const [form, setForm] = useState({
    title: "",
    instruction: "",
    maxMarks: "",
    dueDate: "",
    submissionLink: "",
  });

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        try {
          const teacherDoc = await getDoc(doc(db, "teachers", user.uid));
          if (teacherDoc.exists()) {
            setIsTeacher(true);
          } else {
            toast.error("Access Denied: Teachers only.");
            navigate("/"); 
          }
        } catch (error) {
          console.error("Auth Error:", error);
          toast.error("Error verifying account permissions.");
        }
      } else {
        toast.error("Please login first");
        navigate("/login");
      }
      
      setCheckingAuth(false);
    });

    return () => unsubscribe();
  }, [navigate]);

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title || !form.maxMarks || !form.dueDate) {
      toast.error("Please fill required fields.");
      return;
    }

    setLoading(true);
    try {
      const token = await auth.currentUser.getIdToken();

      const BACKEND_URL = `${import.meta.env.VITE_URL}/api/work`;

      await axios.post(
        BACKEND_URL,
        {
          ...form,
          type: "Assessment", 
        },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      toast.success("Assessment Posted Successfully!");
      navigate("/dashboard"); 

    } catch (error) {
      console.error(error);
      toast.error(error.response?.data?.message || "Failed to create assessment");
    } finally {
      setLoading(false);
    }
  };

  // Show spinner while Firebase is "thinking"
  if (checkingAuth) {
    return (
      <div className="h-screen flex items-center justify-center bg-slate-50">
        <Loader className="animate-spin h-10 w-10 text-primary" />
      </div>
    );
  }

  // If check finished and not teacher, return nothing (useEffect handles redirect)
  if (!isTeacher) return null;

  return (
    <div className="min-h-screen bg-bg flex items-center justify-center p-4">
      <motion.div
        initial={{ scale: 0.95, y: 20, opacity: 0 }}
        animate={{ scale: 1, y: 0, opacity: 1 }}
        transition={{ type: "spring", stiffness: 200, damping: 20 }}
        className="w-full max-w-md bg-secondary p-8 rounded-3xl shadow-xl border border-accent"
      >
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-primary/20 text-primary rounded-2xl flex items-center justify-center mx-auto mb-4 backdrop-blur-sm">
            <ClipboardCheck size={32} />
          </div>
          <h1 className="text-2xl font-bold text-text">New Assessment</h1>
          <p className="text-text/70 text-sm mt-1">Schedule a test or exam.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-semibold text-text mb-1 ml-1">Title / Topic</label>
            <input
              name="title"
              placeholder="e.g. Unit Test 1"
              value={form.title}
              onChange={handleChange}
              className="w-full px-4 py-3 bg-bg/10 border border-accent rounded-xl text-text placeholder:text-text/50 focus:ring-2 focus:ring-primary outline-none transition"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-text mb-1 ml-1">Instruction</label>
            <input
              name="instruction"
              placeholder="e.g. Unit Test 1"
              value={form.instruction}
              onChange={handleChange}
              className="w-full px-4 py-3 bg-bg/10 border border-accent rounded-xl text-text placeholder:text-text/50 focus:ring-2 focus:ring-primary outline-none transition"
            />
          </div>

          <div className="grid grid-cols-1 gap-4">
            <div>
              <label className="block text-sm font-semibold text-text mb-1 ml-1">Max Marks</label>
              <input
                name="maxMarks"
                type="number"
                placeholder="100"
                value={form.maxMarks}
                onChange={handleChange}
                className="w-full px-4 py-3 bg-bg/10 border border-accent rounded-xl text-text placeholder:text-text/50 focus:ring-2 focus:ring-primary outline-none transition"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-text mb-1 ml-1">Due Date</label>
              <input
                name="dueDate"
                type="datetime-local"
                value={form.dueDate}
                onChange={handleChange}
                className="w-full px-4 py-3 bg-bg/10 border border-accent rounded-xl text-text placeholder:text-text/50 focus:ring-2 focus:ring-primary outline-none transition"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-text mb-1 ml-1">Submission Link</label>
            <div className="relative">
              <LinkIcon className="absolute left-3 top-3.5 h-5 w-5 text-text/60" />
              <input
                name="submissionLink"
                placeholder="Optional URL"
                value={form.submissionLink}
                onChange={handleChange}
                className="w-full pl-10 pr-4 py-3 bg-bg/10 border border-accent rounded-xl text-text placeholder:text-text/50 focus:ring-2 focus:ring-primary outline-none transition"
              />
            </div>
          </div>

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            disabled={loading}
            className="w-full bg-primary text-text py-4 rounded-xl font-bold text-lg hover:bg-primary/90 shadow-lg shadow-primary/30 transition-all flex items-center justify-center gap-2 mt-6"
          >
            {loading ? <Loader className="animate-spin" /> : "Post Assessment"}
          </motion.button>
        </form>
      </motion.div>
    </div>
  );
}