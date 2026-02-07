import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Home, LayoutDashboard, BookOpen, ClipboardList, FileText,
  Bell, LogOut, User, LogIn, UserPlus, Menu, PanelLeftClose
} from 'lucide-react';
import { auth, db } from '../firebase';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';

import { useTheme } from "../contexts/ThemeContext";
import { useModeAnimation, ThemeAnimationType } from "react-theme-switch-animation";
import "@theme-toggles/react/css/Classic.css";
import { Classic } from "@theme-toggles/react";

const Sidebar = ({ isOpen, setIsOpen }) => {
  const location = useLocation();
  const navigate = useNavigate();

  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);

  const { darkMode } = useTheme();

  const { ref, toggleSwitchTheme, isDarkMode } = useModeAnimation({
    animationType: ThemeAnimationType.BLUR_CIRCLE,
    duration: 1000,
    defaultMode: darkMode ? "dark" : "light",
  });

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        try {
          let docSnap = await getDoc(doc(db, "teachers", currentUser.uid));
          let role = "teacher";
          if (!docSnap.exists()) {
            docSnap = await getDoc(doc(db, "cr", currentUser.uid));
            role = "cr";
          }
          if (docSnap.exists()) {
            setProfile({ ...docSnap.data(), role });
          }
        } catch (err) { console.error(err); }
      } else {
        setProfile(null);
      }
    });
    return () => unsubscribe();
  }, []);

  const handleLogout = async () => {
    await signOut(auth);
    navigate('/login');
  };

  const guestLinks = [
    { name: 'Home', path: '/', icon: <Home size={20} /> },
    { name: 'Login', path: '/login', icon: <LogIn size={20} /> },
    { name: 'Sign Up', path: '/signup', icon: <UserPlus size={20} /> },
  ];

  const userLinks = [
    { name: 'Home', path: '/', icon: <Home size={20} /> },
    { name: 'Dashboard', path: '/dashboard', icon: <LayoutDashboard size={20} /> },
    { name: 'Notes', path: '/notes', icon: <BookOpen size={20} /> },
    { name: 'Assignments', path: '/assignment', icon: <ClipboardList size={20} /> },
    { name: 'Assessments', path: '/assessment', icon: <FileText size={20} /> },
    { name: 'Notices', path: '/notice', icon: <Bell size={20} /> },
  ];

  const linksToRender = user ? userLinks : guestLinks;

  const NavItem = ({ item }) => {
    const isActive = location.pathname === item.path;
    return (
      <Link
        to={item.path}
        onClick={() => window.innerWidth < 768 && setIsOpen(false)}
        className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group whitespace-nowrap
          ${isActive
            ? 'bg-primary text-text shadow-lg shadow-primary/30'
            : 'text-text/60 hover:bg-primary/10 hover:text-primary'
          }`}
      >
        <span className={`${isActive ? 'text-text' : 'text-text/60 group-hover:text-primary'}`}>
          {item.icon}
        </span>
        <span className="font-medium">{item.name}</span>
      </Link>
    );
  };

  return (
    <>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`fixed top-4 z-50 p-2 bg-bg hover:cursor-pointer rounded-lg shadow-md border border-accent text-text hover:bg-bg transition-all duration-300
          ${isOpen ? 'left-60 md:left-64' : 'left-4'} 
        `}
        aria-label="Toggle Sidebar"
      >
        {isOpen ? <PanelLeftClose size={20} /> : <Menu size={20} />}
      </button>

      <aside className={`
        h-full md:h-screen bg-bg fixed top-0 left-0 z-40 w-72 bg-secondary border-r border-accent flex flex-col 
        transition-transform duration-300 ease-in-out shadow-2xl md:shadow-none
        ${isOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>

        <div className="p-8 pb-4 pl-10 flex justify-between items-center">
          <div className="flex items-center gap-3 text-primary font-extrabold text-2xl tracking-tight">
             <img src="./logo.png" alt="Logo" className='w-10 h-10'/>
            Notes Worthy
          </div>
        </div>

        <nav className="flex-1 px-4 space-y-2 overflow-y-auto mt-4 custom-scrollbar">
          {linksToRender.map((link) => (
            <React.Fragment key={link.name}>

              {user && link.name === 'Notes' && (
                <p className="mt-8 px-4 text-xs font-bold text-text/40 uppercase tracking-wider mb-2">
                  Moderate
                </p>
              )}

              <NavItem item={link} />

            </React.Fragment>
          ))}

          <div className="flex-1 space-y-2 my-4">
            <p className="px-4 text-xs font-bold text-text/40 uppercase tracking-wider mb-2">Appearance</p>

            <div
              onClick={toggleSwitchTheme}
              className="px-4 flex items-center gap-3 py-3 rounded-xl transition-all duration-200 group whitespace-nowrap text-text/60 hover:bg-primary/10 hover:text-primary"
              role="button"
              tabIndex={0}
            >
                <div className="mt-2 text-2xl group-hover:text-primary transition-colors">
                  <Classic
                    duration={1000}
                    ref={ref}
                    toggled={isDarkMode}
                  />
                </div>
                <span className="text-sm font-medium group-hover:text-primary">
                  {isDarkMode ? 'Dark Mode' : 'Light Mode'}
                </span>
              </div>
          </div>
        </nav>

        <div className="p-4 border-t border-accent bg-bg">
          {user && profile && (
            <div className="flex items-center gap-3 p-3 rounded-xl bg-accent/50 border border-accent shadow-sm">
              <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold text-lg border-2 border-secondary shadow-sm">
                {profile.firstName ? profile.firstName[0] : <User size={20} />}
              </div>
              <div className="flex-1 overflow-hidden">
                <h4 className="text-sm font-bold text-text truncate">
                  {profile.firstName} {profile.lastName}
                </h4>
                <p className="text-xs text-text/60 truncate capitalize">
                  {profile.role === 'teacher' ? profile.subjectName : `Section: ${profile.section}`}
                </p>
              </div>
              <button
                onClick={handleLogout}
                className="p-2 text-text/40 hover:text-red-500 hover:bg-red-500/10 rounded-lg transition"
                title="Logout"
              >
                <LogOut size={18} />
              </button>
            </div>
          )}
        </div>
        <div className="p-3 pt-0 text-center text-xs text-text">
              © 2026 Notes Worthy
            </div>
      </aside>

      {isOpen && (
        <div
          onClick={() => setIsOpen(false)}
          className="fixed inset-0 bg-black/30 z-30 backdrop-blur-sm md:hidden"
        />
      )}
    </>
  );
};

export default Sidebar;