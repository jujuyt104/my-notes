
import React, { useState, useEffect } from 'react';
import { Download, Eye, FileText, Filter } from 'lucide-react';
import { CLASSES } from '../constants';
import { getNotes, getSubjects } from '../utils/storage';
import { ClassLevel, Subject, Note, SubjectDef } from '../types';

const Notes: React.FC = () => {
  const [selectedClass, setSelectedClass] = useState<ClassLevel | 'All'>('All');
  const [selectedSubject, setSelectedSubject] = useState<Subject | 'All'>('All');
  const [notes, setNotes] = useState<Note[]>([]);
  const [allSubjects, setAllSubjects] = useState<SubjectDef[]>([]);

  useEffect(() => {
    setNotes(getNotes());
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

  const filteredNotes = notes.filter(note => {
    return (selectedClass === 'All' || note.classLevel === selectedClass) &&
           (selectedSubject === 'All' || note.subject === selectedSubject);
  });

  const formatClass = (c: string) => {
    return (c === 'SSC' || c === 'HSC') ? c : `Class ${c}`;
  };

  return (
    <div className="pt-24 pb-20 min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-10 text-center">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">Study Notes & PDFs</h1>
          <p className="text-gray-600 max-w-2xl mx-auto">
            Browse our collection of high-quality study materials. Filter by class and subject to find exactly what you need.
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

        {/* Results */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredNotes.length > 0 ? (
            filteredNotes.map((note) => (
              <div key={note.id} className="bg-white rounded-xl p-6 shadow-sm hover:shadow-lg transition-all duration-300 border border-gray-100 group">
                <div className="flex justify-between items-start mb-4">
                  <div className="p-3 bg-blue-50 text-blue-600 rounded-lg group-hover:bg-blue-600 group-hover:text-white transition-colors">
                    <FileText size={24} />
                  </div>
                  <span className="text-xs font-semibold px-2 py-1 bg-gray-100 text-gray-600 rounded-md">
                    {formatClass(note.classLevel)}
                  </span>
                </div>
                
                <h3 className="text-lg font-bold text-gray-900 mb-1 line-clamp-1">{note.title}</h3>
                <p className="text-sm text-blue-600 font-medium mb-1">{note.subject}</p>
                <p className="text-sm text-gray-500 mb-6">Chapter: {note.chapter}</p>
                
                <div className="flex gap-3">
                  <a href={note.url || '#'} target="_blank" rel="noopener noreferrer" className="flex-1 flex items-center justify-center gap-2 py-2 px-4 rounded-lg bg-gray-50 text-gray-700 text-sm font-medium hover:bg-gray-100 transition">
                    <Eye size={16} /> View
                  </a>
                  <button className="flex-1 flex items-center justify-center gap-2 py-2 px-4 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 transition shadow-md hover:shadow-lg">
                    <Download size={16} /> Download
                  </button>
                </div>
              </div>
            ))
          ) : (
            <div className="col-span-full text-center py-20 text-gray-500">
              No notes found for the selected criteria.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Notes;