import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Bell, Type, FileText, Loader, AlertCircle, Users, UserCheck, ShieldAlert } from 'lucide-react';
import { auth, db } from '../firebase';
import { onAuthStateChanged } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';

const CreateNotice = () => {
  const BACKEND_API_URL = `${import.meta.env.VITE_URL}/api/notice/create`;

  const navigate = useNavigate();
  const [userData, setUserData] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
  title: '',
  description: '',
  sectionInput: 'section',
  urgency: 'normal',
});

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
              toast.error("Access Denied: Only Teachers or CRs can post notices.");
              navigate('/');
            }
          }
        } catch (error) {
          console.error("Auth Error:", error);
          toast.error("Authentication failed.");
        }
      } else {
        toast.error("Please login to post notices.");
        navigate('/login');
      }
      setAuthLoading(false);
    });

    return () => unsubscribe();
  }, [navigate]);

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.title || !formData.description) {
      return toast.error("Please fill in both Title and Description.");
    }

    setLoading(true);

    try {
      if (!auth.currentUser) throw new Error("User not authenticated");
      const token = await auth.currentUser.getIdToken();

      const payload = {
        title: formData.title,
        description: formData.description,
        sectionInput: formData.sectionInput,
        urgency: formData.urgency
      };

      await axios.post(BACKEND_API_URL, payload, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      toast.success('Notice Posted Successfully!');
      navigate('/');

    } catch (error) {
      console.error('Error:', error);
      toast.error(error.response?.data?.message || 'Failed to post notice.');
    } finally {
      setLoading(false);
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <Loader className="animate-spin h-10 w-10 text-primary" />
      </div>
    );
  }

  if (!userData) return null;

  return (
    <div className="min-h-screen bg-bg flex items-center justify-center p-4">
      <div className="max-w-xl w-full bg-secondary rounded-2xl shadow-xl overflow-hidden border border-accent">

        <div className="p-8 pb-0 text-center relative">
          <div className="bg-primary/20 w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4 backdrop-blur-sm">
            <Bell className=" text-primary h-8 w-8" />
          </div>
          <h2 className="text-xl font-bold text-text mb-2">Post New Notice</h2>
          <p className="text-text/70 text-sm">
            Broadcasting as {userData.role === 'teacher' ? 'Teacher' : 'Class Rep'}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="p-8 space-y-4">

          <div className="bg-primary/10 border border-primary/20 rounded-lg p-4 flex gap-3">
            <AlertCircle className="text-primary h-5 w-5 shrink-0" />
            <p className="text-sm text-text/90">
              This notice will be visible to <strong>everyone</strong> (All Sections & Teachers).
            </p>
          </div>

          <div>
            <label className="block text-sm font-bold text-text mb-2">Notice Title</label>
            <div className="relative">
              <Type className="absolute left-3 top-3 h-5 w-5 text-text/60" />
              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleInputChange}
                placeholder="e.g. Holiday Announcement"
                className="w-full pl-10 pr-4 py-3 bg-bg/10 border border-accent rounded-xl text-text placeholder:text-text/50 focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-bold text-text mb-2">Description / Message</label>
            <div className="relative">
              <FileText className="absolute left-3 top-3 h-5 w-5 text-text/60" />
              <textarea
                name="description"
                value={formData.description}
                onChange={handleInputChange}
                placeholder="Write the details of the notice here..."
                rows="6"
                className="w-full pl-10 pr-4 py-3 bg-bg/10 border border-accent rounded-xl text-text placeholder:text-text/50 focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition resize-none"
                required
              />
            </div>
          </div>

          {/* 1. Notice Scope Selector */}
          <div>
            <label className="block text-sm font-bold text-text mb-2">Who can see this?</label>
            <div className="grid grid-cols-2 gap-4">
              <label
                className={`cursor-pointer relative flex flex-col items-center justify-center gap-2 p-4 rounded-xl border transition-all duration-200
        ${formData.sectionInput === 'section'
                    ? 'border-primary bg-primary/10 text-primary shadow-sm shadow-primary/10'
                    : 'border-accent bg-bg/5 text-text/60 hover:bg-bg/10 hover:border-primary/50'
                  }`}
              >
                <input
                  type="radio"
                  name="sectionInput"
                  value="section"
                  onChange={handleInputChange}
                  checked={formData.sectionInput === 'section'}
                  className="hidden"
                />
                <UserCheck size={24} className="mb-1" />
                <span className="font-semibold text-sm">My Section</span>
              </label>

              <label
                className={`cursor-pointer relative flex flex-col items-center justify-center gap-2 p-4 rounded-xl border transition-all duration-200
        ${formData.sectionInput === 'all'
                    ? 'border-primary bg-primary/10 text-primary shadow-sm shadow-primary/10'
                    : 'border-accent bg-bg/5 text-text/60 hover:bg-bg/10 hover:border-primary/50'
                  }`}
              >
                <input
                  type="radio"
                  name="sectionInput"
                  value="all"
                  onChange={handleInputChange}
                  checked={formData.sectionInput === 'all'}
                  className="hidden"
                />
                <Users size={24} className="mb-1" />
                <span className="font-semibold text-sm">All Sections</span>
              </label>
            </div>
          </div>

          {/* 2. Urgency Selector */}
          <div>
            <label className="block text-sm font-bold text-text mb-2">Urgency?</label>
            <div className="grid grid-cols-2 gap-4">
              <label
                className={`cursor-pointer relative flex flex-col items-center justify-center gap-2 p-4 rounded-xl border transition-all duration-200
        ${formData.urgency === 'normal'
                    ? 'border-primary bg-primary/10 text-primary shadow-sm shadow-primary/10'
                    : 'border-accent bg-bg/5 text-text/60 hover:bg-bg/10 hover:border-primary/50'
                  }`}
              >
                <input
                  type="radio"
                  name="urgency"
                  value="normal"
                  onChange={handleInputChange}
                  checked={formData.urgency === 'normal'}
                  className="hidden"
                />
                <Bell size={24} className="mb-1" />
                <span className="font-semibold text-sm">Normal</span>
              </label>

              <label
                className={`cursor-pointer relative flex flex-col items-center justify-center gap-2 p-4 rounded-xl border transition-all duration-200
        ${formData.urgency === 'urgent'
                    ? 'border-red-500 bg-red-500/10 text-red-500 shadow-sm shadow-red-500/10'
                    : 'border-accent bg-bg/5 text-text/60 hover:bg-bg/10 hover:border-red-500/50'
                  }`}
              >
                <input
                  type="radio"
                  name="urgency"
                  value="urgent"
                  onChange={handleInputChange}
                  checked={formData.urgency === 'urgent'}
                  className="hidden"
                />
                <ShieldAlert size={24} className="mb-1" />
                <span className="font-semibold text-sm">Urgent</span>
              </label>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className={`w-full py-4 px-4 rounded-xl text-text font-bold text-lg shadow-lg shadow-primary/30 flex items-center justify-center space-x-2 transition-all
              ${loading ? 'bg-primary/50 cursor-not-allowed' : 'bg-primary hover:bg-primary/90 hover:-translate-y-1'}`}
          >
            {loading ? <Loader className="animate-spin" /> : <span>Publish Notice</span>}
          </button>

        </form>
      </div>
    </div>
  );
};

export default CreateNotice;