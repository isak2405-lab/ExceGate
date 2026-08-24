import React, { useState } from 'react';
import { auth } from '../firebase';
import { signInWithPopup, GoogleAuthProvider } from 'firebase/auth';
import { Shield, ChevronRight } from 'lucide-react';

export function Auth() {
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleGoogleAuth = async () => {
    setError('');
    setIsLoading(true);
    try {
      const provider = new GoogleAuthProvider();
      await signInWithPopup(auth, provider);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0A0A0B] flex flex-col items-center justify-center p-4 relative overflow-hidden font-sans">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-blue-950/20 via-[#0A0A0B] to-[#0A0A0B] pointer-events-none" />
      
      <div className="w-full max-w-md bg-[#0F0F12] border border-slate-800 rounded-xl shadow-2xl p-8 relative z-10 flex flex-col items-center">
        <div className="flex flex-col items-center mb-8">
          <h1 className="text-2xl font-bold tracking-tighter text-white flex items-center gap-2">
            <span className="w-6 h-6 bg-blue-600 rounded-sm"></span>
            EXCEGATE
          </h1>
          <p className="text-[10px] text-slate-500 mt-2 uppercase tracking-widest font-mono">Military Grade Protocol</p>
        </div>

        <div className="w-full space-y-6 flex flex-col items-center">
          <div className="w-16 h-16 bg-slate-900/50 border border-slate-800 rounded-2xl flex items-center justify-center shadow-[0_0_20px_rgba(59,130,246,0.15)]">
            <Shield className="w-8 h-8 text-blue-500" />
          </div>
          
          <div className="text-center space-y-2">
            <h2 className="text-white text-sm font-bold uppercase tracking-widest">Authentication Required</h2>
            <p className="text-slate-400 text-[10px] uppercase tracking-widest">Access restricted to authorized personnel</p>
          </div>

          {error && (
            <div className="w-full bg-red-950/50 border border-red-900/50 rounded-lg p-3">
              <p className="text-red-500 text-[10px] uppercase font-bold text-center">{error}</p>
            </div>
          )}

          <button
            onClick={handleGoogleAuth}
            disabled={isLoading}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 rounded-lg flex items-center justify-center transition-colors group mt-2 text-sm disabled:opacity-50"
          >
            {isLoading ? 'ESTABLISHING LINK...' : 'SECURE SSO LOGIN (GOOGLE)'}
            {!isLoading && <ChevronRight className="w-4 h-4 ml-2 opacity-50 group-hover:opacity-100 transition-opacity" />}
          </button>
        </div>
      </div>
      <div className="mt-8 text-slate-600 text-[10px] uppercase font-medium tracking-tighter">
        Powered by IshakAi
      </div>
    </div>
  );
}
