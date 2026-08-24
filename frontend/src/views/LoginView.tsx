import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { request } from '../lib/api';
import { AuthTokens } from '../types';
import { Server, Lock, User, Mail, ShieldCheck } from 'lucide-react';

export const LoginView: React.FC = () => {
  const { isSetupCompleted, login } = useAuth();
  const [username, setUsername] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [email, setEmail] = useState<string>('');
  const [fullName, setFullName] = useState<string>('');
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setIsLoading(true);

    try {
      if (!isSetupCompleted) {
        // Setup Root Master Admin
        const tokens = await request<AuthTokens>('/api/v1/auth/setup', {
          method: 'POST',
          body: JSON.stringify({
            username,
            email,
            password,
            full_name: fullName,
          }),
        });
        login(tokens);
      } else {
        // Normal Login
        const tokens = await request<AuthTokens>('/api/v1/auth/login', {
          method: 'POST',
          body: JSON.stringify({ username, password }),
        });
        login(tokens);
      }
    } catch (err) {
      setErrorMsg((err as Error).message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col justify-center items-center px-4">
      <div className="max-w-md w-full bg-surface border border-border rounded-2xl shadow-2xl p-8 space-y-6">
        {/* Branding */}
        <div className="text-center space-y-2">
          <div className="w-12 h-12 bg-emerald-500/10 border border-emerald-500/30 rounded-xl flex items-center justify-center mx-auto text-emerald-400">
            <Server className="w-6 h-6" />
          </div>
          <h2 className="text-2xl font-black text-white tracking-wide">STORAGE MANAGER</h2>
          <p className="text-xs text-slate-400">
            {!isSetupCompleted
              ? '✨ First-Run Detected: Initialize Root Administrator'
              : 'Sign in to access your datacenter dashboard'}
          </p>
        </div>

        {errorMsg && (
          <div className="bg-rose-950/40 border border-rose-500/40 text-rose-300 text-xs p-3 rounded-lg text-center">
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {!isSetupCompleted && (
            <>
              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1.5">Full Name</label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="System Administrator"
                    className="w-full bg-surface-elevated border border-border rounded-lg pl-9 pr-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1.5">Administrator Email</label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="admin@datacenter.local"
                    className="w-full bg-surface-elevated border border-border rounded-lg pl-9 pr-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>
            </>
          )}

          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1.5">Username</label>
            <div className="relative">
              <User className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
              <input
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="admin"
                className="w-full bg-surface-elevated border border-border rounded-lg pl-9 pr-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1.5">Password</label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full bg-surface-elevated border border-border rounded-lg pl-9 pr-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-emerald-500 hover:bg-emerald-600 disabled:opacity-50 text-white font-bold py-2.5 rounded-lg text-xs tracking-wider uppercase transition-colors shadow-lg shadow-emerald-500/20 mt-2"
          >
            {isLoading ? 'Processing...' : !isSetupCompleted ? '🚀 Complete Initial Setup' : 'Sign In'}
          </button>
        </form>

        <div className="pt-2 text-center">
          <span className="text-[10px] text-slate-500 flex items-center justify-center space-x-1">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
            <span>Protected by Argon2id Cryptography & In-Memory Sessions</span>
          </span>
        </div>
      </div>
    </div>
  );
};
