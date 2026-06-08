import { NavLink } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { BRAND_NAME } from '../../config/brand';
import {
  LayoutDashboard, Users, BookOpen, Layers,
  CalendarCheck, BarChart2, DollarSign,
  GraduationCap, Calendar, ClipboardList, UserCircle, Briefcase
} from 'lucide-react';

const adminNav = [
  { label: 'Dashboard',        to: '/dashboard',          icon: LayoutDashboard },
  { label: 'Academic Years',   to: '/academic/years',     icon: Calendar },
  { label: 'Classes',          to: '/academic/classes',   icon: BookOpen },
  { label: 'Sections',         to: '/academic/sections',  icon: Layers },
  { label: 'Teachers',         to: '/teachers',           icon: Briefcase },
  { label: 'Students',         to: '/students',           icon: Users },
  { label: 'Attendance',       to: '/attendance/mark',    icon: CalendarCheck },
  { label: 'Exams & Marks',    to: '/exams',              icon: BarChart2 },
  { label: 'Fees',             to: '/fees/structures',    icon: DollarSign },
];

const teacherNav = [
  { label: 'Dashboard',     to: '/dashboard',       icon: LayoutDashboard },
  { label: 'Students',      to: '/students',        icon: Users },
  { label: 'Attendance',    to: '/attendance/mark', icon: CalendarCheck },
  { label: 'Exams & Marks', to: '/exams',           icon: BarChart2 },
];

const studentNav = [
  { label: 'Dashboard',     to: '/dashboard',     icon: LayoutDashboard },
  { label: 'My Profile',    to: '/my-profile',    icon: UserCircle },
  { label: 'My Attendance', to: '/my-attendance', icon: ClipboardList },
  { label: 'My Results',    to: '/my-results',    icon: GraduationCap },
  { label: 'My Fees',       to: '/my-fees',       icon: DollarSign },
];

export default function Sidebar({ open = false, onClose = () => {} }) {
  const { user } = useAuth();

  const navItems =
    user?.role === 'ADMIN'   ? adminNav   :
    user?.role === 'TEACHER' ? teacherNav :
    studentNav;

  return (
    <aside
      className={`fixed inset-y-0 left-0 z-40 w-64 bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-800 flex flex-col
        transform transition-transform duration-200 ease-in-out
        lg:static lg:z-auto lg:translate-x-0
        ${open ? 'translate-x-0' : '-translate-x-full'}`}
    >
      {/* Logo */}
      <div className="h-16 flex items-center px-6 border-b border-gray-200 dark:border-gray-800">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 bg-gradient-to-br from-primary-500 to-primary-700 rounded-xl flex items-center justify-center shadow-sm shadow-primary-600/30">
            <GraduationCap className="w-5 h-5 text-white" />
          </div>
          <span className="text-lg font-bold text-gray-900 dark:text-white tracking-tight">{BRAND_NAME}</span>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        {navItems.map(({ label, to, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/dashboard'}
            onClick={onClose}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-primary-50 text-primary-700 dark:bg-primary-600/15 dark:text-primary-300'
                  : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900 dark:text-gray-400 dark:hover:bg-gray-800 dark:hover:text-gray-100'
              }`
            }
          >
            <Icon className="w-5 h-5 flex-shrink-0" />
            {label}
          </NavLink>
        ))}
      </nav>

      {/* User info */}
      <div className="px-4 py-3 border-t border-gray-200 dark:border-gray-800">
        <p className="text-sm font-medium text-gray-900 dark:text-gray-100 truncate">{user?.username}</p>
        <span className={`inline-block mt-1 text-xs px-2 py-0.5 rounded-full font-semibold ${
          user?.role === 'ADMIN'   ? 'bg-red-100 text-red-700 dark:bg-red-500/15 dark:text-red-300'    :
          user?.role === 'TEACHER' ? 'bg-blue-100 text-blue-700 dark:bg-blue-500/15 dark:text-blue-300' :
          'bg-green-100 text-green-700 dark:bg-green-500/15 dark:text-green-300'
        }`}>
          {user?.role}
        </span>
      </div>
    </aside>
  );
}
