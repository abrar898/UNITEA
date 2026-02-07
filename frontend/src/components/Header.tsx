'use client';

import { useState, useEffect, useRef } from 'react';
import { motion, useAnimation } from 'framer-motion';
import { useAuthStore, useUIStore } from '@/lib/store';
import Button from '@/components/ui/Button';
import TrustScore from '@/components/ui/TrustScore';
import RegisterModal from '@/components/auth/RegisterModal';
import LoginModal from '@/components/auth/LoginModal';
import { useHeaderScroll } from '@/lib/hooks/useHeaderScroll';
import { Coffee, User, LogOut, Key, UserPlus, Copy, Check } from 'lucide-react';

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

  const { isAuthenticated, tokenId, signature, username, email, password, trustScore, logout } = useAuthStore();
  const lastActivityTimestamp = useUIStore((s) => s.lastActivityTimestamp);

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
        className={`fixed top-0 left-0 right-0 z-40 transition-all duration-300 ${
          scrolled
            ? 'bg-ink-lighter/90 backdrop-blur-xl border-b border-primary/10 shadow-2xl shadow-primary/5'
            : 'bg-transparent border-b border-transparent'
        }`}
      >
        <div className="max-w-6xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <motion.div animate={logoControls}>
                <Coffee className="w-8 h-8 text-primary" />
              </motion.div>
              <div>
                <h1 className="text-xl font-bold text-base">UniTea</h1>
                <p className="text-xs text-base-muted">Anonymous Campus Rumors</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              {isAuthenticated ? (
                <div className="relative">
                  <button
                    onClick={() => setShowUserMenu(!showUserMenu)}
                    className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-primary/10 transition-colors"
                  >
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center shadow-lg shadow-primary/30">
                      <User className="w-4 h-4 text-ink" />
                    </div>
                    <div className="hidden sm:block text-left">
                      <p className="text-xs text-base-muted">Trust Score</p>
                      <p className="text-sm font-semibold text-base">{trustScore.toFixed(1)}</p>
                    </div>
                  </button>

                  {showUserMenu && (
                    <motion.div
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="absolute right-0 mt-2 w-80 bg-ink-light rounded-xl shadow-2xl border border-primary/20 py-2 z-50 backdrop-blur-xl"
                    >
                      <div className="px-4 py-3 border-b border-primary/10">
                        <p className="text-sm font-medium text-base">{username || 'Anonymous User'}</p>
                        <p className="text-xs text-base-muted truncate">
                          {email || tokenId?.substring(0, 16) + '...'}
                        </p>
                      </div>
                      
                      {/* Credentials Section */}
                      <div className="px-4 py-3 border-b border-primary/10 space-y-3">
                        <p className="text-xs font-semibold text-base-muted uppercase tracking-wide mb-2">Your Credentials</p>
                        
                        {/* Username */}
                        <div className="space-y-1">
                          <div className="flex items-center justify-between">
                            <label className="text-xs text-base-muted">Username</label>
                            <button
                              onClick={() => username && copyToClipboard(username, 'username')}
                              className="p-1 hover:bg-primary/10 rounded transition-colors"
                              title="Copy Username"
                            >
                              {copiedField === 'username' ? (
                                <Check className="w-3 h-3 text-accent" />
                              ) : (
                                <Copy className="w-3 h-3 text-base-muted" />
                              )}
                            </button>
                          </div>
                          <div className="bg-ink rounded-lg p-2 border border-primary/10">
                            <p className="text-xs font-mono text-base break-all select-all">
                              {username || 'N/A'}
                            </p>
                          </div>
                        </div>

                        {/* Email */}
                        <div className="space-y-1">
                          <div className="flex items-center justify-between">
                            <label className="text-xs text-base-muted">Email</label>
                            <button
                              onClick={() => email && copyToClipboard(email, 'email')}
                              className="p-1 hover:bg-primary/10 rounded transition-colors"
                              title="Copy Email"
                            >
                              {copiedField === 'email' ? (
                                <Check className="w-3 h-3 text-accent" />
                              ) : (
                                <Copy className="w-3 h-3 text-base-muted" />
                              )}
                            </button>
                          </div>
                          <div className="bg-ink rounded-lg p-2 border border-primary/10">
                            <p className="text-xs font-mono text-base break-all select-all">
                              {email || 'N/A'}
                            </p>
                          </div>
                        </div>

                        {/* Password */}
                        <div className="space-y-1">
                          <div className="flex items-center justify-between">
                            <label className="text-xs text-base-muted">Password</label>
                            <button
                              onClick={() => password && copyToClipboard(password, 'password')}
                              className="p-1 hover:bg-primary/10 rounded transition-colors"
                              title="Copy Password"
                            >
                              {copiedField === 'password' ? (
                                <Check className="w-3 h-3 text-accent" />
                              ) : (
                                <Copy className="w-3 h-3 text-base-muted" />
                              )}
                            </button>
                          </div>
                          <div className="bg-ink rounded-lg p-2 border border-primary/10">
                            <p className="text-xs font-mono text-base break-all select-all">
                              {password || 'N/A'}
                            </p>
                          </div>
                        </div>
                      </div>

                      <div className="px-4 py-3 border-b border-primary/10">
                        <p className="text-xs text-base-muted mb-1">Your Trust Score</p>
                        <TrustScore score={trustScore} showLabel />
                      </div>
                      <button
                        onClick={handleLogout}
                        className="w-full px-4 py-2 text-left text-sm text-accent hover:bg-accent/10 flex items-center gap-2 transition-colors"
                      >
                        <LogOut className="w-4 h-4" />
                        Logout
                      </button>
                    </motion.div>
                  )}
                </div>
              ) : (
                <>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setShowLogin(true)}
                    className="text-base-muted hover:text-base"
                  >
                    <Key className="w-4 h-4 mr-1" />
                    Login
                  </Button>
                  <Button
                    size="sm"
                    onClick={() => setShowRegister(true)}
                  >
                    <UserPlus className="w-4 h-4 mr-1" />
                    Register
                  </Button>
                </>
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
          className="fixed inset-0 z-30"
          onClick={() => setShowUserMenu(false)}
        />
      )}
    </>
  );
}
