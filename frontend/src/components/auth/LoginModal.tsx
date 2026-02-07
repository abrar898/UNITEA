'use client';

import { useState } from 'react';
import Modal from '@/components/ui/Modal';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import { useAuthStore } from '@/lib/store';
import { Key, AlertCircle, CheckCircle, Eye, EyeOff } from 'lucide-react';
import Captcha from '@/components/ui/Captcha';

interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function LoginModal({ isOpen, onClose }: LoginModalProps) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [captchaValid, setCaptchaValid] = useState(false);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const setCredentials = useAuthStore((state) => state.setCredentials);
  const setTrustScore = useAuthStore((state) => state.setTrustScore);

  const handleLogin = async () => {
    setError('');
    setIsLoading(true);

    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });
      const data = await response.json();

      if (!data.success) {
        throw new Error(data.error || 'Login failed');
      }

      if (!data.user) {
        throw new Error('User not found');
      }

      setCredentials(
        data.user.tokenId,
        data.user.signature,
        data.user.username,
        data.user.email,
        password
      );
      if (data.user?.trustScore) {
        setTrustScore(data.user.trustScore);
      }

      setSuccess(true);
      setTimeout(() => {
        onClose();
        setUsername('');
        setPassword('');
        setSuccess(false);
      }, 1500);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed');
    } finally {
      setIsLoading(false);
    }
  };

  const handleClose = () => {
    if (!isLoading) {
      onClose();
      setUsername('');
      setPassword('');
      setError('');
      setSuccess(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title="Login" size="md">
      <div className="p-6">
        {success ? (
          <div className="text-center py-8">
            <CheckCircle className="w-16 h-16 text-accent mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-base">Welcome back!</h3>
          </div>
        ) : (
          <>
            <div className="flex items-center gap-3 mb-6 p-4 bg-ink-light rounded-lg border border-primary/20">
              <Key className="w-8 h-8 text-primary" />
              <div>
                <h3 className="font-semibold text-ink">Account Login</h3>
                <p className="text-sm text-ink/60">
                  Enter your username and password
                </p>
              </div>
            </div>

            {error && (
              <div className="mb-4 p-3 bg-red-500/20 border border-red-500/50 rounded-lg flex items-center gap-2 text-red-400">
                <AlertCircle className="w-5 h-5" />
                <span>{error}</span>
              </div>
            )}

            <div className="space-y-4">
              <Input
                label="Username"
                type="text"
                placeholder="Enter your username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && username && password && captchaValid) {
                    handleLogin();
                  }
                }}
              />

              <div className="relative">
                <Input
                  label="Password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && username && password && captchaValid) {
                      handleLogin();
                    }
                  }}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-9 text-base-muted hover:text-base transition-colors"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>

              <div className="flex justify-center pt-2">
                <Captcha onVerify={setCaptchaValid} />
              </div>
            </div>

            <div className="mt-6 flex gap-3">
              <Button variant="secondary" onClick={handleClose} className="flex-1">
                Cancel
              </Button>
              <Button
                onClick={handleLogin}
                disabled={!username || !password || !captchaValid || isLoading}
                isLoading={isLoading}
                className="flex-1"
              >
                Login
              </Button>
            </div>
          </>
        )}
      </div>
    </Modal>
  );
}
