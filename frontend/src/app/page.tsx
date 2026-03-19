"use client";

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FiMoreHorizontal, FiPlus, FiChevronDown, FiEdit2, FiMapPin, FiZap } from 'react-icons/fi';
import { ResponsiveContainer, AreaChart, Area, Tooltip, PieChart, Pie, Cell } from 'recharts';

export default function Dashboard() {
  const [liveData, setLiveData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const fetchLiveData = async () => {
    try {
      const res = await fetch('http://127.0.0.1:5000/api/dashboard/live', {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });
      if (res.ok) {
        const data = await res.json();
        setLiveData(data);
      }
    } catch (err) {
      console.error('Failed to fetch dashboard live data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLiveData();
    const interval = setInterval(fetchLiveData, 30000); // Refresh every 30s
    return () => clearInterval(interval);
  }, []);

  const offlineData = [{ v: 40 }, { v: 30 }, { v: 50 }, { v: 25 }, { v: 45 }, { v: 27 }];
  const onlineData = [{ v: 20 }, { v: 35 }, { v: 25 }, { v: 45 }, { v: 30 }, { v: 55 }];
  const labData = [{ v: 10 }, { v: 10 }, { v: 10 }, { v: 15 }, { v: 19 }, { v: 19 }];

  const pieData = [
    { name: 'Wellness', value: liveData?.mentalScore || 95, color: '#25671E' },
    { name: 'General', value: 100 - (liveData?.mentalScore || 95), color: '#F7F0F0' },
  ];

  return (
    <motion.div initial={{opacity: 0, y: 20}} animate={{opacity: 1, y: 0}} transition={{duration: 0.5}} className="flex flex-col lg:flex-row gap-6 h-full pb-8">
      
      {/* Main Content Area */}
      <div className="flex-1 flex flex-col gap-6">
        
        {/* Welcome Banner */}
        <div className="bg-[#25671E] rounded-[2.5rem] p-8 text-white relative overflow-hidden shadow-soft flex items-center min-h-[160px]">
          <div className="absolute top-4 left-4 bg-white/10 px-3 py-1.5 rounded-lg text-xs font-medium backdrop-blur-sm border border-white/10">
            {new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
          </div>
          <div className="z-10 mt-8">
            <div className="flex items-center gap-3 mb-2 opacity-40">
              <img src="/logo.png" alt="MindShield" className="w-8 h-8 object-contain" />
              <h1 className="text-2xl font-bold tracking-tight italic">MINDSHIELD</h1>
            </div>
            <h2 className="text-2xl font-bold mb-1 tracking-tight">Good Day, Sachin!</h2>
            <div className="flex items-center gap-2 mb-1">
              <div className="w-2 h-2 bg-[#48A111] rounded-full animate-pulse shadow-[0_0_8px_rgba(72,161,17,0.8)]" />
              <span className="text-[10px] font-bold text-white/90 uppercase tracking-widest">Live Wellness Sync</span>
            </div>
            <p className="text-white/80 font-medium">Ready for your mental check-in today?</p>
          </div>
          <div className="absolute right-0 bottom-0 h-full w-1/3 bg-[url('https://avataaars.io/?avatarStyle=Transparent&topType=ShortHairShortFlat&accessoriesType=Blank&hairColor=Black&facialHairType=Blank&clotheType=Hoodie&clotheColor=Blue03&eyeType=Default&eyebrowType=Default&mouthType=Smile&skinColor=Light')] bg-right-bottom bg-no-repeat bg-contain opacity-90 scale-110 origin-bottom-right hidden sm:block"></div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <StatCard 
            title="STRESS LEVEL" 
            value={liveData ? `${liveData.stress}%` : "Low"} 
            subtitle="Real-time Fusion" 
            trend={liveData?.stress > 70 ? "High alert" : "Within normal range"} 
            trendColor={liveData?.stress > 70 ? "text-red-500" : "text-[#48A111]"} 
            data={offlineData} 
            chartColor={liveData?.stress > 70 ? "#ef4444" : "#48A111"} 
            chartType="stroke" 
            index={0} 
          />
          <StatCard 
            title="PRIMARY MOOD" 
            value={liveData?.mood || "Calm"} 
            subtitle="Latest Check-in" 
            trend={`Intensity: ${liveData?.intensity || 7}/10`} 
            trendColor="text-[#25671E]" 
            data={onlineData} 
            chartColor="#25671E" 
            chartType="stroke" 
            index={1} 
          />
          <StatCard 
            title="MENTAL SCORE" 
            value={liveData?.mentalScore || "88"} 
            subtitle="Holistic wellness" 
            trend="Rolling 7-day avg" 
            trendColor="text-[#F2B50B]" 
            data={labData} 
            chartColor="#F2B50B" 
            chartType="fill" 
            index={2} 
          />
        </div>

        {/* Charts Section */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          
          {/* Scheduled Events */}
          <div className="bg-white rounded-[2.5rem] p-8 shadow-soft flex flex-col relative border border-slate-50">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xs font-bold text-slate-400 tracking-wider">ACTIVITY DISTRIBUTION</h3>
              <button className="text-[#25671E] bg-[#25671E]/10 text-xs px-3 py-1.5 rounded-lg font-semibold flex items-center gap-1">Weekly <FiChevronDown /></button>
            </div>
            
            <div className="flex items-center gap-8 mt-2">
              <div className="w-32 h-32 relative">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={pieData} innerRadius={45} outerRadius={60} startAngle={90} endAngle={-270} dataKey="value" stroke="none">
                      {pieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
                <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                  <span className="text-xl font-bold text-slate-800">{liveData?.mentalScore || 95}%</span>
                  <span className="text-[10px] font-bold text-[#25671E] uppercase">{liveData?.mentalScore > 60 ? 'Healthy' : 'Needs Care'}</span>
                </div>
              </div>
              
              <div className="flex flex-col gap-4">
                <div>
                  <div className="text-2xl font-bold text-slate-800">18</div>
                  <div className="text-xs text-slate-500 font-medium">Journal Entries</div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-slate-800">22</div>
                  <div className="text-xs text-slate-500 font-medium">Yoga Sessions</div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-slate-800">5</div>
                  <div className="text-xs text-slate-500 font-medium">Meditations</div>
                </div>
              </div>
            </div>
          </div>

          {/* Plans Done */}
          <div className="bg-white rounded-[2.5rem] p-8 shadow-soft flex flex-col border border-slate-50">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xs font-bold text-slate-400 tracking-wider">GOAL PROGRESS</h3>
              <button className="text-[#25671E] bg-[#25671E]/10 text-xs px-3 py-1.5 rounded-lg font-semibold flex items-center gap-1">Today <FiChevronDown /></button>
            </div>

            <div className="flex flex-col gap-5 flex-1 mt-2">
              <ProgressBar label="Daily Journal" percentage={100} color="bg-[#25671E]" />
              <ProgressBar label="15m Meditation" percentage={50} color="bg-[#48A111]" />
              <ProgressBar label="Yoga Practice" percentage={0} color="bg-[#F2B50B]" />
              
              <button className="mt-auto w-full py-3 border border-[#EDEDEB] text-[#25671E] rounded-xl font-bold text-sm hover:bg-[#F7F0F0] transition-all flex items-center justify-center gap-2">
                Add new goal <FiPlus />
              </button>
            </div>
          </div>

        </div>
      </div>

      {/* Right Sidebar Panel */}
      <div className="w-full lg:w-80 flex flex-col gap-6">
        
        {/* Profile Card */}
        <div className="bg-white rounded-[2.5rem] p-8 shadow-soft border border-slate-50">
          <div className="flex justify-between items-center bg-[#25671E] rounded-2xl p-4 text-white -mx-2 -mt-2">
            <h3 className="text-sm font-semibold tracking-wide">AI COUNSELOR</h3>
            <button className="w-8 h-8 bg-white/20 rounded-lg flex items-center justify-center hover:bg-white/30 transition-colors"><FiEdit2 className="w-4 h-4" /></button>
          </div>
          <div className="mt-6 flex flex-col items-center">
            <div className="w-24 h-24 rounded-3xl bg-slate-100 overflow-hidden mb-4 border-4 border-[#F7F0F0] shadow-sm rotate-3">
                <img src="https://i.pravatar.cc/150?img=47" alt="Profile" className="w-full h-full object-cover" />
            </div>
            <h2 className="text-lg font-extrabold text-[#37352F]">Dr. Alisha Nicholls</h2>
            <p className="text-sm text-[#48A111] font-bold mb-2">Lead Psychologist</p>
            <p className="text-xs text-[#787774] font-medium flex items-center gap-1"><FiMapPin /> Bottrop, Germany</p>
          </div>
          <div className="grid grid-cols-2 gap-4 mt-8 pt-6 border-t border-[#EDEDEB]">
            <div className="text-center">
              <div className="text-[10px] font-bold text-slate-400 uppercase mb-1">Status</div>
              <div className="text-sm font-bold text-[#25671E]">Available</div>
            </div>
            <div className="text-center">
              <div className="text-[10px] font-bold text-slate-400 uppercase mb-1">Response</div>
              <div className="text-sm font-bold text-slate-800">~2 mins</div>
            </div>
          </div>
        </div>

        {/* Calendar Card */}
        <div className="bg-white rounded-[2.5rem] p-8 shadow-soft flex-1 flex flex-col border border-slate-50">
          <div className="flex justify-between items-center bg-[#F7F0F0] rounded-2xl p-4 text-[#25671E] -mx-2 -mt-2 mb-6 border border-green-100">
            <h3 className="text-sm font-bold tracking-wide">CALENDAR</h3>
            <button className="bg-[#25671E] text-white px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1 hover:scale-105 transition-all">April <FiChevronDown /></button>
          </div>

          {/* Mini Calendar Header row */}
          <div className="flex justify-between items-center mb-8">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d, i) => (
              <div key={d} className="flex flex-col items-center gap-2">
                <span className="text-[9px] font-bold text-[#787774] uppercase tracking-widest">{d.charAt(0)}</span>
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold transition-all cursor-pointer ${i === 1 ? 'bg-[#25671E] text-white shadow-lg' : 'text-[#37352F] hover:bg-[#F7F6F3]'}`}>
                  {12 + i}
                </div>
              </div>
            ))}
          </div>

          {/* Schedule List */}
          <div className="flex-1 flex flex-col gap-5">
            <div className="flex justify-between items-center mb-1">
               <h4 className="text-[10px] font-bold text-[#9A9A97] uppercase tracking-widest">Upcoming Today</h4>
               <FiMoreHorizontal className="text-[#9A9A97]" />
            </div>

            <ScheduleItem time="3:00 pm" title="Group Therapy Session" color="bg-[#25671E]" />
            <ScheduleItem time="4:30 pm" title="Deep Breathing Workshop" color="bg-[#48A111]" />
            <ScheduleItem time="6:00 pm" title="Journal Sync with AI" color="bg-[#F2B50B]" />
            <ScheduleItem time="8:00 pm" title="Sleep Prep Routine" color="bg-slate-200" isFaded />
          </div>
        </div>

      </div>

    </motion.div>
  );
}

// Subcomponents

function StatCard({ title, value, subtitle, trend, trendColor, data, chartColor, chartType, index }: any) {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1 }}
      className="bg-white rounded-[2.5rem] p-8 shadow-soft relative overflow-hidden flex flex-col group border border-slate-50"
    >
      <div className="flex justify-between items-start mb-4">
        <h3 className="text-[10px] font-bold text-[#9A9A97] uppercase tracking-[0.2em]">{title}</h3>
        <FiMoreHorizontal className="text-slate-300 hover:text-primary cursor-pointer transition-colors" />
      </div>
      <div className="flex items-end gap-3 mb-1 z-10">
        <span className="text-4xl font-extrabold text-[#37352F] leading-none tracking-tight">{value}</span>
      </div>
      <p className="text-xs font-bold text-[#787774] mb-2 z-10">{subtitle}</p>
      <div className={`text-[10px] font-extrabold py-1 rounded inline-block z-10 ${trendColor}`}>{trend}</div>
      
      <div className="absolute bottom-0 left-0 right-0 h-20 opacity-20 group-hover:opacity-40 transition-opacity">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 5, right: 0, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id={`grad-${index}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={chartColor} stopOpacity={0.8}/>
                <stop offset="95%" stopColor={chartColor} stopOpacity={0}/>
              </linearGradient>
            </defs>
            {chartType === 'fill' ? (
              <Area type="monotone" dataKey="v" stroke="none" fill={`url(#grad-${index})`} />
            ) : (
              <Area type="monotone" dataKey="v" stroke={chartColor} strokeWidth={3} fill="none" />
            )}
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </motion.div>
  );
}

function ProgressBar({ label, percentage, color }: any) {
  return (
    <div className="flex items-center gap-4">
      <div className="w-24 text-xs font-semibold text-slate-600">{label}</div>
      <div className="flex-1 h-3 bg-slate-100 rounded-full overflow-hidden flex">
        <motion.div initial={{width: 0}} animate={{width: `${percentage}%`}} transition={{duration: 1, delay: 0.2}} className={`h-full rounded-full ${color}`}></motion.div>
      </div>
      <div className="w-8 text-right text-xs font-bold text-slate-800">{percentage}%</div>
    </div>
  );
}

function ScheduleItem({ time, title, color, isFaded }: any) {
  return (
    <div className={`flex items-start gap-3 ${isFaded ? 'opacity-50' : ''}`}>
      <div className="w-16 text-[10px] font-bold text-slate-400 text-right pt-0.5">{time}</div>
      <div className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${color}`}></div>
      <div className="flex-1 text-xs font-semibold text-slate-700 leading-relaxed">{title}</div>
    </div>
  );
}
