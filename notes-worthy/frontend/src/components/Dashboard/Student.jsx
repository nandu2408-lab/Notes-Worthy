import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  Search, 
  User, 
  FileSpreadsheet, 
  Loader, 
  Mail, 
  Phone,
  Hash
} from 'lucide-react';
import { auth } from '../../firebase';
import { onAuthStateChanged } from 'firebase/auth'; // Import this

const Students = () => {
  const [students, setStudents] = useState([]);
  const [filteredStudents, setFilteredStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    // FIX: Wait for Firebase to initialize before fetching
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) {
        fetchStudents(user);
      } else {
        setLoading(false);
      }
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    const lowerTerm = searchTerm.toLowerCase();
    const filtered = students.filter(student => 
      student.username?.toLowerCase().includes(lowerTerm) ||
      student.RollNo?.toLowerCase().includes(lowerTerm) ||
      student.email?.toLowerCase().includes(lowerTerm)
    );
    setFilteredStudents(filtered);
  }, [searchTerm, students]);

  const fetchStudents = async (currentUser) => {
    try {
      setLoading(true);
      // Use the user object passed from onAuthStateChanged
      const token = await currentUser.getIdToken();
      
      const response = await axios.get(`${import.meta.env.VITE_URL}/api/student/all`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      setStudents(response.data);
      setFilteredStudents(response.data);
    } catch (error) {
      console.error("Error fetching students:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return (
    <div className="flex h-64 items-center justify-center">
      <Loader className="animate-spin text-primary h-8 w-8" />
    </div>
  );

  return (
    <div className="space-y-6 p-1">
      {/* Header & Search */}
      <div className="flex flex-col md:flex-row justify-between items-end md:items-center gap-4">
        <div>
          <p className="text-sm text-text/60">
             Total number of students: {filteredStudents.length}
          </p>
        </div>

        <div className="relative w-full md:w-64">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-text/50" />
          <input
            type="text"
            placeholder="Search name, roll no..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-secondary border border-accent rounded-xl text-sm focus:ring-2 focus:ring-primary outline-none text-text placeholder-text/40"
          />
        </div>
      </div>

      {/* Table Container */}
      <div className="bg-secondary/30 border border-accent/20 rounded-2xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-secondary border-b border-accent/20 text-xs uppercase tracking-wider text-text/60 font-bold">
                <th className="p-4">Student Profile</th>
                <th className="p-4">Academic Info</th>
                <th className="p-4">Contact</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-accent/10">
              {filteredStudents.length > 0 ? (
                filteredStudents.map((student) => (
                  <tr key={student.id} className="hover:bg-white/5 transition-colors">
                    
                    {/* Profile */}
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-10 rounded-full bg-primary/10 border border-primary/20 overflow-hidden flex-shrink-0">
                          {student.profileImgUrl ? (
                            <img 
                              src={student.profileImgUrl} 
                              alt={student.username} 
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <div className="h-full w-full flex items-center justify-center text-primary">
                              <User size={20} />
                            </div>
                          )}
                        </div>
                        <div>
                          <p className="font-bold text-text text-sm">{student.username}</p>
                        </div>
                      </div>
                    </td>

                    {/* Academic */}
                    <td className="p-4">
                      <div className="flex flex-col gap-1">
                        <span className="text-xs font-medium text-text/80 bg-secondary px-2 py-0.5 rounded border border-accent/20 w-fit">
                          Student ID: {student.studentId}
                        </span>
                        <span className="text-xs font-medium text-text/80 bg-secondary px-2 py-0.5 rounded border border-accent/20 w-fit">
                          Univ Roll: {student.univRoll}
                        </span>
                      </div>
                    </td>

                    {/* Contact */}
                    <td className="p-4">
                      <div className="flex flex-col gap-1">
                        <div className="flex items-center gap-2 text-xs text-text/70">
                          <Mail size={12} className="text-primary/70" />
                          <span className="max-w-37" title={student.email}>
                            {student.email}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 text-xs text-text/70">
                          <Phone size={12} className="text-green-500/70" />
                          <span>{student.phoneNumber}</span>
                        </div>
                      </div>
                    </td>

                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="4" className="p-8 text-center text-text/40">
                    <FileSpreadsheet className="h-10 w-10 mx-auto mb-2 opacity-50" />
                    <p>No students found.</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Students;