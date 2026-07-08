import { useState } from 'react';
import { Link } from 'react-router-dom';
import { authService } from '../../services';
import toast from 'react-hot-toast';
import { Mail, ArrowLeft } from 'lucide-react';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      await authService.forgotPassword(email);
      setSent(true);
      toast.success('Reset instructions sent!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Request failed');
    } finally {
      setIsLoading(false);
    }
  };

  if (sent) return (
    <div className="animate-slide-up text-center">
      <div className="w-16 h-16 bg-success-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
        <Mail className="w-8 h-8 text-success-500" />
      </div>
      <h2 className="text-2xl font-bold text-white mb-3">Check your email</h2>
      <p className="text-dark-400 mb-8">If an account exists, password reset instructions have been sent to <span className="text-primary-400">{email}</span></p>
      <Link to="/login" className="btn-primary inline-flex items-center gap-2">
        <ArrowLeft className="w-4 h-4" /> Back to Login
      </Link>
    </div>
  );

  return (
    <div className="animate-slide-up">
      <h2 className="text-3xl font-bold text-white mb-2">Forgot Password</h2>
      <p className="text-dark-400 mb-8">Enter your email and we'll send reset instructions</p>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label className="form-label">Email Address</label>
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)}
            placeholder="your@email.com" className="form-input" required />
        </div>
        <button type="submit" disabled={isLoading} className="btn-primary w-full flex items-center justify-center gap-2">
          {isLoading ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : 'Send Reset Link'}
        </button>
      </form>

      <p className="text-center text-dark-400 text-sm mt-6">
        <Link to="/login" className="text-primary-400 hover:text-primary-300 font-medium flex items-center gap-1 justify-center">
          <ArrowLeft className="w-4 h-4" /> Back to Login
        </Link>
      </p>
    </div>
  );
}
