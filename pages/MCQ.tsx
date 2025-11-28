
import React, { useState, useEffect } from 'react';
import { CheckCircle, XCircle, AlertCircle, ArrowRight, RotateCcw, HelpCircle, Settings, ChevronRight, ChevronLeft } from 'lucide-react';
import { CLASSES } from '../constants';
import { getQuizzes, getSubjects } from '../utils/storage';
import { ClassLevel, Subject, QuizChapter, Question, SubjectDef } from '../types';

type Step = 'select' | 'quiz' | 'result';
type ExamMode = 'subject' | 'chapter';

const MCQ: React.FC = () => {
  const [step, setStep] = useState<Step>('select');
  
  // Selection State
  const [selectedClass, setSelectedClass] = useState<ClassLevel>('SSC');
  const [selectedSubject, setSelectedSubject] = useState<Subject>(''); // Empty default, wait for load
  const [examMode, setExamMode] = useState<ExamMode>('subject');
  const [selectedChapterId, setSelectedChapterId] = useState<string>('');
  
  // Pool State
  const [poolSize, setPoolSize] = useState<number>(0);
  const [selectedQCount, setSelectedQCount] = useState<number>(0);

  // Quiz Execution State
  const [quizzes, setQuizzes] = useState<QuizChapter[]>([]);
  const [allSubjects, setAllSubjects] = useState<SubjectDef[]>([]);
  
  const [examQuestions, setExamQuestions] = useState<Question[]>([]);
  const [currentQIndex, setCurrentQIndex] = useState(0);
  const [answers, setAnswers] = useState<{[key: number]: number}>({}); // qId -> selectedOptionIndex
  const [showReview, setShowReview] = useState(false);

  useEffect(() => {
    setQuizzes(getQuizzes());
    setAllSubjects(getSubjects());
  }, []);

  // Filter available subjects based on selected class
  const availableSubjects = allSubjects
    .filter(s => s.classLevel === selectedClass)
    .map(s => s.name);

  // Ensure selected subject is valid for the current class
  useEffect(() => {
    if (availableSubjects.length > 0 && (!selectedSubject || !availableSubjects.includes(selectedSubject))) {
      setSelectedSubject(availableSubjects[0]);
    } else if (availableSubjects.length === 0) {
      setSelectedSubject('');
    }
  }, [selectedClass, allSubjects]);

  // Filter available chapters based on selection
  const availableChapters = quizzes.filter(
    q => q.classLevel === selectedClass && q.subject === selectedSubject
  );

  // Recalculate pool size whenever dependencies change
  useEffect(() => {
    let count = 0;
    if (examMode === 'subject') {
      // Sum of all questions in this subject + class
      count = availableChapters.reduce((acc, curr) => acc + curr.questions.length, 0);
    } else {
      // Questions in specific chapter
      const ch = availableChapters.find(c => c.id === selectedChapterId);
      count = ch ? ch.questions.length : 0;
    }
    setPoolSize(count);
    setSelectedQCount(0); // Reset count selection when pool changes
  }, [selectedClass, selectedSubject, examMode, selectedChapterId, quizzes]);

  // Utility to shuffle array
  const shuffleArray = <T,>(array: T[]): T[] => {
    const newArray = [...array];
    for (let i = newArray.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
    }
    return newArray;
  };

  const startQuiz = () => {
    if (selectedQCount === 0 || selectedQCount % 10 !== 0) return;

    let pool: Question[] = [];

    if (examMode === 'subject') {
      // Gather all questions
      availableChapters.forEach(ch => {
        pool.push(...ch.questions);
      });
    } else {
      const ch = availableChapters.find(c => c.id === selectedChapterId);
      if (ch) pool = ch.questions;
    }

    if (pool.length < selectedQCount) {
      alert("Error: Not enough questions in pool.");
      return;
    }

    // Shuffle and slice
    const shuffled = shuffleArray(pool);
    const selected = shuffled.slice(0, selectedQCount);

    setExamQuestions(selected);
    setStep('quiz');
    setCurrentQIndex(0);
    setAnswers({});
    setShowReview(false);
  };

  const handleAnswer = (optionIndex: number) => {
    const qId = examQuestions[currentQIndex].id;
    setAnswers(prev => ({ ...prev, [qId]: optionIndex }));
  };

  const nextQuestion = () => {
    if (currentQIndex < examQuestions.length - 1) {
      setCurrentQIndex(prev => prev + 1);
    } else {
      setStep('result');
    }
  };

  const prevQuestion = () => {
    if (currentQIndex > 0) {
      setCurrentQIndex(prev => prev - 1);
    }
  };

  const resetQuiz = () => {
    setStep('select');
    setAnswers({});
    setCurrentQIndex(0);
    setExamQuestions([]);
    setShowReview(false);
  };

  // Generate options for "Number of Questions" (Multiples of 10)
  const getQuestionCountOptions = () => {
    const options = [];
    for (let i = 10; i <= poolSize; i += 10) {
      options.push(i);
    }
    return options;
  };

  const formatClass = (c: string) => {
    return (c === 'SSC' || c === 'HSC') ? c : `Class ${c}`;
  };

  // --- RENDERERS ---

  const renderSelection = () => (
    <div className="max-w-2xl mx-auto bg-white p-8 rounded-2xl shadow-lg border border-gray-100 animate-fade-in-up">
      <div className="flex items-center justify-center gap-3 mb-8">
         <div className="p-3 bg-blue-100 text-blue-600 rounded-full">
            <Settings size={28} />
         </div>
         <h2 className="text-3xl font-bold text-gray-800">Exam Configuration</h2>
      </div>
      
      <div className="space-y-8">
        {/* Class & Subject */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
           <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">Class Level</label>
              <select
                value={selectedClass}
                onChange={(e) => setSelectedClass(e.target.value as ClassLevel)}
                className="w-full p-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 outline-none transition bg-gray-50"
              >
                {CLASSES.map(c => <option key={c} value={c}>{formatClass(c)}</option>)}
              </select>
           </div>
           <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">Subject</label>
              {availableSubjects.length > 0 ? (
                <select
                  value={selectedSubject}
                  onChange={(e) => {
                    setSelectedSubject(e.target.value as Subject);
                    setSelectedChapterId(''); // Reset chapter on subject change
                  }}
                  className="w-full p-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 outline-none transition bg-gray-50"
                >
                  {availableSubjects.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              ) : (
                <div className="w-full p-3 rounded-lg border border-gray-200 bg-gray-100 text-gray-500 text-sm italic">
                   No subjects found for {formatClass(selectedClass)}
                </div>
              )}
           </div>
        </div>

        {/* Exam Mode Toggle */}
        <div className="bg-gray-50 p-4 rounded-xl border border-gray-200">
          <label className="block text-sm font-bold text-gray-700 mb-3">Exam Mode</label>
          <div className="flex gap-4">
            <label className={`flex-1 cursor-pointer border-2 rounded-lg p-3 flex items-center gap-3 transition ${examMode === 'subject' ? 'border-blue-500 bg-blue-50 text-blue-700' : 'border-gray-200 bg-white hover:border-blue-200'}`}>
               <input 
                 type="radio" 
                 name="mode" 
                 checked={examMode === 'subject'} 
                 onChange={() => setExamMode('subject')}
                 className="w-4 h-4 text-blue-600"
               />
               <div>
                  <span className="block font-bold">Subject-wise</span>
                  <span className="text-xs text-gray-500">Test from all chapters</span>
               </div>
            </label>
            <label className={`flex-1 cursor-pointer border-2 rounded-lg p-3 flex items-center gap-3 transition ${examMode === 'chapter' ? 'border-blue-500 bg-blue-50 text-blue-700' : 'border-gray-200 bg-white hover:border-blue-200'}`}>
               <input 
                 type="radio" 
                 name="mode" 
                 checked={examMode === 'chapter'} 
                 onChange={() => setExamMode('chapter')}
                 className="w-4 h-4 text-blue-600"
               />
               <div>
                  <span className="block font-bold">Chapter-wise</span>
                  <span className="text-xs text-gray-500">Test specific chapter</span>
               </div>
            </label>
          </div>
        </div>

        {/* Chapter Selector (Only if Mode is Chapter) */}
        {examMode === 'chapter' && (
           <div className="animate-fade-in-up">
              <label className="block text-sm font-bold text-gray-700 mb-2">Select Chapter</label>
              <select
                 value={selectedChapterId}
                 onChange={(e) => setSelectedChapterId(e.target.value)}
                 className="w-full p-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 outline-none transition bg-white"
              >
                 <option value="">-- Select Chapter --</option>
                 {availableChapters.map(ch => (
                    <option key={ch.id} value={ch.id}>{ch.chapterName} ({ch.questions.length} Qs)</option>
                 ))}
              </select>
           </div>
        )}

        {/* Pool Info & Count Selector */}
        <div className="border-t pt-6">
           <div className="flex justify-between items-center mb-4">
              <span className="text-gray-600 font-medium">Total Available MCQs:</span>
              <span className="text-xl font-bold text-blue-600">{poolSize}</span>
           </div>

           {poolSize < 10 ? (
              <div className="p-4 bg-red-50 text-red-700 rounded-lg flex items-center gap-2 border border-red-100">
                 <AlertCircle size={20} />
                 <span>Not enough questions to start an exam. (Minimum 10 required)</span>
              </div>
           ) : (
              <div>
                 <label className="block text-sm font-bold text-gray-700 mb-2">Number of Questions (Multiples of 10)</label>
                 <select
                    value={selectedQCount}
                    onChange={(e) => setSelectedQCount(Number(e.target.value))}
                    className="w-full p-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 outline-none transition"
                 >
                    <option value={0}>-- Select Number of Questions --</option>
                    {getQuestionCountOptions().map(opt => (
                       <option key={opt} value={opt}>{opt} Questions</option>
                    ))}
                 </select>
                 <p className="text-xs text-gray-500 mt-2">
                    * You can select up to {Math.floor(poolSize / 10) * 10} questions.
                 </p>
              </div>
           )}
        </div>

        <button 
          onClick={startQuiz}
          disabled={poolSize < 10 || selectedQCount === 0 || (examMode === 'chapter' && !selectedChapterId)}
          className={`w-full py-4 rounded-xl font-bold text-white shadow-lg transition transform active:scale-95 flex justify-center items-center gap-2 ${
            poolSize >= 10 && selectedQCount > 0 && (examMode === 'subject' || selectedChapterId)
              ? 'bg-gradient-to-r from-blue-600 to-purple-600 hover:shadow-xl' 
              : 'bg-gray-300 cursor-not-allowed'
          }`}
        >
          Start Exam <ArrowRight size={20} />
        </button>
      </div>
    </div>
  );

  const renderQuiz = () => {
    const question = examQuestions[currentQIndex];
    const selectedOption = answers[question.id];
    const isLast = currentQIndex === examQuestions.length - 1;

    return (
      <div className="max-w-3xl mx-auto">
        {/* Header / Timer Placeholder */}
        <div className="flex justify-between items-center mb-6">
           <div className="text-gray-500 font-medium">
              Question <span className="text-blue-600 font-bold">{currentQIndex + 1}</span> of {examQuestions.length}
           </div>
           <div className="text-xs bg-blue-50 text-blue-600 px-3 py-1 rounded-full font-bold">
              {examMode === 'subject' ? `${selectedSubject} (Full)` : 'Chapter Test'}
           </div>
        </div>

        {/* Progress Bar */}
        <div className="h-2 w-full bg-gray-200 rounded-full overflow-hidden mb-8">
            <div 
              className="h-full bg-blue-600 transition-all duration-300 ease-out"
              style={{ width: `${((currentQIndex + 1) / examQuestions.length) * 100}%` }}
            ></div>
        </div>

        {/* Question Card */}
        <div className="bg-white p-8 rounded-2xl shadow-lg border border-gray-100 mb-8 min-h-[300px] flex flex-col justify-center">
          <h3 className="text-xl md:text-2xl font-bold text-gray-900 mb-8 leading-relaxed">
            {question.question}
          </h3>
          
          <div className="space-y-4">
            {question.options.map((opt, idx) => (
              <label 
                key={idx}
                className={`flex items-center gap-4 p-4 rounded-xl border-2 cursor-pointer transition-all ${
                  selectedOption === idx
                    ? 'border-blue-500 bg-blue-50'
                    : 'border-gray-100 hover:border-blue-200 hover:bg-gray-50'
                }`}
              >
                <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center flex-shrink-0 ${
                   selectedOption === idx ? 'border-blue-500' : 'border-gray-300'
                }`}>
                   {selectedOption === idx && <div className="w-3 h-3 bg-blue-500 rounded-full"></div>}
                </div>
                <input 
                  type="radio" 
                  name={`q-${question.id}`} 
                  className="hidden" 
                  onChange={() => handleAnswer(idx)}
                  checked={selectedOption === idx}
                />
                <span className={`text-lg ${selectedOption === idx ? 'text-blue-800 font-medium' : 'text-gray-700'}`}>{opt}</span>
              </label>
            ))}
          </div>
        </div>

        {/* Navigation */}
        <div className="flex justify-between">
           <button
             onClick={prevQuestion}
             disabled={currentQIndex === 0}
             className={`px-6 py-3 rounded-lg font-semibold transition flex items-center gap-2 ${
                currentQIndex === 0 ? 'text-gray-300 cursor-not-allowed' : 'text-gray-600 hover:bg-gray-100'
             }`}
           >
             <ChevronLeft size={20} /> Previous
           </button>

           <button
             onClick={nextQuestion}
             className={`px-8 py-3 rounded-lg font-semibold transition flex items-center gap-2 shadow-md ${
               selectedOption !== undefined
                 ? 'bg-blue-600 text-white hover:bg-blue-700'
                 : 'bg-gray-200 text-gray-400' // Allow next without select? Usually no in exams, keeping logic consistent
             }`}
           >
             {isLast ? 'Submit Exam' : 'Next'} <ChevronRight size={20} />
           </button>
        </div>
      </div>
    );
  };

  const renderResult = () => {
    let correct = 0;
    let wrong = 0;
    let skipped = 0;

    examQuestions.forEach(q => {
      if (answers[q.id] === undefined) {
         skipped++;
      } else if (answers[q.id] === q.correctAnswer) {
         correct++;
      } else {
         wrong++;
      }
    });

    const percentage = Math.round((correct / examQuestions.length) * 100);
    
    return (
      <div className="max-w-4xl mx-auto">
        {/* Score Card */}
        <div className="bg-white p-8 rounded-2xl shadow-xl border border-gray-100 text-center mb-8 animate-fade-in-up">
           <h2 className="text-3xl font-bold text-gray-900 mb-2">Exam Result</h2>
           <p className="text-gray-500 mb-8">Here is how you performed</p>

           <div className="flex flex-col md:flex-row justify-center items-center gap-8 mb-8">
              <div className="relative w-40 h-40">
                 <svg className="w-full h-full transform -rotate-90">
                    <circle cx="80" cy="80" r="70" stroke="currentColor" strokeWidth="10" fill="transparent" className="text-gray-200" />
                    <circle 
                      cx="80" cy="80" r="70" stroke="currentColor" strokeWidth="10" fill="transparent" 
                      className={`${percentage >= 50 ? 'text-green-500' : 'text-red-500'}`}
                      strokeDasharray={440}
                      strokeDashoffset={440 - (440 * percentage) / 100}
                    />
                 </svg>
                 <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-4xl font-bold text-gray-800">{percentage}%</span>
                    <span className="text-xs text-gray-500 uppercase">Score</span>
                 </div>
              </div>

              <div className="grid grid-cols-2 gap-4 text-left">
                 <div className="p-4 bg-green-50 rounded-xl border border-green-100">
                    <p className="text-sm text-green-600 font-bold uppercase">Correct</p>
                    <p className="text-2xl font-bold text-green-800">{correct}</p>
                 </div>
                 <div className="p-4 bg-red-50 rounded-xl border border-red-100">
                    <p className="text-sm text-red-600 font-bold uppercase">Wrong</p>
                    <p className="text-2xl font-bold text-red-800">{wrong}</p>
                 </div>
                 <div className="p-4 bg-gray-50 rounded-xl border border-gray-200">
                    <p className="text-sm text-gray-600 font-bold uppercase">Skipped</p>
                    <p className="text-2xl font-bold text-gray-800">{skipped}</p>
                 </div>
                 <div className="p-4 bg-blue-50 rounded-xl border border-blue-100">
                    <p className="text-sm text-blue-600 font-bold uppercase">Total</p>
                    <p className="text-2xl font-bold text-blue-800">{examQuestions.length}</p>
                 </div>
              </div>
           </div>

           <div className="flex justify-center gap-4">
              <button 
                onClick={() => setShowReview(!showReview)}
                className="px-6 py-3 rounded-full border-2 border-gray-200 font-semibold text-gray-700 hover:bg-gray-50 transition flex items-center gap-2"
              >
                 <HelpCircle size={18} /> {showReview ? 'Hide Answers' : 'Review Answers'}
              </button>
              <button 
                onClick={resetQuiz}
                className="px-8 py-3 rounded-full bg-gray-900 text-white font-semibold hover:bg-gray-800 transition flex items-center gap-2"
              >
                <RotateCcw size={18} /> New Exam
              </button>
           </div>
        </div>

        {/* Detailed Review */}
        {showReview && (
           <div className="space-y-6 animate-fade-in-up">
              {examQuestions.map((q, idx) => {
                 const userAns = answers[q.id];
                 const isCorrect = userAns === q.correctAnswer;
                 const isSkipped = userAns === undefined;
                 
                 return (
                   <div key={q.id} className={`p-6 rounded-xl border-l-4 shadow-sm bg-white ${
                      isCorrect ? 'border-l-green-500' : isSkipped ? 'border-l-gray-400' : 'border-l-red-500'
                   }`}>
                      <div className="flex justify-between items-start mb-4">
                         <h4 className="text-lg font-bold text-gray-800"><span className="text-gray-400 mr-2">{idx + 1}.</span> {q.question}</h4>
                         {isCorrect && <span className="bg-green-100 text-green-700 px-2 py-1 rounded text-xs font-bold">Correct</span>}
                         {!isCorrect && !isSkipped && <span className="bg-red-100 text-red-700 px-2 py-1 rounded text-xs font-bold">Wrong</span>}
                         {isSkipped && <span className="bg-gray-100 text-gray-700 px-2 py-1 rounded text-xs font-bold">Skipped</span>}
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                         <div className={`p-3 rounded-lg border ${
                            userAns !== undefined 
                              ? (isCorrect ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200')
                              : 'bg-gray-50 border-gray-200'
                         }`}>
                            <p className="text-xs font-bold uppercase mb-1 text-gray-500">Your Answer</p>
                            <div className="flex items-center gap-2">
                               {userAns !== undefined ? (
                                  <>
                                     {isCorrect ? <CheckCircle size={16} className="text-green-600" /> : <XCircle size={16} className="text-red-600" />}
                                     <span className={isCorrect ? 'text-green-900' : 'text-red-900'}>{q.options[userAns]}</span>
                                  </>
                               ) : (
                                  <span className="text-gray-500 italic">Not Answered</span>
                               )}
                            </div>
                         </div>

                         {!isCorrect && (
                            <div className="p-3 rounded-lg border border-green-200 bg-green-50">
                               <p className="text-xs font-bold uppercase mb-1 text-green-600">Correct Answer</p>
                               <div className="flex items-center gap-2">
                                  <CheckCircle size={16} className="text-green-600" />
                                  <span className="text-green-900">{q.options[q.correctAnswer]}</span>
                               </div>
                            </div>
                         )}
                      </div>
                   </div>
                 );
              })}
           </div>
        )}
      </div>
    );
  };

  return (
    <div className="pt-24 pb-20 min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {step === 'select' && renderSelection()}
        {step === 'quiz' && renderQuiz()}
        {step === 'result' && renderResult()}
      </div>
    </div>
  );
};

export default MCQ;