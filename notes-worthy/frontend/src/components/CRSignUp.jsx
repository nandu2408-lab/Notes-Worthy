import { useState } from "react";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { doc, setDoc } from "firebase/firestore"; 
import { auth, db } from "../firebase"; 
import { Loader2 } from "lucide-react";

export default function CRSignUp() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    dob: "",
    gender: "",
    phone: "",
    section: "",
    email: "",
    password: "",
  });

  const [loading, setLoading] = useState(false);

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSignup = async () => {
    if (!form.firstName || !form.email || !form.password || !form.section) {
      toast.error("Please fill required fields.");
      return;
    }

    try {
      setLoading(true);

      const userCred = await createUserWithEmailAndPassword(
        auth,
        form.email,
        form.password
      );
      const user = userCred.user;

      const { password, ...profileData } = form;

      // Create document in 'cr' collection
      await setDoc(doc(db, "cr", user.uid), {
        ...profileData,
        isCR: true, 
        role: "cr",
        createdAt: new Date().toISOString()
      });

      toast.success("CR Account created successfully!");
      navigate("/dashboard"); 

    } catch (err) {
      console.error(err);
      let msg = "Signup failed";
      if (err.code === 'auth/email-already-in-use') msg = "Email already in use";
      if (err.code === 'auth/weak-password') msg = "Password is too weak";
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="text-text">
      <h2 className="text-2xl font-bold mb-2">CR Sign Up</h2>
      <p className="text-text/70 text-sm mb-8">
        Register to manage your section's activities.
      </p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <Input 
          name="firstName" 
          placeholder="First Name" 
          onChange={handleChange} 
        />
        <Input 
          name="lastName" 
          placeholder="Last Name" 
          onChange={handleChange} 
        />
        
        <div className="relative">
             <label className="absolute bg-bg -top-2 left-3 bg-secondary px-1 text-xs text-text/60">Date of Birth</label>
            <Input 
              type="date" 
              name="dob" 
              onChange={handleChange} 
              className="text-text/80" 
            />
        </div>

        <Select name="gender" onChange={handleChange}>
          <option value="">Gender</option>
          <option>Male</option>
          <option>Female</option>
        </Select>

        <Select name="section" onChange={handleChange} className="md:col-span-2">
          <option value="">Select Section to Manage</option>
          {["A", "B", "C", "T1", "T2", "T3", "T4"].map((s) => (
            <option key={s}>{s}</option>
          ))}
        </Select>

        <Input 
          name="phone" 
          placeholder="Phone Number" 
          onChange={handleChange} 
        />
        
        <Input 
          type="email" 
          name="email" 
          placeholder="Email Address" 
          onChange={handleChange} 
        />
        
        <Input 
          type="password" 
          name="password" 
          placeholder="Password" 
          onChange={handleChange} 
          className="md:col-span-2"
        />
      </div>

      <button
        onClick={handleSignup}
        disabled={loading}
        className="w-full mt-8 bg-primary/70 hover:bg-primary text-text hover:shadow-primary/30 py-4 rounded-xl font-bold text-lg shadow-lg transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {loading ? (
          <>
            <Loader2 className="animate-spin" size={20} /> Creating Profile...
          </>
        ) : (
          "Register as CR"
        )}
      </button>
    </div>
  );
}

/* ---------- Styled Inputs ---------- */

const base =
  "w-full px-5 py-3.5 rounded-xl border border-text bg-bg text-text focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all placeholder:text-text/30 appearance-none";

function Input({ className = "", ...props }) {
  return <input {...props} className={`${base} ${className}`} />;
}

function Select({ children, className = "", ...props }) {
  return (
    <div className={`relative ${className}`}>
      <select {...props} className={`${base} cursor-pointer`}>
        {children}
      </select>
      <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-text/50">
        <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/></svg>
      </div>
    </div>
  );
}