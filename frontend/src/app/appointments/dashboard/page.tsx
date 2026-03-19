"use client";

import { useState } from 'react';
import { FiCalendar, FiClock, FiPlus, FiMoreHorizontal, FiArrowUpRight } from 'react-icons/fi';
import { motion } from 'framer-motion';
import { LineChart, Line, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

const mockOfflineData = [{ value: 30 }, { value: 40 }, { value: 25 }, { value: 50 }, { value: 20 }, { value: 35 }, { value: 27 }];
const mockOnlineData = [{ value: 5 }, { value: 15 }, { value: 8 }, { value: 25 }, { value: 12 }, { value: 18 }, { value: 9 }];
const mockLabData = [{ value: 20 }, { value: 20 }, { value: 19 }, { value: 19 }, { value: 19 }, { value: 18 }, { value: 19 }];

const pieData = [
  { name: 'Business', value: 95 },
  { name: 'Other', value: 5 },
];
const COLORS = ['#F97316', '#F1F5F9'];

export default function DoctorDashboard() {
  const [activeDate, setActiveDate] = useState(13);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 bg-slate-50 min-h-screen">
      <div className="flex flex-col xl:flex-row gap-6">
        
        {/* LEFT MAIN CONTENT */}
        <div className="flex-1 space-y-6">
          
          {/* Welcome Banner */}
          <motion.div initial={{opacity:0, y:20}} animate={{opacity:1, y:0}} className="bg-gradient-to-r from-blue-600 to-indigo-600 rounded-3xl p-8 text-white flex justify-between items-center relative overflow-hidden h-52 shadow-xl shadow-blue-500/20">
             <div className="z-10">
                <span className="bg-white/20 px-3 py-1.5 rounded-full text-[10px] font-bold tracking-widest uppercase backdrop-blur-md">April 13, 2021 | 2:13 pm</span>
                <h1 className="text-3xl font-bold mt-4 mb-1">Good Day, Dr. Nicholls!</h1>
                <p className="text-blue-100/90 text-sm font-medium">Have a Nice Monday!</p>
             </div>
             
             {/* Simple Abstract Illustration Elements for the banner */}
             <div className="absolute right-0 bottom-0 text-[12rem] opacity-5 translate-x-8 translate-y-12">
                <FiCalendar />
             </div>
             <div className="absolute right-12 top-1/2 -translate-y-1/2">
                <div className="w-32 h-32 bg-white/10 rounded-full blur-2xl"></div>
             </div>
             <div className="absolute right-1/4 top-4 text-white/50">
                <FiClock className="w-6 h-6" />
             </div>
             <div className="absolute right-1/3 bottom-4 text-white/50">
                <FiPlus className="w-8 h-8" />
             </div>
          </motion.div>

          {/* 3 Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <SummaryCard title="OFFLINE WORK" value="27" subtitle="Hospital patients" change="-40% than average" changeColor="text-red-400" bgChange="bg-red-50" data={mockOfflineData} dataColor="#f87171" delay={0.1} />
            <SummaryCard title="ONLINE WORK" value="9" subtitle="Online consultations" change="+12% than average" changeColor="text-emerald-500" bgChange="bg-emerald-50" data={mockOnlineData} dataColor="#34d399" delay={0.2} />
            <SummaryCard title="LABORATORY WORK" value="19" subtitle="Laboratory analysis" change="-4% than average" changeColor="text-blue-400" bgChange="bg-blue-50" data={mockLabData} dataColor="#60a5fa" delay={0.3} />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Scheduled Events */}
            <motion.div initial={{opacity:0, y:20}} animate={{opacity:1, y:0}} transition={{delay: 0.4}} className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100/50 flex flex-col justify-between">
               <div className="flex justify-between items-center mb-6">
                 <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">My Scheduled Events</h3>
                 <span className="text-[10px] font-bold text-blue-600 bg-blue-50 px-3 py-1.5 rounded-xl cursor-pointer hover:bg-blue-100 transition-colors">Today ▼</span>
               </div>
               
               <div className="flex items-center gap-8">
                  {/* Donut Chart */}
                  <div className="w-32 h-32 relative shrink-0">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={pieData}
                          cx="50%"
                          cy="50%"
                          startAngle={90}
                          endAngle={-270}
                          innerRadius={48}
                          outerRadius={58}
                          stroke="none"
                          dataKey="value"
                        >
                          {pieData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} cornerRadius={10} />
                          ))}
                        </Pie>
                      </PieChart>
                    </ResponsiveContainer>
                    <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                       <span className="text-2xl font-black text-slate-800 tracking-tight">95<span className="text-sm">%</span></span>
                       <span className="text-[8px] text-slate-400 font-bold uppercase tracking-widest mt-0.5">Business</span>
                    </div>
                  </div>
                  
                  {/* Stats List */}
                  <div className="space-y-4">
                     <div>
                       <div className="text-xl font-bold text-slate-800 leading-none mb-1">25</div>
                       <div className="text-[10px] text-slate-400 font-bold tracking-wide uppercase">Consultations</div>
                     </div>
                     <div>
                       <div className="text-xl font-bold text-slate-800 leading-none mb-1">10</div>
                       <div className="text-[10px] text-slate-400 font-bold tracking-wide uppercase">Laboratory analysis</div>
                     </div>
                     <div>
                       <div className="text-xl font-bold text-slate-800 leading-none mb-1">3</div>
                       <div className="text-[10px] text-slate-400 font-bold tracking-wide uppercase">Meetings</div>
                     </div>
                  </div>
               </div>
            </motion.div>

            {/* Plans Done */}
            <motion.div initial={{opacity:0, y:20}} animate={{opacity:1, y:0}} transition={{delay: 0.5}} className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100/50 flex flex-col">
               <div className="flex justify-between items-center mb-6">
                 <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">My Plans Done</h3>
                 <span className="text-[10px] font-bold text-blue-600 bg-blue-50 px-3 py-1.5 rounded-xl cursor-pointer hover:bg-blue-100 transition-colors">Today ▼</span>
               </div>
               
               <div className="space-y-5 flex-1">
                  <ProgressBar label="Consultations" percent={64} color="bg-indigo-500" />
                  <ProgressBar label="Analysis" percent={50} color="bg-orange-400" />
                  <ProgressBar label="Meetings" percent={33} color="bg-fuchsia-400" />
               </div>
               
               <button className="mt-6 border-2 border-dashed border-blue-100 text-blue-600 font-bold text-xs uppercase tracking-wide w-full py-4 rounded-2xl flex items-center justify-center gap-2 hover:bg-blue-50 transition-colors">
                  Add plan <FiPlus className="w-4 h-4" />
               </button>
            </motion.div>
          </div>

        </div>

        {/* RIGHT SIDEBAR */}
        <div className="w-full xl:w-80 space-y-6">
          
          {/* Profile Card */}
          <motion.div initial={{opacity:0, x:20}} animate={{opacity:1, x:0}} transition={{delay: 0.6}} className="bg-white rounded-3xl overflow-hidden shadow-sm border border-slate-100/50">
             <div className="bg-blue-600 px-6 py-5 flex justify-between items-center text-white">
                <span className="font-bold text-xs tracking-widest uppercase">My Profile</span>
                <button className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center hover:bg-white/30 transition-colors">
                   <FiMoreHorizontal className="w-4 h-4" />
                </button>
             </div>
             <div className="p-6">
                <div className="flex flex-col items-center text-center pb-6 border-b border-slate-100">
                   {/* Avatar */}
                   <div className="w-20 h-20 bg-slate-200 rounded-full mb-4 border-4 border-white shadow-md overflow-hidden flex items-center justify-center text-slate-400 font-bold text-2xl relative">
                      <span className="z-0">AN</span>
                      <div className="absolute inset-0 bg-gradient-to-tr from-blue-500/20 to-transparent"></div>
                   </div>
                   <h2 className="text-xl font-black text-slate-800">Dr. Alisha Nicholls</h2>
                   <p className="text-[11px] text-blue-500 font-bold uppercase tracking-widest mt-1 mb-3">Dermatologist</p>
                   <span className="text-[11px] font-bold text-slate-400 flex items-center gap-1 bg-slate-50 px-3 py-1 rounded-full"><FiArrowUpRight className="w-3 h-3 text-blue-500"/> Bishop, Germany</span>
                </div>
                
                <div className="grid grid-cols-3 gap-2 pt-6 text-center">
                   <div>
                      <p className="text-[8px] uppercase tracking-widest text-slate-400 font-bold mb-1.5">Date Birth</p>
                      <p className="text-xs font-bold text-slate-800">17.07.86</p>
                   </div>
                   <div>
                      <p className="text-[8px] uppercase tracking-widest text-slate-400 font-bold mb-1.5">Blood</p>
                      <p className="text-xs font-bold text-slate-800 text-red-500">AB(Rh+)</p>
                   </div>
                   <div>
                      <p className="text-[8px] uppercase tracking-widest text-slate-400 font-bold mb-1.5">Working Hours</p>
                      <p className="text-xs font-bold text-slate-800">9pm - 5am</p>
                   </div>
                </div>
             </div>
          </motion.div>

          {/* Calendar Card */}
          <motion.div initial={{opacity:0, x:20}} animate={{opacity:1, x:0}} transition={{delay: 0.7}} className="bg-white rounded-3xl shadow-sm border border-slate-100/50 overflow-hidden flex flex-col h-[500px]">
             <div className="bg-blue-600 px-6 py-5 flex justify-between items-center text-white shrink-0">
                <span className="font-bold text-xs tracking-widest uppercase">My Calendar</span>
                <span className="text-[10px] uppercase tracking-widest font-bold bg-white/20 px-3 py-1.5 rounded-full cursor-pointer hover:bg-white/30 transition-colors">April ▼</span>
             </div>
             
             {/* Calendar Days Tracker */}
             <div className="px-4 py-5 border-b border-slate-100 flex justify-between shrink-0">
                {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day, i) => {
                   const date = 12 + i;
                   const isActive = date === activeDate;
                   return (
                      <div key={day} onClick={() => setActiveDate(date)} className={`flex flex-col items-center gap-2 cursor-pointer p-2 w-9 rounded-2xl transition-all duration-300 ${isActive ? 'bg-blue-600 shadow-md shadow-blue-500/30' : 'hover:bg-slate-50'}`}>
                         <span className={`text-[9px] font-bold uppercase tracking-wider ${isActive ? 'text-blue-200' : 'text-slate-400'}`}>{day}</span>
                         <span className={`text-sm font-bold ${isActive ? 'text-white' : 'text-slate-700'}`}>{date}</span>
                      </div>
                   )
                })}
             </div>
             
             {/* Timeline */}
             <div className="p-6 overflow-y-auto flex-1">
                <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mb-6">April, {activeDate}</p>
                
                <div className="space-y-6 relative before:absolute before:top-2 before:bottom-2 before:left-[3.75rem] before:w-[2px] before:bg-slate-100">
                   
                   <TimelineItem time="2:00 pm" title="Meeting with chief physician Dr. Williams" color="bg-blue-500" highlight={false} />
                   <TimelineItem time="2:30 pm" title="Consultation with Mr. White" color="bg-indigo-500" highlight={false} />
                   <TimelineItem time="3:00 pm" title="Consultation with Mrs. Pinny" color="bg-emerald-500" highlight={true} />
                   <TimelineItem time="3:30 pm" title="Examination of Mrs. Leo's freckle" color="bg-fuchsia-400" highlight={false} />
                   <TimelineItem time="4:00 pm" title="Meeting with partner patient HR office" color="bg-slate-300" highlight={false} />
                   
                </div>
             </div>
          </motion.div>

        </div>

      </div>
    </div>
  );
}

// Subcomponents
function SummaryCard({ title, value, subtitle, change, changeColor, bgChange, data, dataColor, delay }: any) {
  return (
    <motion.div initial={{opacity:0, scale:0.95}} animate={{opacity:1, scale:1}} transition={{delay}} className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100/50 flex flex-col justify-between">
      <div className="flex justify-between items-start mb-6">
        <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{title}</h3>
        <FiMoreHorizontal className="text-slate-300 cursor-pointer hover:text-slate-500" />
      </div>
      <div className="flex gap-4 items-center">
        <div className="flex-1 -ml-2">
           <ResponsiveContainer width="100%" height={45}>
              <LineChart data={data}>
                <Line type="monotone" dataKey="value" stroke={dataColor} strokeWidth={2.5} dot={false} isAnimationActive={false} />
              </LineChart>
           </ResponsiveContainer>
        </div>
        <div className="text-right">
           <div className="text-3xl font-black text-slate-800 leading-none mb-1">{value}</div>
           <div className="text-[9px] text-slate-400 font-bold uppercase tracking-widest max-w-[60px] leading-tight ml-auto">{subtitle}</div>
        </div>
      </div>
      <div className="mt-4">
        <span className={`text-[10px] font-bold ${changeColor} ${bgChange} px-2 py-1 rounded-md`}>
          {change}
        </span>
      </div>
    </motion.div>
  );
}

function ProgressBar({ label, percent, color }: any) {
  return (
    <div>
      <div className="flex justify-between text-[10px] uppercase tracking-widest font-bold text-slate-600 mb-2">
        <span>{label}</span>
        <span>{percent}%</span>
      </div>
      <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
         <motion.div initial={{width:0}} animate={{width: `${percent}%`}} transition={{duration: 1, delay: 0.5}} className={`h-full ${color} rounded-full`}></motion.div>
      </div>
    </div>
  );
}

function TimelineItem({ time, title, color, highlight }: any) {
  return (
    <div className="relative flex items-start gap-5">
      <div className="w-[3rem] text-right shrink-0">
         <span className="text-[9px] font-bold text-slate-400 tracking-wider inline-block mt-0.5">{time}</span>
      </div>
      <div className="relative flex flex-col items-center">
         <div className={`w-2 h-2 rounded-full ${color} ring-[6px] ring-white z-10 mt-1`}></div>
      </div>
      <div className={`flex-1 text-[11px] font-bold ${highlight ? 'text-emerald-500' : 'text-slate-700'} mt-0.5 leading-snug`}>
         {title}
      </div>
    </div>
  );
}
