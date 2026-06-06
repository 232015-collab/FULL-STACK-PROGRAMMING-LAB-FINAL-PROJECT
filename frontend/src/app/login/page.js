'use client';

import React, { useEffect, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import toast from 'react-hot-toast';
import { LogIn, Key, Mail, AlertTriangle } from 'lucide-react';

const loginSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters long'),
});

export default function LoginPage() {
  const { user, login, loading } = useAuth();
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const router = useRouter();

  // Redirect if already logged in
  useEffect(() => {
    if (user && !loading) {
      router.push(`/dashboard/${user.role}`);
    }
  }, [user, loading, router]);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' }
  });

  const onSubmit = async (data) => {
    setError('');
    setSubmitting(true);

    try {
      const result = await login(data.email, data.password);
      if (result.success) {
        toast.success('Signed in successfully!');
        router.push(`/dashboard/${result.role}`);
      } else {
        setError(result.error || 'Failed to sign in. Please check your credentials.');
        toast.error(result.error || 'Failed to sign in.');
      }
    } catch (err) {
      setError('An unexpected error occurred. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading || user) {
    return (
      <div className="flex items-center justify-center min-h-[70vh] text-slate-400 text-sm">
        Verifying security session...
      </div>
    );
  }

  return (
    <div className="flex items-center justify-center min-h-[80vh] px-4 py-12">
      <div className="w-full max-w-md p-8 bg-slate-900/40 border border-slate-800 rounded-2xl shadow-2xl flex flex-col gap-6 animate-in fade-in zoom-in-95 duration-300">
        <div className="text-center flex flex-col gap-2">
          <h1 className="text-3xl font-extrabold text-slate-50 tracking-tight flex items-center justify-center gap-2">
            <LogIn className="w-6 h-6 text-blue-500" /> Welcome Back
          </h1>
          <p className="text-sm text-slate-400">Sign in to access your SecureCare portal</p>
        </div>

        {error && (
          <div className="p-3 bg-rose-500/10 border border-rose-500/20 rounded-xl text-rose-400 text-xs flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5" htmlFor="email">
              <Mail className="w-3.5 h-3.5" /> Email Address
            </label>
            <input
              {...register('email')}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-slate-100 placeholder-slate-500 outline-none focus:border-blue-500/50 focus:ring-2 focus:ring-blue-500/10 transition-all"
              type="email"
              id="email"
              placeholder="name@example.com"
            />
            {errors.email && (
              <span className="text-[11px] text-rose-400 font-semibold">{errors.email.message}</span>
            )}
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5" htmlFor="password">
              <Key className="w-3.5 h-3.5" /> Password
            </label>
            <input
              {...register('password')}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-slate-100 placeholder-slate-500 outline-none focus:border-blue-500/50 focus:ring-2 focus:ring-blue-500/10 transition-all"
              type="password"
              id="password"
              placeholder="••••••••"
            />
            {errors.password && (
              <span className="text-[11px] text-rose-400 font-semibold">{errors.password.message}</span>
            )}
          </div>

          <button
            className="w-full mt-4 py-3 px-4 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold text-sm shadow-lg shadow-blue-500/20 hover:shadow-blue-500/35 transition-all duration-200 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            type="submit"
            disabled={submitting}
          >
            {submitting ? 'Verifying Credentials...' : 'Sign In'}
          </button>
        </form>

        <div className="text-center text-xs text-slate-400 mt-2">
          Don&apos;t have an account?{' '}
          <Link href="/register" className="text-blue-400 hover:text-blue-300 font-bold transition-all">
            Register as Patient
          </Link>
        </div>

        <div className="mt-4 pt-6 border-t border-slate-800 flex flex-col gap-2 bg-slate-950/20 p-4 rounded-xl">
          <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider mb-1">Demo Credentials:</p>
          <div className="grid grid-cols-1 gap-2 text-xs font-mono text-slate-400 leading-normal">
            <div><span className="text-slate-500">Admin:</span> admin@healthcare.com <span className="text-slate-600">/ adminpassword123</span></div>
            <div><span className="text-slate-500">Doctor:</span> sarah.connor@healthcare.com <span className="text-slate-600">/ doctorpassword123</span></div>
            <div><span className="text-slate-500">Patient:</span> arthur.dent@galaxy.com <span className="text-slate-600">/ patientpassword123</span></div>
          </div>
        </div>
      </div>
    </div>
  );
}
