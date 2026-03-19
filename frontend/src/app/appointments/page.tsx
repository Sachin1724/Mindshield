"use client";

import { useState, useEffect, useMemo } from 'react';
import { 
  FiSearch, FiFilter, FiStar, FiMapPin, FiClock, 
  FiCalendar as CalendarIcon, FiFileText, FiCheckCircle, 
  FiArrowLeft, FiArrowRight, FiDollarSign, FiAward, 
  FiNavigation, FiUser, FiInfo, FiChevronDown
} from 'react-icons/fi';
import { motion, AnimatePresence } from 'framer-motion';

// --- Types ---

interface Doctor {
  _id: string;
  name: string;
  specialization: string;
  experience: number; // years
  rating: number;
  reviews: number;
  image: string;
  about:string;
  clinicName: string;
  fee: number;
  location: string;
  distance: string;
  availability: 'today' | 'tomorrow' | 'none';
  availableSlots: { date: string; slots: string[] }[];
}

// --- Mock Data ---

const DUMMY_DOCTORS: Doctor[] = [
  {
    _id: "doc1",
    name: "Dr. Sarah Jenkins",
    specialization: "Cardiologist",
    experience: 15,
    rating: 4.9,
    reviews: 128,
    image: "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=400&h=400&fit=crop",
    about: "Dr. Jenkins is a senior cardiologist with extensive experience in heart failure and preventive cardiology. She has served as a lead consultant at Apollo Clinic for over a decade.",
    clinicName: "Apollo Clinic, Bhubaneswar",
    fee: 500,
    location: "Saheed Nagar",
    distance: "2.3 km",
    availability: 'today',
    availableSlots: [
      { date: new Date().toISOString().split('T')[0], slots: ["10:00 AM", "11:30 AM", "02:00 PM"] },
      { date: new Date(Date.now() + 86400000).toISOString().split('T')[0], slots: ["09:00 AM", "10:30 AM", "01:00 PM"] }
    ]
  },
  {
    _id: "doc2",
    name: "Dr. Michael Chen",
    specialization: "Dermatologist",
    experience: 8,
    rating: 4.7,
    reviews: 84,
    image: "https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?w=400&h=400&fit=crop",
    about: "Dr. Chen focuses on medical and aesthetic dermatology. He is known for his patient-centric approach and advanced laser treatments.",
    clinicName: "Skin Care Hub, Cuttack",
    fee: 700,
    location: "Link Road",
    distance: "5.1 km",
    availability: 'tomorrow',
    availableSlots: [
      { date: new Date(Date.now() + 86400000).toISOString().split('T')[0], slots: ["01:00 PM", "03:15 PM"] }
    ]
  },
  {
    _id: "doc3",
    name: "Dr. Priya Sharma",
    specialization: "Psychiatrist",
    experience: 12,
    rating: 4.8,
    reviews: 156,
    image: "https://images.unsplash.com/photo-1594824476967-48c8b964273f?w=400&h=400&fit=crop",
    about: "Dr. Sharma specializes in cognitive behavioral therapy and stress management. She has helped thousands of patients overcome anxiety and depression.",
    clinicName: "MindPeace Wellness, Bhubaneswar",
    fee: 1000,
    location: "Jaydev Vihar",
    distance: "1.5 km",
    availability: 'today',
    availableSlots: [
      { date: new Date().toISOString().split('T')[0], slots: ["04:00 PM", "05:00 PM", "06:30 PM"] }
    ]
  },
  {
    _id: "doc4",
    name: "Dr. Rajesh Khanna",
    specialization: "Neurologist",
    experience: 20,
    rating: 4.6,
    reviews: 210,
    image: "https://images.unsplash.com/photo-1622253692010-333f2da6031d?w=400&h=400&fit=crop",
    about: "With two decades of experience, Dr. Khanna is an expert in treating complex neurological disorders including Parkinson's and migraine.",
    clinicName: "NeuroPlus Hospital, Bhubaneswar",
    fee: 1500,
    location: "Patia",
    distance: "3.7 km",
    availability: 'none',
    availableSlots: []
  }
];

// --- Components ---

const StatusBadge = ({ status }: { status: 'today' | 'tomorrow' | 'none' }) => {
  const configs = {
    today: { text: "Available Today", color: "bg-[#F0F7F0] text-[#48A111] border-green-100", dot: "bg-[#48A111]" },
    tomorrow: { text: "Available Tomorrow", color: "bg-yellow-50 text-[#F2B50B] border-yellow-100", dot: "bg-[#F2B50B]" },
    none: { text: "Not Available", color: "bg-red-50 text-red-500 border-red-100", dot: "bg-red-500" }
  };
  const config = configs[status] || configs.none;
  return (
    <div className={`px-3 py-1 rounded-full text-[10px] font-bold border flex items-center gap-1.5 ${config.color}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${config.dot} animate-pulse`} />
      {config.text}
    </div>
  );
};

export default function MedicalBooking() {
  const [step, setStep] = useState<'LIST' | 'PROFILE' | 'SLOTS' | 'FORM' | 'CONFIRM'>('LIST');
  const [search, setSearch] = useState('');
  const [filterSpecialty, setFilterSpecialty] = useState('All');
  const [sortBy, setSortBy] = useState<'rating' | 'fee' | 'availability'>('rating');
  const [mounted, setMounted] = useState(false);

  // Booking State
  const [selectedDoctor, setSelectedDoctor] = useState<Doctor | null>(null);
  const [selectedDate, setSelectedDate] = useState<string>('');
  const [selectedTime, setSelectedTime] = useState<string>('');
  const [formData, setFormData] = useState({ name: '', age: '', gender: 'Male', problemDescription: '' });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setMounted(true);
    fetchDoctors();
  }, []);

  const fetchDoctors = async () => {
    try {
      const res = await fetch('http://localhost:5000/api/appointment/doctors');
      const data = await res.json();
      setDoctors(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Failed to fetch doctors:", err);
      setDoctors([]);
    } finally {
      setLoading(false);
    }
  };

  const filteredDoctors = useMemo(() => {
    let result = doctors.filter(doc => 
      (doc.name.toLowerCase().includes(search.toLowerCase()) || 
       doc.specialization.toLowerCase().includes(search.toLowerCase())) &&
      (filterSpecialty === 'All' || doc.specialization === filterSpecialty)
    );

    if (sortBy === 'rating') result.sort((a, b) => b.rating - a.rating);
    if (sortBy === 'fee') result.sort((a, b) => a.fee - b.fee);
    if (sortBy === 'availability') {
        const order = { today: 0, tomorrow: 1, none: 2 };
        result.sort((a, b) => order[a.availability] - order[b.availability]);
    }

    return result;
  }, [doctors, search, filterSpecialty, sortBy]);

  const specialties = ['All', ...Array.from(new Set(doctors.map(d => d.specialization)))];

  const startBooking = (doc: Doctor) => {
    setSelectedDoctor(doc);
    if (doc.availableSlots.length > 0) {
      setSelectedDate(doc.availableSlots[0].date);
    }
    setStep('PROFILE');
  };

  const handleConfirm = () => {
    setIsSubmitting(true);
    setTimeout(() => {
      setIsSubmitting(false);
      setStep('CONFIRM');
    }, 1500);
  };

  const reset = () => {
    setStep('LIST');
    setSelectedDoctor(null);
    setSelectedDate('');
    setSelectedTime('');
    setFormData({ name: '', age: '', gender: 'Male', problemDescription: '' });
  };

  if (!mounted) return null;

  return (
    <div className="max-w-[1400px] mx-auto p-4 md:p-8 font-sans text-slate-800 bg-[#F7F0F0]/30 min-h-screen">
      
      {/* NAVIGATION HEADER */}
      {step !== 'LIST' && step !== 'CONFIRM' && (
         <button onClick={() => {
           if (step === 'PROFILE') setStep('LIST');
           if (step === 'SLOTS') setStep('PROFILE');
           if (step === 'FORM') setStep('SLOTS');
         }} className="mb-8 flex items-center gap-2 text-slate-500 hover:text-[#25671E] transition-colors font-bold text-sm tracking-wide uppercase">
            <FiArrowLeft className="w-4 h-4" /> Back to Discovery
         </button>
      )}

      {/* 1. DOCTOR DISCOVERY PAGE */}
      {step === 'LIST' && (
        <div className="space-y-10">
          
          {/* HEADER SECTION */}
          <div className="flex flex-col lg:flex-row justify-between items-start lg:items-end gap-6">
            <div className="space-y-2">
              <h1 className="text-4xl font-extrabold tracking-tight text-[#25671E]">Find a Specialist</h1>
              <p className="text-slate-500 font-medium">Book top-rated specialists for personalized care.</p>
            </div>
            
            <div className="flex items-center gap-3">
               <button 
                 onClick={() => setSortBy('rating')} 
                 className={`px-4 py-2 rounded-xl text-xs font-bold transition-all border ${sortBy === 'rating' ? 'bg-[#25671E] text-white border-[#25671E] shadow-lg shadow-green-100' : 'bg-white text-slate-500 border-slate-100 hover:border-[#48A111]'}`}
               >
                 Top Rated
               </button>
               <button 
                 onClick={() => setSortBy('fee')} 
                 className={`px-4 py-2 rounded-xl text-xs font-bold transition-all border ${sortBy === 'fee' ? 'bg-[#25671E] text-white border-[#25671E] shadow-lg shadow-green-100' : 'bg-white text-slate-500 border-slate-100 hover:border-[#48A111]'}`}
               >
                 Lowest Fee
               </button>
               <button 
                 onClick={() => setSortBy('availability')} 
                 className={`px-4 py-2 rounded-xl text-xs font-bold transition-all border ${sortBy === 'availability' ? 'bg-[#25671E] text-white border-[#25671E] shadow-lg shadow-green-100' : 'bg-white text-slate-500 border-slate-100 hover:border-[#48A111]'}`}
               >
                 Available Now
               </button>
            </div>
          </div>

          {/* SEARCH & FILTER BAR */}
          <div className="bg-white/70 backdrop-blur-xl p-4 md:p-6 rounded-[2.5rem] shadow-soft border border-white/40 flex flex-col md:flex-row gap-4 items-center">
             <div className="relative flex-1 group">
               <FiSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-[#25671E] transition-colors" />
               <input 
                 type="text" 
                 placeholder="Search by doctor name or specialty..."
                 className="w-full pl-12 pr-6 py-4 bg-white border border-slate-50 shadow-sm rounded-2xl outline-none focus:ring-2 focus:ring-[#25671E]/20 transition-all font-medium text-slate-700"
                 value={search}
                 onChange={e => setSearch(e.target.value)}
               />
             </div>
             
             <div className="flex gap-4 w-full md:w-auto">
                <div className="relative flex-1 md:w-48">
                   <select 
                     className="w-full pl-4 pr-10 py-4 bg-white border border-slate-50 shadow-sm rounded-2xl outline-none focus:ring-2 focus:ring-[#25671E]/20 appearance-none font-bold text-slate-600 text-sm cursor-pointer"
                     value={filterSpecialty}
                     onChange={e => setFilterSpecialty(e.target.value)}
                   >
                     {specialties.map(s => <option key={s} value={s}>{s}</option>)}
                   </select>
                   <FiChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                </div>
                <button className="p-4 bg-white border border-slate-50 shadow-sm rounded-2xl text-slate-600 hover:text-[#25671E] transition-all">
                   <FiFilter />
                </button>
             </div>
          </div>

          {/* AI RECOMMENDATION (Sparkle Section) */}
          <section className="bg-gradient-to-br from-[#25671E] via-[#48A111] to-[#25671E] p-8 rounded-[3rem] text-white shadow-2xl relative overflow-hidden group">
             <div className="relative z-10 flex flex-col md:flex-row justify-between items-center gap-6">
                <div className="space-y-3 text-center md:text-left">
                   <div className="flex items-center justify-center md:justify-start gap-2">
                      <span className="bg-white/20 px-3 py-1 rounded-full text-[10px] font-bold tracking-widest uppercase">✨ AI Recommended</span>
                   </div>
                   <h2 className="text-2xl font-bold">Matches for your stress relief</h2>
                   <p className="text-green-50 max-w-sm text-sm font-medium">
                      Based on your recent mood patterns, we recommend specialists who excel in cognitive-behavioral techniques.
                   </p>
                </div>
                <div className="flex -space-x-4">
                   {doctors.slice(0, 3).map((d, i) => (
                      <img key={i} src={d.image} alt={d.name} className="w-16 h-16 rounded-2xl border-4 border-white object-cover shadow-xl" />
                   ))}
                   <div className="w-16 h-16 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center font-bold text-xl border-4 border-white/10 shadow-xl">
                      +2
                   </div>
                </div>
                <button className="bg-white text-[#25671E] px-8 py-4 rounded-2xl font-bold shadow-lg hover:scale-105 transition-all text-sm">
                   View Matches
                </button>
             </div>
             <FiAward className="absolute -bottom-10 -right-10 w-48 h-48 text-white/10 rotate-12 group-hover:scale-110 transition-transform duration-700 pointer-events-none" />
          </section>

          {/* DOCTOR GRID */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
             <AnimatePresence mode="popLayout">
               {loading ? (
                <div className="col-span-full py-20 text-center text-slate-400 font-bold animate-pulse">
                  Loading best doctors for you...
                </div>
              ) : filteredDoctors.map(doc => (
                 <motion.div 
                   layout
                   key={doc._id}
                   initial={{ opacity: 0, y: 20 }}
                   animate={{ opacity: 1, y: 0 }}
                   exit={{ opacity: 0, scale: 0.9 }}
                   className="bg-white rounded-[2.5rem] p-6 shadow-soft hover:shadow-2xl transition-all duration-500 border border-slate-50 group hover:-translate-y-2 flex flex-col sm:flex-row gap-6"
                 >
                    <div className="relative shrink-0">
                       <img src={doc.image} alt={doc.name} className="w-32 h-32 rounded-[2rem] object-cover shadow-lg group-hover:scale-105 transition-transform duration-500" />
                       <div className="absolute -top-2 -right-2 bg-white p-2 rounded-xl shadow-md border border-slate-50 flex items-center gap-1">
                          <FiStar className="w-3 h-3 text-[#F2B50B] fill-[#F2B50B]" />
                          <span className="text-[10px] font-extrabold text-slate-800">{doc.rating}</span>
                       </div>
                    </div>
                    
                    <div className="flex-1 space-y-4">
                       <div className="flex justify-between items-start">
                          <div>
                             <h3 className="text-xl font-extrabold text-slate-900 group-hover:text-[#25671E] transition-colors uppercase tracking-tight">{doc.name}</h3>
                             <p className="text-sm font-bold text-[#48A111]">{doc.specialization} • {doc.experience} Years Exp.</p>
                          </div>
                          <StatusBadge status={doc.availability} />
                       </div>

                       <div className="space-y-1">
                          <div className="flex items-center gap-2 text-slate-500">
                             <FiMapPin className="w-4 h-4 text-slate-400" />
                             <span className="text-xs font-bold">{doc.clinicName}</span>
                          </div>
                          <div className="flex items-center gap-4">
                             <div className="flex items-center gap-1.5 text-slate-500">
                                <FiDollarSign className="w-4 h-4 text-[#F2B50B]" />
                                <span className="text-xs font-extrabold text-slate-800">₹{doc.fee}</span>
                             </div>
                             <div className="flex items-center gap-1.5 text-slate-500">
                                <FiNavigation className="w-4 h-4 text-[#48A111]" />
                                <span className="text-xs font-bold">{doc.distance} away</span>
                             </div>
                          </div>
                       </div>

                       <div className="flex gap-2 pt-2">
                          <button 
                            onClick={() => startBooking(doc)}
                            className="flex-1 bg-[#F7F0F0]/50 hover:bg-[#F7F0F0] text-slate-700 py-3 rounded-2xl text-[11px] font-extrabold uppercase tracking-wider transition-all border border-slate-100"
                          >
                             View Profile
                          </button>
                          <button 
                            disabled={doc.availability === 'none'}
                            onClick={() => { setSelectedDoctor(doc); setStep('SLOTS'); }}
                            className="flex-1 bg-[#25671E] hover:bg-[#1a4a15] disabled:bg-slate-200 disabled:text-slate-400 text-white py-3 rounded-2xl text-[11px] font-extrabold uppercase tracking-wider transition-all shadow-lg shadow-green-100"
                          >
                             Book Now
                          </button>
                       </div>
                    </div>
                 </motion.div>
               ))}
             </AnimatePresence>
          </div>
        </div>
      )}

      {/* 2. PROFILE PREVIEW (MODAL-LIKE) */}
      {step === 'PROFILE' && selectedDoctor && (
        <motion.div initial={{opacity: 0}} animate={{opacity: 1}} className="max-w-4xl mx-auto">
          <div className="bg-white rounded-[4rem] p-10 shadow-soft border border-slate-50 relative overflow-hidden">
             <div className="absolute top-0 right-0 w-96 h-96 bg-green-50/50 rounded-full blur-[100px] -mr-32 -mt-32" />
             
             <div className="relative z-10 flex flex-col lg:flex-row gap-12">
                <div className="shrink-0 flex flex-col items-center space-y-6">
                   <img src={selectedDoctor.image} alt={selectedDoctor.name} className="w-48 h-48 rounded-[3rem] object-cover shadow-2xl border-8 border-white" />
                   <div className="flex gap-4">
                      <div className="text-center p-4 bg-[#F7F0F0] rounded-3xl min-w-[100px]">
                         <p className="text-[10px] font-bold text-[#25671E] uppercase tracking-widest mb-1">Rating</p>
                         <p className="text-xl font-extrabold text-slate-800 flex items-center justify-center gap-1"><FiStar className="text-[#F2B50B] fill-[#F2B50B]"/> {selectedDoctor.rating}</p>
                      </div>
                       <div className="text-center p-4 bg-[#F0F7F0] rounded-3xl min-w-[100px]">
                         <p className="text-[10px] font-bold text-[#48A111] uppercase tracking-widest mb-1">Reviews</p>
                         <p className="text-xl font-extrabold text-slate-800">{selectedDoctor.reviews}</p>
                      </div>
                   </div>
                </div>

                <div className="flex-1 space-y-8">
                   <div className="space-y-2">
                      <div className="flex justify-between items-center">
                         <h2 className="text-4xl font-extrabold text-[#25671E] tracking-tight">{selectedDoctor.name}</h2>
                         <StatusBadge status={selectedDoctor.availability} />
                      </div>
                      <p className="text-xl font-bold text-[#48A111]">{selectedDoctor.specialization} specialist</p>
                   </div>

                   <div className="grid grid-cols-2 gap-4">
                      <div className="bg-[#F7F0F0] p-6 rounded-3xl border border-slate-100">
                         <h4 className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest mb-2">Hospital / Clinic</h4>
                         <div className="flex items-center gap-2">
                            <FiMapPin className="text-[#25671E]" />
                            <p className="text-sm font-bold text-slate-800">{selectedDoctor.clinicName}</p>
                         </div>
                      </div>
                      <div className="bg-[#F7F0F0] p-6 rounded-3xl border border-slate-100">
                         <h4 className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest mb-2">Consultation Fee</h4>
                         <div className="flex items-center gap-2">
                            <FiDollarSign className="text-emerald-500" />
                            <p className="text-sm font-bold text-slate-800">₹{selectedDoctor.fee}</p>
                         </div>
                      </div>
                   </div>

                   <div className="space-y-4">
                      <h4 className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest px-2">Professional Bio</h4>
                      <p className="text-base text-slate-600 font-medium leading-relaxed px-2">{selectedDoctor.about}</p>
                   </div>

                   <div className="pt-6 border-t border-slate-100 flex gap-4">
                      <button 
                        onClick={() => setStep('LIST')}
                        className="px-8 py-5 bg-[#F7F0F0] hover:bg-slate-200 rounded-2xl text-slate-700 font-bold transition-all"
                      >
                         Cancel
                      </button>
                      <button 
                        onClick={() => setStep('SLOTS')}
                        className="flex-1 bg-[#25671E] hover:bg-[#1a4a15] text-white rounded-2xl font-bold shadow-xl shadow-green-100 transition-all flex items-center justify-center gap-2"
                      >
                         Proceed to Booking <FiArrowRight />
                      </button>
                   </div>
                </div>
             </div>
          </div>
        </motion.div>
      )}

      {/* 3. SLOT BOOKING PAGE */}
      {step === 'SLOTS' && selectedDoctor && (
        <motion.div initial={{scale: 0.95, opacity: 0}} animate={{scale: 1, opacity: 1}} transition={{duration: 0.3}}>
          <div className="max-w-2xl mx-auto bg-white rounded-[3rem] p-10 shadow-soft border border-slate-50">
            <h2 className="text-3xl font-extrabold text-[#25671E] mb-8 flex items-center gap-3">
              <CalendarIcon className="text-[#48A111] w-8 h-8" /> Choose a Slot
            </h2>
            
            <div className="space-y-10">
               {/* Dates */}
               <div>
                 <h4 className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest mb-6">Select Date</h4>
                 <div className="flex gap-4 overflow-x-auto pb-4 scrollbar-hide">
                   {selectedDoctor.availableSlots.map((day: any) => {
                     const dateObj = new Date(day.date);
                     const dayName = dateObj.toLocaleDateString('en-US', { weekday: 'short' });
                     const dayNum = dateObj.getDate();
                     const isSelected = selectedDate === day.date;
                     return (
                       <button 
                         key={day.date}
                         onClick={() => { setSelectedDate(day.date); setSelectedTime(''); }}
                         className={`shrink-0 w-24 h-28 rounded-3xl flex flex-col items-center justify-center gap-1 transition-all ${
                           isSelected ? 'bg-[#25671E] text-white shadow-xl shadow-green-200 scale-105' : 'bg-[#F7F0F0]/50 text-slate-500 border border-slate-100 hover:border-green-200'
                         }`}
                       >
                         <span className="text-xs font-bold uppercase">{dayName}</span>
                         <span className="text-3xl font-extrabold">{dayNum}</span>
                       </button>
                     );
                   })}
                 </div>
               </div>

               {/* Times */}
               <div>
                  <h4 className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest mb-6 px-2">Select Time</h4>
                  <div className="grid grid-cols-3 gap-4 px-2">
                    {selectedDoctor.availableSlots.find((d:any) => d.date === selectedDate)?.slots.map((slot: string) => {
                      const isSelected = selectedTime === slot;
                      return (
                        <button
                          key={slot}
                          onClick={() => setSelectedTime(slot)}
                          className={`py-5 rounded-2xl font-bold text-sm transition-all text-center ${
                            isSelected ? 'bg-green-50 text-[#25671E] ring-2 ring-[#25671E]' : 'bg-white border border-slate-100 text-slate-600 hover:bg-[#F7F0F0]'
                          }`}
                        >
                          {slot}
                        </button>
                      );
                    })}
                  </div>
               </div>

               <div className="pt-8 border-t border-slate-100 flex justify-between items-center">
                  <div className="px-2">
                     <p className="text-xs text-slate-400 font-bold uppercase">Estimated Duration</p>
                     <p className="text-sm font-bold text-slate-800">30 - 45 Minutes</p>
                  </div>
                  <button 
                    onClick={() => setStep('FORM')}
                    disabled={!selectedDate || !selectedTime}
                    className="bg-slate-900 hover:bg-black text-white px-10 py-5 rounded-2xl font-extrabold shadow-xl disabled:opacity-30 disabled:cursor-not-allowed transition-all"
                  >
                    Confirm Date
                  </button>
               </div>
            </div>
          </div>
        </motion.div>
      )}

      {/* 4. PATIENT DETAILS FORM */}
      {step === 'FORM' && (
        <motion.div initial={{y: 20, opacity: 0}} animate={{y: 0, opacity: 1}}>
          <div className="max-w-2xl mx-auto bg-white rounded-[3rem] p-10 shadow-soft border border-slate-50">
             <h2 className="text-3xl font-extrabold text-[#25671E] mb-8 flex items-center gap-3">
              <FiFileText className="text-[#48A111] w-8 h-8" /> Patient Information
            </h2>

            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                   <label className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest px-1">Full Name</label>
                   <input type="text" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full bg-[#F7F0F0]/50 border border-slate-100 p-4 rounded-2xl outline-none focus:ring-2 focus:ring-[#25671E]/10 transition-all font-medium" placeholder="Full name" />
                </div>
                <div className="space-y-2">
                   <label className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest px-1">Age</label>
                   <input type="number" value={formData.age} onChange={e => setFormData({...formData, age: e.target.value})} className="w-full bg-[#F7F0F0]/50 border border-slate-100 p-4 rounded-2xl outline-none focus:ring-2 focus:ring-[#25671E]/10 transition-all font-medium" placeholder="Age" />
                </div>
              </div>
              
              <div className="space-y-2">
                <label className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest px-1">Gender</label>
                <div className="grid grid-cols-3 gap-3">
                   {['Male', 'Female', 'Other'].map(g => (
                      <button 
                        key={g} 
                        onClick={() => setFormData({...formData, gender: g})}
                        className={`py-4 rounded-2xl font-bold text-xs transition-all ${formData.gender === g ? 'bg-[#25671E] text-white' : 'bg-[#F7F0F0]/50 text-slate-500'}`}
                      >
                         {g}
                      </button>
                   ))}
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest px-1">Reason for Visit</label>
                <textarea rows={4} value={formData.problemDescription} onChange={e => setFormData({...formData, problemDescription: e.target.value})} className="w-full bg-[#F7F0F0]/50 border border-slate-100 p-4 rounded-2xl outline-none focus:ring-2 focus:ring-[#25671E]/10 transition-all font-medium resize-none" placeholder="Describe your symptoms..." />
              </div>
            </div>

            <div className="mt-10 p-8 bg-[#F7F0F0] rounded-[2.5rem] border border-green-100 flex flex-col md:flex-row justify-between items-center gap-6">
               <div className="flex items-center gap-4">
                  <img src={selectedDoctor?.image} alt={selectedDoctor?.name} className="w-16 h-16 rounded-2xl object-cover border-4 border-white shadow-md outline outline-2 outline-green-100" />
                  <div>
                    <h4 className="font-extrabold text-slate-900 leading-tight">{selectedDoctor?.name}</h4>
                    <p className="text-xs font-bold text-[#25671E]">{selectedDate} • {selectedTime}</p>
                  </div>
               </div>
                <button 
                  onClick={handleConfirm}
                  disabled={!formData.name || !formData.age || !formData.problemDescription || isSubmitting}
                  className="w-full md:w-auto bg-slate-900 hover:bg-black text-white px-10 py-5 rounded-2xl font-extrabold shadow-xl disabled:opacity-30 transition-all"
                >
                  {isSubmitting ? 'Confirming...' : 'Confirm Appointment'}
                </button>
            </div>
          </div>
        </motion.div>
      )}

      {/* 5. BOOKING CONFIRMATION PAGE */}
      {step === 'CONFIRM' && (
        <motion.div initial={{scale: 0.9, opacity: 0}} animate={{scale: 1, opacity: 1}} className="flex flex-col items-center justify-center min-h-[70vh] text-center space-y-8">
            <div className="w-32 h-32 bg-[#F0F7F0] rounded-[3rem] flex items-center justify-center relative">
               <div className="absolute inset-0 bg-[#48A111]/10 rounded-[3rem] animate-ping" />
               <FiCheckCircle className="w-16 h-16 text-[#48A111] relative z-10" />
            </div>
            <div className="space-y-2">
              <h2 className="text-5xl font-extrabold text-[#25671E] tracking-tight">You're all set!</h2>
              <p className="text-lg text-slate-500 font-medium font- Jakarta tracking-wide">Your medical appointment has been successfully scheduled.</p>
            </div>
            
            <div className="bg-white border-2 border-slate-50 p-8 rounded-[3rem] w-full max-w-md shadow-2xl space-y-6 text-left hover:border-emerald-100 transition-colors duration-500">
               <div className="flex justify-between items-center pb-4 border-b border-slate-50">
                  <span className="text-xs font-extrabold text-slate-400 uppercase tracking-widest">Doctor</span>
                  <span className="font-extrabold text-slate-900">{selectedDoctor?.name}</span>
               </div>
               <div className="flex justify-between items-center pb-4 border-b border-slate-50">
                  <span className="text-xs font-extrabold text-slate-400 uppercase tracking-widest">Scheduled For</span>
                  <span className="font-extrabold text-[#48A111]">{selectedDate} @ {selectedTime}</span>
               </div>
               <div className="flex justify-between items-center">
                  <span className="text-xs font-extrabold text-slate-400 uppercase tracking-widest">Patient</span>
                  <span className="font-extrabold text-slate-900">{formData.name}</span>
               </div>
            </div>

            <button onClick={reset} className="px-12 py-5 bg-[#25671E] hover:bg-[#1a4a15] text-white rounded-[2rem] font-extrabold shadow-xl shadow-green-100 transition-transform hover:scale-105 active:scale-95">
               Back to Discovery
            </button>
        </motion.div>
      )}

    </div>
  );
}
