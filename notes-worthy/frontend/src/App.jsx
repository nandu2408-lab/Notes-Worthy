import './index.css';
import { useState } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

import Sidebar from './components/Sidebar';

import Dashboard from './pages/Dashboard';
import Notes from './pages/Notes';
import Assignment from './pages/Assignment'; 
import Assessment from './pages/Assessment'; 
import Notice from './pages/Notice';
import Login from './pages/Login'; 
import SignUp from './pages/SignUp'; 
import Landing from './pages/Landing';

const App = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(window.innerWidth > 768);

  return (
      <Router>
        <div className="flex min-h-screen bg-bg text-text relative transition-colors duration-300">
          
          <Sidebar isOpen={isSidebarOpen} setIsOpen={setIsSidebarOpen} />
          
          <main 
            className={`
              flex-1 p-8 bg-bg transition-all duration-300 ease-in-out
              ${isSidebarOpen ? 'md:ml-72' : 'ml-0'} 
            `}
          >
            <Routes>
              <Route path="/" element={<Landing />} />
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/notes" element={<Notes />} />
              <Route path="/assignment" element={<Assignment />} />
              <Route path="/assessment" element={<Assessment />} />
              <Route path="/notice" element={<Notice />} />
              <Route path="/login" element={<Login />} />
              <Route path="/signup" element={<SignUp />} />
            </Routes>
          </main>
        </div>

        <ToastContainer
          position="top-right"
          autoClose={3000}
          theme="light" 
        />
      </Router>
  );
};

export default App;