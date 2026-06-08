import { useState, useRef, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { useTheme } from '../../context/ThemeContext';
import { LogOut, KeyRound, ChevronDown, User, Sun, Moon, Menu } from 'lucide-react';
import { BRAND_NAME } from '../../config/brand';

const pageTitles = {
  '/dashboard':          'Dashboard',
  '/students':           'Students',
  '/students/enroll':    'Enroll Student',
  '/academic/years':     'Academic Years',
  '/academic/classes':   'Classes & Subjects',
  '/academic/sections':  'Sections',
  '/teachers':           'Teachers',
  '/attendance/mark':    'Mark Attendance',
  '/attendance/view':    'View Attendance',
  '/exams':              'Exams & Marks',
  '/fees/structures':    'Fee Structures',
  '/fees/payments':      'Fee Payments',
  '/my-attendance':      'My Attendance',
  '/my-results':         'My Results',
  '/my-fees':            'My Fees',
  '/my-profile':         'My Profile',
  '/change-password':    'Change Password',
};

export default function Navbar({ onMenuClick = () => {} }) {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate         = useNavigate();
  const location         = useLocation();
  const [open, setOpen]  = useState(false);
  const menuRef          = useRef(null);

  const title = pageTitles[location.pathname] ?? BRAND_NAME;

  // Close dropdown when clicking outside
  useEffect(() => {
    const handler = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="h-16 bg-white/80 dark:bg-gray-900/80 backdrop-blur border-b border-gray-200 dark:border-gray-800 flex items-center justify-between px-4 sm:px-6 z-10">
      <div className="flex items-center gap-2">
        <button
          onClick={onMenuClick}
          className="lg:hidden p-2 -ml-2 rounded-lg text-gray-500 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-800 transition-colors"
          aria-label="Open menu"
        >
          <Menu className="w-5 h-5" />
        </button>
        <h1 className="text-lg font-semibold text-gray-900 dark:text-gray-100">{title}</h1>
      </div>

      <div className="flex items-center gap-2">
        {/* Theme toggle */}
        <button
          onClick={toggleTheme}
          title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          className="p-2 rounded-lg text-gray-500 hover:text-gray-700 hover:bg-gray-100
            dark:text-gray-400 dark:hover:text-gray-200 dark:hover:bg-gray-800 transition-colors"
        >
          {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
        </button>

        {/* User menu */}
        <div className="relative" ref={menuRef}>
          <button
            onClick={() => setOpen((v) => !v)}
            className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm
              text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800 transition-colors"
          >
            <div className="w-7 h-7 rounded-full bg-primary-100 dark:bg-primary-600/20 flex items-center
              justify-center text-primary-700 dark:text-primary-300 font-bold text-xs">
              {user?.username?.[0]?.toUpperCase()}
            </div>
            <span className="font-medium text-gray-800 dark:text-gray-200 max-w-32 truncate">
              {user?.username}
            </span>
            <ChevronDown className={`w-3.5 h-3.5 text-gray-400 transition-transform ${
              open ? 'rotate-180' : ''
            }`} />
          </button>

          {open && (
            <div className="absolute right-0 top-full mt-1.5 w-48 bg-white dark:bg-gray-900 border
              border-gray-200 dark:border-gray-800 rounded-xl shadow-lg py-1 z-50 animate-fade-in">
              {/* Role badge */}
              <div className="px-3 py-2 border-b border-gray-100 dark:border-gray-800">
                <p className="text-xs text-gray-500 dark:text-gray-400">Signed in as</p>
                <p className="text-sm font-medium text-gray-800 dark:text-gray-100 truncate">{user?.username}</p>
                <span className={`inline-block mt-0.5 text-xs px-2 py-0.5 rounded-full
                  font-medium ${
                    user?.role === 'ADMIN'   ? 'bg-red-100 text-red-700 dark:bg-red-500/15 dark:text-red-300'   :
                    user?.role === 'TEACHER' ? 'bg-blue-100 text-blue-700 dark:bg-blue-500/15 dark:text-blue-300' :
                    'bg-green-100 text-green-700 dark:bg-green-500/15 dark:text-green-300'
                  }`}>
                  {user?.role}
                </span>
              </div>

              {/* My Profile — students only */}
              {user?.role === 'STUDENT' && (
                <button
                  onClick={() => { setOpen(false); navigate('/my-profile'); }}
                  className="w-full flex items-center gap-2.5 px-3 py-2.5 text-sm
                    text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
                >
                  <User className="w-4 h-4 text-gray-400" />
                  My Profile
                </button>
              )}

              {/* Change password */}
              <button
                onClick={() => { setOpen(false); navigate('/change-password'); }}
                className="w-full flex items-center gap-2.5 px-3 py-2.5 text-sm
                  text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
              >
                <KeyRound className="w-4 h-4 text-gray-400" />
                Change Password
              </button>

              <div className="border-t border-gray-100 dark:border-gray-800 mt-1 pt-1">
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center gap-2.5 px-3 py-2.5 text-sm
                    text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-500/10 transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                  Sign Out
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
