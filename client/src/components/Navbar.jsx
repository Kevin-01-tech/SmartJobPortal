import React, { useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { Briefcase, LogOut, User, PlusCircle } from 'lucide-react';

const Navbar = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="bg-slate-900 border-b border-slate-800 text-white sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2 text-xl font-bold text-indigo-400">
          <Briefcase className="w-6 h-6 text-indigo-500" />
          Smart Job Portal
        </Link>

        <div className="flex items-center gap-4">
          <Link to="/" className="hover:text-indigo-400 text-sm font-medium">
            Jobs
          </Link>

          {user ? (
            <>
              {user.role === 'recruiter' && (
                <Link
                  to="/post-job"
                  className="flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-700 px-3.5 py-1.5 rounded-lg text-sm font-medium transition"
                >
                  <PlusCircle className="w-4 h-4" />
                  Post Job
                </Link>
              )}
              {user.role === 'seeker' && (
  <Link
    to="/my-applications"
    className="hover:text-indigo-400 text-sm font-medium transition"
  >
    My Applications
  </Link>
)}
              <div className="flex items-center gap-2 text-sm text-slate-300 bg-slate-800 px-3 py-1.5 rounded-lg border border-slate-700">
                <User className="w-4 h-4 text-indigo-400" />
                <span>{user.name} ({user.role})</span>
              </div>
              <button
                onClick={handleLogout}
                className="flex items-center gap-1 text-slate-400 hover:text-red-400 text-sm font-medium transition"
              >
                <LogOut className="w-4 h-4" />
                Logout
              </button>
            </>
          ) : (
            <div className="flex items-center gap-3">
              <Link to="/login" className="hover:text-indigo-400 text-sm font-medium">
                Login
              </Link>
              <Link
                to="/register"
                className="bg-indigo-600 hover:bg-indigo-700 px-3.5 py-1.5 rounded-lg text-sm font-medium transition"
              >
                Sign Up
              </Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;