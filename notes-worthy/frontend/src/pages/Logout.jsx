import { useEffect } from "react";
import { getAuth, signOut } from "firebase/auth";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

const Logout = () => {
  const auth = getAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const doLogout = async () => {
      try {
        await signOut(auth);
        toast.success("Logged out successfully!");
        navigate("/");
      } catch (err) {
        console.error("Logout failed:", err);
      }
    };
    doLogout();
  }, [auth, navigate]);
};

export default Logout;
