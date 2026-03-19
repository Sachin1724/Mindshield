"use client";

import { useState, useEffect } from 'react';
import { 
  FiMusic, FiCompass, FiBookOpen, FiMoon, FiHeart, 
  FiZap, FiActivity, FiArrowRight, FiCheckCircle, 
  FiStar, FiPieChart, FiTrendingUp, FiSettings, FiUser, FiSearch
} from 'react-icons/fi';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ResponsiveContainer, AreaChart, Area, XAxis, YAxis, 
  Tooltip, CartesianGrid, LineChart, Line 
} from 'recharts';

// --- Mock Data ---

const CATEGORIES = [
  { id: 'music', title: "Music Therapy", desc: "Soul-soothing melodies for stress relief", icon: <FiMusic />, gradient: "from-green-500/20 to-emerald-500/10", color: "#25671E" },
  { id: 'yoga', title: "Yoga & Meditation", desc: "Connect your body and mind", icon: <FiCompass />, gradient: "from-[#F2B50B]/20 to-[#F2B50B]/10", color: "#48A111" },
  { id: 'books', title: "Self Growth Books", desc: "Knowledge for a better you", icon: <FiBookOpen />, gradient: "from-amber-500/20 to-orange-500/10", color: "#F2B50B" },
  { id: 'sleep', title: "Sleep Care", desc: "Deep rest for complete recovery", icon: <FiMoon />, gradient: "from-[#25671E]/20 to-[#48A111]/10", color: "#25671E" },
];

const RECOMMENDATIONS = [
  { 
    id: 1, 
    title: "Deep Forest Meditation", 
    desc: "A 15-minute guided session to reduce high stress.", 
    category: "Meditation",
    image: "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&q=80&w=400",
    match: "98% Mood Match",
    tag: "Stress Relief"
  },
  { 
    id: 2, 
    title: "Lo-fi Focus Beats", 
    desc: "Perfect background music for productive afternoons.", 
    category: "Music",
    image: "https://images.unsplash.com/photo-1516280440614-37939bbacd81?auto=format&fit=crop&q=80&w=400",
    match: "92% Mood Match",
    tag: "Concentration"
  },
  { 
    id: 3, 
    title: "The Power of Habit", 
    desc: "Understanding how to rewire your daily routines.", 
    category: "Book",
    image: "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&q=80&w=400",
    match: "85% Mood Match",
    tag: "Growth"
  }
];

const MOOD_TREND_DATA = [
  { day: 'Mon', score: 65 },
  { day: 'Tue', score: 72 },
  { day: 'Wed', score: 68 },
  { day: 'Thu', score: 85 },
  { day: 'Fri', score: 78 },
  { day: 'Sat', score: 90 },
  { day: 'Sun', score: 88 },
];

// --- Components ---

const StatCard = ({ label, value, subtext, icon, color, type }: { label: string, value: string | number, subtext: string, icon: any, color: string, type: 'circle' | 'bar' | 'chart' }) => (
  <div className="bg-white/60 backdrop-blur-xl p-6 rounded-[2.5rem] shadow-soft border border-white/40 flex-1 min-w-[200px]">
    <div className="flex justify-between items-start mb-4">
      <div className={`p-3 rounded-2xl bg-white shadow-sm border border-slate-100 ${color}`}>
        {icon}
      </div>
      <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{label}</div>
    </div>
    <div className="flex flex-col gap-1 mb-2">
      <h3 className="text-3xl font-extrabold text-slate-800 leading-none">{value}</h3>
      <span className="text-xs font-bold text-slate-400">{subtext}</span>
    </div>
    <div className="mt-4">
      {type === 'bar' && (
        <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
          <motion.div initial={{ width: 0 }} animate={{ width: '65%' }} transition={{ duration: 1 }} className="h-full bg-[#48A111] rounded-full" />
        </div>
      )}
      {type === 'circle' && (
        <div className="flex justify-end">
          <svg className="w-14 h-14 transform -rotate-90">
            <circle cx="28" cy="28" r="24" stroke="currentColor" strokeWidth="6" fill="transparent" className="text-slate-100" />
            <circle cx="28" cy="28" r="24" stroke="currentColor" strokeWidth="6" strokeDasharray={150.8} strokeDashoffset={150.8 * (1 - 0.75)} strokeLinecap="round" fill="transparent" className="text-[#48A111]" />
          </svg>
        </div>
      )}
    </div>
  </div>
);

export default function WellnessDashboard() {
  const [mounted, setMounted] = useState(false);
  const [recommendations, setRecommendations] = useState<any[]>([]);
  const [loadingRecs, setLoadingRecs] = useState(true);

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    fetchRecommendations();
  }, []);

  const fetchRecommendations = async () => {
    try {
      const res = await fetch('http://localhost:5000/api/resources', {
         headers: {
           'Authorization': `Bearer ${localStorage.getItem('token')}`
         }
      });
      const data = await res.json();
      setRecommendations(data);
    } catch (err) {
      console.error("Failed to fetch recommendations:", err);
    } finally {
      setLoadingRecs(false);
    }
  };

  if (!mounted) return null;

  return (
    <div className="max-w-[1600px] mx-auto p-4 md:p-8 space-y-10 font-sans text-slate-800">
      
      {/* HEADER SECTION */}
      <header className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 px-4">
        <div className="space-y-2">
          <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight text-slate-900 flex items-center gap-3">
            Good Evening, Sachin <FiUser className="text-[#25671E] w-10 h-10" />
          </h1>
          <p className="text-lg text-slate-500 font-medium">
            Let's improve your mental wellness today.
          </p>
        </div>
        
        <div className="flex items-center gap-4 bg-white/60 backdrop-blur-md p-2 rounded-[2rem] border border-white/40 shadow-soft">
           <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#25671E] to-[#48A111] flex items-center justify-center text-white shadow-lg">
              <FiUser className="w-6 h-6"/>
           </div>
           <div className="pr-4">
              <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Premium Member</p>
              <p className="text-sm font-bold text-slate-800">Sachin's Profile</p>
           </div>
           <button className="p-3 hover:bg-slate-100 rounded-2xl transition-colors">
              <FiSettings className="w-5 h-5 text-slate-500"/>
           </button>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        
        {/* MAIN CONTENT (Column 1-8) */}
        <div className="lg:col-span-8 space-y-12">
          
          {/* OVERVIEW CARDS */}
          <section className="grid grid-cols-1 md:grid-cols-3 gap-6 px-4">
            <StatCard label="Mood Score" value="75" subtext="Optimal" icon={<FiHeart />} color="text-red-500" type="circle" />
            <StatCard label="Stress Level" value="Medium" subtext="Manageable" icon={<FiZap />} color="text-amber-500" type="bar" />
            <StatCard label="Sleep Quality" value="8.2" subtext="Hours" icon={<FiActivity />} color="text-indigo-500" type="chart" />
          </section>

          {/* QUICK ACTIONS */}
          <section className="flex flex-wrap gap-4 px-4">
            <button className="flex-1 min-w-[140px] bg-[#25671E] text-white p-4 rounded-3xl font-bold flex items-center justify-center gap-2 shadow-xl shadow-green-100 hover:scale-105 active:scale-95 transition-all">
              <FiMusic /> Start Music
            </button>
            <button className="flex-1 min-w-[140px] bg-white text-slate-700 p-4 rounded-3xl font-bold flex items-center justify-center gap-2 border border-slate-100 hover:bg-slate-50 transition-all shadow-soft overflow-hidden relative group">
              <div className="absolute inset-0 bg-emerald-50 content-[''] translate-y-full group-hover:translate-y-0 transition-transform duration-300 -z-1" />
              <FiCompass className="text-emerald-500" /> Start Meditation
            </button>
            <button className="flex-1 min-w-[140px] bg-slate-900 text-white p-4 rounded-3xl font-bold flex items-center justify-center gap-2 shadow-xl hover:scale-105 active:scale-95 transition-all">
              <FiMoon /> Sleep Mode
            </button>
          </section>

          {/* CATEGORIES SECTION */}
          <section className="space-y-6 px-4">
            <div className="flex justify-between items-end">
              <h2 className="text-2xl font-bold text-slate-900">Mental Wellness Hub</h2>
              <button className="text-sm font-bold text-[#25671E] flex items-center gap-1 hover:gap-2 transition-all">View All <FiArrowRight/></button>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {CATEGORIES.map((cat) => (
                <motion.div 
                  key={cat.id}
                  whileHover={{ y: -8 }}
                  className={`p-6 bg-gradient-to-br ${cat.gradient} rounded-[2rem] border border-white/40 shadow-sm flex flex-col items-center text-center group cursor-pointer`}
                >
                  <div className="mb-4 p-5 bg-white rounded-[2rem] shadow-soft text-3xl" style={{ color: cat.color }}>
                    {cat.icon}
                  </div>
                  <h4 className="text-base font-extrabold text-slate-800 mb-2 w-full">{cat.title}</h4>
                  <p className="text-xs text-slate-500 font-medium leading-relaxed opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                    {cat.desc}
                  </p>
                </motion.div>
              ))}
            </div>
          </section>

          {/* AI RECOMMENDATIONS */}
          <section className="space-y-6 px-4">
            <div className="flex justify-between items-end">
              <div>
                <h2 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
                  AI Recommended For You <FiStar className="text-[#25671E] w-5 h-5" />
                </h2>
                <p className="text-sm text-slate-500 font-medium">Based on your mood and activity</p>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {RECOMMENDATIONS.map((res) => (
                <div key={res.id} className="bg-white rounded-[2.5rem] overflow-hidden shadow-soft border border-slate-100 group cursor-pointer hover:shadow-2xl transition-all duration-500">
                  <div className="relative h-48 overflow-hidden">
                    <img src={res.image} alt={res.title} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                    <div className="absolute top-4 left-4 bg-white/90 backdrop-blur-md px-3 py-1 rounded-full text-[10px] font-bold text-blue-600 shadow-sm">
                      {res.category}
                    </div>
                    <div className="absolute bottom-4 left-4 bg-slate-900/80 backdrop-blur-md px-3 py-1 rounded-full text-[10px] font-bold text-white shadow-sm flex items-center gap-1">
                      <FiStar className="text-yellow-400 fill-yellow-400 w-2.5 h-2.5" /> High Match
                    </div>
                  </div>
                  <div className="p-8 space-y-4">
                    <div className="flex justify-between items-center">
                       <span className="text-xs font-bold text-[#25671E] uppercase tracking-widest">{res.tag}</span>
                       <span className="text-xs font-bold text-[#48A111]">{res.match}</span>
                    </div>
                    <h4 className="text-xl font-bold text-slate-800 leading-tight">{res.title}</h4>
                    <p className="text-sm text-slate-500 leading-relaxed line-clamp-3">{res.desc}</p>
                    <button className="w-full py-4 bg-slate-50 hover:bg-[#25671E] hover:text-white rounded-2xl text-xs font-bold transition-all mt-4 shadow-sm">
                       Explore Module
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>

        </div>

        {/* ANALYTICS PANEL (Column 9-12) */}
        <aside className="lg:col-span-4 space-y-8">
          
          <div className="bg-white/60 backdrop-blur-xl p-8 rounded-[3rem] shadow-soft border border-white/40 space-y-8">
            <div>
              <h3 className="text-xl font-bold text-slate-900 mb-1">Weekly Insights</h3>
              <p className="text-xs text-slate-500 font-medium">Your progress over the last 7 days</p>
            </div>

            {/* CHART */}
            <div className="h-48 w-full -ml-4">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={MOOD_TREND_DATA}>
                  <defs>
                    <linearGradient id="colorMood" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#3B82F6" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                  <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 700, fill: '#94A3B8' }} dy={10} />
                  <Tooltip 
                    contentStyle={{ borderRadius: '1rem', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)' }}
                    itemStyle={{ fontSize: '12px', fontWeight: 700, color: '#3B82F6' }}
                  />
                  <Area type="monotone" dataKey="score" stroke="#3B82F6" strokeWidth={3} fillOpacity={1} fill="url(#colorMood)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>

            {/* AI INSIGHT BOX */}
            <div className="bg-[#F7F0F0] p-6 rounded-[2rem] border border-green-100 flex gap-4">
               <div className="shrink-0 w-10 h-10 bg-white rounded-2xl shadow-sm flex items-center justify-center text-[#25671E]">
                  <FiTrendingUp className="w-5 h-5" />
               </div>
               <div>
                  <p className="text-[11px] font-bold text-[#25671E] uppercase tracking-widest mb-1">AI Recommendation</p>
                  <p className="text-sm text-slate-700 font-medium leading-relaxed">
                    Your stress levels peaked on Wednesday. We've updated your meditation sessions to include more breathing exercises.
                  </p>
               </div>
            </div>

            <div className="space-y-4">
               <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest px-2">Achievement Progress</h4>
               <div className="bg-white p-4 rounded-[2rem] border border-slate-50 shadow-sm flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-orange-100 text-orange-600 flex items-center justify-center font-bold text-lg">7d</div>
                  <div className="flex-1">
                     <p className="text-xs font-bold text-slate-800">Mindfulness Streak</p>
                     <div className="w-full h-1 bg-slate-100 rounded-full mt-2">
                        <div className="w-3/4 h-full bg-orange-500 rounded-full" />
                     </div>
                  </div>
                  <FiStar className="text-orange-400 fill-orange-400" />
               </div>
            </div>

            <button className="w-full py-4 bg-slate-900 text-white rounded-[2rem] font-bold text-sm shadow-xl hover:shadow-2xl transition-all">
               View Full Report
            </button>
          </div>

          {/* SECONDARY ACTION */}
          <div className="bg-gradient-to-br from-[#25671E] to-[#48A111] p-8 rounded-[3rem] text-white shadow-2xl relative overflow-hidden group">
             <div className="relative z-10 space-y-4">
               <h3 className="text-xl font-bold">Try Professional Help</h3>
               <p className="text-sm text-white/80 leading-relaxed">
                 Seamlessly connect with a certified therapist for personalized 1:1 sessions.
               </p>
               <button className="bg-white text-[#25671E] px-6 py-3 rounded-2xl font-bold text-xs shadow-lg hover:scale-105 transition-all">
                 Book Appointment
               </button>
             </div>
             <FiHeart className="absolute -bottom-6 -right-6 w-32 h-32 text-white/10 rotate-12 group-hover:scale-110 transition-transform duration-700" />
          </div>

        </aside>

      </div>

    </div>
  );
}
