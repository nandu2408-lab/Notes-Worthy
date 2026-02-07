import { useState } from 'react';
import { Highlighter } from "@/components/ui/highlighter";
import { Link } from "react-router-dom";
import {
  WifiOff,
  Bot,
  BellRing,
  LayoutDashboard,
  ArrowRight,
  ChevronDown,
  Users,
  HelpCircle,
  Heart
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const features = [
  {
    icon: WifiOff,
    title: "Uninterrupted Offline Access",
    description: "Download PDF notes once and access them forever—no internet required. Your entire study material is stored locally on your device."
  },
  {
    icon: Bot,
    title: "Gemini-Powered AI Tutor",
    description: "Stuck on a complex topic? Ask our integrated Gemini AI directly within the app. Get instant explanations without breaking your flow."
  },
  {
    icon: BellRing,
    title: "Instant Campus Alerts",
    description: "Stay in the loop with real-time push notifications. Whether it’s an urgent notice or an exam update, you’ll never miss critical info."
  },
  {
    icon: LayoutDashboard,
    title: "Unified Academic Ecosystem",
    description: "A single, secure login gives you access to a complete academic suite. Manage assignments and results in one seamless dashboard."
  }
];

const faqData = [
  {
    question: "Is the offline mode truly offline?",
    answer: "Yes! Once you download your notes or assignments, they are stored locally on your device's encrypted storage. You can access, read, and search through them even in airplane mode."
  },
  {
    question: "Can I use the AI for math problems?",
    answer: "Absolutely. The integrated Gemini AI is optimized for STEM subjects. You can type in complex equations or ask conceptual questions, and it will break down the solution step-by-step."
  },
  {
    question: "How do I get my login credentials?",
    answer: "Your login credentials (User ID and Password) are provided by your institution's administration. If you haven't received them, please contact your class coordinator or the IT department."
  },
  {
    question: "Does the app work on both iOS and Android?",
    answer: "Yes, Notes Worthy is a cross-platform progressive web app (PWA) and native app, designed to provide a seamless experience on any mobile device or tablet."
  }
];

const peeps = [
  {
    title: "The Syllabus Enforcer",
    description: "Says 'It's in the notes' (and thanks to this app, it actually is). The final boss of internal assessments.",
  },
  {
    title: "The Messenger God",
    description: "Stuck in the crossfire between 'Ma'am, date extend kardo' and 'Tell them submission is tomorrow.'",
  },
  {
    title: "The Academic Victim",
    description: "Has no idea what subject is being taught, but downloaded the PDF notes just to feel productive.",
  }
]

const Landing = () => {
  const [openFaqIndex, setOpenFaqIndex] = useState(null);

  const toggleFaq = (index) => {
    setOpenFaqIndex(openFaqIndex === index ? null : index);
  };

  return (
    <div className='min-h-screen bg-bg text-text font-sans selection:bg-primary/20 overflow-x-hidden'>

      {/* --- HERO SECTION --- */}
      <section className='relative flex flex-col justify-center items-center gap-6 p-32 px-4 text-center'>
        <div className="absolute top-20 left-1/2 -translate-x-1/2 w-125 h-125 bg-primary/20 rounded-full blur-[120px] -z-10 opacity-50 pointer-events-none" />

        <div className="bg-secondary/50 p-3 rounded-2xl shadow-xl border border-accent/20 mb-4 animate-fade-in-up">
          <img src="./logo.png" alt="Notes Worthy Logo" className='w-16 h-16 object-contain rounded-xl' />
        </div>

        <h1 className='text-5xl md:text-7xl font-black tracking-tight leading-[1.1] max-w-4xl'>
          NOTES <span className="text-primary">WORTHY</span>
        </h1>

        <p className='text-xl md:text-2xl text-text/60 font-medium max-w-2xl'>
          Where class meets superpowers.
        </p>

        <div className="flex gap-4 mt-4">
          <Link to="signup" className="bg-primary md:bg-primary/70 hover:bg-primary text-bg px-8 py-3 rounded-full font-bold hover:shadow-lg hover:shadow-primary/30 hover:scale-105 transition-all flex items-center gap-2">
            Get Started <ArrowRight size={20} />
          </Link>
        </div>
      </section>

      {/* --- FEATURES SECTION --- */}
      <section className='py-24 px-4 max-w-6xl mx-auto'>
        <div className="text-center mb-16 space-y-4">
          <h2 className='text-3xl md:text-4xl font-bold'>Features</h2>

          <div className="inline-block">
            <Highlighter
              action="highlight"
              color="var(--primary)"
              animationDuration={1500}
              iterations={1}
              className="text-lg font-medium px-4 py-1 rounded-full bg-secondary/30 text-text/80"
            >
              You are gonna love it!
            </Highlighter>
          </div>
        </div>

        <div className='grid grid-cols-1 md:grid-cols-2 gap-6'>
          {features.map((feature, index) => (
            <div
              key={index}
              className='group bg-secondary/30 backdrop-blur-sm border border-accent/50 rounded-3xl p-8 transition-all hover:border-primary/50 hover:bg-secondary/50 hover:shadow-xl hover:-translate-y-1'
            >
              <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
                <feature.icon className="text-primary w-6 h-6" />
              </div>
              <h3 className='text-xl font-bold text-text mb-3'>{feature.title}</h3>
              <p className='text-text/60 leading-relaxed'>{feature.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* --- WHO IS THIS FOR --- */}
      <section className='py-24 px-4 bg-secondary/20'>
        <div className="max-w-4xl mx-auto text-center space-y-6">
          <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
            <Users className="text-primary w-8 h-8" />
          </div>
          <h2 className='text-3xl md:text-4xl font-bold'>Who Is This For?</h2>
          <Highlighter
            action="highlight"
            color="var(--primary)"
            animationDuration={1500}
            iterations={1}
            className="text-lg font-medium px-4 py-1 rounded-full bg-secondary/30 text-text/80"
          >
            "We know you 😅"
          </Highlighter>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-12 text-left">
            {peeps.map((peep, i) => (
              <div key={i} className="bg-bg border border-accent p-6 rounded-2xl shadow-sm hover:border-primary/50 transition-colors">
                <div className="h-2 w-12 bg-primary rounded-full mb-4"></div>
                <h4 className="font-bold text-lg">{peep.title}</h4>
                <p className="text-sm text-text/50 mt-2">{peep.description}.</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* --- FAQ SECTION (UPDATED) --- */}
      <section className='py-24 px-4 max-w-3xl mx-auto text-center'>
        <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
          <HelpCircle className="text-primary w-8 h-8" />
        </div>
        <h2 className='text-3xl font-bold mb-2'>FAQ(s)</h2>
        <div className="mb-12 inline-block">
          <Highlighter
            action="highlight"
            color="var(--primary)"
            animationDuration={1500}
            iterations={1}
            className="text-lg font-medium px-4 py-1 rounded-full bg-secondary/30 text-text/80"
          >
            "Got questions?"
          </Highlighter>
        </div>

        <div className="space-y-4 text-left">
          {faqData.map((faq, index) => {
            const isOpen = openFaqIndex === index;
            return (
              <div
                key={index}
                onClick={() => toggleFaq(index)}
                className={`p-4 border rounded-xl transition-all cursor-pointer overflow-hidden
                            ${isOpen
                    ? 'bg-secondary/40 border-primary/50 shadow-md'
                    : 'bg-transparent border-accent hover:border-primary/30'
                  }`}
              >
                <div className="flex justify-between items-center">
                  <h3 className={`font-semibold text-lg ${isOpen ? 'text-primary' : 'text-text'}`}>
                    {faq.question}
                  </h3>
                  <ChevronDown
                    size={20}
                    className={`text-text/50 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`}
                  />
                </div>

                <AnimatePresence>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.3, ease: "easeInOut" }}
                    >
                      <p className="mt-3 text-text/70 leading-relaxed text-sm md:text-base border-t border-accent/30 pt-3">
                        {faq.answer}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </section>

      {/* --- CTA --- */}
      <section className='pt-32 px-4'>
        <div className="max-w-4xl mx-auto bg-primary text-text rounded-[3rem] p-12 md:p-20 text-center relative overflow-hidden shadow-2xl">
          {/* Background Texture */}
          <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.2),transparent_50%)]"></div>

          <div className="relative z-10 flex flex-col items-center gap-6">
            <Heart className="w-12 h-12 text-text/80 animate-pulse" fill="currentColor" />
            <h2 className='text-4xl md:text-6xl font-black tracking-tight'>Liked It?</h2>
            <span className='text-xl md:text-2xl text-text/80 font-medium'>We know you liked it 💖</span>

            <div className="flex gap-4 mt-4">
              <Link to="signup" className="bg-text md:bg-text/70 hover:bg-text text-bg px-8 py-3 rounded-full font-bold hover:shadow-lg hover:shadow-text/30 hover:scale-105 transition-all flex items-center gap-2">
                Get Started <ArrowRight size={20} />
              </Link>
            </div>
          </div>
        </div>
      </section>

    </div>
  )
}

export default Landing;