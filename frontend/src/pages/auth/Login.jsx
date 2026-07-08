import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Eye, EyeOff, Mail, Lock, ArrowRight } from 'lucide-react';
import { useState } from 'react';
import toast from 'react-hot-toast';

const schema = z.object({
  email:    z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
});

const DEMO_ACCOUNTS = [
  { label: 'Admin',      email: 'admin@demo.com',     pass: 'Admin123',   color: '#6366f1' },
  { label: 'HR Manager', email: 'hr@demo.com',        pass: 'HrManager1', color: '#0EA5E9' },
  { label: 'Recruiter',  email: 'recruiter@demo.com', pass: 'Recruit123', color: '#14B8A6' },
];

export default function Login() {
  const { login }  = useAuth();
  const navigate   = useNavigate();
  const [showPw, setShowPw] = useState(false);

  const {
    register, handleSubmit, setValue,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(schema) });

  const onSubmit = async (data) => {
    try {
      const user = await login(data);
      toast.success(`Welcome back, ${user.firstName}!`);
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed. Please try again.');
    }
  };

  const fillDemo = (email, pass) => {
    setValue('email', email);
    setValue('password', pass);
    toast('Demo credentials filled', { icon: '✨' });
  };

  return (
    <div>
      {/* Header */}
      <div className="mb-7">
        <h2 className="text-2xl font-bold text-gray-900 mb-1" style={{ letterSpacing: '-0.02em' }}>
          Sign in
        </h2>
        <p className="text-sm text-gray-500">Enter your credentials to access your dashboard</p>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">

        {/* Email */}
        <div>
          <label className="block text-xs font-semibold text-gray-600 mb-1.5">Email address</label>
          <div className="relative">
            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
            <input
              {...register('email')}
              type="email"
              placeholder="you@company.com"
              className="form-input pl-10"
            />
          </div>
          {errors.email && (
            <p className="form-error">{errors.email.message}</p>
          )}
        </div>

        {/* Password */}
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="text-xs font-semibold text-gray-600">Password</label>
            <Link
              to="/forgot-password"
              className="text-xs font-medium text-indigo-600 hover:text-indigo-700 transition-colors"
            >
              Forgot password?
            </Link>
          </div>
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
            <input
              {...register('password')}
              type={showPw ? 'text' : 'password'}
              placeholder="••••••••"
              className="form-input pl-10 pr-10"
            />
            <button
              type="button"
              onClick={() => setShowPw(p => !p)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
            >
              {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
          {errors.password && (
            <p className="form-error">{errors.password.message}</p>
          )}
        </div>

        {/* Submit */}
        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full flex items-center justify-center gap-2 py-2.5 rounded-lg font-semibold text-sm text-white mt-1 transition-all duration-150 active:scale-[0.98] disabled:opacity-50"
          style={{
            background: '#6366f1',
            boxShadow: '0 1px 2px rgba(0,0,0,0.08), 0 4px 12px rgba(99,102,241,0.3)',
          }}
          onMouseEnter={e => { if (!isSubmitting) e.currentTarget.style.background = '#4f46e5'; }}
          onMouseLeave={e => { if (!isSubmitting) e.currentTarget.style.background = '#6366f1'; }}
        >
          {isSubmitting
            ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            : <>Sign In <ArrowRight className="w-4 h-4" /></>
          }
        </button>
      </form>

      {/* Demo credentials */}
      <div className="mt-6">
        <div className="flex items-center gap-3 mb-3">
          <div className="flex-1 h-px bg-gray-100" />
          <span className="text-[11px] font-semibold uppercase tracking-wider text-gray-400 whitespace-nowrap">
            Try a demo account
          </span>
          <div className="flex-1 h-px bg-gray-100" />
        </div>
        <div className="grid grid-cols-3 gap-2">
          {DEMO_ACCOUNTS.map(({ label, email, pass, color }) => (
            <button
              key={label}
              type="button"
              onClick={() => fillDemo(email, pass)}
              className="flex flex-col items-center gap-1.5 p-2.5 rounded-lg transition-all duration-150 group hover:bg-gray-50"
              style={{ border: '1px solid #F3F4F6' }}
              onMouseEnter={e => { e.currentTarget.style.borderColor = color + '40'; }}
              onMouseLeave={e => { e.currentTarget.style.borderColor = '#F3F4F6'; }}
            >
              <div
                className="w-8 h-8 rounded-lg flex items-center justify-center text-[11px] font-bold text-white transition-transform duration-150 group-hover:scale-105"
                style={{ background: color }}
              >
                {label[0]}
              </div>
              <span className="text-[11px] font-medium text-gray-500">{label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Register link */}
      <p className="text-center text-sm text-gray-500 mt-6">
        Don't have an account?{' '}
        <Link to="/register" className="font-semibold text-indigo-600 hover:text-indigo-700 transition-colors">
          Create one
        </Link>
      </p>
    </div>
  );
}
