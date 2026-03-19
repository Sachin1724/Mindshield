"use client";

import { motion, AnimatePresence } from 'framer-motion';
import { FiAlertTriangle, FiX, FiArrowRight } from 'react-icons/fi';
import Link from 'next/link';

interface AlertModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  message?: string;
  type?: 'warning' | 'critical' | 'info';
  actionLabel?: string;
  actionHref?: string;
}

const typeConfig = {
  warning: {
    bg: 'bg-orange-50',
    border: 'border-orange-200',
    icon: 'text-orange-500',
    title: 'text-orange-800',
    button: 'bg-orange-500 hover:bg-orange-600 shadow-orange-200',
  },
  critical: {
    bg: 'bg-red-50',
    border: 'border-red-200',
    icon: 'text-red-500',
    title: 'text-red-800',
    button: 'bg-red-500 hover:bg-red-600 shadow-red-200',
  },
  info: {
    bg: 'bg-blue-50',
    border: 'border-blue-200',
    icon: 'text-blue-500',
    title: 'text-blue-800',
    button: 'bg-blue-500 hover:bg-blue-600 shadow-blue-200',
  },
};

export default function AlertModal({
  isOpen,
  onClose,
  title = 'High Stress Detected',
  message = "You seem overwhelmed. Would you like to connect with a specialist?",
  type = 'critical',
  actionLabel = 'Connect with Specialist',
  actionHref = '/appointments',
}: AlertModalProps) {
  const config = typeConfig[type];

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-slate-900/50 backdrop-blur-sm"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.85, y: 30 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.85, y: 30 }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className={`relative w-full max-w-md ${config.bg} border-2 ${config.border} rounded-[2.5rem] p-10 shadow-2xl z-[201]`}
          >
            <button
              onClick={onClose}
              className="absolute top-6 right-6 p-2 hover:bg-white/50 rounded-xl transition-colors text-slate-400"
            >
              <FiX className="w-5 h-5" />
            </button>

            <div className="text-center">
              <div className={`w-20 h-20 mx-auto rounded-[1.5rem] ${config.bg} border ${config.border} flex items-center justify-center mb-6`}>
                <FiAlertTriangle className={`w-10 h-10 ${config.icon}`} />
              </div>

              <h2 className={`text-2xl font-extrabold ${config.title} mb-3`}>{title}</h2>
              <p className="text-sm text-slate-600 font-medium leading-relaxed mb-8">{message}</p>

              <div className="flex flex-col gap-3">
                <Link
                  href={actionHref}
                  onClick={onClose}
                  className={`w-full py-4 ${config.button} text-white rounded-2xl font-bold shadow-lg transition-all hover:scale-[1.02] active:scale-[0.98] flex items-center justify-center gap-2`}
                >
                  {actionLabel} <FiArrowRight />
                </Link>
                <button
                  onClick={onClose}
                  className="w-full py-4 bg-white text-slate-600 rounded-2xl font-bold border border-slate-100 hover:bg-slate-50 transition-all"
                >
                  Not right now
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
