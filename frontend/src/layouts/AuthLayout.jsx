import { Outlet } from 'react-router-dom';
import { CheckCircle2, Users, BarChart3, Shield } from 'lucide-react';

const features = [
  { icon: CheckCircle2, title: '7-Stage Pipeline',    desc: 'Structured onboarding workflow'  },
  { icon: Users,        title: 'Role-Based Access',   desc: 'Granular permission control'     },
  { icon: BarChart3,    title: 'Real-Time Analytics', desc: 'Live dashboards & reports'       },
  { icon: Shield,       title: 'Full Audit Trail',    desc: 'Complete activity history'       },
];

const stats = [
  { value: '2,400+', label: 'Onboardings completed' },
  { value: '98%',    label: 'Satisfaction rate'      },
  { value: '< 14d',  label: 'Average time to ready'  },
];

export default function AuthLayout() {
  return (
    <div className="min-h-screen flex" style={{ background: '#F5F7FA' }}>

      {/* ── Left Panel — deep brand sidebar ─── */}
      <div
        className="hidden lg:flex lg:w-[46%] relative flex-col justify-between p-12 overflow-hidden"
        style={{ background: '#1a1f2e' }}
      >
        {/* Subtle grid overlay */}
        <div
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage:
              'linear-gradient(rgba(255,255,255,1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,1) 1px, transparent 1px)',
            backgroundSize: '40px 40px',
          }}
        />

        {/* Soft glow orb top-right */}
        <div
          className="absolute -top-32 -right-32 w-96 h-96 rounded-full opacity-[0.07] blur-3xl"
          style={{ background: '#6366f1' }}
        />
        {/* Soft glow orb bottom-left */}
        <div
          className="absolute -bottom-24 -left-24 w-72 h-72 rounded-full opacity-[0.05] blur-3xl"
          style={{ background: '#818cf8' }}
        />

        {/* Top horizontal accent line */}
        <div
          className="absolute top-0 left-0 right-0 h-[3px]"
          style={{ background: 'linear-gradient(90deg, #6366f1, #818cf8, #a5b4fc)' }}
        />

        {/* Content */}
        <div className="relative z-10">
          {/* Logo */}
          <div className="flex items-center gap-3 mb-12">
            <div
              className="w-9 h-9 rounded-xl flex items-center justify-center"
              style={{ background: 'linear-gradient(135deg, #6366f1, #818cf8)' }}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/>
                <rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/>
              </svg>
            </div>
            <div>
              <p className="text-white font-bold text-sm leading-tight tracking-tight">HR's Friend</p>
              <p className="text-indigo-400 text-[10px] font-semibold tracking-widest uppercase mt-0.5">
                Onboarding Platform
              </p>
            </div>
          </div>

          {/* Headline */}
          <div className="mb-10">
            <div
              className="inline-flex items-center gap-2 px-3 py-1 rounded-full mb-6 text-[11px] font-semibold"
              style={{
                background: 'rgba(99,102,241,0.12)',
                border: '1px solid rgba(99,102,241,0.2)',
                color: '#a5b4fc',
              }}
            >
              <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-pulse" />
              Enterprise HR System
            </div>
            <h1
              className="text-[2.4rem] font-black text-white leading-[1.1] mb-4"
              style={{ letterSpacing: '-0.03em' }}
            >
              Streamline<br />
              <span
                className="bg-clip-text text-transparent"
                style={{ backgroundImage: 'linear-gradient(135deg, #818cf8, #a5b4fc)' }}
              >
                Every Hire
              </span>
            </h1>
            <p className="text-gray-400 text-[15px] leading-relaxed max-w-xs">
              End-to-end onboarding workflow management with real-time tracking and compliance.
            </p>
          </div>

          {/* Features list */}
          <div className="space-y-2">
            {features.map(({ icon: Icon, title, desc }, i) => (
              <div
                key={i}
                className="flex items-center gap-3 py-2.5 px-3 rounded-xl group"
                style={{
                  background: 'rgba(255,255,255,0.03)',
                  border: '1px solid rgba(255,255,255,0.05)',
                }}
              >
                <div
                  className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
                  style={{ background: 'rgba(99,102,241,0.15)', border: '1px solid rgba(99,102,241,0.2)' }}
                >
                  <Icon style={{ width: '14px', height: '14px', color: '#818cf8' }} />
                </div>
                <div>
                  <p className="text-sm font-semibold text-white leading-tight">{title}</p>
                  <p className="text-xs text-gray-500 mt-0.5">{desc}</p>
                </div>
                <CheckCircle2 className="w-3.5 h-3.5 text-indigo-500 ml-auto opacity-60 flex-shrink-0" />
              </div>
            ))}
          </div>
        </div>

        {/* Stats bar */}
        <div
          className="relative z-10 grid grid-cols-3 gap-4 pt-8"
          style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }}
        >
          {stats.map(({ value, label }) => (
            <div key={label}>
              <p
                className="text-xl font-black text-white leading-tight"
                style={{ letterSpacing: '-0.02em' }}
              >
                {value}
              </p>
              <p className="text-xs text-gray-500 font-medium mt-0.5 leading-tight">{label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* ── Right Panel — clean white form area ─── */}
      <div className="flex-1 flex items-center justify-center p-6 sm:p-10">
        <div className="w-full max-w-[400px]">

          {/* Mobile logo */}
          <div className="lg:hidden flex items-center gap-2.5 mb-10">
            <div
              className="w-8 h-8 rounded-xl flex items-center justify-center"
              style={{ background: 'linear-gradient(135deg, #6366f1, #818cf8)' }}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/>
                <rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/>
              </svg>
            </div>
            <div>
              <p className="font-bold text-gray-900 text-sm leading-tight">HR's Friend</p>
              <p className="text-[10px] text-indigo-500 font-semibold tracking-widest uppercase">Platform</p>
            </div>
          </div>

          {/* White card wrapping the form */}
          <div
            className="rounded-2xl p-8"
            style={{
              background: '#FFFFFF',
              border: '1px solid #E5E7EB',
              boxShadow: '0 4px 24px rgba(0,0,0,0.06), 0 1px 2px rgba(0,0,0,0.04)',
            }}
          >
            <Outlet />
          </div>

          {/* Footer note */}
          <p className="text-center text-xs text-gray-400 mt-6">
            Secure · Enterprise-grade · GDPR compliant
          </p>
        </div>
      </div>
    </div>
  );
}
