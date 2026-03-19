"use client";

import { useState, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FiMic, FiMicOff, FiActivity,
  FiZap, FiSettings, FiArrowLeft, FiTarget, FiEye
} from 'react-icons/fi';
import AlertModal from '@/components/AlertModal';
import useVoiceInput from '@/hooks/useVoiceInput';
import { useRouter } from 'next/navigation';

// --- Types ---

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  emotion?: EmotionData;
}

interface EmotionData {
  stress: number;
  mood: string;
  intensity: number;
  keywords: string[];
}

interface FusionState {
  finalStress: number;
  state: 'critical' | 'high_stress' | 'moderate' | 'stable';
  mood: string;
  intensity: number;
  attentionLevel: number;
  recommendation: string;
  timestamp: string;
}

// --- Helpers ---
let _msgCounter = 0;
function uniqueId(prefix: string) {
  return `${prefix}-${Date.now()}-${++_msgCounter}`;
}

export default function CompanionPage() {
  const router = useRouter();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isTyping, setIsTyping] = useState(false);
  const [status, setStatus] = useState<'idle' | 'listening' | 'transcribing' | 'thinking' | 'speaking'>('idle');
  const [currentEmotion, setCurrentEmotion] = useState<EmotionData | null>(null);
  const [fusionState, setFusionState] = useState<FusionState | null>(null);
  const [showAlert, setShowAlert] = useState(false);
  const [alertDismissed, setAlertDismissed] = useState(false);
  const [isVisionActive, setIsVisionActive] = useState(false);
  
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  // --- TTS Helper (Fallback to browser if backend fails) ---
  const speakBrowser = useCallback((text: string) => {
    if (typeof window === 'undefined' || !window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    const voices = window.speechSynthesis.getVoices();
    const premiumVoice = voices.find(v => v.lang.includes('hi-IN') || v.lang.includes('en-IN'));
    if (premiumVoice) utterance.voice = premiumVoice;
    utterance.onend = () => setStatus('idle');
    window.speechSynthesis.speak(utterance);
  }, []);

  const playBase64Audio = useCallback((base64: string) => {
    setStatus('speaking');
    const audioSrc = `data:audio/mp3;base64,${base64}`;
    if (!audioRef.current) audioRef.current = new Audio();
    audioRef.current.src = audioSrc;
    audioRef.current.onended = () => {
      setStatus('idle');
      // Auto-restart listening after AI speaks
      setTimeout(() => startListening(), 500);
    };
    audioRef.current.play();
  }, [/* startListening below */]);

  // --- Vision Setup ---
  useEffect(() => {
    if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
      navigator.mediaDevices.getUserMedia({ video: true })
        .then(stream => {
          if (videoRef.current) {
            videoRef.current.srcObject = stream;
            setIsVisionActive(true);
          }
        })
        .catch(() => setIsVisionActive(false));
    }
  }, []);

  // --- Voice Input Hook ---
  const handleVoiceBlob = useCallback(async (blob: Blob) => {
    setStatus('transcribing');
    
    const formData = new FormData();
    formData.append('audio', blob, 'capture.wav');
    formData.append('attentionLevel', '95');
    
    const mockFaceEmotion = { stress: Math.random() * 40 + 20, mood: 'neutral', intensity: 4 };
    formData.append('faceEmotion', JSON.stringify(mockFaceEmotion));

    try {
      const res = await fetch('http://127.0.0.1:5000/api/companion/chat', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: formData
      });

      if (res.status === 401) {
        localStorage.removeItem('token');
        router.push('/login');
        return;
      }

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.message || 'Server error');
      }

      const data = await res.json();
      setStatus('thinking');

      const aiMsg: ChatMessage = {
        id: uniqueId('ai'),
        role: 'assistant',
        content: data.reply,
        timestamp: data.timestamp,
        emotion: data.emotion
      };

      setMessages(prev => [...prev, aiMsg]);
      
      if (data.audio) {
        playBase64Audio(data.audio);
      } else {
        speakBrowser(data.reply);
      }

      if (data.emotion) setCurrentEmotion(data.emotion);
      if (data.fusion) {
        setFusionState(data.fusion);
        if (data.fusion.state === 'critical' && !alertDismissed) setShowAlert(true);
      }
    } catch (err) {
      console.error('Voice chat error:', err);
      setStatus('idle');
    }
  }, [router, playBase64Audio, speakBrowser, alertDismissed]);

  const { isListening, isSupported, startListening, stopListening } = useVoiceInput(handleVoiceBlob, 1800);

  // Sync status
  useEffect(() => {
    if (isListening) setStatus('listening');
  }, [isListening]);

  // Initial Greeting
  useEffect(() => {
    const msg = "Hey Sachin! Sab theek hai? I’m here and listening... aap Hindi aur English dono mein baatein kar sakte hain. I can hear you now.";
    setMessages([{ id: 'greeting', role: 'assistant', content: msg, timestamp: new Date().toISOString() }]);
    
    // Auto-start greeting
    setTimeout(() => {
      speakBrowser(msg);
      startListening();
    }, 2000);

    return () => {
      if (typeof window !== 'undefined' && window.speechSynthesis) window.speechSynthesis.cancel();
    };
  }, []); 

  const latestMsg = [...messages].reverse().find(m => m.role === 'assistant');
  const latestAiMessage = latestMsg?.content || 'Starting session...';
  const latestAiId = latestMsg?.id || 'idle';

  return (
    <div className="fixed inset-y-4 right-4 left-[104px] bg-[#0F1123] text-white flex flex-col font-sans overflow-hidden z-10 rounded-[2.5rem] shadow-2xl border border-white/5">
      
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-[#2E3371] rounded-full blur-[160px] opacity-20 pointer-events-none" />
      <div className="absolute top-1/4 left-1/4 w-[300px] h-[300px] bg-[#FF8D5C] rounded-full blur-[140px] opacity-10 pointer-events-none" />

      <header className="px-12 py-8 flex items-center justify-between z-20">
        <div className="flex items-center gap-8">
          <div className="flex items-center gap-3">
             <div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse" />
             <p className="text-[10px] font-bold text-white/40 uppercase tracking-widest">Whisper AI Active</p>
          </div>
          <nav className="hidden md:flex items-center gap-10">
            {['Hinglish', 'Transcribing...', 'Real-time'].map(item => (
              <span key={item} className={`text-white/20 text-[9px] font-black uppercase tracking-[0.3em] ${status === 'transcribing' && item.includes('Transcribing') ? 'text-[#FF8D5C] animate-pulse' : ''}`}>{item}</span>
            ))}
          </nav>
        </div>
        <div className="flex items-center gap-6">
           <div className="text-right">
              <p className="text-xs font-bold text-white/90 leading-tight">PREMIUM VOICE ACTIVE</p>
              <p className="text-[10px] font-black text-[#FF8D5C] uppercase tracking-tighter">HUMAN-LIKE MODE</p>
            </div>
          <div className="w-10 h-10 bg-white/10 rounded-full border border-white/20 overflow-hidden shadow-xl ring-2 ring-white/5">
             <img src="https://api.dicebear.com/7.x/avataaars/svg?seed=Sachin" alt="User" className="w-full h-full object-cover" />
          </div>
        </div>
      </header>

      <div className="absolute left-12 top-24 z-30">
        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="relative w-56 aspect-video rounded-[2rem] overflow-hidden border border-white/10 shadow-2xl bg-black/40 group">
          <video ref={videoRef} autoPlay muted playsInline className="w-full h-full object-cover grayscale opacity-30 group-hover:opacity-50 transition-opacity duration-700" />
          <div className="absolute inset-0 pointer-events-none">
            <motion.div animate={{ y: [-20, 140, -20] }} transition={{ duration: 5, repeat: Infinity, ease: "linear" }} className="w-full h-[3px] bg-gradient-to-r from-transparent via-[#FF8D5C]/50 to-transparent blur-[1px]" />
            <div className="absolute inset-0 border-[20px] border-[#0F1123]/60 rounded-[2rem]" />
            <div className="absolute top-4 left-4 flex items-center gap-2 px-3 py-1.5 bg-black/60 backdrop-blur-xl rounded-full border border-white/5">
              <FiEye className="w-3 h-3 text-[#FF8D5C] animate-pulse" />
              <span className="text-[9px] font-black uppercase text-white/80 tracking-widest">Scanning Mood</span>
            </div>
          </div>
        </motion.div>
      </div>

      <main className="flex-1 flex flex-col items-center justify-center relative px-6 text-center">
        
        <div className="absolute inset-0 pointer-events-none">
          <AnimatePresence>
            <motion.div key="stress-stat" initial={{ opacity: 0, x: -40 }} animate={{ opacity: 1, x: 0 }} className="absolute left-[12%] top-[38%] bg-white/5 backdrop-blur-3xl border border-white/5 px-8 py-5 rounded-[2.5rem] flex flex-col items-start gap-1 shadow-2xl pointer-events-auto">
              <div className="flex items-center gap-3"><div className="w-2.5 h-2.5 bg-red-500/80 rounded-full shadow-[0_0_10px_rgba(239,68,68,0.5)]" /><span className="text-[9px] font-black text-white/30 uppercase tracking-[0.2em]">Stress State</span></div>
              <span className="text-2xl font-black text-white tracking-tight">{fusionState?.finalStress || 72}%</span>
            </motion.div>
            <motion.div key="focus-stat" initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} className="absolute right-[12%] bottom-[35%] bg-white/5 backdrop-blur-3xl border border-white/5 px-8 py-5 rounded-[2.5rem] flex flex-col items-start gap-1 shadow-2xl pointer-events-auto">
              <div className="flex items-center gap-3"><FiTarget className="w-3.5 h-3.5 text-[#FF8D5C]" /><span className="text-[9px] font-black text-white/30 uppercase tracking-[0.2em]">Focus Index</span></div>
              <span className="text-2xl font-black text-white tracking-tight">55%</span>
            </motion.div>
          </AnimatePresence>
        </div>

        <div className="relative z-10 flex flex-col items-center">
          <div className="relative group cursor-pointer" onClick={() => (status === 'listening' ? stopListening() : startListening())}>
            <motion.div 
              animate={{ 
                scale: status === 'listening' ? [1, 1.05, 1] : (status === 'speaking' ? [1, 1.15, 1] : 1),
                boxShadow: status === 'listening' 
                  ? ["0 0 60px rgba(255, 141, 92, 0.4)", "0 0 100px rgba(255, 141, 92, 0.6)", "0 0 60px rgba(255, 141, 92, 0.4)"]
                  : (status === 'speaking' ? ["0 0 40px rgba(255, 255, 255, 0.1)", "0 0 80px rgba(255, 255, 255, 0.2)", "0 0 40px rgba(255, 255, 255, 0.1)"] : "0 0 40px rgba(255, 141, 92, 0.15)")
              }}
              transition={{ duration: 1.5, repeat: Infinity }}
              className={`w-[320px] h-[320px] rounded-full flex items-center justify-center p-1.5 shadow-2xl ${status === 'speaking' ? 'bg-gradient-to-br from-white/20 to-white/5' : 'bg-gradient-to-br from-[#FFAD8A] to-[#FF8D5C]'}`}
            >
              <div className="w-full h-full bg-[#0F1123] rounded-full flex items-center justify-center relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent shadow-inner" />
                <motion.div animate={{ scale: status === 'speaking' ? [1, 1.2, 1] : 1, opacity: [0.8, 1, 0.8] }} transition={{ duration: 1, repeat: Infinity }} className="flex flex-col items-center gap-2">
                  <img src="/logo.png" alt="AI Core" className={`w-24 h-24 invert brightness-200 transition-all ${status === 'speaking' ? 'drop-shadow-[0_0_15px_rgba(255,255,255,0.4)]' : ''}`} />
                </motion.div>
              </div>
            </motion.div>
            
            <div className="mt-10 mb-6 flex items-center justify-center gap-2 h-10">
              {[...Array(14)].map((_, i) => (
                <motion.div
                  key={`wave-${i}`}
                  animate={{ height: (status === 'listening' || status === 'speaking') ? [8, 28, 12, 40, 10, 24][(i + Math.floor(Date.now() / 100)) % 6] : 6, opacity: (status === 'listening' || status === 'speaking') ? 1 : 0.2 }}
                  transition={{ duration: 0.4, repeat: Infinity }}
                  className={`w-1.5 rounded-full ${status === 'speaking' ? 'bg-white/40' : 'bg-gradient-to-t from-[#FF8D5C] to-[#FFAD8A]'}`}
                />
              ))}
            </div>
            <p className="text-[10px] font-black uppercase tracking-[0.5em] text-[#FF8D5C] opacity-80">
              {status.toUpperCase() === 'IDLE' ? 'SYSTEM_IDLE_TAP_TO_TALK' : `${status.toUpperCase()}_MODE_ACTIVE`}
            </p>
          </div>
        </div>

        <div className="mt-12 max-w-5xl px-12 min-h-[160px] flex flex-col items-center justify-center">
          <AnimatePresence mode="wait">
            <motion.h2 
              key={latestAiId}
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.97 }}
              className="text-4xl md:text-5xl font-medium italic text-white leading-[1.3] mb-4 tracking-tight drop-shadow-xl"
            >
              "{latestAiMessage}"
            </motion.h2>
          </AnimatePresence>
        </div>

      </main>

      <footer className="px-10 py-10 flex items-center justify-center z-20">
        <div className="flex flex-col items-center gap-4">
          <button 
            onClick={() => (status === 'listening' ? stopListening() : startListening())}
            className={`w-20 h-20 rounded-full flex items-center justify-center transition-all ${
              status === 'listening' 
                ? 'bg-red-500/20 text-red-500 border border-red-500/40 shadow-2xl scale-110' 
                : 'bg-white/5 border border-white/10 text-white/60'
            }`}
          >
            {status === 'listening' ? <FiMicOff className="w-8 h-8" /> : <FiMic className="w-8 h-8" />}
          </button>
          <span className="text-[10px] font-black text-white/10 uppercase tracking-[0.4em]">
            {status === 'listening' ? 'HIGH_QUAL_AUDIO_STREAM' : 'WAITING_FOR_USER_SIGNAL'}
          </span>
        </div>
      </footer>

      <AlertModal isOpen={showAlert} onClose={() => { setShowAlert(false); setAlertDismissed(true); }} type={fusionState?.state === 'critical' ? 'critical' : 'warning'} message={fusionState?.recommendation} />

    </div>
  );
}
