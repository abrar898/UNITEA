'use client';

import { useState, useEffect, useCallback } from 'react';
import { RefreshCw } from 'lucide-react';

interface CaptchaProps {
    onVerify: (isValid: boolean) => void;
}

export default function Captcha({ onVerify }: CaptchaProps) {
    const [captchaCode, setCaptchaCode] = useState('');
    const [userInput, setUserInput] = useState('');

    const generateCaptcha = useCallback(() => {
        const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // Avoid ambiguous chars
        let result = '';
        for (let i = 0; i < 4; i++) {
            result += chars.charAt(Math.floor(Math.random() * chars.length));
        }
        setCaptchaCode(result);
        setUserInput('');
        onVerify(false);
    }, [onVerify]);

    useEffect(() => {
        generateCaptcha();
    }, [generateCaptcha]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const val = e.target.value.toUpperCase();
        setUserInput(val);
        if (val === captchaCode) {
            onVerify(true);
        } else {
            onVerify(false);
        }
    };

    return (
        <div className="flex items-center gap-3">
            <div
                className="select-none bg-[#0A0A0A] border border-[#9B59B6]/30 rounded px-4 py-2 font-mono text-xl tracking-[0.2em] text-[#9B59B6] relative overflow-hidden flex items-center justify-center min-w-[100px]"
                style={{ textShadow: '0 0 5px rgba(155, 89, 182, 0.5)' }}
            >
                {/* Simple noise or lines to confuse bots slightly */}
                <div className="absolute inset-0 opacity-20 bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI1IiBoZWlnaHQ9IjUiPgo8cmVjdCB3aWR0aD0iNSIgaGVpZ2h0PSI1IiBmaWxsPSIjZmZmIiBmaWxsLW9wYWNpdHk9IjAuMSIvPgo8cGF0aCBkPSJNMCA1TDUgMFpNNSA1TDAgMFoiIHN0cm9rZT0iIzAwMCIgc3Ryb2tlLXdpZHRoPSIxIi8+Cjwvc3ZnPg==')] pointer-events-none"></div>
                {captchaCode}
            </div>
            <button
                type="button"
                onClick={generateCaptcha}
                className="p-2 text-[#9B59B6]/70 hover:text-[#9B59B6] transition-colors"
                title="Refresh Captcha"
            >
                <RefreshCw size={20} />
            </button>
            <input
                type="text"
                value={userInput}
                onChange={handleChange}
                placeholder="TYPE CODE"
                className="w-32 bg-[#0A0A0A] border border-[#9B59B6]/20 rounded px-3 py-2 text-white focus:border-[#9B59B6] outline-none placeholder:text-white/20 text-center uppercase tracking-widest"
                maxLength={4}
            />
        </div>
    );
}
