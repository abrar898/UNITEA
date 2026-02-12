'use client';

import { Coffee } from 'lucide-react';
import { motion } from 'framer-motion';

export default function Footer() {
  return (
    <footer className="relative z-10 border-t border-white/5 bg-black/40 backdrop-blur-md mt-24">
      {/* Background Gradient */}
      <div className="absolute inset-0 bg-gradient-to-t from-cyan/5 to-transparent pointer-events-none" />

      <div className="max-w-7xl mx-auto px-6 py-16">
        <div className="flex flex-col md:flex-row justify-between items-center gap-8">

          {/* Brand */}
          <div className="flex flex-col items-center md:items-start space-y-2">
            <div className="flex items-center gap-2 group cursor-pointer">
              <Coffee className="w-6 h-6 text-cyan group-hover:rotate-12 transition-transform duration-300" />
              <span className="text-lg font-bold tracking-widest text-white group-hover:text-cyan transition-colors">UNITEA</span>
            </div>
            <p className="text-xs text-zinc-500 uppercase tracking-widest font-mono">
              Decentralized Rumor Intelligence
            </p>
          </div>

          {/* Links */}
          <div className="flex gap-8 text-sm font-medium text-zinc-400">
            {['About', 'Privacy', 'Terms', 'Contact'].map((item) => (
              <a key={item} href="#" className="hover:text-cyan transition-colors relative group">
                {item}
                <span className="absolute -bottom-1 left-0 w-0 h-px bg-cyan group-hover:w-full transition-all duration-300" />
              </a>
            ))}
          </div>

          {/* Social / Copyright */}
          <div className="text-xs text-zinc-600 font-mono">
            © {new Date().getFullYear()} UniTea Network. All rights reserved.
          </div>
        </div>
      </div>
    </footer>
  );
}
