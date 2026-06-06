'use client';

import React, { useEffect, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import toast from 'react-hot-toast';
import { UserPlus, Mail, Lock, Phone, Calendar, MapPin, Heart, AlertTriangle } from 'lucide-react';

const registerSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  phone: z.string().min(6, 'Please enter a valid phone number'),
  dateOfBirth: z.string().min(1, 'Date of birth is required'),
  gender: z.enum(['Male', 'Female', 'Other']),
  bloodGroup: z.enum(['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-']),
  address: z.string().min(5, 'Address must be at least 5 characters'),
  emergencyName: z.string().min(2, 'Emergency contact name is required'),
  emergencyPhone: z.string().min(6, 'Emergency contact phone is required'),
  emergencyRelation: z.string().min(2, 'Emergency contact relation is required'),
});

export default function RegisterPage() {
  const { user, register: registerAuth, loading } = useAuth();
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
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: '', email: '', password: '', phone: '', dateOfBirth: '',
      gender: 'Male', bloodGroup: 'O+', address: '',
      emergencyName: '', emergencyPhone: '', emergencyRelation: ''
    }
  });

  const onSubmit = async (data) => {
    setError('');
    setSubmitting(true);

    const payload = {
      name: data.name,
      email: data.email,
      password: data.password,
      phone: data.phone,
      dateOfBirth: data.dateOfBirth,
      gender: data.gender,
      bloodGroup: data.bloodGroup,
      address: data.address,
      emergencyContact: {
        name: data.emergencyName,
        phone: data.emergencyPhone,
        relation: data.emergencyRelation,
      }
    };

    try {
      const result = await registerAuth(payload);
      if (result.success) {
        toast.success('Registration successful! Account created.');
        router.push('/dashboard/patient');
      } else {
        setError(result.error || 'Registration failed.');
        toast.error(result.error || 'Registration failed.');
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
    <div className="flex items-center justify-center min-h-[90vh] px-4 py-12">
      <div className="w-full max-w-2xl p-8 bg-slate-900/40 border border-slate-800 rounded-2xl shadow-2xl flex flex-col gap-6 animate-in fade-in zoom-in-95 duration-300">
        <div className="text-center flex flex-col gap-2">
          <h1 className="text-3xl font-extrabold text-slate-55 tracking-tight flex items-center justify-center gap-2">
            <UserPlus className="w-6 h-6 text-blue-500" /> Patient Registration
          </h1>
          <p className="text-sm text-slate-400">Create your SecureCare profile to consult and schedule treatments</p>
        </div>

        {error && (
          <div className="p-3 bg-rose-500/10 border border-rose-500/20 rounded-xl text-rose-400 text-xs flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* Left Column: Account Details */}
            <div className="flex flex-col gap-4">
              <h3 className="text-sm font-bold text-blue-400 border-b border-slate-800 pb-2 mb-1 flex items-center gap-1.5">
                <Mail className="w-4 h-4" /> Account Information
              </h3>

              <div className="flex flex-col gap-1.5">
                <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Full Name</label>
                <input
                  {...register('name')}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-sm text-slate-100 placeholder-slate-650 outline-none focus:border-blue-500/50 transition-all"
                  placeholder="Arthur Dent"
                />
                {errors.name && <span className="text-[10px] text-rose-400 font-semibold">{errors.name.message}</span>}
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Email Address</label>
                <input
                  {...register('email')}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-sm text-slate-100 placeholder-slate-650 outline-none focus:border-blue-500/50 transition-all"
                  type="email"
                  placeholder="name@example.com"
                />
                {errors.email && <span className="text-[10px] text-rose-400 font-semibold">{errors.email.message}</span>}
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                  <Lock className="w-3.5 h-3.5" /> Password
                </label>
                <input
                  {...register('password')}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-sm text-slate-100 placeholder-slate-650 outline-none focus:border-blue-500/50 transition-all"
                  type="password"
                  placeholder="••••••••"
                />
                {errors.password && <span className="text-[10px] text-rose-400 font-semibold">{errors.password.message}</span>}
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Phone Number</label>
                <input
                  {...register('phone')}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-sm text-slate-100 placeholder-slate-650 outline-none focus:border-blue-500/50 transition-all"
                  placeholder="+1-555-0201"
                />
                {errors.phone && <span className="text-[10px] text-rose-400 font-semibold">{errors.phone.message}</span>}
              </div>
            </div>

            {/* Right Column: Medical & Emergency details */}
            <div className="flex flex-col gap-4">
              <h3 className="text-sm font-bold text-emerald-400 border-b border-slate-800 pb-2 mb-1 flex items-center gap-1.5">
                <Heart className="w-4 h-4" /> Medical Profile Card
              </h3>

              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Gender</label>
                  <select
                    {...register('gender')}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-slate-300 outline-none focus:border-blue-500/50 cursor-pointer"
                  >
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Blood Group</label>
                  <select
                    {...register('bloodGroup')}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-slate-300 outline-none focus:border-blue-500/50 cursor-pointer"
                  >
                    <option value="A+">A+</option>
                    <option value="A-">A-</option>
                    <option value="B+">B+</option>
                    <option value="B-">B-</option>
                    <option value="AB+">AB+</option>
                    <option value="AB-">AB-</option>
                    <option value="O+">O+</option>
                    <option value="O-">O-</option>
                  </select>
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5" /> Date of Birth
                </label>
                <input
                  {...register('dateOfBirth')}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-sm text-slate-350 outline-none focus:border-blue-500/50 cursor-pointer"
                  type="date"
                />
                {errors.dateOfBirth && <span className="text-[10px] text-rose-400 font-semibold">{errors.dateOfBirth.message}</span>}
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5" /> Address
                </label>
                <input
                  {...register('address')}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-sm text-slate-100 placeholder-slate-650 outline-none focus:border-blue-500/50 transition-all"
                  placeholder="42 Cottington Lane, London"
                />
                {errors.address && <span className="text-[10px] text-rose-400 font-semibold">{errors.address.message}</span>}
              </div>
            </div>
          </div>

          {/* Full-width Row: Emergency Contact details */}
          <div className="flex flex-col gap-4 border-t border-slate-800 pt-6">
            <h3 className="text-sm font-bold text-rose-400 border-b border-slate-800 pb-2 mb-1 flex items-center gap-1.5">
              <Phone className="w-4 h-4" /> Emergency Contact
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Contact Name</label>
                <input
                  {...register('emergencyName')}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-sm text-slate-100 placeholder-slate-650 outline-none focus:border-blue-500/50 transition-all"
                  placeholder="Jane Dent"
                />
                {errors.emergencyName && <span className="text-[10px] text-rose-400 font-semibold">{errors.emergencyName.message}</span>}
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Relationship</label>
                <input
                  {...register('emergencyRelation')}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-sm text-slate-100 placeholder-slate-650 outline-none focus:border-blue-500/50 transition-all"
                  placeholder="Spouse / Parent"
                />
                {errors.emergencyRelation && <span className="text-[10px] text-rose-400 font-semibold">{errors.emergencyRelation.message}</span>}
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Contact Phone</label>
                <input
                  {...register('emergencyPhone')}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-sm text-slate-100 placeholder-slate-650 outline-none focus:border-blue-500/50 transition-all"
                  placeholder="+1-555-0301"
                />
                {errors.emergencyPhone && <span className="text-[10px] text-rose-400 font-semibold">{errors.emergencyPhone.message}</span>}
              </div>
            </div>
          </div>

          <button
            className="w-full py-3.5 px-4 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold text-sm shadow-lg shadow-blue-500/20 hover:shadow-blue-500/35 transition-all duration-200 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            type="submit"
            disabled={submitting}
          >
            {submitting ? 'Creating Secure Account...' : 'Complete Patient Registry'}
          </button>
        </form>

        <div className="text-center text-xs text-slate-400 mt-2">
          Already have an account?{' '}
          <Link href="/login" className="text-blue-400 hover:text-blue-300 font-bold transition-all">
            Sign In here
          </Link>
        </div>
      </div>
    </div>
  );
}
