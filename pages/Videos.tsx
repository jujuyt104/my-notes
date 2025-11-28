
import React, { useState, useEffect } from 'react';
import { Play, Filter } from 'lucide-react';
import { CLASSES } from '../constants';
import { getVideos, getSubjects } from '../utils/storage';
import { ClassLevel, Subject, Video, SubjectDef } from '../types';

const Videos: React.FC = () => {
  const [selectedClass, setSelectedClass] = useState<ClassLevel | 'All'>('All');
  const [selectedSubject, setSelectedSubject] = useState<Subject | 'All'>('All');
  const [videos, setVideos] = useState<Video[]>([]);
  const [allSubjects, setAllSubjects] = useState<SubjectDef[]>([]);

  useEffect(() => {
    setVideos(getVideos());
    setAllSubjects(getSubjects());
  }, []);

  // Filter subjects based on the selected Class
  const availableSubjects = selectedClass === 'All' 
    ? Array.from(new Set(allSubjects.map(s => s.name))) // Unique names if All classes
    : allSubjects.filter(s => s.classLevel === selectedClass).map(s => s.name);
  
  // If filtered subjects don't contain the currently selected subject, reset to 'All'
  useEffect(() => {
    if (selectedSubject !== 'All' && !availableSubjects.includes(selectedSubject)) {
      setSelectedSubject('All');
    }
  }, [selectedClass, availableSubjects]);

  const filteredVideos = videos.filter(video => {
    return (selectedClass === 'All' || video.classLevel === selectedClass) &&
           (selectedSubject === 'All' || video.subject === selectedSubject);
  });

  const formatClass = (c: string) => {
    return (c === 'SSC' || c === 'HSC') ? c : `Class ${c}`;
  };

  return (
    <div className="pt-24 pb-20 min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
         {/* Header */}
         <div className="mb-10 text-center">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">Video Library</h1>
          <p className="text-gray-600 max-w-2xl mx-auto">
            Watch expert-curated video lectures. Learn complex topics with ease through our visual learning library.
          </p>
        </div>

         {/* Filters */}
         <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 mb-10">
          <div className="flex flex-col md:flex-row gap-6 items-center">
            <div className="flex items-center gap-2 text-gray-500 font-medium">
              <Filter size={20} /> Filters:
            </div>
            
            <div className="w-full md:w-auto">
              <label className="block text-sm font-medium text-gray-700 mb-1">Class</label>
              <select 
                value={selectedClass}
                onChange={(e) => setSelectedClass(e.target.value as ClassLevel | 'All')}
                className="w-full md:w-48 rounded-lg border-gray-300 border bg-white px-4 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition"
              >
                <option value="All">All Classes</option>
                {CLASSES.map(c => <option key={c} value={c}>{formatClass(c)}</option>)}
              </select>
            </div>

            <div className="w-full md:w-auto">
              <label className="block text-sm font-medium text-gray-700 mb-1">Subject</label>
              <select 
                value={selectedSubject}
                onChange={(e) => setSelectedSubject(e.target.value as Subject | 'All')}
                className="w-full md:w-48 rounded-lg border-gray-300 border bg-white px-4 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition"
              >
                <option value="All">All Subjects</option>
                {availableSubjects.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
          </div>
        </div>

        {/* Video Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredVideos.length > 0 ? (
            filteredVideos.map((video) => (
              <div key={video.id} className="bg-white rounded-xl overflow-hidden shadow-lg hover:shadow-xl transition-all duration-300 flex flex-col h-full">
                <div className="relative aspect-video bg-gray-900 group cursor-pointer">
                  {video.type === 'youtube' ? (
                     <iframe 
                       src={video.url} 
                       title={video.title}
                       className="w-full h-full"
                       allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                       allowFullScreen
                     ></iframe>
                  ) : (
                     // Placeholder for local video with thumbnail
                     <div className="relative w-full h-full">
                        <img src={video.thumbnail || "https://picsum.photos/400/225"} alt={video.title} className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition" />
                        <div className="absolute inset-0 flex items-center justify-center">
                           <div className="w-12 h-12 bg-white/30 backdrop-blur-sm rounded-full flex items-center justify-center text-white group-hover:scale-110 transition">
                              <Play size={24} fill="white" />
                           </div>
                        </div>
                     </div>
                  )}
                </div>
                <div className="p-5 flex flex-col flex-grow">
                  <div className="flex justify-between items-start mb-2">
                     <span className="text-xs font-bold text-blue-600 bg-blue-50 px-2 py-1 rounded uppercase tracking-wider">
                        {video.subject}
                     </span>
                     <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded">{formatClass(video.classLevel)}</span>
                  </div>
                  <h3 className="font-bold text-gray-900 text-lg mb-2 line-clamp-2">{video.title}</h3>
                  <button className="mt-auto w-full py-2 rounded-lg border border-blue-600 text-blue-600 font-medium hover:bg-blue-600 hover:text-white transition">
                     Watch Now
                  </button>
                </div>
              </div>
            ))
          ) : (
            <div className="col-span-full text-center py-20 text-gray-500">
               No videos found. Try changing the filters.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Videos;