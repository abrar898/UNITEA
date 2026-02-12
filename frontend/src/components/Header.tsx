'use client';

import { useState, useEffect, useRef } from 'react';
import { motion, useAnimation } from 'framer-motion';
import { useAuthStore, useUIStore } from '@/lib/store';
import { useRouter } from 'next/navigation';
import Button from '@/components/ui/Button';
import TrustScore from '@/components/ui/TrustScore';
import RegisterModal from '@/components/auth/RegisterModal';
import LoginModal from '@/components/auth/LoginModal';
import { useHeaderScroll } from '@/lib/hooks/useHeaderScroll';
import { useBackendConnection } from '@/lib/hooks/useBackendConnection';
import { Coffee, User, LogOut, Key, UserPlus, Copy, Check, AlertTriangle, Loader2 } from 'lucide-react';

interface HeaderProps {
  onRumorCreated?: () => void;
}

export default function Header({ onRumorCreated }: HeaderProps) {
  const [showRegister, setShowRegister] = useState(false);
  const [showLogin, setShowLogin] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [copiedField, setCopiedField] = useState<'username' | 'email' | 'password' | 'token' | 'signature' | null>(null);
  const scrolled = useHeaderScroll(50);
  const logoControls = useAnimation();
  const lastTimestampRef = useRef(0);
  const router = useRouter();

  const { isAuthenticated, tokenId, username, displayName, email, password, trustScore, fingerprint, logout } = useAuthStore();
  const lastActivityTimestamp = useUIStore((s) => s.lastActivityTimestamp);
  const { isConnected, isChecking } = useBackendConnection();

  useEffect(() => {
    if (lastActivityTimestamp > lastTimestampRef.current && lastTimestampRef.current > 0) {
      logoControls.start({
        rotate: [0, -10, 10, -5, 0],
        transition: { duration: 0.5 },
      });
    }
    lastTimestampRef.current = lastActivityTimestamp;
  }, [lastActivityTimestamp, logoControls]);

  const handleLogout = () => {
    logout();
    setShowUserMenu(false);
    router.replace('/');
    router.refresh();
  };

  const copyToClipboard = async (text: string, field: 'username' | 'email' | 'password' | 'token' | 'signature') => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedField(field);
      setTimeout(() => setCopiedField(null), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${scrolled
          ? 'glass-panel border-b border-white/10 shadow-[0_4px_30px_rgba(0,0,0,0.5)]'
          : 'bg-transparent border-b border-transparent'
          }`}
      >
        <div className="max-w-[1600px] mx-auto px-6 py-4 relative">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3 group cursor-pointer" onClick={() => router.push('/')}>
              <motion.div animate={logoControls}>
                <Coffee className="w-8 h-8 text-cyan group-hover:text-violet transition-colors duration-300 drop-shadow-[0_0_8px_rgba(0,243,255,0.5)]" />
              </motion.div>
              <div>
                <h1 className="text-2xl font-bold text-white tracking-widest group-hover:text-cyan transition-colors duration-300">UNITEA</h1>
                <p className="text-[10px] text-cyan uppercase tracking-[0.3em] font-mono">Signal Desk</p>
              </div>
            </div>

            <div className="flex items-center gap-4">
              {/* Connection Status Indicator */}
              <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate/50 border border-white/10 backdrop-blur-sm">
                {isChecking ? (
                  <>
                    <Loader2 className="w-3 h-3 text-cyan/60 animate-spin" />
                    <span className="text-[10px] text-cyan/60 uppercase tracking-wider font-semibold">Connecting</span>
                  </>
                ) : isConnected ? (
                  <>
                    <div className="w-1.5 h-1.5 rounded-full bg-emerald shadow-[0_0_10px_rgba(0,255,163,0.8)] animate-pulse" />
                    <span className="text-[10px] text-emerald uppercase tracking-wider font-semibold">Live</span>
                  </>
                ) : (
                  <>
                    <AlertTriangle className="w-3 h-3 text-laser" />
                    <span className="text-[10px] text-laser uppercase tracking-wider font-semibold">Offline</span>
                  </>
                )}
              </div>

              {isAuthenticated ? (
                <div className="relative">
                  <button
                    onClick={() => setShowUserMenu(!showUserMenu)}
                    className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-white/5 transition-colors border border-transparent hover:border-white/10"
                  >
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-cyan to-violet flex items-center justify-center shadow-[0_0_15px_rgba(0,243,255,0.3)]">
                      <User className="w-4 h-4 text-black font-bold" />
                    </div>
                    <div className="hidden sm:block text-left">
                      <p className="text-[10px] text-zinc-400 uppercase tracking-wider">Trust Score</p>
                      <p className="text-sm font-bold text-cyan">{trustScore.toFixed(1)}</p>
                    </div>
                  </button>

                  {showUserMenu && (
                    <motion.div
                      initial={{ opacity: 0, y: -10, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      className="absolute right-0 mt-2 w-80 glass-panel rounded-xl shadow-[0_20px_50px_rgba(0,0,0,0.5)] border border-white/10 py-2 z-50 overflow-hidden"
                    >
                      <div className="px-5 py-4 border-b border-white/10 bg-white/5">
                        <p className="text-sm font-bold text-white">
                          {fingerprint ? `Anon-${fingerprint}` : (displayName || 'Anonymous User')}
                        </p>
                        <p className="text-xs text-zinc-400 truncate font-mono">
                          {email || tokenId?.substring(0, 16) + '...'}
                        </p>
                      </div>

                      {/* Credentials Section */}
                      <div className="px-5 py-4 border-b border-white/10 space-y-4">
                        <p className="text-[10px] font-bold text-cyan uppercase tracking-widest mb-2">Your Credentials</p>

                        {[
                          { label: 'Anonymous ID', value: fingerprint ? `Anon-${fingerprint}` : 'Not generated', field: 'fingerprint' },
                          { label: 'Login Username', value: username || 'N/A', field: 'username' },
                          { label: 'Email', value: email || 'N/A', field: 'email' },
                          { label: 'Password', value: password || 'N/A', field: 'password' },
                        ].map((item: any) => (
                          <div key={item.label} className="space-y-1">
                            <div className="flex items-center justify-between">
                              <label className="text-xs text-zinc-500 font-medium">{item.label}</label>
                              {item.field !== 'fingerprint' && (
                                <button
                                  onClick={() => item.value !== 'N/A' && copyToClipboard(item.value, item.field)}
                                  className="p-1 hover:bg-white/10 rounded transition-colors text-zinc-400 hover:text-white"
                                  title={`Copy ${item.label}`}
                                >
                                  {copiedField === item.field ? (
                                    <Check className="w-3 h-3 text-emerald" />
                                  ) : (
                                    <Copy className="w-3 h-3" />
                                  )}
                                </button>
                              )}
                            </div>
                            <div className="bg-black/40 rounded px-3 py-2 border border-white/5">
                              <p className="text-xs font-mono text-zinc-300 break-all select-all">
                                {item.value}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>

                      <div className="px-5 py-4 border-b border-white/10">
                        <p className="text-xs text-zinc-400 mb-2">Your Trust Score</p>
                        <TrustScore score={trustScore} showLabel />
                      </div>

                      <div className="p-2">
                        <button
                          onClick={handleLogout}
                          className="w-full px-4 py-2 rounded text-left text-sm text-laser hover:bg-laser/10 flex items-center gap-2 transition-colors font-medium"
                        >
                          <LogOut className="w-4 h-4" />
                          Logout
                        </button>
                      </div>
                    </motion.div>
                  )}
                </div>
              ) : (
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => setShowLogin(true)}
                    className="text-sm font-medium text-zinc-400 hover:text-white transition-colors flex items-center gap-2 px-3 py-2"
                    disabled={!isConnected}
                  >
                    <Key className="w-4 h-4" />
                    LOGIN
                  </button>
                  <button
                    onClick={() => setShowRegister(true)}
                    className="btn-cyber-primary text-xs"
                    disabled={!isConnected}
                  >
                    <span className="flex items-center gap-2">
                      <UserPlus className="w-4 h-4" />
                      REGISTER
                    </span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      <RegisterModal
        isOpen={showRegister}
        onClose={() => setShowRegister(false)}
      />
      <LoginModal
        isOpen={showLogin}
        onClose={() => setShowLogin(false)}
      />

      {showUserMenu && (
        <div
          className="fixed inset-0 z-40"
          onClick={() => setShowUserMenu(false)}
        />
      )}
    </>
  );
}
