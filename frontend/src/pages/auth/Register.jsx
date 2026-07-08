import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Mail, Lock, User, ArrowRight } from 'lucide-react';
import { useState } from 'react';
import toast from 'react-hot-toast';
import { authService } from '../../services';

const schema = z.object({
  firstName: z.string().min(1, 'First name required').max(50),
  lastName:  z.string().min(1, 'Last name required').max(50),
  email:     z.string().email('Invalid email'),
  password:  z.string()
    .min(8, 'At least 8 characters')
    .regex(/[A-Z]/, 'Must contain uppercase')
    .regex(/[0-9]/, 'Must contain a number'),
  role: z.enum(['Admin', 'HR Manager', 'Recruiter', 'Employee']),
});

const ROLES = [
  { value: 'Admin',      label: 'Admin',      color: '#6366f1', bg: '#EEF2FF' },
  { value: 'HR Manager', label: 'HR Manager', color: '#0EA5E9', bg: '#F0F9FF' },
  { value: 'Recruiter',  label: 'Recruiter',  color: '#14B8A6', bg: '#F0FDFA' },
  { value: 'Employee',   label: 'Employee',   color: '#22C55E', bg: '#F0FDF4' },
];

export default function Register() {
  const navigate  = useNavigate();
  const [showPw, setShowPw] = useState(false);
  const [selectedRole, setSelectedRole] = useState('HR Manager');

  const { register, handleSubmit, setValue, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { role: 'HR Manager' },
  });

  const onSubmit = async (data) => {
    try {
      const res = await authService.register(data);
      const { user, accessToken } = res.data.data;
      localStorage.setItem('accessToken', accessToken);
      toast.success(`Welcome aboard, ${user.firstName}! 🎉`);
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    }
  };

  const handleRoleSelect = (role) => {
    setSelectedRole(role);
    setValue('role', role);
  };

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-1" style={{ letterSpacing: '-0.02em' }}>
          Create account
        </h2>
        <p className="text-sm text-gray-500">Join the HR onboarding platform</p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        {/* Name row */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1.5">First Name</label>
            <div className="relative">
              <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                {...register('firstName')}
                placeholder="John"
                className="form-input pl-9"
              />
            </div>
            {errors.firstName && <p className="form-error">{errors.firstName.message}</p>}
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1.5">Last Name</label>
            <input {...register('lastName')} placeholder="Doe" className="form-input" />
            {errors.lastName && <p className="form-error">{errors.lastName.message}</p>}
          </div>
        </div>

        {/* Email */}
        <div>
          <label className="block text-xs font-semibold text-gray-600 mb-1.5">Email Address</label>
          <div className="relative">
            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              {...register('email')}
              type="email"
              placeholder="you@company.com"
              className="form-input pl-10"
            />
          </div>
          {errors.email && <p className="form-error">{errors.email.message}</p>}
        </div>

        {/* Role selector */}
        <div>
          <label className="block text-xs font-semibold text-gray-600 mb-1.5">Role</label>
          <input type="hidden" {...register('role')} />
          <div className="grid grid-cols-2 gap-2">
            {ROLES.map(({ value, label, color, bg }) => {
              const isSelected = selectedRole === value;
              return (
                <button
                  key={value}
                  type="button"
                  onClick={() => handleRoleSelect(value)}
                  className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-150"
                  style={{
                    border: isSelected ? `1.5px solid ${color}` : '1.5px solid #E5E7EB',
                    background: isSelected ? bg : '#FAFAFA',
                    color: isSelected ? color : '#6B7280',
                  }}
                >
                  <div
                    className="w-5 h-5 rounded-md flex items-center justify-center text-[9px] font-black text-white flex-shrink-0"
                    style={{ background: color }}
                  >
                    {label[0]}
                  </div>
                  <span className="truncate text-xs">{label}</span>
                </button>
              );
            })}
          </div>
          {errors.role && <p className="form-error">{errors.role.message}</p>}
        </div>

        {/* Password */}
        <div>
          <label className="block text-xs font-semibold text-gray-600 mb-1.5">Password</label>
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              {...register('password')}
              type={showPw ? 'text' : 'password'}
              placeholder="Min 8 chars, 1 uppercase, 1 number"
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
          {errors.password && <p className="form-error">{errors.password.message}</p>}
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
            : <>Create Account <ArrowRight className="w-4 h-4" /></>
          }
        </button>
      </form>

      <p className="text-center text-sm text-gray-500 mt-5">
        Already have an account?{' '}
        <Link to="/login" className="font-semibold text-indigo-600 hover:text-indigo-700 transition-colors">
          Sign in
        </Link>
      </p>
    </div>
  );
}
