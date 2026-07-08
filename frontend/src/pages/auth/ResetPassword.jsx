import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { authService } from '../../services';
import toast from 'react-hot-toast';
import { Lock, Eye, EyeOff, CheckCircle2, ArrowLeft, ShieldCheck } from 'lucide-react';

const schema = z
  .object({
    password: z
      .string()
      .min(8, 'Password must be at least 8 characters')
      .regex(/[A-Z]/, 'Must contain at least one uppercase letter')
      .regex(/[0-9]/, 'Must contain at least one number'),
    confirmPassword: z.string().min(1, 'Please confirm your password'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

export default function ResetPassword() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const token = searchParams.get('token');
  const [showPw, setShowPw] = useState(false);
  const [showConfirmPw, setShowConfirmPw] = useState(false);
  const [success, setSuccess] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(schema) });

  const onSubmit = async (data) => {
    if (!token) {
      toast.error('Invalid or missing reset token. Please request a new reset link.');
      return;
    }
    try {
      await authService.resetPassword({ token, password: data.password });
      setSuccess(true);
      toast.success('Password reset successfully!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Reset failed. The link may have expired.');
    }
  };

  if (!token) {
    return (
      <div className="animate-fade-in-up text-center">
        <div className="w-16 h-16 bg-danger-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
          <Lock className="w-8 h-8 text-danger-400" />
        </div>
        <h2 className="text-2xl font-bold text-white mb-3">Invalid Reset Link</h2>
        <p className="text-dark-400 mb-8">
          This password reset link is invalid or has expired.
        </p>
        <Link to="/forgot-password" className="btn-primary inline-flex items-center gap-2">
          Request New Link
        </Link>
      </div>
    );
  }

  if (success) {
    return (
      <div className="animate-fade-in-up text-center">
        <div className="w-20 h-20 bg-success-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
          <CheckCircle2 className="w-10 h-10 text-success-400" />
        </div>
        <h2 className="text-2xl font-bold text-white mb-3">Password Reset!</h2>
        <p className="text-dark-400 mb-8">
          Your password has been successfully updated. You can now log in with your new password.
        </p>
        <Link
          to="/login"
          className="btn-primary inline-flex items-center gap-2"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Login
        </Link>
      </div>
    );
  }

  return (
    <div className="animate-fade-in-up">
      {/* Header */}
      <div className="mb-8">
        <div className="w-12 h-12 rounded-2xl flex items-center justify-center mb-5"
          style={{ background: 'linear-gradient(135deg, #6366f1, #8b5cf6)' }}>
          <ShieldCheck className="w-6 h-6 text-white" />
        </div>
        <h2 className="text-3xl font-black text-white tracking-tight mb-1.5">
          Set New Password
        </h2>
        <p className="text-dark-400 text-sm">
          Choose a strong password for your account
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        {/* Password */}
        <div>
          <label className="form-label text-dark-300">New Password</label>
          <div className="relative">
            <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-dark-500" />
            <input
              {...register('password')}
              type={showPw ? 'text' : 'password'}
              placeholder="At least 8 characters"
              className="form-input pl-10 pr-10 bg-dark-900/60 border-dark-700 text-white placeholder-dark-500 focus:border-primary-500"
            />
            <button
              type="button"
              onClick={() => setShowPw((p) => !p)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-dark-500 hover:text-dark-300 transition-colors"
            >
              {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
          {errors.password && (
            <p className="form-error text-danger-400">{errors.password.message}</p>
          )}
        </div>

        {/* Confirm Password */}
        <div>
          <label className="form-label text-dark-300">Confirm New Password</label>
          <div className="relative">
            <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-dark-500" />
            <input
              {...register('confirmPassword')}
              type={showConfirmPw ? 'text' : 'password'}
              placeholder="Repeat your password"
              className="form-input pl-10 pr-10 bg-dark-900/60 border-dark-700 text-white placeholder-dark-500 focus:border-primary-500"
            />
            <button
              type="button"
              onClick={() => setShowConfirmPw((p) => !p)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-dark-500 hover:text-dark-300 transition-colors"
            >
              {showConfirmPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
          {errors.confirmPassword && (
            <p className="form-error text-danger-400">{errors.confirmPassword.message}</p>
          )}
        </div>

        {/* Password hints */}
        <ul className="text-xs text-dark-500 space-y-1 mt-1">
          <li>• Minimum 8 characters</li>
          <li>• At least one uppercase letter (A-Z)</li>
          <li>• At least one number (0-9)</li>
        </ul>

        {/* Submit */}
        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full flex items-center justify-center gap-2 py-3 rounded-xl font-bold text-sm text-white transition-all duration-200 mt-2"
          style={{
            background: isSubmitting
              ? 'rgba(99,102,241,0.5)'
              : 'linear-gradient(135deg, #4f46e5, #6366f1)',
            boxShadow: isSubmitting ? 'none' : '0 4px 20px rgba(99,102,241,0.45)',
          }}
        >
          {isSubmitting ? (
            <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          ) : (
            <>
              <ShieldCheck className="w-4 h-4" /> Reset Password
            </>
          )}
        </button>
      </form>

      <p className="text-center text-dark-500 text-sm mt-6">
        <Link
          to="/login"
          className="text-primary-400 hover:text-primary-300 font-medium flex items-center gap-1 justify-center"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Login
        </Link>
      </p>
    </div>
  );
}
