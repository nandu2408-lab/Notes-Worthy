import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { toast } from "react-toastify";
import { Loader, Loader2, Users } from "lucide-react";

import { signInWithEmailAndPassword, sendPasswordResetEmail } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { auth, db } from "../firebase"; 

export default function CRLogin() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    email: "",
    password: "",
  });

  const [loading, setLoading] = useState(false);

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleForgotPassword = async () => {
    if (!form.email) {
      return toast.warning("Please enter your Email Address in the box above first.");
    }

    try {
      await sendPasswordResetEmail(auth, form.email);
      toast.success(`Password reset link sent to ${form.email}`);
    } catch (error) {
      console.error(error);
      let msg = "Failed to send reset email.";
      if (error.code === "auth/user-not-found") msg = "No account found with this email.";
      if (error.code === "auth/invalid-email") msg = "Invalid email format.";
      toast.error(msg);
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();

    if (!form.email || !form.password) {
      toast.error("Please enter both email and password.");
      return;
    }

    try {
      setLoading(true);

      const userCredential = await signInWithEmailAndPassword(auth, form.email, form.password);
      const user = userCredential.user;

      const studentDocRef = doc(db, "cr", user.uid);
      const studentSnap = await getDoc(studentDocRef);

      if (!studentSnap.exists()) {
        await auth.signOut();
        throw new Error("Access Denied: Student profile not found.");
      }

      const studentData = studentSnap.data();

      if (studentData.isCR !== true) {
        await auth.signOut();
        throw new Error("Access Denied: This portal is for Class Representatives only.");
      }

      toast.success(`Welcome back, ${studentData.firstName}!`);
      
      navigate("/dashboard"); 

    } catch (err) {
      console.error("Login Error:", err);
      
      let msg = "Failed to login.";
      if (err.code === 'auth/user-not-found' || err.code === 'auth/invalid-credential') {
        msg = "Invalid email or password.";
      } else if (err.code === 'auth/wrong-password') {
        msg = "Incorrect password.";
      } else if (err.message) {
        msg = err.message;
      }

      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
      <motion.div
        initial={{ scale: 0.95, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        transition={{ delay: 0.1, type: "spring", stiffness: 200, damping: 20 }}
        className="w-full max-w-md bg-bg p-8 md:p-10 rounded-3xl shadow-xl border border-accent relative z-10"
      >
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-primary/30 text-primary rounded-2xl flex items-center justify-center mx-auto mb-6">
            <Users size={32} />
          </div>
          <h1 className="text-2xl font-bold text-text">CR Portal</h1>
          <p className="text-text/70 text-sm mt-2">Login to manage your section.</p>
        </div>

        <form onSubmit={handleLogin} className="space-y-5">
          <div>
            <label className="block text-sm font-semibold text-text mb-2 ml-1">
              Email Address
            </label>
            <input
              name="email"
              type="email"
              placeholder="cr@college.edu"
              value={form.email}
              onChange={handleChange}
              className="w-full px-5 py-3.5 rounded-xl border border-text bg-bg focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all placeholder:text-text/30"
            />
          </div>

          <div>
            <div className="flex justify-between items-center mb-2 ml-1">
              <label className="block text-sm font-semibold text-text/70">
                Password
              </label>
              <Link onClick={handleForgotPassword} className="text-xs text-primary font-bold hover:underline">
                Forgot Password?
              </Link>
            </div>
            <input
              name="password"
              type="password"
              placeholder="••••••••"
              value={form.password}
              onChange={handleChange}
              className="w-full px-5 py-3.5 rounded-xl border border-text bg-bg focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all placeholder:text-text/30"
            />
          </div>

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            disabled={loading}
            className="w-full bg-primary/70 text-text py-4 rounded-xl font-bold text-lg hover:bg-primary shadow-lg hover:shadow-primary/30 transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed mt-4"
          >
            {loading ? (
              <>
                <Loader className="animate-spin" /> Verifying...
              </>
            ) : (
              "Login as CR"
            )}
          </motion.button>
        </form>
      </motion.div>
  );
}