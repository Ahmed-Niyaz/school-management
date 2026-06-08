import { Link, Navigate } from 'react-router-dom';
import {
  GraduationCap, Sun, Moon, ArrowRight, Users, CalendarCheck,
  BarChart2, DollarSign, FileText, ShieldCheck, Briefcase,
} from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { useTheme } from '../../context/ThemeContext';
import { BRAND_NAME } from '../../config/brand';

const features = [
  { icon: Users,         title: 'Students & Academics', desc: 'Enrolment, classes, sections and subjects — organised for the whole school.' },
  { icon: CalendarCheck, title: 'Attendance',           desc: 'Mark daily attendance per section with instant summaries and percentages.' },
  { icon: BarChart2,     title: 'Exams & Report Cards', desc: 'Enter marks once — grades, totals and report cards are generated automatically.' },
  { icon: DollarSign,    title: 'Fees & Receipts',      desc: 'Track structures, record payments and hand parents a receipt on the spot.' },
  { icon: FileText,      title: 'PDF Documents',        desc: 'Download branded, print-ready report cards and fee receipts in one click.' },
  { icon: ShieldCheck,   title: 'Role-based Access',    desc: 'Separate, secure portals for administration, teachers and students.' },
];

export default function LandingPage() {
  const { user } = useAuth();
  const { theme, toggleTheme } = useTheme();

  if (user) return <Navigate to="/dashboard" replace />;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 text-gray-900 dark:text-gray-100">
      {/* Top nav */}
      <header className="sticky top-0 z-20 bg-gray-50/80 dark:bg-gray-950/80 backdrop-blur border-b border-gray-200 dark:border-gray-800">
        <div className="max-w-6xl mx-auto px-5 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 bg-gradient-to-br from-primary-500 to-primary-700 rounded-xl flex items-center justify-center shadow-sm shadow-primary-600/30">
              <GraduationCap className="w-5 h-5 text-white" />
            </div>
            <span className="text-lg font-bold tracking-tight">{BRAND_NAME}</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={toggleTheme}
              title={theme === 'dark' ? 'Light mode' : 'Dark mode'}
              className="p-2 rounded-lg text-gray-500 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-800 transition-colors"
            >
              {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>
            <Link to="/login" className="btn-primary">Login</Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="max-w-6xl mx-auto px-5 pt-20 pb-16 text-center">
        <span className="inline-flex items-center gap-2 text-xs font-semibold px-3 py-1 rounded-full bg-primary-50 text-primary-700 dark:bg-primary-600/15 dark:text-primary-300 mb-6">
          <Briefcase className="w-3.5 h-3.5" /> Built for schools
        </span>
        <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight max-w-3xl mx-auto leading-tight">
          Run your whole school from{' '}
          <span className="text-primary-600 dark:text-primary-400">one simple platform</span>
        </h1>
        <p className="mt-5 text-lg text-gray-500 dark:text-gray-400 max-w-2xl mx-auto">
          {BRAND_NAME} brings students, attendance, exams, report cards and fees together —
          so your staff spend less time on paperwork and more time teaching.
        </p>
        <div className="mt-8 flex items-center justify-center gap-3">
          <Link to="/login" className="btn-primary px-6 py-3 text-base">
            Get started <ArrowRight className="w-4 h-4" />
          </Link>
          <a href="#features" className="btn-secondary px-6 py-3 text-base">See features</a>
        </div>
        <p className="mt-4 text-xs text-gray-400 dark:text-gray-500">
          Demo logins — admin / admin123 · teacher1 / teacher123 · student1 / student123
        </p>
      </section>

      {/* Features */}
      <section id="features" className="max-w-6xl mx-auto px-5 pb-24 scroll-mt-20">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {features.map(({ icon: Icon, title, desc }) => (
            <div key={title} className="card p-6">
              <div className="w-11 h-11 rounded-xl bg-primary-50 text-primary-600 dark:bg-primary-600/15 dark:text-primary-300 flex items-center justify-center mb-4">
                <Icon className="w-5 h-5" />
              </div>
              <h3 className="font-semibold text-gray-900 dark:text-gray-100">{title}</h3>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1.5 leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>

        {/* CTA strip */}
        <div className="mt-12 card p-8 sm:p-10 text-center bg-gradient-to-br from-primary-600 to-primary-700 border-0">
          <h2 className="text-2xl font-bold text-white">Ready to see it in action?</h2>
          <p className="text-primary-100 mt-2 max-w-xl mx-auto">
            Sign in with a demo account and explore the admin, teacher and student portals.
          </p>
          <Link to="/login" className="inline-flex items-center gap-2 mt-6 px-6 py-3 rounded-xl bg-white text-primary-700 font-semibold hover:bg-primary-50 transition-colors">
            Launch the demo <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-200 dark:border-gray-800">
        <div className="max-w-6xl mx-auto px-5 py-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-sm text-gray-400 dark:text-gray-500">
          <span>© {BRAND_NAME} — School Management System</span>
          <Link to="/login" className="hover:text-primary-600 dark:hover:text-primary-400">Login</Link>
        </div>
      </footer>
    </div>
  );
}
