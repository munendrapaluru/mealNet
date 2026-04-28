import React, { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, Mail, Lock, User as UserIcon, Phone } from 'lucide-react';
import { UserRole } from '../../types';
import { getStoredUsers, saveUser, setSession } from '../../lib/auth';
import { cn } from '../../lib/utils';

interface AuthFormProps {
  role: UserRole;
  onBack: () => void;
  onSuccess: () => void;
}

export default function AuthForm({ role, onBack, onSuccess }: AuthFormProps) {
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [formData, setFormData] = useState({
    name: '',
    emailOrPhone: '',
    password: '',
    confirmPassword: ''
  });
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (mode === 'signup') {
      if (!formData.name || !formData.emailOrPhone || !formData.password || !formData.confirmPassword) {
        setError('Please fill all fields');
        return;
      }
      if (formData.password !== formData.confirmPassword) {
        setError('Passwords do not match');
        return;
      }

      const newUser = {
        id: Math.random().toString(36).substr(2, 9),
        name: formData.name,
        emailOrPhone: formData.emailOrPhone,
        password: formData.password,
        role: role
      };

      saveUser(newUser);
      setSession(newUser);
      onSuccess();
    } else {
      if (!formData.emailOrPhone || !formData.password) {
        setError('Please fill all fields');
        return;
      }

      const users = getStoredUsers();
      const user = users.find(u => u.emailOrPhone === formData.emailOrPhone && u.password === formData.password && u.role === role);

      if (user) {
        setSession(user);
        onSuccess();
      } else {
        setError('Invalid credentials');
      }
    }
  };

  return (
    <div className="flex flex-col min-h-screen px-6 py-8 bg-white dark:bg-slate-950">
      <div className="flex items-center justify-between mb-8">
        <button 
          onClick={onBack}
          className="p-2 -ml-2 text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors"
        >
          <ArrowLeft className="w-6 h-6" />
        </button>
        <span className="text-sm font-semibold uppercase tracking-wider text-slate-400">
          {role === 'hero' ? 'Hero Portal' : 'Restaurant Portal'}
        </span>
      </div>

      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="max-w-sm w-full mx-auto"
      >
        <h2 className="text-3xl font-bold text-slate-900 dark:text-white mb-2">
          {mode === 'login' ? 'Welcome back' : 'Join the mission'}
        </h2>
        <p className="text-slate-500 dark:text-slate-400 mb-8">
          {mode === 'login' 
            ? `Sign in to your ${role} account`
            : `Create your ${role} account to get started`
          }
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === 'signup' && (
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-500 uppercase px-1">Organization / Full Name</label>
              <div className="relative">
                <UserIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input
                  type="text"
                  placeholder="e.g. Green Bakery"
                  className="w-full pl-11 pr-4 py-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 outline-none transition-all"
                  value={formData.name}
                  onChange={e => setFormData({ ...formData, name: e.target.value })}
                />
              </div>
            </div>
          )}

          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-500 uppercase px-1">Email or Phone</label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
              <input
                type="text"
                placeholder="you@example.com"
                className="w-full pl-11 pr-4 py-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 outline-none transition-all"
                value={formData.emailOrPhone}
                onChange={e => setFormData({ ...formData, emailOrPhone: e.target.value })}
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-500 uppercase px-1">Password</label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
              <input
                type="password"
                placeholder="••••••••"
                className="w-full pl-11 pr-4 py-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 outline-none transition-all"
                value={formData.password}
                onChange={e => setFormData({ ...formData, password: e.target.value })}
              />
            </div>
          </div>

          {mode === 'signup' && (
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-500 uppercase px-1">Confirm Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input
                  type="password"
                  placeholder="••••••••"
                  className="w-full pl-11 pr-4 py-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 outline-none transition-all"
                  value={formData.confirmPassword}
                  onChange={e => setFormData({ ...formData, confirmPassword: e.target.value })}
                />
              </div>
            </div>
          )}

          {error && (
            <p className="text-sm font-medium text-red-500 px-1">{error}</p>
          )}

          <button
            type="submit"
            className="w-full py-4 bg-orange-500 hover:bg-orange-600 text-white font-bold rounded-xl shadow-lg shadow-orange-500/40 transition-all active:scale-[0.98]"
          >
            {mode === 'login' ? 'Login' : 'Create Account'}
          </button>
        </form>

        <div className="mt-8 text-center text-sm">
          <span className="text-slate-500 dark:text-slate-400">
            {mode === 'login' ? "Don't have an account? " : "Already have an account? "}
          </span>
          <button
            onClick={() => setMode(mode === 'login' ? 'signup' : 'login')}
            className="font-bold text-orange-500 hover:text-orange-600"
          >
            {mode === 'login' ? 'Sign up' : 'Login'}
          </button>
        </div>
      </motion.div>
    </div>
  );
}
