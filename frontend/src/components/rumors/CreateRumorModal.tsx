'use client';

import { useState } from 'react';
import Modal from '@/components/ui/Modal';
import Button from '@/components/ui/Button';
import { useAuthStore } from '@/lib/store';
import { signPayload } from '@/lib/identity';
import { CATEGORIES } from '@/lib/constants';
import { AlertCircle, CheckCircle, MessageCircle } from 'lucide-react';
import Captcha from '@/components/ui/Captcha';

interface CreateRumorModalProps {
  isOpen: boolean;
  onClose: () => void;
  onRumorCreated?: () => void;
}

export default function CreateRumorModal({
  isOpen,
  onClose,
  onRumorCreated,
}: CreateRumorModalProps) {
  const [content, setContent] = useState('');
  const [category, setCategory] = useState('general');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [captchaValid, setCaptchaValid] = useState(false);
  const { tokenId, signature, isAuthenticated, privateKey, fingerprint, publicKeyJwk } = useAuthStore();

  const handleCreate = async () => {
    if (!content.trim()) return;
    if (!isAuthenticated || !tokenId || !signature) {
      setError('Please register or login first');
      return;
    }

    setError('');
    setIsLoading(true);

    try {
      const clientTimestamp = new Date().toISOString();
      let clientSignature: string | null = null;
      if (privateKey && fingerprint) {
        clientSignature = await signPayload(
          privateKey,
          `${content.trim()}|${category}|${clientTimestamp}`
        );
      }

      const response = await fetch('/api/rumors', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Token-ID': tokenId,
          'X-Signature': signature,
        },
        body: JSON.stringify({
          content: content.trim(),
          category,
          clientPublicKey: publicKeyJwk || undefined,
          clientFingerprint: fingerprint || undefined,
          clientSignature: clientSignature || undefined,
          clientTimestamp,
        }),
      });

      const data = await response.json();

      if (!data.success) {
        throw new Error(data.error || 'Failed to create rumor');
      }

      setSuccess(true);
      setTimeout(() => {
        onRumorCreated?.();
        resetForm();
        onClose();
      }, 1500);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create rumor');
    } finally {
      setIsLoading(false);
    }
  };

  const resetForm = () => {
    setContent('');
    setCategory('general');
    setError('');
    setSuccess(false);
  };

  const handleClose = () => {
    if (!isLoading) {
      onClose();
      resetForm();
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title="Share a Rumor" size="md">
      <div className="p-6">
        {success ? (
          <div className="text-center py-8">
            <CheckCircle className="w-16 h-16 text-flare mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-flare">Rumor Posted!</h3>
            <p className="text-ink/40 mt-2">Others can now vote on it</p>
          </div>
        ) : (
          <>
            {!isAuthenticated && (
              <div className="mb-4 p-3 bg-flare/10 border border-flare/40 rounded-lg flex items-center gap-2 text-flare">
                <AlertCircle className="w-5 h-5" />
                <span>Please register or login to post rumors</span>
              </div>
            )}

            {error && (
              <div className="mb-4 p-3 bg-ember/20 border border-ember/50 rounded-lg flex items-center gap-2 text-ember">
                <AlertCircle className="w-5 h-5" />
                <span>{error}</span>
              </div>
            )}

            <div className="flex items-center gap-3 mb-6 p-4 bg-void-light rounded-lg border border-ink/10">
              <MessageCircle className="w-8 h-8 text-ink" />
              <div>
                <h3 className="font-semibold text-ink">Anonymous Posting</h3>
                <p className="text-sm text-ink/60">
                  Your identity is protected by blind signatures
                </p>
              </div>
            </div>

            <div className="mb-4">
              <label className="block text-sm font-medium text-ink/70 mb-2">
                Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3 py-2 border border-ink/15 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-clay/40 focus:border-ink/40 bg-paper text-ink"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat.value} value={cat.value}>
                    {cat.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="mb-6">
              <label className="block text-sm font-medium text-ink/70 mb-2">
                Rumor Content
              </label>
              <textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="What's the rumor you've heard?"
                className="w-full px-3 py-2 border border-ink/15 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-clay/40 focus:border-ink/40 min-h-[120px] bg-paper text-ink"
                maxLength={2000}
              />
              <p className="text-sm text-ink/40 mt-1">
                {content.length}/2000 characters (minimum 10)
              </p>
            </div>

            <div className="flex justify-center mb-4">
              <Captcha onVerify={setCaptchaValid} />
            </div>

            <div className="flex gap-3">
              <Button variant="secondary" onClick={handleClose} className="flex-1">
                Cancel
              </Button>
              <Button
                onClick={handleCreate}
                disabled={content.trim().length < 10 || isLoading || !isAuthenticated || !captchaValid}
                isLoading={isLoading}
                className="flex-1"
              >
                Post Rumor
              </Button>
            </div>
          </>
        )}
      </div>
    </Modal>
  );
}
