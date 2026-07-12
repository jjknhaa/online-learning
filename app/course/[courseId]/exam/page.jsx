"use client"
import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import axios from 'axios';
import { useUser } from '@clerk/nextjs'; 
import { Loader2, CheckCircle2, AlertTriangle, ArrowRight, Award, RefreshCw, XCircle } from 'lucide-react';

// Fisher-Yates Immutable Shuffling Utility Block
const shuffleOptionsArray = (array) => {
  if (!array || !Array.isArray(array)) return [];
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
};

function CourseExamPage() {
  const { courseId } = useParams();
  const router = useRouter();
  const { user } = useUser(); 
  
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [questions, setQuestions] = useState([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [examFinished, setExamFinished] = useState(false);
  const [finalScore, setFinalScore] = useState(0);
  const [reviewList, setReviewList] = useState([]); 

  useEffect(() => {
    if (courseId) {
      loadOrCreateExam();
    }
  }, [courseId]);

  const loadOrCreateExam = async () => {
    if (!courseId) return;
    setLoading(true);
    try {
      const examResponse = await axios.post('/api/get-course-exam', {
        courseId: courseId,
        courseName: "Your Generated Course Track", 
        courseLayout: [] 
      });

      if (examResponse.data?.success) {
        const incomingQuestions = examResponse.data.questions || [];
        
        // ✨ DYNAMIC SHUFFLE LAYER: Shuffles options completely clean every single visit
        const thoroughlyShuffledQuestions = incomingQuestions.map((q) => ({
          ...q,
          options: shuffleOptionsArray(q.options)
        }));

        setQuestions(thoroughlyShuffledQuestions);
      } else {
        throw new Error("Backend response marked success as false");
      }
    } catch (error) {
      console.error("Failed compiling hyper-focused final evaluation tracking metrics:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleOptionSelect = (optionString) => {
    const currentQuestion = questions[currentQuestionIndex];
    if (!currentQuestion) return;
    
    setSelectedAnswers({
      ...selectedAnswers,
      [currentQuestion.questionId]: optionString
    });
  };

  const handleNext = () => {
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
    }
  };

  const handlePrevious = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(prev => prev - 1);
    }
  };

  const handleSubmitExam = async () => {
    setSubmitting(true);
    try {
      let correctCount = 0;
      
      const generatedReview = questions.map((q) => {
        const selected = selectedAnswers[q.questionId] || "Skipped";
        const isCorrect = selected === q.correctAnswer;
        
        if (isCorrect) correctCount++;

        return {
          questionText: q.questionText,
          options: q.options || [],
          selectedAnswer: selected,
          correctAnswer: q.correctAnswer,
          isCorrect: isCorrect
        };
      });

      const userIdentifier = user?.primaryEmailAddress?.emailAddress;

      if (!userIdentifier) {
        alert("Authentication error: Could not verify your profile email.");
        return;
      }

      const response = await axios.post('/api/update-exam-score', {
        courseId: courseId,
        userId: userIdentifier, 
        score: correctCount,
        totalQuestions: questions.length,
        examReview: generatedReview 
      });

      if (response.data?.success) {
        setFinalScore(correctCount);
        setReviewList(generatedReview); 
        setExamFinished(true);
      }
    } catch (error) {
      console.error("Failed updating permanent user dashboard records status row:", error);
      alert("Something went wrong saving your score. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50/50 gap-4 p-4 text-center">
        <Loader2 className="animate-spin text-purple-600" size={36} />
        <div className="max-w-xs sm:max-w-none">
          <h3 className="text-sm sm:text-base font-semibold text-gray-800">Analyzing Your Stored Chapters...</h3>
          <p className="text-[11px] sm:text-xs text-gray-400 mt-1">Gemini is gathering your exact database course text to compile custom matching questions.</p>
        </div>
      </div>
    );
  }

  if (questions.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50/50 p-4 text-center">
        <AlertTriangle className="text-amber-500 mb-2" size={36} />
        <h3 className="text-sm sm:text-base font-bold text-gray-800">Exam Blueprint Out of Sync</h3>
        <p className="text-[11px] sm:text-xs text-gray-500 max-w-sm mt-1">We couldn't parse structured questions directly tied to your database topics. Let's try re-reading the data matrix track.</p>
        <button onClick={loadOrCreateExam} className="mt-4 flex items-center gap-2 border border-gray-200 px-4 py-2 text-xs font-semibold rounded-lg bg-white shadow-xs hover:bg-gray-50 cursor-pointer">
          <RefreshCw size={12} /> Retry Mapping Stored Data
        </button>
      </div>
    );
  }

  if (examFinished) {
    const passingThreshold = Math.ceil(questions.length / 2);
    const passed = finalScore >= passingThreshold;

    return (
      <div className="min-h-screen bg-gray-50/30 flex items-center justify-center p-4 sm:p-12">
        <div className="max-w-2xl w-full bg-white border border-gray-100 rounded-2xl shadow-md p-5 sm:p-8 flex flex-col items-center">
          <div className={`w-14 h-14 sm:w-16 sm:h-16 rounded-full flex items-center justify-center ${passed ? 'bg-emerald-50 text-emerald-600' : 'bg-amber-50 text-amber-600'} mb-4`}>
            <Award size={32} className="sm:w-[36px] sm:h-[36px]" />
          </div>
          <h1 className="text-xl sm:text-2xl font-bold text-gray-900">Exam Complete!</h1>
          <p className="text-xs sm:text-sm text-gray-500 mt-1">Based directly on your generated module materials:</p>
          
          <div className="my-4 sm:my-6 px-4 py-3 sm:px-6 sm:py-4 bg-gray-50 border border-gray-100/80 rounded-xl w-full text-center">
            <span className="text-[10px] sm:text-xs font-bold text-gray-400 uppercase tracking-widest">Final Score</span>
            <h2 className="text-3xl sm:text-4xl font-black text-gray-800 mt-1">
              {finalScore} <span className="text-lg sm:text-xl text-gray-400 font-medium">/ {questions.length}</span>
            </h2>
            <p className={`text-[11px] sm:text-xs font-semibold mt-2 ${passed ? 'text-emerald-600' : 'text-amber-600'}`}>
              {passed ? "🎉 Dynamic Track Successfully Verified!" : `⚠️ Review your material and try again to score ${passingThreshold} or above.`}
            </p>
          </div>

          <div className="w-full text-left space-y-4 mb-6 max-h-[400px] overflow-y-auto pr-1">
            <h3 className="text-sm font-bold text-gray-700 tracking-wide uppercase">Question Review & Explanations:</h3>
            {reviewList.map((item, idx) => (
              <div 
                key={idx} 
                className={`p-4 rounded-xl border transition-all ${
                  item.isCorrect ? "bg-emerald-50/40 border-emerald-100" : "bg-rose-50/40 border-rose-100"
                }`}
              >
                <div className="flex gap-2 items-start">
                  {item.isCorrect ? (
                    <CheckCircle2 className="text-emerald-600 shrink-0 mt-0.5" size={16} />
                  ) : (
                    <XCircle className="text-rose-500 shrink-0 mt-0.5" size={16} />
                  )}
                  <p className="text-xs sm:text-sm font-semibold text-gray-800 leading-snug">
                    {idx + 1}. {item.questionText}
                  </p>
                </div>
                
                <div className="mt-2.5 ml-6 space-y-1 text-xs">
                  <p className={item.isCorrect ? "text-emerald-700 font-medium" : "text-rose-700 font-medium"}>
                    Your Choice: <span className="font-bold">{item.selectedAnswer}</span>
                  </p>
                  {!item.isCorrect && (
                    <p className="text-gray-600 font-medium">
                      Correct Target Answer: <span className="text-emerald-600 font-bold">{item.correctAnswer}</span>
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>

          <button 
            onClick={() => router.push('/workspace/my-courses')}
            className="w-full bg-purple-600 hover:bg-purple-700 text-white font-medium py-2.5 rounded-xl text-xs sm:text-sm transition-colors cursor-pointer shadow-xs"
          >
            Return to Dashboard Layout
          </button>
        </div>
      </div>
    );
  }

  const currentQuestion = questions[currentQuestionIndex] || {};
  const userSelectedChoice = currentQuestion.questionId ? selectedAnswers[currentQuestion.questionId] : undefined;
  const optionsList = currentQuestion.options || [];

  return (
    <div className="min-h-screen bg-gray-50/40 py-4 sm:py-12 px-3 sm:px-4">
      <div className="max-w-2xl mx-auto bg-white border border-gray-100 rounded-2xl shadow-xs overflow-hidden">
        
        <div className="bg-purple-600 px-4 py-4 sm:px-6 text-white flex flex-col gap-3 sm:flex-row sm:justify-between sm:items-center">
          <div>
            <h2 className="font-bold text-sm sm:text-base leading-tight">Course Content Examination</h2>
            <p className="text-[10px] sm:text-xs text-purple-100/90 mt-0.5">Questions are generated strictly from your studied chapters text.</p>
          </div>
          <span className="text-[10px] sm:text-xs font-bold bg-purple-700 border border-purple-400/30 px-2.5 py-1.5 rounded-lg tracking-wider self-start sm:self-auto">
            QUESTION {currentQuestionIndex + 1} OF {questions.length}
          </span>
        </div>

        <div className="p-4 sm:p-6">
          <h3 className="font-semibold text-gray-800 text-sm sm:text-base leading-snug mb-4 sm:mb-5">
            {currentQuestion.questionText || "Loading assessment prompt..."}
          </h3>

          <div className="flex flex-col gap-2.5 sm:gap-3">
            {optionsList.map((option, idx) => {
              const isSelected = userSelectedChoice === option;
              return (
                <button
                  key={idx}
                  onClick={() => handleOptionSelect(option)}
                  className={`w-full text-left p-3 sm:p-3.5 rounded-xl border text-xs sm:text-sm transition-all cursor-pointer flex items-center justify-between gap-3 group
                    ${isSelected 
                      ? 'border-purple-600 bg-purple-50/60 font-medium text-purple-900 shadow-xs' 
                      : 'border-gray-200 hover:bg-gray-50/80 text-gray-700'
                    }`}
                >
                  <span className="leading-snug break-words flex-1">{option}</span>
                  <div className={`w-4 h-4 rounded-full border flex items-center justify-center transition-colors shrink-0
                    ${isSelected ? 'border-purple-600 bg-purple-600 text-white' : 'border-gray-300 group-hover:border-gray-400'}`}
                  >
                    {isSelected && <div className="w-1.5 h-1.5 bg-white rounded-full" />}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="px-4 py-3 sm:px-6 sm:py-4 bg-gray-50 border-t border-gray-100 flex justify-between items-center gap-2">
          <button
            disabled={currentQuestionIndex === 0 || submitting}
            onClick={handlePrevious}
            className="px-3 py-2 border border-gray-200 rounded-lg text-xs font-bold text-gray-600 bg-white hover:bg-gray-50 transition-all disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer whitespace-nowrap"
          >
            ← Back
          </button>

          {currentQuestionIndex < questions.length - 1 ? (
            <button
              disabled={!userSelectedChoice}
              onClick={handleNext}
              className="px-3 py-2 bg-purple-600 text-white rounded-lg text-xs font-bold hover:bg-purple-700 transition-all disabled:bg-purple-300 disabled:cursor-not-allowed flex items-center gap-1 cursor-pointer shadow-xs whitespace-nowrap"
            >
              Next <ArrowRight size={12} />
            </button>
          ) : (
            <button
              disabled={Object.keys(selectedAnswers).length < questions.length || submitting}
              onClick={handleSubmitExam}
              className="px-3 py-2 bg-emerald-600 text-white rounded-lg text-xs font-bold hover:bg-emerald-700 transition-all disabled:bg-emerald-300 disabled:cursor-not-allowed flex items-center gap-1.5 cursor-pointer shadow-xs"
            >
              {submitting ? (
                <>
                  <Loader2 className="animate-spin" size={12} /> Processing...
                </>
              ) : (
                <>
                  <CheckCircle2 size={12} /> <span className="hidden sm:inline">Submit Assessment</span><span className="sm:hidden">Submit</span>
                </>
              )}
            </button>
          )}
        </div>

      </div>
    </div>
  );
}

export default CourseExamPage;