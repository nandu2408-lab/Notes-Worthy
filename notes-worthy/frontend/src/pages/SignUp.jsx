import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  GraduationCap,
  Presentation,
  CheckCircle,
  Users,
} from "lucide-react";
import { Link } from "react-router-dom";
import TeacherSignUp from "../components/TeacherSignUp";
import CRSignUp from "../components/CRSignUp";

export default function SelectRole() {
  const [showStudentDialog, setShowStudentDialog] = useState(false);
  const [showTeacherComponent, setShowTeacherComponent] = useState(false);
  const [showCRComponent, setShowCRComponent] = useState(false);

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
      className="min-h-screen w-full flex flex-col justify-center items-center relative p-4 sm:p-6 text-text overflow-hidden bg-bg"
    >
      {/* Responsive Background Blobs - Scaled with viewport */}
      <div className="absolute w-64 h-64 md:w-96 md:h-96 lg:w-125 lg:h-125 rounded-full bg-primary/5 -top-10 -left-10 md:-top-[10%] md:-left-[10%] -z-10 blur-3xl" />
      <div className="absolute w-64 h-64 md:w-96 md:h-96 lg:w-100 lg:h-100 rounded-full bg-secondary/10 -bottom-10 -right-10 md:-bottom-[10%] md:-right-[10%] -z-10 blur-3xl" />

      <div className="max-w-7xl w-full text-center z-10 flex flex-col items-center">
        <motion.h1
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="text-3xl sm:text-4xl md:text-5xl font-bold text-text mb-3 md:mb-4"
        >
          Join Notes Worthy
        </motion.h1>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.15 }}
          className="text-text/70 mb-8 md:mb-12 text-base sm:text-lg max-w-md mx-auto"
        >
          Choose your role to get started.
        </motion.p>

        <motion.div
          initial="hidden"
          animate="visible"
          variants={{
            hidden: {},
            visible: {
              transition: {
                staggerChildren: 0.1,
              },
            },
          }}
          // Grid Logic: Single column centered on mobile (max-w-sm), normal grid on larger screens
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6 w-full max-w-sm md:max-w-none"
        >
          <RoleCard
            icon={<GraduationCap size={32} className="md:w-9 md:h-9" />}
            title="I am a Student"
            description="Organize your academic life and stay on top of deadlines."
            points={[
              "Create notes & watch lectures",
              "Complete assignments",
              "Take teacher assessments",
            ]}
            onClick={() => setShowStudentDialog(true)}
            buttonText="Sign Up as Student"
          />

          <RoleCard
            icon={<Presentation size={32} className="md:w-9 md:h-9" />}
            title="I am a Teacher"
            description="Manage your classroom resources and track student progress."
            points={[
              "Assign homework & deadlines",
              "Create & grade assessments",
              "Upload lectures & resources",
            ]}
            primary
            onClick={() => setShowTeacherComponent(true)}
            buttonText="Sign Up as Teacher"
          />

          <RoleCard
            icon={<Users size={32} className="md:w-9 md:h-9" />}
            title="I am a CR"
            description="Bridge the gap between students and faculty for your section."
            points={[
              "Manage section notices",
              "Coordinate class schedules",
              "Liaison with faculty",
            ]}
            onClick={() => setShowCRComponent(true)}
            buttonText="Sign Up as CR"
          />
        </motion.div>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="mt-8 md:mt-12 text-sm text-text/60"
        >
          Already have an account?{" "}
          <Link to="/login" className="text-primary font-bold hover:underline">
            Log In
          </Link>
        </motion.p>
      </div>

      {/* Modals - Wrapped for consistent behavior */}
      <AnimatePresence>
        {showStudentDialog && (
          <Modal onClose={() => setShowStudentDialog(false)}>
            <div className="bg-bg rounded-2xl p-6 w-full max-w-md text-center border border-accent shadow-2xl">
              <h3 className="text-2xl font-bold mb-4 text-text">Student App</h3>
              <p className="text-text/70 text-sm mb-6 leading-relaxed">
                Please download our mobile app to access student features effectively.
              </p>
              <a
                href="https://drive.google.com/uc?export=download&id=1wzgxq9rWsHlBF_2WyI6Ckz8M2nwEdqXN"
                target="_blank"
                className="block w-full text-center bg-primary/80 hover:bg-primary hover:shadow-lg shadow-primary/30 text-text py-3 rounded-xl font-semibold transition-all transform active:scale-95"
              >
                Download App
              </a>
            </div>
          </Modal>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showTeacherComponent && (
          <Modal onClose={() => setShowTeacherComponent(false)}>
            {/* Removed mt-50, added width/margin handling */}
            <div className="bg-bg rounded-3xl w-full max-w-2xl border border-accent overflow-hidden shadow-2xl">
              <div className="p-4 sm:p-6 md:p-8">
                <TeacherSignUp />
              </div>
            </div>
          </Modal>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showCRComponent && (
          <Modal onClose={() => setShowCRComponent(false)}>
            <div className="bg-bg rounded-3xl w-full max-w-2xl border border-accent overflow-hidden shadow-2xl">
              <div className="p-4 sm:p-6 md:p-8">
                <CRSignUp />
              </div>
            </div>
          </Modal>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

function Modal({ children, onClose }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      // Key fix: overflow-y-auto ensures the content is scrollable if screen is small (landscape phone)
      className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-sm"
      onClick={onClose}
    >
      {/* Key fix: min-h-full allows flex center to work, but expands if content is taller than viewport */}
      <div className="flex min-h-full items-center justify-center p-4">
        <motion.div
          initial={{ scale: 0.95, y: 24 }}
          animate={{ scale: 1, y: 0 }}
          exit={{ scale: 0.95, y: 24 }}
          transition={{ type: "spring", stiffness: 240, damping: 22 }}
          onClick={(e) => e.stopPropagation()}
          className="w-full flex justify-center max-w-fit"
        >
          {children}
        </motion.div>
      </div>
    </motion.div>
  );
}

function RoleCard({
  icon,
  title,
  description,
  points,
  buttonText,
  onClick,
  primary = false,
}) {
  let btnStyle =
    "bg-bg border border-accent text-text/80 shadow-sm hover:bg-primary hover:text-text hover:border-primary";

  if (primary) {
    btnStyle =
      "bg-primary text-text shadow-lg hover:bg-primary/90 hover:shadow-primary/30";
  }

  return (
    <motion.div
      variants={{
        hidden: { opacity: 0, y: 24 },
        visible: { opacity: 1, y: 0 },
      }}
      whileHover={{ y: -8 }}
      transition={{ type: "spring", stiffness: 260, damping: 20 }}
      // Added h-full to ensure equal height cards in grid
      className={`group h-full bg-secondary border border-accent rounded-3xl p-6 sm:p-8 cursor-pointer flex flex-col items-center text-center hover:shadow-xl hover:shadow-primary/10 transition-all duration-300 hover:border-primary/50`}
    >
      <motion.div
        whileHover={{ scale: 1.1 }}
        transition={{ type: "spring", stiffness: 300 }}
        className={`w-16 h-16 sm:w-20 sm:h-20 rounded-2xl flex items-center justify-center mb-4 sm:mb-6 transition-colors bg-primary/20 text-primary group-hover:bg-primary group-hover:text-text shrink-0`}
      >
        {icon}
      </motion.div>

      <h2
        className={`text-xl sm:text-2xl font-bold text-text mb-2 transition-colors group-hover:text-primary`}
      >
        {title}
      </h2>

      {/* Replaced fixed h-10 with min-height and flex-friendly structure */}
      <p className="text-text/70 text-sm mb-6 min-h-12 flex items-center justify-center">
        {description}
      </p>

      {/* Grow ensures list pushes button to bottom evenly across cards */}
      <ul className="text-left space-y-3 mb-8 text-sm text-text/80 w-full max-w-xs mx-auto grow">
        {points.map((point, i) => (
          <li key={i} className="flex items-start gap-3">
            <CheckCircle size={18} className="text-primary mt-0.5 shrink-0" />
            <span className="leading-snug">{point}</span>
          </li>
        ))}
      </ul>

      <motion.button
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        onClick={onClick}
        className={`w-full mt-auto py-3 rounded-xl font-semibold transition-all ${btnStyle}`}
      >
        {buttonText}
      </motion.button>
    </motion.div>
  );
}