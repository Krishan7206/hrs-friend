import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useAuth } from '../../context/AuthContext';
import { authService } from '../../services';
import toast from 'react-hot-toast';
import { User, Lock, Save } from 'lucide-react';

export default function Profile() {
  const { user, updateUser } = useAuth();
  const [activeTab, setActiveTab] = useState('profile');

  const { register: regProfile, handleSubmit: handleProfile, formState: { isSubmitting: savingProfile } } = useForm({
    defaultValues: { firstName: user?.firstName, lastName: user?.lastName, department: user?.department || '' },
  });

  const { register: regPw, handleSubmit: handlePw, reset: resetPw, formState: { isSubmitting: savingPw } } = useForm();

  const onSaveProfile = async (data) => {
    try {
      const res = await authService.updateProfile(data);
      updateUser(res.data.data);
      toast.success('Profile updated!');
    } catch (err) { toast.error(err.response?.data?.message || 'Update failed'); }
  };

  const onChangePassword = async (data) => {
    if (data.newPassword !== data.confirmPassword) return toast.error('Passwords do not match');
    try {
      await authService.changePassword({ currentPassword: data.currentPassword, newPassword: data.newPassword });
      toast.success('Password changed!');
      resetPw();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to change password'); }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <h1 className="page-title">My Profile</h1>

      {/* User Card */}
      <div className="card p-6">
        <div className="flex items-center gap-5">
          <div className="w-20 h-20 bg-gradient-primary rounded-2xl flex items-center justify-center flex-shrink-0">
            <span className="text-white text-2xl font-bold">
              {user?.firstName?.[0]}{user?.lastName?.[0]}
            </span>
          </div>
          <div>
            <h2 className="text-xl font-bold text-dark-900 dark:text-white">{user?.firstName} {user?.lastName}</h2>
            <p className="text-dark-500">{user?.email}</p>
            <span className="badge badge-progress mt-1">{user?.role}</span>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 p-1 bg-dark-100 dark:bg-dark-800 rounded-xl">
        <button onClick={() => setActiveTab('profile')}
          className={`flex-1 py-2 px-4 rounded-lg text-sm font-medium transition-all ${activeTab === 'profile' ? 'bg-white dark:bg-dark-700 shadow text-dark-900 dark:text-white' : 'text-dark-500 hover:text-dark-700'}`}>
          <span className="flex items-center justify-center gap-2"><User className="w-4 h-4" /> Profile</span>
        </button>
        <button onClick={() => setActiveTab('password')}
          className={`flex-1 py-2 px-4 rounded-lg text-sm font-medium transition-all ${activeTab === 'password' ? 'bg-white dark:bg-dark-700 shadow text-dark-900 dark:text-white' : 'text-dark-500 hover:text-dark-700'}`}>
          <span className="flex items-center justify-center gap-2"><Lock className="w-4 h-4" /> Password</span>
        </button>
      </div>

      {activeTab === 'profile' && (
        <div className="card p-6">
          <h2 className="font-bold text-dark-800 dark:text-dark-100 mb-5">Edit Profile</h2>
          <form onSubmit={handleProfile(onSaveProfile)} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="form-label">First Name</label>
                <input {...regProfile('firstName')} className="form-input" />
              </div>
              <div>
                <label className="form-label">Last Name</label>
                <input {...regProfile('lastName')} className="form-input" />
              </div>
            </div>
            <div>
              <label className="form-label">Department</label>
              <input {...regProfile('department')} className="form-input" placeholder="e.g. Engineering" />
            </div>
            <div className="flex justify-end">
              <button type="submit" disabled={savingProfile} className="btn-primary flex items-center gap-2">
                {savingProfile ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <><Save className="w-4 h-4" /> Save Changes</>}
              </button>
            </div>
          </form>
        </div>
      )}

      {activeTab === 'password' && (
        <div className="card p-6">
          <h2 className="font-bold text-dark-800 dark:text-dark-100 mb-5">Change Password</h2>
          <form onSubmit={handlePw(onChangePassword)} className="space-y-4">
            <div>
              <label className="form-label">Current Password</label>
              <input {...regPw('currentPassword')} type="password" className="form-input" />
            </div>
            <div>
              <label className="form-label">New Password</label>
              <input {...regPw('newPassword')} type="password" className="form-input" />
            </div>
            <div>
              <label className="form-label">Confirm New Password</label>
              <input {...regPw('confirmPassword')} type="password" className="form-input" />
            </div>
            <div className="flex justify-end">
              <button type="submit" disabled={savingPw} className="btn-primary flex items-center gap-2">
                {savingPw ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <><Lock className="w-4 h-4" /> Update Password</>}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
