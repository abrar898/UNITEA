'use client';

import { useState } from 'react';
import Modal from '@/components/ui/Modal';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import { useAuthStore } from '@/lib/store';
import { generateBlindedToken } from '@/lib/crypto';
import { Shield, Mail, Key, CheckCircle, Copy, Check, Eye, EyeOff } from 'lucide-react';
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

      setCredentials(tokenId, signature, username, email, password);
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
    <Modal isOpen={isOpen} onClose={handleClose} title="Anonymous Registration" size="md">
      <div className="p-6">
        {step === 'form' && (
          <>
            <div className="flex items-center gap-3 mb-6 p-4 bg-ink-light rounded-lg border border-primary/20">
              <Shield className="w-8 h-8 text-primary" />
              <div>
                <h3 className="font-semibold text-ink">Privacy Protected</h3>
                <p className="text-sm text-ink/60">
                  Your email and token are mathematically unlinkable
                </p>
              </div>
            </div>

            {error && (
              <div className="mb-4 p-3 bg-red-500/20 border border-red-500/50 rounded-lg text-red-400 text-sm">
                {error}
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
                <p className="mt-1 text-xs text-ink/40">
                  Valid domains: @university.edu, @uni.edu, @student.edu, @edu.pk
                </p>
              </div>

              <Input
                label="Username"
                type="text"
                placeholder="Choose a username (3-20 characters)"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
              />

              <div className="relative">
                <Input
                  label="Password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Create a password (min 8 characters)"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-9 text-base-muted hover:text-base transition-colors"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>

              <div className="bg-base rounded-lg p-4 text-sm text-ink/60">
                <h4 className="font-semibold mb-2 text-ink/70">How it works:</h4>
                <ol className="list-decimal list-inside space-y-1">
                  <li>We verify your university email</li>
                  <li>You receive an anonymous token</li>
                  <li>Your email and token cannot be linked</li>
                  <li>Use your token to post and vote anonymously</li>
                </ol>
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
                onClick={handleRegister}
                disabled={!email || !username || !password || !captchaValid || isLoading}
                isLoading={isLoading}
                className="flex-1"
              >
                Register
              </Button>
            </div>
          </>
        )}

        {step === 'signing' && (
          <div className="text-center py-8">
            <div className="animate-pulse flex flex-col items-center">
              <div className="flex items-center justify-center gap-4 mb-6">
                <Mail className="w-8 h-8 text-primary" />
                <div className="w-8 h-1 bg-primary/30 rounded animate-pulse" />
                <Key className="w-8 h-8 text-accent" />
              </div>
              <h3 className="text-lg font-semibold text-ink mb-2">Creating Anonymous Token</h3>
              <p className="text-ink/40">Using blind signature protocol...</p>
            </div>
          </div>
        )}

        {step === 'complete' && (
          <div className="py-6">
            <div className="text-center mb-6">
              <CheckCircle className="w-16 h-16 text-accent mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-base mb-2">
                Registration Complete!
              </h3>
              <p className="text-sm text-base-muted mb-4">
                Save your credentials - you'll need them to login
              </p>
            </div>

            {/* Credentials Display */}
            <div className="space-y-4 mb-6">
              {/* Username */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-base-muted uppercase tracking-wide">Username</label>
                  <button
                    onClick={() => registeredUsername && copyToClipboard(registeredUsername, 'username')}
                    className="flex items-center gap-1 px-2 py-1 text-xs text-accent hover:bg-accent/10 rounded transition-colors"
                    title="Copy Username"
                  >
                    {copiedField === 'username' ? (
                      <>
                        <Check className="w-3 h-3" />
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
                <div className="bg-ink rounded-lg p-3 border border-primary/20">
                  <p className="text-xs font-mono text-base break-all select-all">
                    {registeredUsername}
                  </p>
                </div>
              </div>

              {/* Email */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-base-muted uppercase tracking-wide">Email</label>
                  <button
                    onClick={() => registeredEmail && copyToClipboard(registeredEmail, 'email')}
                    className="flex items-center gap-1 px-2 py-1 text-xs text-accent hover:bg-accent/10 rounded transition-colors"
                    title="Copy Email"
                  >
                    {copiedField === 'email' ? (
                      <>
                        <Check className="w-3 h-3" />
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
                <div className="bg-ink rounded-lg p-3 border border-primary/20">
                  <p className="text-xs font-mono text-base break-all select-all">
                    {registeredEmail}
                  </p>
                </div>
              </div>

              {/* Password */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-base-muted uppercase tracking-wide">Password</label>
                  <button
                    onClick={() => registeredPassword && copyToClipboard(registeredPassword, 'password')}
                    className="flex items-center gap-1 px-2 py-1 text-xs text-accent hover:bg-accent/10 rounded transition-colors"
                    title="Copy Password"
                  >
                    {copiedField === 'password' ? (
                      <>
                        <Check className="w-3 h-3" />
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
                <div className="bg-ink rounded-lg p-3 border border-primary/20">
                  <p className="text-xs font-mono text-base break-all select-all">
                    {registeredPassword}
                  </p>
                </div>
              </div>

              {/* Token ID */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-base-muted uppercase tracking-wide">Token ID</label>
                  <button
                    onClick={() => registeredTokenId && copyToClipboard(registeredTokenId, 'token')}
                    className="flex items-center gap-1 px-2 py-1 text-xs text-accent hover:bg-accent/10 rounded transition-colors"
                    title="Copy Token ID"
                  >
                    {copiedField === 'token' ? (
                      <>
                        <Check className="w-3 h-3" />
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
                <div className="bg-ink rounded-lg p-3 border border-primary/20">
                  <p className="text-xs font-mono text-base break-all select-all">
                    {registeredTokenId}
                  </p>
                </div>
              </div>

              {/* Signature */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-base-muted uppercase tracking-wide">Signature</label>
                  <button
                    onClick={() => registeredSignature && copyToClipboard(registeredSignature, 'signature')}
                    className="flex items-center gap-1 px-2 py-1 text-xs text-accent hover:bg-accent/10 rounded transition-colors"
                    title="Copy Signature"
                  >
                    {copiedField === 'signature' ? (
                      <>
                        <Check className="w-3 h-3" />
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
                <div className="bg-ink rounded-lg p-3 border border-primary/20">
                  <p className="text-xs font-mono text-base break-all select-all">
                    {registeredSignature}
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-ink-light rounded-lg p-4 border border-primary/20">
              <p className="text-xs text-base-muted text-center">
                ⚠️ Keep these credentials safe. Use username and password to login.
              </p>
            </div>

            <div className="mt-6">
              <Button
                onClick={handleClose}
                className="w-full"
              >
                Got it, Continue
              </Button>
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
}
