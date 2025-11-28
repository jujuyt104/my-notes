
export interface Note {
  id: string;
  title: string;
  subject: string;
  classLevel: string;
  chapter: string;
  date: string;
  url?: string; // Added url for PDF link
}

export interface Video {
  id: string;
  title: string;
  subject: string;
  classLevel: string;
  type: 'youtube' | 'local';
  url: string;
  thumbnail?: string;
}

export interface Question {
  id: number;
  question: string;
  options: string[];
  correctAnswer: number; // Index of the correct option (0-3)
}

export interface QuizChapter {
  id: string;
  subject: string;
  classLevel: string;
  chapterName: string;
  questions: Question[];
}

export type ClassLevel = '6' | '7' | '8' | 'SSC' | 'HSC';
export type Subject = string; // Keeping this as string for usage in Notes/Videos

// New interface for Subject Management
export interface SubjectDef {
  id: string;
  name: string;
  classLevel: ClassLevel;
}

export type Role = 'admin' | 'user';

export interface User {
  id: string;
  username: string; 
  password: string; 
  name: string;
  role: Role;
}