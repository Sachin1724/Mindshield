"use client";

import { useState, useEffect } from 'react';
import { 
  FiPlus, FiSearch, FiMaximize2, FiMinimize2, FiCpu, 
  FiMoreVertical, FiTrash2, FiClock, FiStar, 
  FiEdit3, FiChevronRight, FiAlertCircle, FiChevronLeft, FiX, FiCalendar
} from 'react-icons/fi';
import { motion, AnimatePresence } from 'framer-motion';

// --- Types ---

interface JournalEntry {
  _id: string;
  title: string;
  text: string;
  moodScore: number;
  emotions: string[];
  stressLevel: 'low' | 'medium' | 'high';
  suggestion: string;
  insight: string;
  createdAt: string;
}

// --- Constants ---

const MOOD_CONFIG = {
  1: { label: "Very Low", emoji: "😭", color: "text-[#D32F2F]", bg: "bg-red-50", border: "border-read-100" },
  2: { label: "Low", emoji: "😞", color: "text-orange-600", bg: "bg-orange-50", border: "border-orange-100" },
  3: { label: "Neutral", emoji: "😐", color: "text-[#F2B50B]", bg: "bg-yellow-50", border: "border-yellow-100" },
  4: { label: "Good", emoji: "🙂", color: "text-[#48A111]", bg: "bg-[#F0F7F0]", border: "border-green-100" },
  5: { label: "Happy", emoji: "😄", color: "text-[#25671E]", bg: "bg-[#F7F0F0]", border: "border-green-100" },
};

const PROMPTS = [
  "What made today stressful?",
  "What are you grateful for today?",
  "Describe a moment that made you smile.",
  "What's one thing you want to improve tomorrow?"
];

// --- Mini Calendar Component ---

const MiniCalendar = ({ onSelectDate, selectedDate, markers }: { 
  onSelectDate: (d: Date) => void, 
  selectedDate: Date,
  markers: string[] 
}) => {
  const [viewDate, setViewDate] = useState(new Date());
  const year = viewDate.getFullYear();
  const month = viewDate.getMonth();

  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDay = new Date(year, month, 1).getDay();

  const prevMonth = () => setViewDate(new Date(year, month - 1, 1));
  const nextMonth = () => setViewDate(new Date(year, month + 1, 1));

  return (
    <div className="p-4 bg-white rounded-xl border border-[#EDEDEB] text-[#37352F]">
      <div className="flex justify-between items-center mb-4">
        <span className="text-xs font-bold uppercase tracking-wider text-[#787774]">
          {viewDate.toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}
        </span>
        <div className="flex gap-1">
          <button onClick={prevMonth} className="p-1 hover:bg-[#F7F6F3] rounded-md transition-colors"><FiChevronLeft className="w-3.5 h-3.5"/></button>
          <button onClick={nextMonth} className="p-1 hover:bg-[#F7F6F3] rounded-md transition-colors"><FiChevronRight className="w-3.5 h-3.5"/></button>
        </div>
      </div>
      <div className="grid grid-cols-7 gap-1 text-center text-[10px] font-bold text-[#787774] mb-2">
        {['S','M','T','W','T','F','S'].map((d, idx) => <div key={`${d}-${idx}`}>{d}</div>)}
      </div>
      <div className="grid grid-cols-7 gap-1">
        {Array.from({ length: firstDay }).map((_, i) => <div key={`e-${i}`} />)}
        {Array.from({ length: daysInMonth }).map((_, i) => {
          const d = i + 1;
          const dateStr = `${year}-${String(month+1).padStart(2,'0')}-${String(d).padStart(2,'0')}`;
          const isSelected = selectedDate.getDate() === d && selectedDate.getMonth() === month && selectedDate.getFullYear() === year;
          const hasMarker = markers.includes(dateStr);
          
          return (
            <button 
              key={d}
              onClick={() => onSelectDate(new Date(year, month, d))}
              className={`relative h-6 w-6 flex items-center justify-center text-xs rounded-md transition-all ${
                isSelected ? 'bg-[#25671E] text-white font-bold' : 'hover:bg-[#F7F6F3] text-[#37352F]'
              }`}
            >
              {d}
              {hasMarker && !isSelected && <div className="absolute bottom-0.5 left-1/2 -translate-x-1/2 w-1 h-1 bg-[#25671E] rounded-full" />}
            </button>
          );
        })}
      </div>
    </div>
  );
};

// --- Page Component ---

export default function NotionJournal() {
  const [mounted, setMounted] = useState(false);
  const [isFocusMode, setIsFocusMode] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [activeEntry, setActiveEntry] = useState<JournalEntry | null>(null);
  const [history, setHistory] = useState<JournalEntry[]>([]);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [showAIResult, setShowAIResult] = useState(false);
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [isEmojiMenuOpen, setIsEmojiMenuOpen] = useState(false);

  const EMOJI_OPTIONS = ["📔", "📝", "🌱", "🧘", "✨", "🧠", "💡", "📅", "🔥", "🌈", "🌊", "🍃"];

  useEffect(() => {
    setMounted(true);
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    try {
      const res = await fetch('http://localhost:5000/api/journal/history', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      if (res.ok) {
        const data = await res.json();
        setHistory(data);
        if (data.length > 0) {
          setActiveEntry(data[0]);
          setTitle(data[0].title || "Untitled Reflection");
          setContent(data[0].text);
        }
      }
    } catch (err) {
      console.error("Failed to fetch history:", err);
    }
  };

  const startNewEntry = () => {
    const newId = `temp-${Date.now()}`;
    const newEntry: any = {
      _id: newId,
      title: "Untitled",
      text: "",
      moodScore: 3,
      emotions: [],
      stressLevel: "low",
      suggestion: "Start writing to receive AI-powered emotional analysis.",
      insight: "",
      createdAt: new Date().toISOString()
    };
    setHistory(prev => [newEntry, ...prev]);
    setActiveEntry(newEntry);
    setTitle("");
    setContent("");
    setShowAIResult(false);
  };

  const handlePromptClick = (p: string) => {
    setContent(prev => prev + (prev ? "\n\n" : "") + p + "\n");
  };

  const runAnalysis = async () => {
    if (!content) return;
    setIsAnalyzing(true);
    try {
      const res = await fetch('http://localhost:5000/api/journal/analyze', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({ text: content, title })
      });
      
      if (res.ok) {
        const data = await res.json();
        setHistory(prev => [data, ...prev.filter(h => h._id !== activeEntry?._id)]);
        setActiveEntry(data);
        setShowAIResult(true);
      }
    } catch (err) {
      console.error("Analysis failed:", err);
    } finally {
      setIsAnalyzing(false);
    }
  };

  if (!mounted) return null;

  return (
    <div className={`flex h-[calc(100vh-120px)] bg-white rounded-[2.5rem] shadow-soft border border-slate-100 overflow-hidden transition-all duration-500`}>
      
      {/* SIDEBAR (Notion Style) */}
      <AnimatePresence>
        {!isFocusMode && (
          <motion.div 
            initial={{ width: 0, opacity: 0 }} 
            animate={{ width: 260, opacity: 1 }} 
            exit={{ width: 0, opacity: 0 }}
            className="bg-[#F7F6F3] border-r border-[#EDEDEB] flex flex-col shrink-0 overflow-hidden"
          >
            {/* User Info / Identity */}
            <div className="p-4 flex items-center gap-2 group cursor-pointer hover:bg-[#EDEDEB] transition-colors mb-2">
               <div className="w-6 h-6 bg-[#25671E] rounded flex items-center justify-center text-white text-[10px] font-bold">M</div>
               <span className="text-sm font-bold truncate">Sachin's Mindshield</span>
            </div>

            {/* Quick Actions */}
            <div className="px-2 space-y-1">
               <button onClick={startNewEntry} className="w-full flex items-center gap-2 px-3 py-1.5 rounded-lg hover:bg-[#EDEDEB] transition-all text-sm font-medium text-[#787774] hover:text-[#37352F]">
                 <FiPlus className="w-4 h-4"/> New Journal
               </button>
               <button className="w-full flex items-center gap-2 px-3 py-1.5 rounded-lg hover:bg-[#EDEDEB] transition-all text-sm font-medium text-[#787774] hover:text-[#37352F]">
                 <FiSearch className="w-4 h-4"/> Search
               </button>
            </div>

            {/* History List */}
            <div className="mt-6 flex-1 overflow-y-auto px-2 space-y-1 custom-scrollbar">
               <div className="px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-[#9A9A97] mb-1">Journal History</div>
               {history.map(entry => (
                 <button
                   key={entry._id}
                   onClick={() => {
                     setActiveEntry(entry);
                     setTitle(entry.title);
                     setContent(entry.text);
                   }}
                   className={`w-full flex items-center gap-2 p-2 rounded-lg transition-all border border-transparent ${
                     activeEntry?._id === entry._id ? 'bg-white shadow-sm border-[#EDEDEB]' : 'hover:bg-[#EDEDEB]'
                   }`}
                 >
                    <span className="text-lg opacity-80">{MOOD_CONFIG[entry.moodScore as keyof typeof MOOD_CONFIG].emoji}</span>
                    <div className="text-left min-w-0">
                       <h4 className="text-xs font-bold text-[#37352F] truncate">{entry.title || 'Untitled'}</h4>
                       <span className="text-[9px] font-bold text-[#9A9A97] uppercase">{new Date(entry.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</span>
                    </div>
                 </button>
               ))}
            </div>

            {/* MINI CALENDAR (Bottom of Sidebar) */}
            <div className="p-4 border-t border-[#EDEDEB]">
               <MiniCalendar 
                 selectedDate={selectedDate} 
                  onSelectDate={setSelectedDate}
                  markers={history.map(h => h.createdAt.split('T')[0])}
               />
               <div className="mt-4 px-2">
                  <button className="flex items-center gap-2 text-[10px] font-bold text-[#9A9A97] hover:text-[#37352F] transition-colors">
                     <FiClock className="w-3 h-3"/> View archived history
                  </button>
               </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* EDITOR AREA */}
      <div className="flex-1 flex flex-col relative overflow-hidden">
        
        {/* Navigation / Header */}
        <div className="h-12 flex items-center justify-between px-4 border-b border-transparent">
           <div className="flex items-center gap-2 text-xs text-[#787774] font-medium">
              <span>MINDSHIELD</span>
              <FiChevronRight className="w-3 h-3 opacity-30" />
              <span className="text-[#37352F]">Journal</span>
           </div>
           
           <div className="flex items-center gap-1">
              <button 
                onClick={() => setIsFocusMode(!isFocusMode)}
                className="p-1.5 hover:bg-[#F7F6F3] rounded text-[#787774] transition-all"
                title="Focus Mode"
              >
                {isFocusMode ? <FiMinimize2 className="w-4 h-4"/> : <FiMaximize2 className="w-4 h-4"/>}
              </button>
              <button className="p-1.5 hover:bg-[#F7F6F3] rounded text-[#787774] transition-all">
                <FiMoreVertical className="w-4 h-4"/>
              </button>
           </div>
        </div>

        {/* Editor Content */}
        <div className="flex-1 flex overflow-hidden">
           
           <div className="flex-1 flex flex-col p-12 lg:p-20 overflow-y-auto">
              {/* Title & Badge */}
              <div className="flex items-center gap-3 mb-6 relative">
                 <div 
                   onClick={() => setIsEmojiMenuOpen(!isEmojiMenuOpen)}
                   className={`p-2 rounded-xl border border-transparent transition-all hover:bg-[#F7F6F3] cursor-pointer relative`}
                 >
                    <span className="text-3xl lg:text-4xl">{activeEntry ? MOOD_CONFIG[activeEntry.moodScore as keyof typeof MOOD_CONFIG].emoji : "📔"}</span>
                 </div>

                 {/* Emoji Picker Popover */}
                 <AnimatePresence>
                   {isEmojiMenuOpen && (
                     <>
                       <div className="fixed inset-0 z-10" onClick={() => setIsEmojiMenuOpen(false)} />
                       <motion.div 
                         initial={{ opacity: 0, scale: 0.9, y: 10 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.9, y: 10 }}
                         className="absolute top-16 left-0 bg-white border border-[#EDEDEB] shadow-2xl rounded-xl p-4 z-20 w-64"
                       >
                         <div className="text-[10px] font-bold text-[#9A9A97] uppercase mb-3 px-1">Choose an icon</div>
                         <div className="grid grid-cols-4 gap-2">
                           {EMOJI_OPTIONS.map(e => (
                             <button
                               key={e}
                               onClick={() => {
                                 // Emoji selection - visual only for now as mood is AI-determined
                                 setIsEmojiMenuOpen(false);
                               }}
                               className="h-10 w-10 flex items-center justify-center text-2xl hover:bg-[#F7F6F3] rounded-lg transition-colors"
                             >
                               {e}
                             </button>
                           ))}
                         </div>
                       </motion.div>
                     </>
                   )}
                 </AnimatePresence>

                 <input 
                   value={title}
                   onChange={(e) => setTitle(e.target.value)}
                   className="text-3xl lg:text-4xl font-extrabold text-[#37352F] outline-none placeholder:opacity-20 flex-1"
                   placeholder="Untitled"
                 />
                  <div className="px-2 py-0.5 rounded bg-[#F7F6F3] text-[9px] font-bold text-[#787774] uppercase tracking-widest border border-[#EDEDEB]">
                    {activeEntry ? MOOD_CONFIG[activeEntry.moodScore as keyof typeof MOOD_CONFIG].label : "Neutral"} Mood Detected
                  </div>
              </div>

              {/* Prompts */}
              <div className="flex gap-2 mb-10 overflow-x-auto pb-2 scrollbar-hide">
                 {PROMPTS.map((p, i) => (
                   <button 
                     key={i}
                     onClick={() => handlePromptClick(p)}
                     className="flex-shrink-0 bg-[#F7F6F3] text-[#787774] px-3 py-1.5 rounded-lg text-[10px] font-bold border border-transparent hover:border-[#EDEDEB] hover:bg-white transition-all shadow-sm"
                   >
                     {p}
                   </button>
                 ))}
              </div>

              {/* Text Body */}
              <textarea 
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Start writing your thoughts..."
                className="flex-1 text-base lg:text-lg text-[#37352F] leading-7 outline-none resize-none placeholder:text-[#EDEDEB] font-medium"
              />

              {/* Analysis Trigger (Floating or Bottom) */}
              {!showAIResult && content && (
                 <div className="fixed bottom-10 right-10">
                    <button 
                      onClick={runAnalysis}
                      disabled={isAnalyzing}
                      className="bg-[#37352F] text-white px-6 py-3 rounded-full font-bold shadow-2xl hover:scale-110 transition-all flex items-center gap-2"
                    >
                      {isAnalyzing ? <span className="animate-spin text-lg"><FiCpu/></span> : <FiCpu/>}
                      {isAnalyzing ? 'Analyzing Reflection...' : 'Analyze with AI'}
                    </button>
                 </div>
              )}
           </div>

           {/* AI INSIGHT PANEL (Sliding Sidebar) */}
           <AnimatePresence>
            {showAIResult && (
              <motion.div 
                initial={{ x: 380 }} animate={{ x: 0 }} exit={{ x: 380 }}
                className="w-[380px] bg-white border-l border-[#EDEDEB] p-10 flex flex-col gap-8 shadow-2xl overflow-y-auto"
              >
                 <div className="flex justify-between items-center">
                    <h3 className="text-sm font-bold text-[#37352F] flex items-center gap-2 uppercase tracking-widest">
                       AI Emotional Intelligence <FiStar className="text-[#F2B50B] fill-[#F2B50B]" />
                    </h3>
                    <button onClick={() => setShowAIResult(false)} className="text-[#9A9A97] hover:text-[#37352F]"><FiX /></button>
                 </div>

                 <div className="space-y-10">
                    <section>
                       <div className="text-[10px] font-bold text-[#9A9A97] uppercase mb-4">Sentiment Assessment</div>
                       <div className="grid grid-cols-2 gap-3">
                          <div className="p-4 bg-[#F7F6F3] rounded-xl">
                             <span className="text-[9px] font-bold text-[#787774] block mb-1">Estimated Mood</span>
                             <div className={`text-sm font-bold ${activeEntry ? MOOD_CONFIG[activeEntry.moodScore as keyof typeof MOOD_CONFIG].color : ''}`}>
                               {activeEntry ? MOOD_CONFIG[activeEntry.moodScore as keyof typeof MOOD_CONFIG].label : ''}
                             </div>
                          </div>
                          <div className="p-4 bg-[#F7F6F3] rounded-xl">
                             <span className="text-[9px] font-bold text-[#787774] block mb-1">Stress Factor</span>
                             <div className={`text-sm font-bold text-red-500`}>{activeEntry?.stressLevel}</div>
                          </div>
                       </div>
                    </section>

                    <section>
                       <div className="text-[10px] font-bold text-[#9A9A97] uppercase mb-4">Extracted Tags</div>
                       <div className="flex flex-wrap gap-2">
                          {activeEntry?.emotions.map(e => (
                            <span key={e} className="bg-white border border-[#EDEDEB] text-[#37352F] px-2 py-1 rounded text-[10px] font-bold">#{e}</span>
                          ))}
                          <span className="bg-white border border-[#EDEDEB] text-[#37352F] px-2 py-1 rounded text-[10px] font-bold">#SelfReflection</span>
                       </div>
                    </section>

                     <section className="p-6 bg-[#F7F0F0] rounded-2xl border border-green-100 relative">
                        <FiAlertCircle className="absolute top-6 right-6 text-[#25671E] opacity-30" />
                        <div className="text-[10px] font-bold text-[#25671E] uppercase mb-2">Personalized Suggestion</div>
                        <p className="text-sm text-[#37352F] font-medium leading-relaxed italic mb-4">
                           "{activeEntry?.suggestion}"
                        </p>
                        {activeEntry?.insight && (
                          <div className="mt-4 pt-4 border-t border-green-100/50">
                            <div className="text-[10px] font-bold text-[#25671E] uppercase mb-2">Deep Insight</div>
                            <p className="text-xs text-[#37352F] leading-relaxed opacity-80">
                              {activeEntry.insight}
                            </p>
                          </div>
                        )}
                     </section>
                 </div>

                 <div className="mt-auto">
                    <p className="text-[9px] text-[#9A9A97] font-medium leading-relaxed mb-6">
                       AI results are generated based on sentiment patterns and are for informational purposes only. Not a medical assessment.
                    </p>
                    <button className="w-full bg-[#EDEDEB] text-[#37352F] py-3 rounded-xl text-xs font-bold hover:bg-[#DED9D2] transition-colors">
                       Share Reflection
                    </button>
                 </div>
              </motion.div>
            )}
           </AnimatePresence>

        </div>
      </div>

    </div>
  );
}
