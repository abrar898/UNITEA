'use client';

import { useState } from 'react';
import { useBackendConnection } from '@/lib/hooks/useBackendConnection';
import Modal from '@/components/ui/Modal';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import { useAuthStore } from '@/lib/store';
import { decryptPrivateKey, generateIdentity, encryptPrivateKey } from '@/lib/identity';
import { Key, AlertCircle, CheckCircle, Eye, EyeOff, AlertTriangle } from 'lucide-react';
import Captcha from '@/components/ui/Captcha';
import { useRouter } from 'next/navigation';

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
  const encryptedPrivateKey = useAuthStore((state) => state.encryptedPrivateKey);
  const setIdentityKeys = useAuthStore((state) => state.setIdentityKeys);
  const setPrivateKey = useAuthStore((state) => state.setPrivateKey);
  const { isConnected } = useBackendConnection();
  const router = useRouter();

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

      if (encryptedPrivateKey) {
        const privateKey = await decryptPrivateKey(encryptedPrivateKey, password);
        setPrivateKey(privateKey);
      } else {
        const identity = await generateIdentity();
        const encrypted = await encryptPrivateKey(identity.privateKeyJwk, password);
        setIdentityKeys(identity.publicKeyJwk, encrypted, identity.fingerprint);
        const privateKey = await crypto.subtle.importKey(
          'jwk',
          identity.privateKeyJwk,
          { name: 'ECDSA', namedCurve: 'P-256' },
          false,
          ['sign']
        );
        setPrivateKey(privateKey);
      }

      setCredentials(
        data.user.tokenId,
        data.user.signature,
        data.user.username,
        data.user.email,
        password,
        data.user.displayName
      );
      if (data.user?.trustScore) {
        setTrustScore(data.user.trustScore);
      }

      setSuccess(true);
      onClose();
      router.push('/dashboard');
      setUsername('');
      setPassword('');
      setSuccess(false);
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
            <CheckCircle className="w-16 h-16 text-emerald mx-auto mb-4" />
            <h3 className="text-lg font-bold text-white">Access Granted</h3>
          </div>
        ) : (
          <>
            <div className="flex items-center gap-4 mb-6 p-4 bg-white/5 rounded-xl border border-white/5">
              <div className="p-2 rounded-lg bg-cyan/10">
                <Key className="w-6 h-6 text-cyan" />
              </div>
              <div>
                <h3 className="font-bold text-white">Account Login</h3>
                <p className="text-sm text-zinc-400">
                  Authenticate securely to access the network
                </p>
              </div>
            </div>

            {error && (
              <div className="mb-4 p-3 bg-laser/10 border border-laser/30 rounded-lg flex items-center gap-2 text-laser text-sm">
                <AlertCircle className="w-4 h-4" />
                <span>{error}</span>
              </div>
            )}

            {!isConnected && (
              <div className="mb-4 p-3 bg-yellow-500/10 border border-yellow-500/30 rounded-lg flex items-center gap-2 text-yellow-500 text-sm">
                <AlertTriangle className="w-4 h-4" />
                <span>Backend connection lost. Please wait...</span>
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
                  className="absolute right-3 top-[34px] text-zinc-500 hover:text-white transition-colors"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>


              <div className="flex justify-center pt-2">
                <Captcha onVerify={setCaptchaValid} />
              </div>
            </div>

            <div className="mt-8 flex gap-3">
              <Button variant="ghost" onClick={handleClose} className="flex-1">
                Cancel
              </Button>
              <Button
                variant="primary"
                onClick={handleLogin}
                disabled={!username || !password || !captchaValid || isLoading || !isConnected}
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
