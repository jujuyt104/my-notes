
import { Note, Video, QuizChapter, User, SubjectDef } from '../types';
import { MOCK_NOTES, MOCK_VIDEOS, MOCK_QUIZZES, DEFAULT_SUBJECTS } from '../constants';

const KEYS = {
  USERS: 'juzu_users_v2',
  NOTES: 'juzu_notes',
  VIDEOS: 'juzu_videos',
  QUIZZES: 'juzu_quizzes',
  SUBJECTS: 'juzu_subjects_v3', // Version 3 for Object Structure
  CURRENT_USER: 'juzu_current_user',
};

// Initialize default data if empty
export const initStorage = () => {
  if (!localStorage.getItem(KEYS.USERS)) {
    const defaultAdmin: User = {
      id: 'admin-1',
      username: 'admin',
      password: 'admin',
      name: 'Super Admin',
      role: 'admin',
    };
    localStorage.setItem(KEYS.USERS, JSON.stringify([defaultAdmin]));
  }
  if (!localStorage.getItem(KEYS.NOTES)) {
    localStorage.setItem(KEYS.NOTES, JSON.stringify([])); 
  }
  if (!localStorage.getItem(KEYS.VIDEOS)) {
    localStorage.setItem(KEYS.VIDEOS, JSON.stringify([]));
  }
  if (!localStorage.getItem(KEYS.QUIZZES)) {
    localStorage.setItem(KEYS.QUIZZES, JSON.stringify([]));
  }
  if (!localStorage.getItem(KEYS.SUBJECTS)) {
    localStorage.setItem(KEYS.SUBJECTS, JSON.stringify([]));
  }
};

// Generic Getter
const getData = <T>(key: string): T[] => {
  const data = localStorage.getItem(key);
  return data ? JSON.parse(data) : [];
};

// Generic Setter
const setData = <T>(key: string, data: T[]) => {
  localStorage.setItem(key, JSON.stringify(data));
};

// --- USERS ---
export const getUsers = () => getData<User>(KEYS.USERS);

export const saveUser = (user: User): User[] => {
  const users = getUsers();
  const idx = users.findIndex(u => u.id === user.id);
  if (idx >= 0) {
    users[idx] = user;
  } else {
    users.push(user);
  }
  setData(KEYS.USERS, users);
  return users;
};

export const deleteUser = (id: string): User[] => {
  const users = getUsers().filter(u => u.id !== id);
  setData(KEYS.USERS, users);
  return users;
};

// --- SUBJECTS (UPDATED FOR CLASS LEVEL) ---
export const getSubjects = () => getData<SubjectDef>(KEYS.SUBJECTS);

export const saveSubject = (subject: SubjectDef, oldSubjectName?: string): SubjectDef[] => {
  let subjects = getSubjects();
  const idx = subjects.findIndex(s => s.id === subject.id);
  
  // Logic: Check for duplicates (Same Name + Same Class)
  const isDuplicate = subjects.some(s => 
    s.id !== subject.id && 
    s.name.toLowerCase() === subject.name.toLowerCase() && 
    s.classLevel === subject.classLevel
  );

  if (isDuplicate) {
    throw new Error(`Subject "${subject.name}" already exists for Class ${subject.classLevel}`);
  }

  if (idx >= 0) {
    // EDIT MODE
    const oldSubjectDef = subjects[idx];
    subjects[idx] = subject;

    // Cascading Update: Only update if the name changed
    if (oldSubjectName && oldSubjectName !== subject.name) {
      // Update Notes (Match Subject Name AND Class Level)
      const notes = getNotes().map(n => 
        (n.subject === oldSubjectName && n.classLevel === subject.classLevel) 
          ? { ...n, subject: subject.name } 
          : n
      );
      setData(KEYS.NOTES, notes);
      
      // Update Videos
      const videos = getVideos().map(v => 
        (v.subject === oldSubjectName && v.classLevel === subject.classLevel)
          ? { ...v, subject: subject.name } 
          : v
      );
      setData(KEYS.VIDEOS, videos);
      
      // Update Quizzes
      const quizzes = getQuizzes().map(q => 
        (q.subject === oldSubjectName && q.classLevel === subject.classLevel)
          ? { ...q, subject: subject.name } 
          : q
      );
      setData(KEYS.QUIZZES, quizzes);
    }

  } else {
    // ADD MODE
    subjects.push(subject);
  }
  
  setData(KEYS.SUBJECTS, subjects);
  return subjects;
};

export const deleteSubject = (id: string): SubjectDef[] => {
  const subjects = getSubjects().filter(s => s.id !== id);
  setData(KEYS.SUBJECTS, subjects);
  return subjects;
};

// --- NOTES ---
export const getNotes = () => getData<Note>(KEYS.NOTES);

export const saveNote = (note: Note): Note[] => {
  const notes = getNotes();
  const idx = notes.findIndex(n => n.id === note.id);
  if (idx >= 0) {
    notes[idx] = note;
  } else {
    notes.push(note);
  }
  setData(KEYS.NOTES, notes);
  return notes;
};

export const deleteNote = (id: string): Note[] => {
  const notes = getNotes().filter(n => n.id !== id);
  setData(KEYS.NOTES, notes);
  return notes;
};

// --- VIDEOS ---
export const getVideos = () => getData<Video>(KEYS.VIDEOS);

export const saveVideo = (video: Video): Video[] => {
  const videos = getVideos();
  const idx = videos.findIndex(v => v.id === video.id);
  if (idx >= 0) {
    videos[idx] = video;
  } else {
    videos.push(video);
  }
  setData(KEYS.VIDEOS, videos);
  return videos;
};

export const deleteVideo = (id: string): Video[] => {
  const videos = getVideos().filter(v => v.id !== id);
  setData(KEYS.VIDEOS, videos);
  return videos;
};

// --- QUIZZES ---
export const getQuizzes = () => getData<QuizChapter>(KEYS.QUIZZES);

export const saveQuiz = (quiz: QuizChapter): QuizChapter[] => {
  const quizzes = getQuizzes();
  const idx = quizzes.findIndex(q => q.id === quiz.id);
  if (idx >= 0) {
    quizzes[idx] = quiz;
  } else {
    quizzes.push(quiz);
  }
  setData(KEYS.QUIZZES, quizzes);
  return quizzes;
};

export const deleteQuiz = (id: string): QuizChapter[] => {
  const quizzes = getQuizzes().filter(q => q.id !== id);
  setData(KEYS.QUIZZES, quizzes);
  return quizzes;
};
