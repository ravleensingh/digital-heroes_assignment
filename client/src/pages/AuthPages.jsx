import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { authApi } from '@/api';
import { Button, Input, Card } from '@/components/ui';
import { Trophy, Eye, EyeOff } from 'lucide-react';

const AuthLayout = ({ title, subtitle, children }) => (
  <div className="min-h-screen flex items-center justify-center p-4">
    <div className="w-full max-w-md animate-scale-in">
      <div className="text-center mb-8">
        <Link to="/" className="inline-flex items-center gap-2.5 mb-6">
          <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center">
            <Trophy className="w-5 h-5 text-primary-foreground" />
          </div>
          <span className="font-bold text-xl">Digital <span className="gradient-text">Heroes</span></span>
        </Link>
        <h1 className="text-2xl font-bold">{title}</h1>
        {subtitle && <p className="text-muted-foreground text-sm mt-1">{subtitle}</p>}
      </div>
      <Card className="glass-strong">{children}</Card>
    </div>
  </div>
);

export const LoginPage = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || '/dashboard';

  const [form, setForm] = useState({ email: '', password: '' });
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [remember, setRemember] = useState(true);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const { user, accessToken, refreshToken } = await authApi.login(form);
      login(user, accessToken, refreshToken, remember);
      navigate(user.role === 'admin' ? '/admin' : from, { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout title="Welcome back" subtitle="Sign in to your Digital Heroes account">
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        {error && <div className="px-4 py-3 rounded-xl bg-destructive/10 border border-destructive/20 text-destructive text-sm">{error}</div>}
        <Input label="Email" type="email" placeholder="you@example.com" value={form.email} onChange={e => setForm(p => ({ ...p, email: e.target.value }))} required />
        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-medium">Password</label>
          <div className="relative">
            <input type={showPass ? 'text' : 'password'} className="input-field pr-10" placeholder="••••••••" value={form.password} onChange={e => setForm(p => ({ ...p, password: e.target.value }))} required />
            <button type="button" onClick={() => setShowPass(v => !v)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors">
              {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
        </div>
        <div className="flex items-center justify-between">
          <label className="flex items-center gap-2 text-sm cursor-pointer">
            <input type="checkbox" checked={remember} onChange={e => setRemember(e.target.checked)} className="rounded" />
            Remember me
          </label>
          <Link to="/forgot-password" className="text-sm text-primary hover:underline">Forgot password?</Link>
        </div>
        <Button type="submit" loading={loading} className="w-full mt-2">Sign In</Button>
        <p className="text-center text-sm text-muted-foreground">
          Don't have an account? <Link to="/signup" className="text-primary hover:underline font-medium">Sign up</Link>
        </p>
      </form>
    </AuthLayout>
  );
};

export const SignupPage = () => {
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await authApi.signup(form);
      navigate('/verify-email', { state: { email: form.email, name: form.name, password: form.password } });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const set = (k) => (e) => setForm(p => ({ ...p, [k]: e.target.value }));

  return (
    <AuthLayout title="Create your account" subtitle="Join Digital Heroes and start making a difference">
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        {error && <div className="px-4 py-3 rounded-xl bg-destructive/10 border border-destructive/20 text-destructive text-sm">{error}</div>}
        <Input label="Full Name" placeholder="John Smith" value={form.name} onChange={set('name')} required />
        <Input label="Email" type="email" placeholder="you@example.com" value={form.email} onChange={set('email')} required />
        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-medium">Password</label>
          <div className="relative">
            <input type={showPass ? 'text' : 'password'} className="input-field pr-10" placeholder="Min. 8 characters" value={form.password} onChange={set('password')} required />
            <button type="button" onClick={() => setShowPass(v => !v)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors">
              {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
          <p className="text-xs text-muted-foreground">Must contain uppercase, lowercase, and a number</p>
        </div>
        <Button type="submit" loading={loading} className="w-full mt-2">Create Account</Button>
        <p className="text-center text-sm text-muted-foreground">
          Already have an account? <Link to="/login" className="text-primary hover:underline font-medium">Sign in</Link>
        </p>
      </form>
    </AuthLayout>
  );
};

export const VerifyEmailPage = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const email = location.state?.email || '';
  const signupData = { name: location.state?.name, email, password: location.state?.password };

  const [otp, setOtp] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const { user, accessToken, refreshToken } = await authApi.verifyEmail({ email, otp });
      login(user, accessToken, refreshToken, true);
      navigate('/subscribe', { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    setError('');
    setNotice('');
    if (!signupData.name || !signupData.password) {
      setError('Restart signup to request a new verification code.');
      return;
    }

    setResending(true);
    try {
      await authApi.signup(signupData);
      setNotice('A new verification code was requested. Check your inbox and spam folder.');
    } catch (err) {
      setError(err.message);
    } finally {
      setResending(false);
    }
  };

  return (
    <AuthLayout title="Check your email" subtitle={`We sent a 6-digit code to ${email}`}>
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        {error && <div className="px-4 py-3 rounded-xl bg-destructive/10 border border-destructive/20 text-destructive text-sm">{error}</div>}
        {notice && <div className="px-4 py-3 rounded-xl bg-primary/10 border border-primary/20 text-primary text-sm">{notice}</div>}
        <Input label="Verification Code" placeholder="000000" value={otp} onChange={e => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))} maxLength={6} className="text-center text-2xl tracking-widest font-bold" required />
        <Button type="submit" loading={loading} className="w-full" disabled={otp.length !== 6}>Verify Email</Button>
        <p className="text-center text-sm text-muted-foreground">
          Didn't receive it?{' '}
          <button type="button" onClick={handleResend} disabled={resending} className="text-primary hover:underline font-medium disabled:opacity-50">
            {resending ? 'Sending...' : 'Resend code'}
          </button>
        </p>
      </form>
    </AuthLayout>
  );
};

export const ForgotPasswordPage = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await authApi.forgotPassword({ email });
      setSent(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (sent) return (
    <AuthLayout title="Code sent!" subtitle={`Check your inbox at ${email}`}>
      <div className="flex flex-col gap-4">
        <p className="text-sm text-muted-foreground text-center">Enter the 6-digit code from your email to reset your password.</p>
        <Button onClick={() => navigate('/reset-password', { state: { email } })} className="w-full">Enter Reset Code</Button>
      </div>
    </AuthLayout>
  );

  return (
    <AuthLayout title="Forgot password?" subtitle="Enter your email and we'll send a reset code">
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        {error && <div className="px-4 py-3 rounded-xl bg-destructive/10 border border-destructive/20 text-destructive text-sm">{error}</div>}
        <Input label="Email" type="email" placeholder="you@example.com" value={email} onChange={e => setEmail(e.target.value)} required />
        <Button type="submit" loading={loading} className="w-full">Send Reset Code</Button>
        <p className="text-center text-sm text-muted-foreground">
          <Link to="/login" className="text-primary hover:underline">Back to sign in</Link>
        </p>
      </form>
    </AuthLayout>
  );
};

export const ResetPasswordPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: location.state?.email || '', otp: '', newPassword: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await authApi.resetPassword(form);
      navigate('/login', { state: { message: 'Password reset successfully. Please sign in.' } });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const set = (k) => (e) => setForm(p => ({ ...p, [k]: e.target.value }));

  return (
    <AuthLayout title="Reset password" subtitle="Enter your code and new password">
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        {error && <div className="px-4 py-3 rounded-xl bg-destructive/10 border border-destructive/20 text-destructive text-sm">{error}</div>}
        <Input label="Email" type="email" value={form.email} onChange={set('email')} required />
        <Input label="Reset Code" placeholder="000000" value={form.otp} onChange={e => setForm(p => ({ ...p, otp: e.target.value.replace(/\D/g, '').slice(0, 6) }))} maxLength={6} className="text-center tracking-widest font-bold" required />
        <Input label="New Password" type="password" placeholder="Min. 8 characters" value={form.newPassword} onChange={set('newPassword')} required />
        <Button type="submit" loading={loading} className="w-full">Reset Password</Button>
      </form>
    </AuthLayout>
  );
};
