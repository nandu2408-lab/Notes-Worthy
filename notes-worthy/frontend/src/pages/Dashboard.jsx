import { useState, useEffect } from "react";
import { User, BookOpen, FileText, ClipboardCheck, Bell } from "lucide-react";
import { useNavigate } from 'react-router-dom';
import { auth, db } from '../firebase';
import { doc, getDoc } from "firebase/firestore";
import { onAuthStateChanged } from 'firebase/auth';
import { toast } from 'react-toastify';

import Student from "../components/Dashboard/Student.jsx";
import Notes from "../components/Dashboard/Notes.jsx";
import Assignment from "../components/Dashboard/Assignment.jsx";
import Assessment from "../components/Dashboard/Assessment.jsx";
import Notice from "../components/Dashboard/Notice.jsx";

const tabs = [
  { value: "student", label: "Student", icon: User, component: Student },
  { value: "notes", label: "Notes", icon: BookOpen, component: Notes },
  { value: "assignment", label: "Assignment", icon: FileText, component: Assignment },
  { value: "assessment", label: "Assessment", icon: ClipboardCheck, component: Assessment },
  { value: "notice", label: "Notice", icon: Bell, component: Notice },
];

const Dashboard = () => {
  const navigate = useNavigate();
    const [userData, setUserData] = useState(null);
  const [active, setActive] = useState("student");
    const [authLoading, setAuthLoading] = useState(true);

  const activeTab = tabs.find((tab) => tab.value === active);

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
                toast.error("Access Denied: Only Teachers or CRs can see dahboard.");
                navigate('/');
              }
            }
          } catch (error) {
            console.error("Auth Error:", error);
            toast.error("Authentication failed.");
          }
        } else {
          toast.error("Please login to see dashboard.");
          navigate('/login');
        }
        setAuthLoading(false);
      });
  
      return () => unsubscribe();
    }, [navigate]);
  
  const ActiveComponent = activeTab ? activeTab.component : () => null;

  return (
    <div className="w-full max-w-[100vw] px-4 md:px-0 pr-20 md:pr-0">
      
      <div className="
        flex items-center gap-2 p-1 pr-10 md:pr-0
        overflow-x-auto           
        snap-x snap-mandatory      
        no-scrollbar                
        bg-accent/30 rounded-xl
        
        md:overflow-visible        
        md:snap-none              
        md:grid md:grid-cols-5   
      ">
        {tabs.map(({ value, label, icon: Icon }) => (
          <button
            key={value}
            onClick={() => setActive(value)}
            className={`
              flex flex-row items-center justify-center gap-2 px-4 py-2
              rounded-lg text-sm font-medium transition-all
              whitespace-nowrap        

              min-w-35          
              shrink-0               
              snap-center            

              md:min-w-0                
              md:w-full                             
              ${
                active === value
                  ? "bg-primary text-white shadow-md"
                  : "text-text/70 hover:bg-primary/20"
              }
            `}
          >
            <Icon size={16} />
            {label}
          </button>
        ))}
      </div>

      <div className="mt-6 animate-fade-in">
         <ActiveComponent />
      </div>

    </div>
  );
};

export default Dashboard;