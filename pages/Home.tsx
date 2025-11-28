
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Book, Video, Award, Users, Shield, Clock } from 'lucide-react';
import { getSubjects } from '../utils/storage';
import { SubjectDef } from '../types';

const Home: React.FC = () => {
  const [subjects, setSubjects] = useState<string[]>([]);

  useEffect(() => {
    // Extract unique subject names for display on home page
    const allSubjectDefs: SubjectDef[] = getSubjects();
    const uniqueNames = Array.from(new Set(allSubjectDefs.map(s => s.name)));
    setSubjects(uniqueNames);
  }, []);

  return (
    <div className="overflow-hidden">
      {/* Hero Section */}
      <section className="relative pt-32 pb-20 lg:pt-40 lg:pb-28">
        <div className="absolute top-0 right-0 -z-10 opacity-30 overflow-hidden w-1/2 h-full">
           <div className="absolute -top-24 -right-24 w-96 h-96 rounded-full bg-purple-300 blur-3xl"></div>
           <div className="absolute top-1/2 right-12 w-72 h-72 rounded-full bg-blue-300 blur-3xl"></div>
        </div>
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="animate-fade-in-up">
            <span className="inline-block py-1 px-3 rounded-full bg-blue-50 text-blue-600 text-sm font-semibold mb-6 border border-blue-100">
              Welcome to JuZu's Academy
            </span>
            <h1 className="text-5xl md:text-7xl font-bold tracking-tight text-gray-900 mb-6">
              Unlock Your <br />
              <span className="gradient-text">True Potential</span>
            </h1>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto mb-10">
              Access premium notes, high-quality video lectures, and practice interactive MCQ exams tailored for classes 6 to 12.
            </p>
            <div className="flex flex-col sm:flex-row justify-center gap-4">
              <Link to="/videos" className="px-8 py-4 rounded-full bg-gradient-to-r from-blue-600 to-purple-600 text-white font-medium hover:shadow-lg hover:scale-105 transition transform flex items-center justify-center gap-2">
                Start Learning <ArrowRight size={20} />
              </Link>
              <Link to="/notes" className="px-8 py-4 rounded-full bg-white text-gray-700 font-medium border border-gray-200 hover:bg-gray-50 hover:border-gray-300 transition flex items-center justify-center gap-2">
                Explore Notes
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Subject Cards */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Master Your Subjects</h2>
            <p className="text-gray-500">Comprehensive resources for every core subject.</p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6">
            {subjects.map((subject, idx) => (
              <div key={subject} className={`p-6 rounded-2xl bg-gray-50 hover:bg-white hover:shadow-xl transition-all duration-300 border border-gray-100 group cursor-pointer animate-fade-in-up`} style={{ animationDelay: `${idx * 100}ms` }}>
                <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 mb-4 group-hover:bg-blue-600 group-hover:text-white transition-colors">
                  <Book size={24} />
                </div>
                <h3 className="font-semibold text-gray-800">{subject}</h3>
                <p className="text-xs text-gray-500 mt-2">View Resources</p>
              </div>
            ))}
            {subjects.length === 0 && <div className="col-span-full text-center text-gray-400">No subjects added yet.</div>}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
            <div className="bg-white p-8 rounded-2xl shadow-sm hover:shadow-md transition">
              <div className="w-14 h-14 bg-purple-100 rounded-xl flex items-center justify-center text-purple-600 mb-6">
                <Video size={30} />
              </div>
              <h3 className="text-xl font-bold mb-3">HD Video Library</h3>
              <p className="text-gray-500 leading-relaxed">
                Watch crystal clear recorded lectures covering every chapter in detail. Learn at your own pace with pause and rewind.
              </p>
            </div>
            <div className="bg-white p-8 rounded-2xl shadow-sm hover:shadow-md transition">
              <div className="w-14 h-14 bg-blue-100 rounded-xl flex items-center justify-center text-blue-600 mb-6">
                <Award size={30} />
              </div>
              <h3 className="text-xl font-bold mb-3">Premium Notes</h3>
              <p className="text-gray-500 leading-relaxed">
                Download concise and well-structured PDF notes for quick revision before exams. Curated by experts.
              </p>
            </div>
            <div className="bg-white p-8 rounded-2xl shadow-sm hover:shadow-md transition">
              <div className="w-14 h-14 bg-green-100 rounded-xl flex items-center justify-center text-green-600 mb-6">
                <Shield size={30} />
              </div>
              <h3 className="text-xl font-bold mb-3">Test Your Knowledge</h3>
              <p className="text-gray-500 leading-relaxed">
                Take chapter-wise MCQ tests to evaluate your understanding and get instant results with explanations.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
