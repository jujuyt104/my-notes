
import React, { useState, useEffect } from 'react';
import { 
  Users, FileText, Video, BookOpen, Plus, Trash2, Edit2, Save, X, 
  LayoutDashboard, LogOut, Tags, ArrowLeft
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { 
  getUsers, saveUser, deleteUser,
  getSubjects, saveSubject, deleteSubject,
  getNotes, saveNote, deleteNote,
  getVideos, saveVideo, deleteVideo,
  getQuizzes, saveQuiz, deleteQuiz
} from '../../utils/storage';
import { User, Note, Video as VideoType, QuizChapter, ClassLevel, Subject, Question, SubjectDef } from '../../types';
import { CLASSES } from '../../constants';

// Simple UUID generator for browser
const generateId = () => Math.random().toString(36).substr(2, 9);
const generateNumId = () => Math.floor(Math.random() * 1000000);

type Tab = 'users' | 'subjects' | 'notes' | 'videos' | 'mcq';

const AdminDashboard: React.FC = () => {
  const { logout } = useAuth();
  const [activeTab, setActiveTab] = useState<Tab>('users');
  
  // Data State
  const [users, setUsers] = useState<User[]>([]);
  const [subjects, setSubjects] = useState<SubjectDef[]>([]);
  const [notes, setNotes] = useState<Note[]>([]);
  const [videos, setVideos] = useState<VideoType[]>([]);
  const [quizzes, setQuizzes] = useState<QuizChapter[]>([]);

  // Form States
  const [showModal, setShowModal] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  
  const [newUser, setNewUser] = useState<Partial<User>>({ role: 'user' });
  const [newSubject, setNewSubject] = useState<Partial<SubjectDef>>({});
  const [originalSubjectName, setOriginalSubjectName] = useState<string>(''); // For updating
  const [newNote, setNewNote] = useState<Partial<Note>>({});
  const [noteInputType, setNoteInputType] = useState<'url' | 'file'>('url'); // State for Note input type
  
  const [newVideo, setNewVideo] = useState<Partial<VideoType>>({ type: 'youtube' });
  const [newQuiz, setNewQuiz] = useState<Partial<QuizChapter>>({ questions: [] });
  
  // Quiz Question Editor State
  const [currentQuestion, setCurrentQuestion] = useState<Partial<Question>>({ options: ['', '', '', ''], correctAnswer: 0 });
  const [showQuestionForm, setShowQuestionForm] = useState(false);

  // Load Data
  const loadData = () => {
    setUsers(getUsers());
    setSubjects(getSubjects());
    setNotes(getNotes());
    setVideos(getVideos());
    setQuizzes(getQuizzes());
  };

  useEffect(() => {
    loadData();
  }, [activeTab]);

  const openAddModal = () => {
    setIsEditing(false);
    // Reset all forms
    setNewUser({ role: 'user', username: '', password: '', name: '' });
    setNewSubject({ name: '', classLevel: 'SSC' }); // Default class
    setOriginalSubjectName('');
    
    setNewNote({ title: '', subject: '', classLevel: '', chapter: '', url: '' });
    setNoteInputType('url'); // Reset note input type
    
    setNewVideo({ title: '', subject: '', classLevel: '', type: 'youtube', url: '' });
    setNewQuiz({ chapterName: '', subject: '', classLevel: '', questions: [] });
    // Reset Quiz editor internal state
    setShowQuestionForm(false);
    setCurrentQuestion({ options: ['', '', '', ''], correctAnswer: 0 });
    
    setShowModal(true);
  };

  // --- HANDLERS ---
  
  // User
  const handleEditUser = (user: User) => {
    setIsEditing(true);
    setNewUser(user);
    setShowModal(true);
  };
  const handleSaveUser = () => {
    if(newUser.username && newUser.password && newUser.name) {
      const updatedList = saveUser({ ...newUser, id: newUser.id || generateId() } as User);
      setUsers(updatedList);
      setShowModal(false);
    } else {
      alert("Please fill in all user fields");
    }
  };
  const handleDeleteUser = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if(window.confirm('Are you sure you want to delete this user?')) {
      const updatedList = deleteUser(id);
      setUsers(updatedList);
    }
  };

  // Subject (Updated for Class Level)
  const handleEditSubject = (subject: SubjectDef) => {
    setIsEditing(true);
    setNewSubject(subject);
    setOriginalSubjectName(subject.name);
    setShowModal(true);
  };
  const handleSaveSubject = () => {
    if(newSubject.name && newSubject.classLevel) {
      try {
        const updatedList = saveSubject(
          { ...newSubject, id: newSubject.id || generateId() } as SubjectDef, 
          isEditing ? originalSubjectName : undefined
        );
        setSubjects(updatedList);
        setShowModal(false);
      } catch (err: any) {
        alert(err.message);
      }
    } else {
      alert("Please fill in Subject Name and Class");
    }
  };
  const handleDeleteSubject = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if(window.confirm(`Delete this subject? This will remove it from the filter list.`)) {
      const updatedList = deleteSubject(id);
      setSubjects(updatedList);
    }
  };

  // Note
  const handleEditNote = (note: Note) => {
    setIsEditing(true);
    setNewNote(note);
    // Determine input type based on URL format
    if (note.url?.startsWith('data:')) {
      setNoteInputType('file');
    } else {
      setNoteInputType('url');
    }
    setShowModal(true);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Basic check: limit to 2MB to avoid localStorage quota exceed
      if (file.size > 2 * 1024 * 1024) {
        alert("File is too large! Local storage is limited. Please upload a PDF smaller than 2MB or use an external link.");
        e.target.value = ''; // Reset input
        return;
      }
      
      const reader = new FileReader();
      reader.onloadend = () => {
        setNewNote({ ...newNote, url: reader.result as string });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSaveNote = () => {
    if(newNote.title && newNote.subject && newNote.classLevel) {
      const updatedList = saveNote({ ...newNote, id: newNote.id || generateId(), date: newNote.date || new Date().toISOString().split('T')[0] } as Note);
      setNotes(updatedList);
      setShowModal(false);
    } else {
      alert("Please fill in Title, Subject and Class Level");
    }
  };
  const handleDeleteNote = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if(window.confirm('Delete this note?')) {
      const updatedList = deleteNote(id);
      setNotes(updatedList);
    }
  };

  // Video
  const handleEditVideo = (video: VideoType) => {
    setIsEditing(true);
    setNewVideo(video);
    setShowModal(true);
  };
  const handleSaveVideo = () => {
    if(newVideo.title && newVideo.url) {
      const updatedList = saveVideo({ ...newVideo, id: newVideo.id || generateId() } as VideoType);
      setVideos(updatedList);
      setShowModal(false);
    } else {
       alert("Please fill in Title and URL");
    }
  };
  const handleDeleteVideo = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if(window.confirm('Delete this video?')) {
      const updatedList = deleteVideo(id);
      setVideos(updatedList);
    }
  };

  // Quiz
  const handleEditQuiz = (quiz: QuizChapter) => {
    setIsEditing(true);
    setNewQuiz(JSON.parse(JSON.stringify(quiz))); // Deep copy
    setShowQuestionForm(false); // Reset inner form
    setCurrentQuestion({ options: ['', '', '', ''], correctAnswer: 0 });
    setShowModal(true);
  };
  const handleSaveQuiz = () => {
    if(newQuiz.chapterName && newQuiz.subject) {
      const updatedList = saveQuiz({ ...newQuiz, id: newQuiz.id || generateId(), questions: newQuiz.questions || [] } as QuizChapter);
      setQuizzes(updatedList);
      setShowModal(false);
    } else {
      alert("Please fill in Chapter Name and Subject");
    }
  };
  const handleDeleteQuiz = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if(window.confirm('Delete this entire quiz chapter?')) {
      const updatedList = deleteQuiz(id);
      setQuizzes(updatedList);
    }
  };

  // Quiz Questions Logic
  const handleAddQuestion = () => {
    if (currentQuestion.question && currentQuestion.options?.every(o => o.trim() !== '')) {
      const updatedQuestions = [...(newQuiz.questions || [])];
      // Check if we are updating an existing question in the temporary list
      const idx = updatedQuestions.findIndex(q => q.id === currentQuestion.id);
      
      if (idx >= 0 && currentQuestion.id) {
        // Update existing
        updatedQuestions[idx] = currentQuestion as Question;
      } else {
        // Add new
        updatedQuestions.push({ ...currentQuestion, id: generateNumId() } as Question);
      }
      
      setNewQuiz({ ...newQuiz, questions: updatedQuestions });
      setShowQuestionForm(false);
      setCurrentQuestion({ options: ['', '', '', ''], correctAnswer: 0 });
    } else {
      alert("Please fill in the question and all 4 options.");
    }
  };

  const handleEditQuestion = (q: Question) => {
    setCurrentQuestion(JSON.parse(JSON.stringify(q))); // Deep copy to avoid direct mutation
    setShowQuestionForm(true);
  };

  const handleDeleteQuestion = (qId: number) => {
    const updatedQuestions = newQuiz.questions?.filter(q => q.id !== qId) || [];
    setNewQuiz({ ...newQuiz, questions: updatedQuestions });
  };
  
  // Helpers to filter available subjects based on selected class in Add/Edit forms
  const getAvailableSubjects = (classLevel?: string) => {
    if (!classLevel) return [];
    return subjects.filter(s => s.classLevel === classLevel).map(s => s.name);
  };
  
  // Helper to display class name nicely (e.g. "SSC" instead of "Class SSC")
  const formatClass = (c: string) => {
    return (c === 'SSC' || c === 'HSC') ? c : `Class ${c}`;
  };


  // --- RENDERERS ---

  const renderSidebar = () => (
    <div className="w-64 bg-white border-r border-gray-200 min-h-screen hidden md:block flex-shrink-0">
      <div className="p-6">
        <h2 className="text-xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
          Admin Panel
        </h2>
      </div>
      <nav className="space-y-1 px-3">
        {[
          { id: 'users', label: 'Manage Users', icon: Users },
          { id: 'subjects', label: 'Manage Subjects', icon: Tags },
          { id: 'notes', label: 'Manage Notes', icon: FileText },
          { id: 'videos', label: 'Manage Videos', icon: Video },
          { id: 'mcq', label: 'Manage Quizzes', icon: BookOpen },
        ].map((item) => (
          <button
            key={item.id}
            onClick={() => setActiveTab(item.id as Tab)}
            className={`w-full flex items-center px-4 py-3 text-sm font-medium rounded-lg transition-colors ${
              activeTab === item.id
                ? 'bg-blue-50 text-blue-700'
                : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
            }`}
          >
            <item.icon className="mr-3 h-5 w-5" />
            {item.label}
          </button>
        ))}
      </nav>
      <div className="absolute bottom-0 w-64 p-4 border-t border-gray-100">
        <button 
          onClick={logout}
          className="flex items-center w-full px-4 py-2 text-sm text-red-600 hover:bg-red-50 rounded-lg transition"
        >
          <LogOut className="mr-3 h-5 w-5" /> Logout
        </button>
      </div>
    </div>
  );

  const renderContent = () => (
    <div className="flex-1 p-4 md:p-8 overflow-y-auto h-full">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-2xl font-bold text-gray-900 capitalize">{activeTab} Management</h1>
        <button 
          onClick={openAddModal}
          type="button"
          className="bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-blue-700 transition shadow-sm"
        >
          <Plus size={18} /> Add New
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        {/* USERS TABLE */}
        {activeTab === 'users' && (
          <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Username</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Role</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {users.map((user) => (
                <tr key={user.id}>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{user.name}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{user.username}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm">
                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${user.role === 'admin' ? 'bg-purple-100 text-purple-800' : 'bg-green-100 text-green-800'}`}>
                      {user.role}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <button type="button" onClick={() => handleEditUser(user)} className="text-blue-600 hover:text-blue-900 mr-3 inline-block"><Edit2 size={18} /></button>
                    <button type="button" onClick={(e) => handleDeleteUser(user.id, e)} className="text-red-600 hover:text-red-900 inline-block"><Trash2 size={18} /></button>
                  </td>
                </tr>
              ))}
              {users.length === 0 && <tr><td colSpan={4} className="text-center py-4 text-gray-500">No users found.</td></tr>}
            </tbody>
          </table>
          </div>
        )}

        {/* SUBJECTS TABLE */}
        {activeTab === 'subjects' && (
           <div className="overflow-x-auto">
           <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Subject Name</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Class Level</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {subjects.map((sub) => (
                <tr key={sub.id}>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{sub.name}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{formatClass(sub.classLevel)}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <button type="button" onClick={() => handleEditSubject(sub)} className="text-blue-600 hover:text-blue-900 mr-3 inline-block"><Edit2 size={18} /></button>
                    <button type="button" onClick={(e) => handleDeleteSubject(sub.id, e)} className="text-red-600 hover:text-red-900 inline-block"><Trash2 size={18} /></button>
                  </td>
                </tr>
              ))}
              {subjects.length === 0 && <tr><td colSpan={3} className="text-center py-4 text-gray-500">No subjects found.</td></tr>}
            </tbody>
          </table>
          </div>
        )}

        {/* NOTES TABLE */}
        {activeTab === 'notes' && (
          <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Title</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Subject</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Class</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {notes.map((note) => (
                <tr key={note.id}>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{note.title}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{note.subject}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{formatClass(note.classLevel)}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <button type="button" onClick={() => handleEditNote(note)} className="text-blue-600 hover:text-blue-900 mr-3 inline-block"><Edit2 size={18} /></button>
                    <button type="button" onClick={(e) => handleDeleteNote(note.id, e)} className="text-red-600 hover:text-red-900 inline-block"><Trash2 size={18} /></button>
                  </td>
                </tr>
              ))}
              {notes.length === 0 && <tr><td colSpan={4} className="text-center py-4 text-gray-500">No notes found.</td></tr>}
            </tbody>
          </table>
          </div>
        )}
        
        {/* VIDEOS GRID */}
        {activeTab === 'videos' && (
           <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 p-4">
             {videos.map(v => (
               <div key={v.id} className="border rounded-lg p-3 relative group bg-gray-50 hover:bg-white transition-colors">
                  <div className="font-bold truncate pr-16 text-gray-800">{v.title}</div>
                  <div className="text-sm text-gray-500">{v.subject} - {formatClass(v.classLevel)}</div>
                  <div className="absolute top-3 right-3 flex gap-1">
                    <button type="button" onClick={() => handleEditVideo(v)} className="text-blue-400 hover:text-blue-600 p-1">
                      <Edit2 size={16} />
                    </button>
                    <button type="button" onClick={(e) => handleDeleteVideo(v.id, e)} className="text-red-400 hover:text-red-600 p-1">
                      <Trash2 size={16} />
                    </button>
                  </div>
               </div>
             ))}
             {videos.length === 0 && <div className="col-span-full text-center py-8 text-gray-500">No videos found.</div>}
           </div>
        )}

        {/* QUIZ GRID */}
        {activeTab === 'mcq' && (
           <div className="p-4 space-y-2">
             {quizzes.map(q => (
               <div key={q.id} className="flex flex-col sm:flex-row justify-between items-start sm:items-center border p-4 rounded-lg hover:bg-gray-50 gap-4">
                  <div>
                    <h3 className="font-bold text-lg">{q.chapterName}</h3>
                    <p className="text-sm text-gray-500">{q.subject} - {formatClass(q.classLevel)} - <span className="font-semibold text-blue-600">{q.questions.length} Questions</span></p>
                  </div>
                  <div className="flex gap-2 self-end sm:self-auto">
                     <button type="button" onClick={() => handleEditQuiz(q)} className="text-blue-600 hover:bg-blue-50 p-2 rounded flex items-center gap-1 text-sm font-medium border border-blue-100">
                        <Edit2 size={16} /> Manage
                     </button>
                     <button type="button" onClick={(e) => handleDeleteQuiz(q.id, e)} className="text-red-600 hover:bg-red-50 p-2 rounded border border-red-100">
                        <Trash2 size={18} />
                     </button>
                  </div>
               </div>
             ))}
             {quizzes.length === 0 && <div className="text-center py-8 text-gray-500">No quizzes found.</div>}
           </div>
        )}
      </div>
    </div>
  );

  const renderModal = () => {
    if (!showModal) return null;
    
    // Check if we are editing MCQ questions specifically to render a wider modal
    const isQuizModal = activeTab === 'mcq';

    return (
      <div className="fixed inset-0 z-50 overflow-y-auto bg-black bg-opacity-50 flex items-center justify-center p-4">
        <div className={`bg-white rounded-xl shadow-xl w-full ${isQuizModal ? 'max-w-4xl' : 'max-w-md'} p-6 relative animate-fade-in-up max-h-[90vh] overflow-y-auto`}>
          <button onClick={() => setShowModal(false)} className="absolute top-4 right-4 text-gray-400 hover:text-gray-600">
            <X size={24} />
          </button>
          
          <h2 className="text-xl font-bold mb-6 capitalize">{isEditing ? 'Edit' : 'Add New'} {activeTab === 'mcq' ? 'Quiz Chapter' : activeTab.slice(0, -1)}</h2>
          
          <div className="space-y-4">
            {/* --- USER FORM --- */}
            {activeTab === 'users' && (
              <>
                <div>
                   <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
                   <input 
                    placeholder="Full Name" 
                    className="w-full border p-2 rounded focus:ring-2 focus:ring-blue-500 outline-none" 
                    value={newUser.name || ''}
                    onChange={e => setNewUser({...newUser, name: e.target.value})}
                  />
                </div>
                <div>
                   <label className="block text-sm font-medium text-gray-700 mb-1">Username</label>
                   <input 
                    placeholder="Username" 
                    className="w-full border p-2 rounded focus:ring-2 focus:ring-blue-500 outline-none" 
                    value={newUser.username || ''}
                    onChange={e => setNewUser({...newUser, username: e.target.value})}
                  />
                </div>
                <div>
                   <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
                   <input 
                    placeholder="Password" 
                    type="text" 
                    className="w-full border p-2 rounded focus:ring-2 focus:ring-blue-500 outline-none" 
                    value={newUser.password || ''}
                    onChange={e => setNewUser({...newUser, password: e.target.value})}
                  />
                </div>
                <div>
                   <label className="block text-sm font-medium text-gray-700 mb-1">Role</label>
                   <select
                      className="w-full border p-2 rounded focus:ring-2 focus:ring-blue-500 outline-none"
                      value={newUser.role || 'user'}
                      onChange={e => setNewUser({...newUser, role: e.target.value as 'admin'|'user'})}
                   >
                      <option value="user">User</option>
                      <option value="admin">Admin</option>
                   </select>
                </div>
                <button onClick={handleSaveUser} className="w-full bg-blue-600 text-white py-2 rounded font-medium mt-2">Save User</button>
              </>
            )}

            {/* --- SUBJECT FORM (UPDATED WITH CLASS) --- */}
            {activeTab === 'subjects' && (
              <>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Subject Name</label>
                  <input 
                    placeholder="e.g. Computer Science" 
                    className="w-full border p-2 rounded focus:ring-2 focus:ring-blue-500 outline-none" 
                    value={newSubject.name || ''}
                    onChange={e => setNewSubject({...newSubject, name: e.target.value})}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Class</label>
                  <select 
                    className="w-full border p-2 rounded focus:ring-2 focus:ring-blue-500 outline-none" 
                    value={newSubject.classLevel || 'SSC'}
                    onChange={e => setNewSubject({...newSubject, classLevel: e.target.value as ClassLevel})}
                  >
                     {CLASSES.map(c => <option key={c} value={c}>{formatClass(c)}</option>)}
                  </select>
                </div>
                {isEditing && (
                   <p className="text-xs text-yellow-600 bg-yellow-50 p-2 rounded">
                      Warning: Renaming this subject will automatically update all Notes, Videos, and Quizzes associated with it for this specific class.
                   </p>
                )}
                <button onClick={handleSaveSubject} className="w-full bg-blue-600 text-white py-2 rounded font-medium mt-2">Save Subject</button>
              </>
            )}

            {/* --- NOTE FORM --- */}
            {activeTab === 'notes' && (
              <>
                <div>
                   <label className="block text-sm font-medium text-gray-700 mb-1">Note Title</label>
                   <input 
                    placeholder="Note Title" 
                    className="w-full border p-2 rounded focus:ring-2 focus:ring-blue-500 outline-none"
                    value={newNote.title || ''}
                    onChange={e => setNewNote({...newNote, title: e.target.value})}
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                     <label className="block text-sm font-medium text-gray-700 mb-1">Class</label>
                     <select 
                      className="w-full border p-2 rounded focus:ring-2 focus:ring-blue-500 outline-none"
                      value={newNote.classLevel || ''}
                      onChange={e => setNewNote({...newNote, classLevel: e.target.value as ClassLevel})}
                    >
                      <option value="">Select Class</option>
                      {CLASSES.map(c => <option key={c} value={c}>{formatClass(c)}</option>)}
                    </select>
                  </div>
                  <div>
                     <label className="block text-sm font-medium text-gray-700 mb-1">Subject</label>
                     <select 
                      className="w-full border p-2 rounded focus:ring-2 focus:ring-blue-500 outline-none"
                      value={newNote.subject || ''}
                      onChange={e => setNewNote({...newNote, subject: e.target.value as Subject})}
                    >
                      <option value="">Select Subject</option>
                      {getAvailableSubjects(newNote.classLevel).map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </div>
                </div>
                <div>
                   <label className="block text-sm font-medium text-gray-700 mb-1">Chapter Name</label>
                   <input 
                    placeholder="Chapter Name" 
                    className="w-full border p-2 rounded focus:ring-2 focus:ring-blue-500 outline-none"
                    value={newNote.chapter || ''}
                    onChange={e => setNewNote({...newNote, chapter: e.target.value})}
                  />
                </div>
                
                {/* --- URL / FILE UPLOAD SWITCH --- */}
                <div>
                   <label className="block text-sm font-medium text-gray-700 mb-1">Source Type</label>
                   <div className="flex gap-4 mb-2">
                      <label className="flex items-center gap-2 cursor-pointer">
                         <input 
                           type="radio" 
                           checked={noteInputType === 'url'} 
                           onChange={() => setNoteInputType('url')}
                           className="text-blue-600"
                         /> 
                         External Link
                      </label>
                      <label className="flex items-center gap-2 cursor-pointer">
                         <input 
                           type="radio" 
                           checked={noteInputType === 'file'} 
                           onChange={() => setNoteInputType('file')}
                           className="text-blue-600"
                         /> 
                         Upload File (PDF)
                      </label>
                   </div>
                </div>

                {noteInputType === 'url' ? (
                  <div>
                     <label className="block text-sm font-medium text-gray-700 mb-1">PDF URL</label>
                     <input 
                      placeholder="https://example.com/note.pdf" 
                      className="w-full border p-2 rounded focus:ring-2 focus:ring-blue-500 outline-none"
                      value={newNote.url || ''}
                      onChange={e => setNewNote({...newNote, url: e.target.value})}
                    />
                  </div>
                ) : (
                   <div>
                     <label className="block text-sm font-medium text-gray-700 mb-1">Upload PDF (Max 2MB)</label>
                     <div className="border border-dashed border-gray-300 rounded-lg p-4 bg-gray-50 text-center">
                        <input 
                           type="file" 
                           accept="application/pdf"
                           className="w-full"
                           onChange={handleFileChange}
                        />
                     </div>
                     {newNote.url && newNote.url.startsWith('data:') && (
                        <p className="text-xs text-green-600 mt-2 font-medium">✓ File loaded successfully</p>
                     )}
                   </div>
                )}
                
                <button onClick={handleSaveNote} className="w-full bg-blue-600 text-white py-2 rounded font-medium mt-2">Save Note</button>
              </>
            )}

            {/* --- VIDEO FORM --- */}
            {activeTab === 'videos' && (
              <>
                <div>
                   <label className="block text-sm font-medium text-gray-700 mb-1">Video Title</label>
                   <input 
                    placeholder="Video Title" 
                    className="w-full border p-2 rounded focus:ring-2 focus:ring-blue-500 outline-none"
                    value={newVideo.title || ''}
                    onChange={e => setNewVideo({...newVideo, title: e.target.value})}
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                     <label className="block text-sm font-medium text-gray-700 mb-1">Class</label>
                     <select 
                      className="w-full border p-2 rounded focus:ring-2 focus:ring-blue-500 outline-none"
                      value={newVideo.classLevel || ''}
                      onChange={e => setNewVideo({...newVideo, classLevel: e.target.value as ClassLevel})}
                    >
                      <option value="">Select Class</option>
                      {CLASSES.map(c => <option key={c} value={c}>{formatClass(c)}</option>)}
                    </select>
                  </div>
                  <div>
                     <label className="block text-sm font-medium text-gray-700 mb-1">Subject</label>
                     <select 
                      className="w-full border p-2 rounded focus:ring-2 focus:ring-blue-500 outline-none"
                      value={newVideo.subject || ''}
                      onChange={e => setNewVideo({...newVideo, subject: e.target.value as Subject})}
                    >
                      <option value="">Select Subject</option>
                      {getAvailableSubjects(newVideo.classLevel).map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </div>
                </div>
                <div>
                   <label className="block text-sm font-medium text-gray-700 mb-1">Video Type</label>
                   <select 
                      className="w-full border p-2 rounded focus:ring-2 focus:ring-blue-500 outline-none"
                      value={newVideo.type}
                      onChange={e => setNewVideo({...newVideo, type: e.target.value as 'youtube' | 'local'})}
                   >
                      <option value="youtube">YouTube Embed</option>
                      <option value="local">Local MP4 / Direct Link</option>
                   </select>
                </div>
                <div>
                   <label className="block text-sm font-medium text-gray-700 mb-1">Video URL</label>
                   <input 
                    placeholder="https://www.youtube.com/embed/..." 
                    className="w-full border p-2 rounded focus:ring-2 focus:ring-blue-500 outline-none"
                    value={newVideo.url || ''}
                    onChange={e => setNewVideo({...newVideo, url: e.target.value})}
                  />
                </div>
                <button onClick={handleSaveVideo} className="w-full bg-blue-600 text-white py-2 rounded font-medium mt-2">Save Video</button>
              </>
            )}

             {/* --- QUIZ FORM (Enhanced) --- */}
             {activeTab === 'mcq' && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 border-b pb-6">
                  <div className="col-span-1">
                    <label className="block text-sm font-medium text-gray-700 mb-1">Chapter Name</label>
                    <input 
                      placeholder="e.g. Thermodynamics" 
                      className="w-full border p-2 rounded focus:ring-2 focus:ring-blue-500 outline-none"
                      value={newQuiz.chapterName || ''}
                      onChange={e => setNewQuiz({...newQuiz, chapterName: e.target.value})}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Class</label>
                    <select 
                      className="w-full border p-2 rounded focus:ring-2 focus:ring-blue-500 outline-none"
                      value={newQuiz.classLevel || ''}
                      onChange={e => setNewQuiz({...newQuiz, classLevel: e.target.value as ClassLevel})}
                    >
                      <option value="">Select Class</option>
                      {CLASSES.map(c => <option key={c} value={c}>{formatClass(c)}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Subject</label>
                    <select 
                      className="w-full border p-2 rounded focus:ring-2 focus:ring-blue-500 outline-none"
                      value={newQuiz.subject || ''}
                      onChange={e => setNewQuiz({...newQuiz, subject: e.target.value as Subject})}
                    >
                      <option value="">Select Subject</option>
                      {getAvailableSubjects(newQuiz.classLevel).map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </div>
                </div>
                
                {/* Questions Manager */}
                <div>
                   <div className="flex justify-between items-center mb-4">
                     <h3 className="font-bold text-gray-800">Questions ({newQuiz.questions?.length || 0})</h3>
                     {!showQuestionForm && (
                       <button 
                         onClick={() => {
                           setCurrentQuestion({ options: ['', '', '', ''], correctAnswer: 0 });
                           setShowQuestionForm(true);
                         }}
                         className="text-sm bg-blue-50 text-blue-600 px-3 py-1 rounded-full font-medium hover:bg-blue-100"
                       >
                         + Add Question
                       </button>
                     )}
                   </div>
                   
                   {/* Add/Edit Question Sub-Form */}
                   {showQuestionForm && (
                     <div className="bg-gray-50 p-4 rounded-lg border border-blue-200 mb-4 animate-fade-in-up">
                       <div>
                          <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Question Text</label>
                          <input 
                              className="w-full border p-2 rounded mb-3 focus:ring-2 focus:ring-blue-500 outline-none" 
                              placeholder="Type your question here..."
                              value={currentQuestion.question || ''}
                              onChange={e => setCurrentQuestion({...currentQuestion, question: e.target.value})}
                          />
                       </div>
                       
                       <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Options</label>
                       <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-3">
                          {currentQuestion.options?.map((opt, idx) => (
                             <input 
                                key={idx}
                                className="border p-2 rounded focus:ring-2 focus:ring-blue-500 outline-none"
                                placeholder={`Option ${idx + 1}`}
                                value={opt}
                                onChange={e => {
                                   const newOpts = [...(currentQuestion.options || [])];
                                   newOpts[idx] = e.target.value;
                                   setCurrentQuestion({...currentQuestion, options: newOpts});
                                }}
                             />
                          ))}
                       </div>
                       <div className="flex items-center gap-4 mb-3">
                          <label className="text-sm font-medium">Correct Option:</label>
                          <select 
                             className="border p-2 rounded focus:ring-2 focus:ring-blue-500 outline-none"
                             value={currentQuestion.correctAnswer}
                             onChange={e => setCurrentQuestion({...currentQuestion, correctAnswer: Number(e.target.value)})}
                          >
                             {currentQuestion.options?.map((_, idx) => (
                                <option key={idx} value={idx}>Option {idx + 1}</option>
                             ))}
                          </select>
                       </div>
                       <div className="flex gap-2">
                          <button onClick={handleAddQuestion} className="bg-blue-600 text-white px-4 py-2 rounded text-sm hover:bg-blue-700">
                             {currentQuestion.id ? 'Update Question' : 'Add Question'}
                          </button>
                          <button onClick={() => setShowQuestionForm(false)} className="bg-white border text-gray-600 px-4 py-2 rounded text-sm hover:bg-gray-50">
                             Cancel
                          </button>
                       </div>
                     </div>
                   )}

                   {/* Questions List */}
                   <div className="space-y-2 max-h-60 overflow-y-auto pr-2">
                      {newQuiz.questions?.map((q, idx) => (
                         <div key={idx} className="border p-3 rounded bg-white flex justify-between items-start group hover:border-blue-300 transition">
                            <div>
                               <p className="font-medium text-sm text-gray-800"><span className="text-gray-400 mr-2">Q{idx + 1}.</span>{q.question}</p>
                               <p className="text-xs text-green-600 mt-1 font-semibold">Correct: {q.options[q.correctAnswer]}</p>
                            </div>
                            <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                               <button onClick={() => handleEditQuestion(q)} className="text-blue-500 hover:text-blue-700 p-1"><Edit2 size={16} /></button>
                               <button onClick={() => handleDeleteQuestion(q.id)} className="text-red-500 hover:text-red-700 p-1"><Trash2 size={16} /></button>
                            </div>
                         </div>
                      ))}
                      {(!newQuiz.questions || newQuiz.questions.length === 0) && (
                         <div className="text-center text-gray-400 text-sm py-4 border-2 border-dashed rounded-lg">No questions added yet.</div>
                      )}
                   </div>
                </div>

                <div className="pt-4 border-t flex justify-end gap-3 sticky bottom-0 bg-white">
                   <button onClick={() => setShowModal(false)} className="px-4 py-2 rounded text-gray-600 hover:bg-gray-100">Cancel</button>
                   <button onClick={handleSaveQuiz} className="px-6 py-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded font-medium shadow-md hover:shadow-lg transform transition">
                      Save Full Quiz
                   </button>
                </div>
              </div>
            )}

          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="flex h-screen bg-gray-50 pt-20">
      {renderSidebar()}
      {renderContent()}
      {renderModal()}
    </div>
  );
};

export default AdminDashboard;
