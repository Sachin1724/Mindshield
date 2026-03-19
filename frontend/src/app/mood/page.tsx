"use client";

import { useState, useEffect } from 'react';
import { 
  FiSmile, FiFrown, FiMeh, FiArrowRight, FiActivity, 
  FiBriefcase, FiHeart, FiZap, FiMoon, FiBookOpen, 
  FiCalendar, FiX, FiTrendingUp, FiInfo 
} from 'react-icons/fi';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ResponsiveContainer, LineChart, Line, XAxis, YAxis, 
  Tooltip as RechartsTooltip, CartesianGrid, AreaChart, Area 
} from 'recharts';

// --- Constants & Types ---

const MOODS = [
  { score: 1, label: "Very Low", emoji: "😭", color: "#D32F2F", bg: "bg-red-50", glow: "shadow-red-200" },
  { score: 2, label: "Low", emoji: "😞", color: "#F57C00", bg: "bg-orange-50", glow: "shadow-orange-200" },
  { score: 3, label: "Neutral", emoji: "😐", color: "#F2B50B", bg: "bg-yellow-50", glow: "shadow-yellow-200" },
  { score: 4, label: "Good", emoji: "🙂", color: "#48A111", bg: "bg-[#F0F7F0]", border: "border-green-100", glow: "shadow-green-100" },
  { score: 5, label: "Happy", emoji: "😄", color: "#25671E", bg: "bg-[#F7F0F0]", border: "border-green-100", glow: "shadow-green-200" },
];

const TAGS = [
  { id: 'work', label: 'Work', icon: FiBriefcase },
  { id: 'health', label: 'Health', icon: FiZap },
  { id: 'sleep', label: 'Sleep', icon: FiMoon },
  { id: 'study', label: 'Study', icon: FiBookOpen },
  { id: 'relationship', label: 'Relationship', icon: FiHeart },
];

interface MoodEntry {
  date: string;
  score: number;
  intensity: number;
  tags: string[];
  note: string;
  aiInsight?: string;
}

// --- Helper Functions ---

const getDaysInMonth = (year: number, month: number) => new Date(year, month + 1, 0).getDate();
const getFirstDayOfMonth = (year: number, month: number) => new Date(year, month, 1).getDay();

export default function MoodTracker() {
  const [mounted, setMounted] = useState(false);
  const [selectedMood, setSelectedMood] = useState<number>(3);
  const [intensity, setIntensity] = useState<number>(5);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [note, setNote] = useState('');
  const [history, setHistory] = useState<MoodEntry[]>([]);
  const [selectedDay, setSelectedDay] = useState<MoodEntry | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Calendar State
  const [currentDate] = useState(new Date());
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  useEffect(() => {
    // Mock historical data
    const days = getDaysInMonth(year, month);
    const mockData: MoodEntry[] = Array.from({ length: days }, (_, i) => ({
      date: `${year}-${String(month + 1).padStart(2, '0')}-${String(i + 1).padStart(2, '0')}`,
      score: Math.floor(Math.random() * 5) + 1,
      intensity: Math.floor(Math.random() * 10) + 1,
      tags: [TAGS[Math.floor(Math.random() * TAGS.length)].label],
      note: "Mindful reflection on the day's events.",
      aiInsight: "Your patterns suggest that physical activity significantly boosts your resilience."
    }));
    setHistory(mockData);
    setMounted(true);
  }, [year, month]);

  const toggleTag = (label: string) => {
    setSelectedTags(prev => 
      prev.includes(label) ? prev.filter(t => t !== label) : [...prev, label]
    );
  };

  const handleSave = () => {
    const todayStr = new Date().toISOString().split('T')[0];
    const newEntry: MoodEntry = {
      date: todayStr,
      score: selectedMood,
      intensity,
      tags: selectedTags,
      note,
      aiInsight: "Journaling consistently helps provide deeper clarity into emotional triggers."
    };
    setHistory(prev => {
      const filtered = prev.filter(e => e.date !== todayStr);
      return [newEntry, ...filtered];
    });
    // Reset form
    alert("Mood saved successfully!");
  };

  if (!mounted) return <div className="p-8 text-center text-slate-500">Initializing Mood System...</div>;

  const weeklyTrendData = history.slice(0, 7).map(e => ({ day: e.date.split('-')[2], score: e.score }));

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="w-full max-w-6xl mx-auto py-6 flex flex-col gap-8 pb-20 px-4">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-4xl font-extrabold text-[#37352F] tracking-tight flex items-center gap-3">
             Mood Explorer <FiActivity className="text-[#25671E]" />
          </h1>
          <p className="text-[#787774] font-medium mt-1">Harness AI to understand your emotional patterns.</p>
        </div>
        <div className="bg-white p-6 rounded-3xl shadow-soft border border-[#EDEDEB] flex items-center gap-6">
           <div className="w-14 h-14 bg-[#F2B50B]/10 rounded-2xl flex items-center justify-center text-[#F2B50B]">
              <FiTrendingUp className="w-7 h-7" />
           </div>
           <div>
              <div className="text-[10px] font-bold text-[#9A9A97] uppercase tracking-widest">Monthly Wellness</div>
              <div className="text-2xl font-black text-[#37352F]">84% <span className="text-sm text-[#48A111]">+5%</span></div>
           </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* LEFT COLUMN: Input Section */}
        <div className="lg:col-span-5 flex flex-col gap-8">
          
          {/* Mood Input Card */}
          <div className="bg-white rounded-[2.5rem] p-8 shadow-soft border border-slate-50 flex flex-col gap-8 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full blur-3xl -mr-16 -mt-16"></div>
            
            <section>
              <h3 className="text-lg font-bold text-slate-800 mb-6 flex items-center gap-2">
                1. How are you feeling?
              </h3>
              <div className="flex justify-between items-center bg-slate-50/50 p-2 rounded-3xl border border-slate-100">
                {MOODS.map((m) => {
                  const isActive = selectedMood === m.score;
                  return (
                    <button
                      key={m.score}
                      onClick={() => setSelectedMood(m.score)}
                      className={`relative group flex flex-col items-center gap-2 p-3 rounded-2xl transition-all duration-300 ${
                        isActive ? `${m.bg} ${m.glow} shadow-xl scale-110 z-10` : 'hover:scale-105'
                      }`}
                    >
                      <span className={`text-3xl transition-transform duration-300 ${isActive ? 'scale-125' : 'grayscale group-hover:grayscale-0'}`}>
                        {m.emoji}
                      </span>
                      <span className={`text-[10px] font-bold uppercase tracking-wider ${isActive ? 'text-[#25671E]' : 'text-[#9A9A97] opacity-0 group-hover:opacity-100'}`}>
                        {m.label}
                      </span>
                      {isActive && (
                        <motion.div layoutId="active-glow" className="absolute inset-0 rounded-2xl ring-2 ring-[#25671E]/20 pointer-events-none" />
                      )}
                    </button>
                  );
                })}
              </div>
            </section>

            <section>
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-bold text-[#37352F]">2. Intensity</h3>
                <span className="text-sm font-bold text-[#25671E] bg-[#25671E]/10 px-3 py-1 rounded-lg">{intensity} / 10</span>
              </div>
              <input 
                type="range" min="1" max="10" 
                value={intensity} onChange={(e) => setIntensity(parseInt(e.target.value))}
                className="w-full h-2 bg-[#F7F6F3] rounded-lg appearance-none cursor-pointer accent-[#25671E]" 
              />
              <div className="flex justify-between mt-2 text-[10px] font-bold text-slate-400 uppercase tracking-widest px-1">
                <span>Calm</span>
                <span>Intense</span>
              </div>
            </section>

            <section>
              <h3 className="text-lg font-bold text-slate-800 mb-4">3. What's influencing you?</h3>
              <div className="flex flex-wrap gap-2">
                {TAGS.map((tag) => {
                  const isSelected = selectedTags.includes(tag.label);
                  return (
                    <button
                      key={tag.id}
                      onClick={() => toggleTag(tag.label)}
                      className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold transition-all border ${
                        isSelected 
                        ? 'bg-[#25671E] text-white border-[#25671E] shadow-md' 
                        : 'bg-white text-[#37352F] border-[#EDEDEB] hover:border-[#25671E]/30'
                      }`}
                    >
                      <tag.icon className="w-4 h-4" /> {tag.label}
                    </button>
                  );
                })}
              </div>
            </section>

            <section>
              <h3 className="text-lg font-bold text-slate-800 mb-4">4. Additional Notes</h3>
              <textarea 
                rows={3}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="What's making you feel this way?"
                className="w-full bg-[#F7F6F3] border border-[#EDEDEB] rounded-2xl p-4 text-sm font-medium focus:ring-2 focus:ring-[#25671E]/20 focus:border-[#25671E] outline-none transition-all resize-none placeholder:text-[#9A9A97]"
              />
            </section>

            <button 
              onClick={handleSave}
              className="group w-full bg-[#25671E] text-white py-4 rounded-2xl font-bold shadow-lg shadow-[#25671E]/30 hover:shadow-xl hover:-translate-y-0.5 transition-all flex items-center justify-center gap-2 overflow-hidden relative"
            >
              <div className="absolute inset-0 bg-white/10 translate-y-full group-hover:translate-y-0 transition-transform duration-300"></div>
              <span className="relative">Save Mood Entry</span>
              <FiArrowRight className="relative group-hover:translate-x-1 transition-transform" />
            </button>
          </div>

          {/* Weekly Mini Chart */}
          <div className="bg-white rounded-[2.5rem] p-6 shadow-soft border border-slate-50">
             <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-6 px-2">Last 7 Days Trend</h3>
             <div className="h-40 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={weeklyTrendData}>
                    <defs>
                      <linearGradient id="colorScore" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#25671E" stopOpacity={0.1}/>
                        <stop offset="95%" stopColor="#25671E" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <Area type="monotone" dataKey="score" stroke="#25671E" strokeWidth={3} fillOpacity={1} fill="url(#colorScore)" />
                    <RechartsTooltip 
                      contentStyle={{ borderRadius: '1rem', border: 'none', boxShadow: '0 4px 15px rgba(0,0,0,0.05)' }}
                      labelStyle={{ fontWeight: 'bold' }}
                    />
                  </AreaChart>
                </ResponsiveContainer>
             </div>
          </div>
        </div>

        {/* RIGHT COLUMN: Calendar Section */}
        <div className="lg:col-span-7 flex flex-col gap-6">
          
          <div className="bg-white rounded-[2.5rem] p-8 shadow-soft border border-slate-50 h-full">
            <div className="flex justify-between items-center mb-8">
              <h3 className="text-2xl font-bold text-slate-800 flex items-center gap-3">
                <FiCalendar className="text-primary" /> {currentDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
              </h3>
              <div className="flex items-center gap-2">
                 <div className="flex gap-1 text-[10px] font-bold text-[#9A9A97] mr-4">
                    <div className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-[#D32F2F]"></div> Low</div>
                    <div className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-[#25671E]"></div> High</div>
                 </div>
                 <button className="p-2 hover:bg-[#F7F6F3] rounded-lg text-[#9A9A97]"><FiInfo /></button>
              </div>
            </div>

            {/* Calendar Grid */}
            <div className="grid grid-cols-7 gap-4">
              {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
                <div key={day} className="text-center text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">
                  {day}
                </div>
              ))}
              
              {/* Padding for first day */}
              {Array.from({ length: getFirstDayOfMonth(year, month) }).map((_, i) => (
                <div key={`empty-${i}`} className="h-14 sm:h-20" />
              ))}

              {/* Day cells */}
              {history.map((dayEntry, i) => {
                const dayNum = i + 1;
                const moodConfig = MOODS.find(m => m.score === dayEntry.score) || MOODS[2];
                
                return (
                  <motion.div
                    key={dayEntry.date}
                    whileHover={{ scale: 1.05 }}
                    onClick={() => {
                      setSelectedDay(dayEntry);
                      setIsModalOpen(true);
                    }}
                    className="relative h-14 sm:h-20 bg-slate-50/50 rounded-2xl p-2 cursor-pointer group border border-transparent hover:border-slate-100 hover:bg-white transition-all flex flex-col items-center justify-center overflow-hidden"
                  >
                    <div className="absolute top-1 right-2 text-[10px] font-bold text-slate-300 group-hover:text-slate-500 transition-colors">{dayNum}</div>
                    <div 
                      className="w-10 h-10 sm:w-12 sm:h-12 rounded-full flex items-center justify-center text-xl sm:text-2xl transition-all shadow-sm"
                      style={{ backgroundColor: `${moodConfig.color}20`, color: moodConfig.color }}
                    >
                      {moodConfig.emoji}
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>

        </div>
      </div>

      <AnimatePresence>
        {isModalOpen && selectedDay && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setIsModalOpen(false)}
              className="absolute inset-0 bg-slate-900/40 backdrop-blur-md"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative w-full max-w-[480px] bg-white rounded-[2.5rem] shadow-2xl z-[101] overflow-hidden border border-[#EDEDEB]"
            >
              <div className="bg-[#25671E] p-6 text-white relative">
                 <button onClick={() => setIsModalOpen(false)} className="absolute top-6 right-6 p-2 hover:bg-white/20 rounded-xl transition-colors">
                    <FiX className="w-5 h-5" />
                 </button>
                 <div className="text-sm font-bold uppercase tracking-widest opacity-70 mb-1">
                   {new Date(selectedDay.date).toLocaleDateString('en-US', { day: 'numeric', month: 'long', year: 'numeric' })}
                 </div>
                 <h2 className="text-2xl font-bold">Daily Insight</h2>
              </div>
              
              <div className="p-8 flex flex-col gap-6">
                 <div className="flex items-center gap-6">
                    <div 
                      className="w-20 h-20 rounded-[1.5rem] flex items-center justify-center text-4xl shadow-lg"
                      style={{ backgroundColor: `${MOODS.find(m => m.score === selectedDay.score)?.color}20` }}
                    >
                       {MOODS.find(m => m.score === selectedDay.score)?.emoji}
                    </div>
                    <div>
                      <div className="text-2xl font-bold text-slate-800">{MOODS.find(m => m.score === selectedDay.score)?.label}</div>
                       <div className="flex items-center gap-3 mt-1">
                         <span className="text-xs font-bold text-[#9A9A97] uppercase">Intensity</span>
                         <div className="h-1.5 w-24 bg-[#F7F6F3] rounded-full">
                            <div className="h-full bg-[#25671E] rounded-full" style={{ width: `${selectedDay.intensity * 10}%` }}></div>
                         </div>
                         <span className="text-xs font-bold text-[#25671E]">{selectedDay.intensity}</span>
                      </div>
                    </div>
                 </div>

                 <div className="space-y-4 pt-4 border-t border-slate-50">
                    <div>
                       <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest block mb-2">Influencing Factors</span>
                       <div className="flex flex-wrap gap-2">
                         {selectedDay.tags.map(t => (
                           <span key={t} className="bg-slate-50 text-slate-600 px-3 py-1.5 rounded-lg text-xs font-bold border border-slate-100">{t}</span>
                         ))}
                       </div>
                    </div>
                    
                    <div>
                       <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest block mb-2">Notes</span>
                       <p className="text-sm text-slate-600 leading-relaxed font-medium italic">"{selectedDay.note}"</p>
                    </div>

                    <div className="bg-[#F7F0F0] p-4 rounded-2xl border border-green-100 flex gap-4">
                       <div className="w-8 h-8 rounded-full bg-[#25671E] flex items-center justify-center text-white shrink-0 shadow-md">
                          <FiActivity className="w-4 h-4" />
                       </div>
                       <div>
                          <span className="text-xs font-bold text-[#25671E] block mb-1">AI Recommendation</span>
                          <p className="text-xs text-slate-600 font-medium leading-relaxed">{selectedDay.aiInsight}</p>
                       </div>
                    </div>
                 </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </motion.div>
  );
}
