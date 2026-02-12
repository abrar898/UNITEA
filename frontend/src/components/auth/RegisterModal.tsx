'use client';

import { useState } from 'react';
import { useBackendConnection } from '@/lib/hooks/useBackendConnection';
import Modal from '@/components/ui/Modal';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import { useAuthStore } from '@/lib/store';
import { generateIdentity, encryptPrivateKey } from '@/lib/identity';
import { generateBlindedToken } from '@/lib/crypto';
import { Shield, Mail, Key, CheckCircle, Copy, Check, Eye, EyeOff, AlertTriangle, Loader2 } from 'lucide-react';
import Captcha from '@/components/ui/Captcha';

interface RegisterModalProps {
  isOpen: boolean;
  onClose: () => void;
}

type Step = 'form' | 'signing' | 'complete';

export default function RegisterModal({ isOpen, onClose }: RegisterModalProps) {
  const [step, setStep] = useState<Step>('form');
  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [registeredTokenId, setRegisteredTokenId] = useState<string>('');
  const [registeredSignature, setRegisteredSignature] = useState<string>('');
  const [registeredUsername, setRegisteredUsername] = useState<string>('');
  const [registeredEmail, setRegisteredEmail] = useState<string>('');
  const [registeredPassword, setRegisteredPassword] = useState<string>('');
  const [copiedField, setCopiedField] = useState<'username' | 'email' | 'password' | 'token' | 'signature' | null>(null);
  const [captchaValid, setCaptchaValid] = useState(false);
  const setCredentials = useAuthStore((state) => state.setCredentials);
  const setIdentityKeys = useAuthStore((state) => state.setIdentityKeys);
  const setPrivateKey = useAuthStore((state) => state.setPrivateKey);
  const { isConnected } = useBackendConnection();

  const handleRegister = async () => {
    setError('');

    // Validate email
    if (!email) {
      setError('Email is required');
      return;
    }
    const emailRegex = /^[^\s@]+@(university\.edu|uni\.edu|student\.edu|edu\.pk)$/i;
    if (!emailRegex.test(email)) {
      setError('Invalid university email format');
      return;
    }

    // Validate username
    if (!username || username.length < 3 || username.length > 20) {
      setError('Username must be 3-20 characters');
      return;
    }
    const usernameRegex = /^[a-zA-Z0-9_]+$/;
    if (!usernameRegex.test(username)) {
      setError('Username can only contain letters, numbers, and underscores');
      return;
    }

    // Validate password
    if (!password || password.length < 8) {
      setError('Password must be at least 8 characters');
      return;
    }

    setIsLoading(true);

    try {
      setStep('signing');
      const keyResponse = await fetch('/api/auth/public-key');
      const keyData = await keyResponse.json();

      if (!keyData.success) {
        throw new Error(keyData.error || 'Failed to get public key');
      }

      const { tokenId, blindedToken, client } = await generateBlindedToken(
        keyData.publicKey.n,
        keyData.publicKey.e
      );

      const signResponse = await fetch('/api/auth/blind-sign', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ blindedToken, email }),
      });
      const signData = await signResponse.json();

      if (!signData.success) {
        throw new Error(signData.error || 'Failed to sign token');
      }

      const signature = client.unblindSignature(signData.blindedSignature);

      const registerResponse = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tokenId, signature, email, username, password }),
      });
      const registerData = await registerResponse.json();

      if (!registerData.success) {
        throw new Error(registerData.error || 'Failed to register');
      }

      const identity = await generateIdentity();
      const encryptedPrivateKey = await encryptPrivateKey(identity.privateKeyJwk, password);
      setIdentityKeys(identity.publicKeyJwk, encryptedPrivateKey, identity.fingerprint);
      const privateKey = await crypto.subtle.importKey(
        'jwk',
        identity.privateKeyJwk,
        { name: 'ECDSA', namedCurve: 'P-256' },
        false,
        ['sign']
      );
      setPrivateKey(privateKey);

      setCredentials(tokenId, signature, username, email, password, registerData.user?.displayName);
      setRegisteredTokenId(tokenId);
      setRegisteredSignature(signature);
      setRegisteredUsername(username);
      setRegisteredEmail(email);
      setRegisteredPassword(password);
      setStep('complete');

      setTimeout(() => {
        onClose();
        setStep('form');
        setEmail('');
        setUsername('');
        setPassword('');
        setRegisteredTokenId('');
        setRegisteredSignature('');
        setRegisteredUsername('');
        setRegisteredEmail('');
        setRegisteredPassword('');
      }, 15000); // Increased timeout to allow user to copy credentials
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Registration failed');
      setStep('form');
    } finally {
      setIsLoading(false);
    }
  };

  const handleClose = () => {
    if (!isLoading) {
      onClose();
      setStep('form');
      setEmail('');
      setUsername('');
      setPassword('');
      setError('');
      setRegisteredTokenId('');
      setRegisteredSignature('');
      setRegisteredUsername('');
      setRegisteredEmail('');
      setRegisteredPassword('');
    }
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
    <Modal isOpen={isOpen} onClose={handleClose} title="Secure Registration" size="md">
      <div className="p-6">
        {step === 'form' && (
          <>
            <div className="flex items-center gap-4 mb-6 p-4 bg-white/5 rounded-xl border border-white/5">
              <div className="p-2 rounded-lg bg-emerald/10">
                <Shield className="w-6 h-6 text-emerald" />
              </div>
              <div>
                <h3 className="font-bold text-white">Privacy Protected</h3>
                <p className="text-sm text-zinc-400">
                  Mathematically unlinkable credentials
                </p>
              </div>
            </div>

            {error && (
              <div className="mb-4 p-3 bg-laser/10 border border-laser/30 rounded-lg text-laser text-sm flex items-center gap-2">
                <AlertCircle className="w-4 h-4" />
                {error}
              </div>
            )}

            {!isConnected && (
              <div className="mb-4 p-3 bg-yellow-500/10 border border-yellow-500/30 rounded-lg flex items-center gap-2 text-yellow-500 text-sm">
                <AlertTriangle className="w-4 h-4" />
                <span>Backend connection lost. Please wait...</span>
              </div>
            )}

            <div className="space-y-4">
              <div>
                <Input
                  label="University Email"
                  type="email"
                  placeholder="you@university.edu"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
                <p className="mt-1 text-[10px] text-zinc-500 font-mono">
                  Supported: @university.edu, @uni.edu, @student.edu, @edu.pk
                </p>
              </div>

              <Input
                label="Username"
                type="text"
                placeholder="Choose a username (3-20 chars)"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
              />

              <div className="relative">
                <Input
                  label="Password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Create password (min 8 chars)"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-[34px] text-zinc-500 hover:text-white transition-colors"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>


              <div className="bg-white/5 rounded-lg p-4 text-xs text-zinc-400 border border-white/5">
                <h4 className="font-bold mb-2 text-zinc-300 uppercase tracking-widest">Protocol Steps:</h4>
                <ol className="list-decimal list-inside space-y-1 font-mono">
                  <li>Verify university email</li>
                  <li>Receive anonymous token</li>
                  <li>Unlink identity from token</li>
                  <li>Post anonymously forever</li>
                </ol>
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
                onClick={handleRegister}
                disabled={!email || !username || !password || !captchaValid || isLoading || !isConnected}
                isLoading={isLoading}
                className="flex-1"
              >
                Start Protocol
              </Button>
            </div>
          </>
        )}

        {step === 'signing' && (
          <div className="text-center py-12">
            <div className="flex flex-col items-center animate-pulse">
              <div className="relative mb-8">
                <div className="absolute inset-0 bg-cyan/20 blur-xl rounded-full" />
                <div className="flex items-center gap-6 relative z-10">
                  <Mail className="w-8 h-8 text-zinc-400" />
                  <div className="w-12 h-0.5 bg-gradient-to-r from-zinc-600 to-cyan/50" />
                  <Key className="w-8 h-8 text-cyan drop-shadow-[0_0_10px_rgba(0,243,255,0.8)]" />
                </div>
              </div>
              <h3 className="text-xl font-bold text-white mb-2">Forging Anonymous Token</h3>
              <p className="text-zinc-500 font-mono text-xs">Executing blind signature protocol...</p>
            </div>
          </div>
        )}

        {step === 'complete' && (
          <div className="py-2">
            <div className="text-center mb-8">
              <CheckCircle className="w-16 h-16 text-emerald mx-auto mb-4 drop-shadow-[0_0_15px_rgba(0,255,163,0.5)]" />
              <h3 className="text-xl font-bold text-white mb-2">
                Identity Secured
              </h3>
              <p className="text-sm text-zinc-400">
                Save these credentials securely. They cannot be recovered.
              </p>
            </div>

            {/* Credentials Display */}
            <div className="space-y-4 mb-8">
              {[
                { label: 'Username', value: registeredUsername, field: 'username' },
                { label: 'Email', value: registeredEmail, field: 'email' },
                { label: 'Password', value: registeredPassword, field: 'password' },
                { label: 'Token ID', value: registeredTokenId, field: 'token' },
                { label: 'Signature', value: registeredSignature, field: 'signature' },
              ].map((item: any) => (
                <div key={item.label} className="space-y-1">
                  <div className="flex items-center justify-between">
                    <label className="text-[10px] font-bold text-cyan uppercase tracking-widest">{item.label}</label>
                    <button
                      onClick={() => item.value && copyToClipboard(item.value, item.field)}
                      className="flex items-center gap-1.5 px-2 py-0.5 text-[10px] uppercase font-bold text-zinc-500 hover:text-white transition-colors"
                    >
                      {copiedField === item.field ? (
                        <>
                          <Check className="w-3 h-3 text-emerald" />
                          Copied
                        </>
                      ) : (
                        <>
                          <Copy className="w-3 h-3" />
                          Copy
                        </>
                      )}
                    </button>
                  </div>
                  <div className="bg-black/40 rounded-lg p-3 border border-white/5 font-mono text-xs text-zinc-300 break-all select-all">
                    {item.value}
                  </div>
                </div>
              ))}
            </div>

            <div className="bg-laser/5 rounded-lg p-4 border border-laser/20 flex gap-3 items-start">
              <AlertTriangle className="w-5 h-5 text-laser shrink-0" />
              <p className="text-xs text-laser/90 leading-relaxed">
                <strong>CRITICAL:</strong> We do not store your password or private keys. If you lose these credentials, your account and reputation are lost forever.
              </p>
            </div>

            <div className="mt-8">
              <Button
                variant="primary"
                onClick={handleClose}
                className="w-full"
              >
                I Have Saved My Credentials
              </Button>
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
}

function AlertCircle({ className }: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><circle cx="12" cy="12" r="10" /><line x1="12" x2="12" y1="8" y2="12" /><line x1="12" x2="12.01" y1="16" y2="16" /></svg>
  )
}
