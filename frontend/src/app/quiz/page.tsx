"use client";

import { useState } from 'react';
import { FiTarget, FiArrowRight, FiShield, FiArrowLeft } from 'react-icons/fi';
import { motion } from 'framer-motion';
import Link from 'next/link';

const questions = [
  "Over the last 2 weeks, how often have you felt little interest or pleasure in doing things?",
  "How often have you felt down, depressed, or hopeless?",
  "How often do you feel nervous, anxious, or on edge?",
  "How often do you feel you are not able to stop or control worrying?",
];

const options = [
  { text: "Not at all", score: 0 },
  { text: "Several days", score: 1 },
  { text: "More than half the days", score: 2 },
  { text: "Nearly every day", score: 3 },
];

export default function Quiz() {
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState<number[]>([]);
  const [result, setResult] = useState<any>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSelect = (score: number) => {
    const newAnswers = [...answers];
    newAnswers[currentQuestion] = score;
    setAnswers(newAnswers);

    if (currentQuestion < questions.length - 1) {
      setTimeout(() => setCurrentQuestion((prev: number) => prev + 1), 300);
    } else {
      submitQuiz(newAnswers);
    }
  };

  const submitQuiz = (finalAnswers: number[]) => {
    setIsSubmitting(true);
    // Simulate API call to process quiz
    setTimeout(() => {
      const totalScore = finalAnswers.reduce((a, b) => a + b, 0);
      let level = 'low';
      let color = 'text-green-500';
      let bg = 'bg-green-500/10';
      
      if (totalScore > 5) {
        level = 'medium';
        color = 'text-yellow-500';
        bg = 'bg-yellow-500/10';
      }
      if (totalScore > 8) {
        level = 'high';
        color = 'text-red-500';
        bg = 'bg-red-500/10';
      }

      setResult({
        level,
        color,
        bg,
        explanation: "Based on your answers, you're experiencing some level of stress or anxiety.",
        recommendation: level === 'high' ? "Consider reaching out to a mental health professional or trying our guided mediation resources." : "Try engaging in relaxing activities like a short walk or breathing exercises."
      });
      setIsSubmitting(false);
    }, 1500);
  };

  const resetQuiz = () => {
    setCurrentQuestion(0);
    setAnswers([]);
    setResult(null);
  };

  return (
    <motion.div initial={{opacity: 0, y: 20}} animate={{opacity: 1, y: 0}} transition={{duration: 0.5}} className="w-full py-4 min-h-[80vh] flex flex-col justify-center">
      
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold text-slate-900 flex justify-center items-center gap-3">
          <FiTarget className="w-8 h-8 text-primary" /> Mental Health Check-in
        </h1>
        <p className="text-slate-500 mt-3 text-balance">Answer a few quick questions to get personalized insights into your wellbeing.</p>
        <div className="flex items-center justify-center gap-2 text-xs text-slate-400 mt-4 flex-wrap">
           <FiShield className="w-4 h-4" /> This is a self-assessment tool, not a medical diagnosis.
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-soft p-8 relative overflow-hidden">
        
        {result ? (
          <motion.div initial={{scale: 0.95, opacity: 0}} animate={{scale: 1, opacity: 1}} transition={{duration: 0.5}} className="text-center">
             <div className={`w-24 h-24 mx-auto rounded-full ${result.bg} flex items-center justify-center mb-6`}>
                <span className={`text-4xl font-bold ${result.color} capitalize`}>{result.level}</span>
             </div>
             <h2 className="text-2xl font-bold text-slate-800 mb-2">Stress Level: {result.level}</h2>
             <p className="text-slate-600 mb-6">{result.explanation}</p>
             
             <div className="bg-slate-50 p-6 rounded-xl text-left border border-slate-100 mb-8">
                <span className="text-sm font-bold uppercase tracking-wider text-slate-500 block mb-2">Recommendation</span>
                <p className="text-slate-700 font-medium">{result.recommendation}</p>
             </div>

             <div className="flex gap-4 justify-center">
                <button onClick={resetQuiz} className="px-6 py-2.5 rounded-full font-medium text-slate-600 bg-slate-100 hover:bg-slate-200 transition-colors">Retake Quiz</button>
                <Link href="/resources" className="px-6 py-2.5 rounded-full font-medium text-white bg-[#25671E] shadow-sm hover:bg-[#1a4a15] transition-colors flex items-center gap-2">
                   View Resources <FiArrowRight className="w-4 h-4" />
                </Link>
             </div>
          </motion.div>
        ) : (
          <div className={`transition-opacity duration-300 ${isSubmitting ? 'opacity-50 pointer-events-none' : 'opacity-100'}`}>
             {/* Progress Bar */}
             <div className="w-full bg-slate-100 h-2 rounded-full mb-8 overflow-hidden">
               <div 
                 className="bg-primary h-full rounded-full transition-all duration-500 ease-out" 
                 style={{ width: `${(currentQuestion / questions.length) * 100}%` }}
               ></div>
             </div>

             <div className="mb-4 text-sm font-semibold text-primary">Question {currentQuestion + 1} of {questions.length}</div>
             
             <h2 className="text-xl sm:text-2xl font-semibold text-slate-800 mb-8 pt-2 min-h-[4rem]">
               {questions[currentQuestion]}
             </h2>

             <div className="grid gap-4">
               {options.map((opt, i) => {
                 const isSelected = answers[currentQuestion] === opt.score;
                 return (
                   <button
                     key={i}
                     onClick={() => handleSelect(opt.score)}
                     className={`w-full text-left px-6 py-4 rounded-xl border-2 transition-all ${
                       isSelected 
                       ? 'border-primary bg-primary/5 text-primary shadow-sm transform scale-[1.01]' 
                       : 'border-slate-100 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50'
                     } font-medium flex justify-between items-center group`}
                   >
                     {opt.text}
                     <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${isSelected ? 'border-primary' : 'border-slate-300 group-hover:border-slate-400'}`}>
                        {isSelected && <div className="w-2.5 h-2.5 bg-primary rounded-full"></div>}
                     </div>
                   </button>
                 );
               })}
             </div>

             <div className="mt-8 pt-6 border-t border-slate-100 flex justify-between items-center text-sm font-medium">
               <button 
                 onClick={() => setCurrentQuestion((prev: number) => Math.max(0, prev - 1))}
                 disabled={currentQuestion === 0}
                 className="flex items-center gap-2 text-slate-400 hover:text-slate-600 disabled:opacity-30 disabled:hover:text-slate-400 transition-colors"
               >
                 <FiArrowLeft className="w-4 h-4" /> Previous
               </button>
               {isSubmitting && <span className="text-primary animate-pulse">Analyzing results...</span>}
             </div>
          </div>
        )}

      </div>
    </motion.div>
  );
}
