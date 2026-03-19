"use client";

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiHome, FiSmile, FiBook, FiInfo, FiUsers, FiLogOut, FiMenu, FiMessageCircle } from 'react-icons/fi';

export default function Sidebar() {
  const pathname = usePathname();
  const [isHovered, setIsHovered] = useState(false);

  const navItems = [
    { name: 'Dashboard', href: '/', icon: FiHome },
    { name: 'Mood', href: '/mood', icon: FiSmile },
    { name: 'Journal', href: '/journal', icon: FiBook },
    { name: 'Resources', href: '/resources', icon: FiInfo },
    { name: 'Doctor', href: '/appointments', icon: FiUsers },
    { name: 'Companion', href: '/companion', icon: FiMessageCircle },
  ];

  return (
    <motion.aside
      initial={false}
      animate={{ width: isHovered ? 260 : 80 }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className="fixed left-4 top-4 bottom-4 bg-primary text-white rounded-3xl flex flex-col items-center py-8 z-50 shadow-xl overflow-hidden hover:shadow-2xl transition-shadow duration-300"
    >
      <div className="flex items-center w-full px-6 mb-12">
        <div className="w-10 h-10 flex-shrink-0 flex items-center justify-center rounded-lg overflow-hidden">
          <img src="/logo.png" alt="MindShield" className="w-full h-full object-contain" />
        </div>
        <AnimatePresence>
          {isHovered && (
            <motion.div
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              className="ml-4 font-bold text-xl tracking-wider whitespace-nowrap"
            >
              MINDSHIELD
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <nav className="flex-1 w-full flex flex-col gap-3 px-4">
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setIsHovered(false)}
              className={`flex items-center gap-4 p-3.5 rounded-2xl transition-all h-14 ${
                isActive ? 'bg-white text-primary shadow-lg' : 'text-white/70 hover:bg-white/10 hover:text-white'
              }`}
            >
              <item.icon className="w-6 h-6 shrink-0" />
              <AnimatePresence>
                {isHovered && (
                  <motion.span
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0 }}
                    className="font-bold whitespace-nowrap"
                  >
                    {item.name}
                  </motion.span>
                )}
              </AnimatePresence>
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto w-full px-4">
        <button className="w-full flex items-center gap-4 p-3.5 rounded-2xl transition-all h-14 text-white/70 hover:bg-red-500/20 hover:text-red-200">
          <FiLogOut className="w-6 h-6 shrink-0" />
          <AnimatePresence>
            {isHovered && (
              <motion.span
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0 }}
                className="font-bold whitespace-nowrap"
              >
                Log out
              </motion.span>
            )}
          </AnimatePresence>
        </button>
      </div>
    </motion.aside>
  );
}
