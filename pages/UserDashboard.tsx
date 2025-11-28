import React from 'react';
import { Link } from 'react-router-dom';
import { FileText, Video, BookOpen, User as UserIcon } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const UserDashboard: React.FC = () => {
  const { user } = useAuth();

  return (
    <div className="pt-28 pb-20 min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-10 flex items-center gap-4 animate-fade-in-up">
           <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white text-2xl font-bold shadow-lg">
              {user?.name.charAt(0).toUpperCase()}
           </div>
           <div>
              <h1 className="text-3xl font-bold text-gray-900">Hello, {user?.name}!</h1>
              <p className="text-gray-600">Welcome to your learning dashboard.</p>
           </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
           <Link to="/notes" className="bg-white p-8 rounded-2xl shadow-sm hover:shadow-md transition border border-gray-100 flex flex-col items-center text-center group">
              <div className="w-16 h-16 bg-blue-100 rounded-2xl flex items-center justify-center text-blue-600 mb-4 group-hover:scale-110 transition">
                 <FileText size={32} />
              </div>
              <h2 className="text-xl font-bold text-gray-800 mb-2">My Notes</h2>
              <p className="text-gray-500 text-sm">Access your saved notes and PDFs.</p>
           </Link>

           <Link to="/videos" className="bg-white p-8 rounded-2xl shadow-sm hover:shadow-md transition border border-gray-100 flex flex-col items-center text-center group">
              <div className="w-16 h-16 bg-purple-100 rounded-2xl flex items-center justify-center text-purple-600 mb-4 group-hover:scale-110 transition">
                 <Video size={32} />
              </div>
              <h2 className="text-xl font-bold text-gray-800 mb-2">My Videos</h2>
              <p className="text-gray-500 text-sm">Resume watching your lectures.</p>
           </Link>

           <Link to="/mcq" className="bg-white p-8 rounded-2xl shadow-sm hover:shadow-md transition border border-gray-100 flex flex-col items-center text-center group">
              <div className="w-16 h-16 bg-green-100 rounded-2xl flex items-center justify-center text-green-600 mb-4 group-hover:scale-110 transition">
                 <BookOpen size={32} />
              </div>
              <h2 className="text-xl font-bold text-gray-800 mb-2">Take Exams</h2>
              <p className="text-gray-500 text-sm">Test your skills with MCQ quizzes.</p>
           </Link>
        </div>
      </div>
    </div>
  );
};

export default UserDashboard;
