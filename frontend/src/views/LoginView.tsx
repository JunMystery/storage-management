import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useI18n } from '../i18n/useI18n';
import { LanguageSelector } from '../components/LanguageSelector';
import { request } from '../lib/api';
import { AuthTokens } from '../types';
import { Server, Lock, User, Mail, ShieldCheck, CheckSquare, Square } from 'lucide-react';

export const LoginView: React.FC = () => {
  const { isSetupCompleted, login } = useAuth();
  const { t } = useI18n();
  const [username, setUsername] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [email, setEmail] = useState<string>('');
  const [fullName, setFullName] = useState<string>('');
  const [rememberMe, setRememberMe] = useState<boolean>(true);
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
        login(tokens, rememberMe);
      } else {
        // Normal Login
        const tokens = await request<AuthTokens>('/api/v1/auth/login', {
          method: 'POST',
          body: JSON.stringify({ username, password }),
        });
        login(tokens, rememberMe);
      }
    } catch (err) {
      setErrorMsg((err as Error).message || t('auth.invalidCredentials'));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col justify-center items-center px-4 relative">
      <div className="absolute top-6 right-6">
        <LanguageSelector />
      </div>

      <div className="max-w-md w-full bg-surface border border-border rounded-2xl shadow-2xl p-8 space-y-6">
        {/* Branding */}
        <div className="text-center space-y-2">
          <div className="w-12 h-12 bg-emerald-500/10 border border-emerald-500/30 rounded-xl flex items-center justify-center mx-auto text-emerald-400">
            <Server className="w-6 h-6" />
          </div>
          <h2 className="text-2xl font-black text-white tracking-wide">{t('auth.title')}</h2>
          <p className="text-xs text-slate-400">
            {!isSetupCompleted ? t('auth.setupPrompt') : t('auth.subtitle')}
          </p>
        </div>

        {isSetupCompleted && (
          <div className="bg-surface-elevated/80 border border-emerald-500/20 rounded-xl p-3.5 flex items-center justify-between">
            <div className="space-y-0.5">
              <div className="text-xs font-semibold text-slate-200">Default Demo Credentials</div>
              <div className="text-[11px] font-mono text-emerald-400">admin / admin123</div>
            </div>
            <button
              type="button"
              onClick={() => {
                setUsername('admin');
                setPassword('admin123');
              }}
              className="px-2.5 py-1 text-[11px] font-medium bg-emerald-500/10 text-emerald-300 hover:bg-emerald-500/20 border border-emerald-500/30 rounded-md transition-colors"
            >
              Fill
            </button>
          </div>
        )}

        {errorMsg && (
          <div className="bg-rose-950/40 border border-rose-500/40 text-rose-300 text-xs p-3 rounded-lg text-center">
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {!isSetupCompleted && (
            <>
              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1.5">{t('auth.fullName')}</label>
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
                <label className="text-xs font-semibold text-slate-300 block mb-1.5">{t('auth.email')}</label>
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
            <label className="text-xs font-semibold text-slate-300 block mb-1.5">{t('auth.username')}</label>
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
            <label className="text-xs font-semibold text-slate-300 block mb-1.5">{t('auth.password')}</label>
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

          {/* Keep me signed in Checkbox */}
          <div className="flex items-center justify-between pt-1">
            <label
              onClick={() => setRememberMe(!rememberMe)}
              className="flex items-center space-x-2 text-xs text-slate-300 cursor-pointer select-none group"
            >
              {rememberMe ? (
                <CheckSquare className="w-4 h-4 text-emerald-400 shrink-0" />
              ) : (
                <Square className="w-4 h-4 text-slate-500 group-hover:text-slate-400 shrink-0" />
              )}
              <span className="group-hover:text-white transition-colors">Keep me signed in</span>
            </label>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-emerald-500 hover:bg-emerald-600 disabled:opacity-50 text-white font-bold py-2.5 rounded-lg text-xs tracking-wider uppercase transition-colors shadow-lg shadow-emerald-500/20 mt-2"
          >
            {isLoading
              ? t('auth.loggingIn')
              : !isSetupCompleted
              ? t('auth.createAdmin')
              : t('auth.login')}
          </button>
        </form>

        <div className="pt-2 text-center">
          <span className="text-[10px] text-slate-500 flex items-center justify-center space-x-1">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
            <span>Protected by Argon2id Cryptography & Secure Token Sessions</span>
          </span>
        </div>
      </div>
    </div>
  );
};
