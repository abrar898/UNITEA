'use client';

import { forwardRef, InputHTMLAttributes } from 'react';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className = '', label, error, ...props }, ref) => {
    return (
      <div className="w-full">
        {label && (
          <label className="block text-xs font-bold uppercase tracking-widest text-zinc-500 mb-2">
            {label}
          </label>
        )}
        <div className="relative group">
          <input
            ref={ref}
            className={`w-full px-4 py-3 bg-white/5 border rounded-lg focus:outline-none focus:ring-1 focus:ring-cyan/50 focus:border-cyan text-white placeholder:text-zinc-600 transition-all duration-300 font-mono text-sm ${error
                ? 'border-laser/50 focus:border-laser focus:ring-laser/50 bg-laser/5'
                : 'border-white/10 group-hover:border-white/20'
              } ${className}`}
            {...props}
          />
          {/* Glow Effect */}
          <div className="absolute inset-0 -z-10 bg-cyan/5 opacity-0 group-focus-within:opacity-100 transition-opacity duration-500 blur-md rounded-lg" />
        </div>
        {error && (
          <p className="mt-1.5 text-xs text-laser font-medium tracking-wide flex items-center gap-1">
            <span className="inline-block w-1 h-1 rounded-full bg-laser" />
            {error}
          </p>
        )}
      </div>
    );
  }
);

Input.displayName = 'Input';

export default Input;
