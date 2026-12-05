import { useState, type FormEvent } from 'react';
import type { User as UserType } from '../App';
import { login } from '../api/auth';
import { getSchoolSlug, setSchoolSlug } from '../api/base';
import { DEFAULT_SCHOOL_BRANDING, type SchoolBranding } from '../api/schools';
import {
  User,
  Lock,
  AlertCircle,
  Building2,
  ArrowRight,
} from 'lucide-react';
import { motion } from 'motion/react';
import { BrandCapsuleMark } from './GetStarted';
import { ThemeSwitcherPill } from './ThemeSwitcherPill';
import { useIsMobileViewport } from '../hooks/useViewport';

interface LoginProps {
  onLogin: (user: UserType) => void;
  schoolBranding?: SchoolBranding;
}

export function Login({ onLogin, schoolBranding = DEFAULT_SCHOOL_BRANDING }: LoginProps) {
  const [loginId, setLoginId] = useState('');
  const [password, setPassword] = useState('');
  const [schoolCode, setSchoolCode] = useState(() => schoolBranding?.slug || getSchoolSlug());
  const [showSchoolCode, setShowSchoolCode] = useState(false);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const isMobile = useIsMobileViewport();

  const brandName = schoolBranding?.name || 'EduX';

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);

    try {
      if (schoolCode.trim()) {
        setSchoolSlug(schoolCode.trim());
      }
      const response = await login(loginId, password);
      onLogin(response.user as UserType);
    } catch (err: any) {
      setError(err?.message || 'Authentication failed');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="relative flex min-h-[100dvh] flex-col items-center justify-center overflow-x-clip px-4 py-8"
      style={{ background: 'var(--app-bg)' }}
    >
      {/* Top Bar */}
      <div className="login-topbar">
        <span className="clay-pill school-badge-pill">
          <Building2 className="h-4 w-4 shrink-0" style={{ color: 'var(--brand-accent)' }} />
          <span className="truncate">{brandName}</span>
        </span>
        <ThemeSwitcherPill compact={isMobile} />
      </div>

      {/* Subtle Ambient Blobs */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <motion.div
          animate={{ scale: [1, 1.12, 1] }}
          transition={{ duration: 18, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute -right-24 -top-24 h-80 w-80 rounded-full blur-3xl"
          style={{ background: 'color-mix(in srgb, var(--brand-accent) 14%, transparent)' }}
        />
        <motion.div
          animate={{ scale: [1, 1.16, 1] }}
          transition={{ duration: 22, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute -bottom-24 -left-24 h-80 w-80 rounded-full blur-3xl"
          style={{ background: 'color-mix(in srgb, var(--brand-primary) 10%, transparent)' }}
        />
      </div>

      {/* Claymorphic Login Card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-10 w-full max-w-md"
      >
        <div className="clay-card-tinted login-clay-card">
          <div className="mb-6 text-center">
            <motion.div
              initial={{ scale: 0.85, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: 'spring', stiffness: 220, damping: 18 }}
              className="clay-pill mx-auto mb-4 flex h-16 w-16 items-center justify-center p-2.5 sm:h-18 sm:w-18"
            >
              {schoolBranding?.logoUrl ? (
                <img
                  src={schoolBranding.logoUrl}
                  alt={`${brandName} Logo`}
                  className="h-full w-full object-contain"
                />
              ) : (
                <BrandCapsuleMark />
              )}
            </motion.div>

            <h1 className="text-2xl font-extrabold sm:text-3xl" style={{ color: 'var(--theme-text-primary)' }}>
              {brandName} <span style={{ color: 'var(--brand-accent)' }}>Portal</span>
            </h1>
            <p className="mt-1 text-xs font-medium opacity-75 sm:text-sm">
              Sign in to Student, Faculty, or School Admin workspace
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="flex items-start gap-2 rounded-2xl border border-red-400/40 bg-red-500/10 p-3 text-xs font-semibold text-red-600 sm:text-sm">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <div>
              <label className="mb-2 block text-left text-xs font-bold sm:text-sm">Login ID / Email</label>
              <div className="clay-input-wrap">
                <User className="clay-input-icon" />
                <input
                  type="text"
                  required
                  value={loginId}
                  onChange={(e) => setLoginId(e.target.value)}
                  placeholder="Roll Number or Staff Email"
                  className="clay-input clay-input-with-icon"
                />
              </div>
            </div>

            <div>
              <label className="mb-2 block text-left text-xs font-bold sm:text-sm">Password</label>
              <div className="clay-input-wrap">
                <Lock className="clay-input-icon" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="clay-input clay-input-with-icon"
                />
              </div>
            </div>

            <div className="pt-1 text-left">
              <button
                type="button"
                onClick={() => setShowSchoolCode((v) => !v)}
                className="text-xs font-semibold opacity-75 underline-offset-2 hover:underline"
              >
                {showSchoolCode ? 'Hide school tenant code' : 'Switch school / campus code'}
              </button>

              {showSchoolCode && (
                <div className="mt-2">
                  <input
                    type="text"
                    value={schoolCode}
                    onChange={(e) => setSchoolCode(e.target.value)}
                    placeholder="School slug (e.g. ujaas, st-xavier)"
                    className="clay-input clay-input-field"
                  />
                </div>
              )}
            </div>

            <motion.button
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.985 }}
              type="submit"
              disabled={isSubmitting}
              className="clay-button-primary inline-flex w-full items-center justify-center gap-2 py-3 text-sm font-bold disabled:opacity-70 sm:py-3.5 sm:text-base"
            >
              <span>{isSubmitting ? 'Signing in...' : 'Sign In'}</span>
              <ArrowRight className="h-4 w-4" />
            </motion.button>
          </form>
        </div>
      </motion.div>
    </div>
  );
}
