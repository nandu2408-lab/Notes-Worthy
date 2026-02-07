import { useState } from "react";
import { toast } from "react-toastify";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { auth } from "../firebase";
import { Loader } from "lucide-react";
import { useNavigate } from "react-router-dom";

export default function TeacherSignUp() {
  const navigate = useNavigate();
  
  const subjectsList = [
    { name: "Mathematics", code: "CC101" },
    { name: "C Programming", code: "SEC101" },
    { name: "Computer Architecture", code: "CC102" },
    { name: "English", code: "AEC101" },
    { name: "Indian Knowledge System", code: "MDE101" },
    { name: "Environmental Science", code: "VAC101" },
  ];

  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    dob: "",
    gender: "",
    phone: "",
    section: "",
    subjectName: "",
    subjectCode: "",
    email: "",
    password: "",
  });

  const [loading, setLoading] = useState(false);

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubjectChange = (e) => {
    const selected = subjectsList.find((s) => s.code === e.target.value);
    setForm({
      ...form,
      subjectCode: selected?.code || "",
      subjectName: selected?.name || "",
    });
  };

  const handleSignup = async () => {
    if (
      !form.firstName ||
      !form.email ||
      !form.password ||
      !form.subjectCode ||
      !form.section
    ) {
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
      const token = await userCred.user.getIdToken();

      const res = await fetch(
        `${import.meta.env.VITE_URL}/api/auth/signup`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(form),
        }
      );

      if (!res.ok) throw new Error("Signup failed");

      toast.success("Teacher account created successfully!");
      navigate("/dashboard");
    } catch (err) {
      toast.error(err.message || "Signup error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="text-text">
      <h2 className="text-2xl font-bold mb-2">Teacher Sign Up</h2>
      <p className="text-text/70 text-sm mb-8">
        Create your teacher profile to manage classes.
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
             <label className="absolute -top-2 left-3 bg-bg px-1 text-xs text-text/60">Date of Birth</label>
            <Input 
            type="date" 
            name="dob" 
            placeholder="MM/DD/YYYY"
            onChange={handleChange} 
            className="text-text/80"
            />
        </div>

        <Select name="gender" onChange={handleChange}>
          <option value="">Gender</option>
          <option value="Male">Male</option>
          <option value="Female">Female</option>
        </Select>

        <Select name="section" onChange={handleChange}>
          <option value="">Section</option>
          {["A", "B", "C", "T1", "T2", "T3", "T4"].map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </Select>

        <Select
          name="subjectCode"
          onChange={handleSubjectChange}
        >
          <option value="">Subject</option>
          {subjectsList.map((s) => (
            <option key={s.code} value={s.code}>
              {s.name}
            </option>
          ))}
        </Select>

        <Input 
            name="phone" 
            placeholder="Phone Number" 
            onChange={handleChange} 
            className="md:col-span-2"
        />
        
        <Input 
            type="email" 
            name="email" 
            placeholder="Email Address" 
            onChange={handleChange} 
            className="md:col-span-2"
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
        className="w-full mt-8 bg-primary/70 hover:bg-primary text-text py-4 rounded-xl font-bold text-lg hover:shadow-lg shadow-primary/30 transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {loading ? (
            <>
              <Loader className="animate-spin h-10 w-10 text-primary"  /> Creating Account...
            </>
          ) : (
            "Create Teacher Account"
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