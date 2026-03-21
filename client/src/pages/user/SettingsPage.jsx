import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { authApi } from '@/api';
import { useToast } from '@/hooks/useToast';
import { Card, Button, Input, Modal, ToastContainer } from '@/components/ui';
import { User, Lock, Trash2, AlertTriangle, Eye, EyeOff, ShieldCheck } from 'lucide-react';

// ── OTP Confirmation Modal ────────────────────────────────────────────────────
const OTPModal = ({ open, onClose, onConfirm, loading }) => {
  const [otp, setOtp] = useState('');
  return (
    <Modal open={open} onClose={onClose} title="Confirm Changes" className="max-w-sm">
      <p className="text-sm text-muted-foreground mb-4">
        Enter the 6-digit code sent to your email to confirm these changes.
      </p>
      <input
        className="input-field text-center text-2xl tracking-widest font-bold mb-4"
        placeholder="000000"
        value={otp}
        onChange={e => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
        maxLength={6}
      />
      <Button
        className="w-full"
        onClick={() => onConfirm(otp)}
        loading={loading}
        disabled={otp.length !== 6}
      >
        <ShieldCheck className="w-4 h-4" /> Confirm
      </Button>
    </Modal>
  );
};

// ── Profile Section ───────────────────────────────────────────────────────────
const ProfileSection = ({ user, onUpdated, toast }) => {
  const [form, setForm] = useState({
    name: user?.name || '',
    dob: user?.dob ? new Date(user.dob).toISOString().split('T')[0] : '',
    newPassword: '',
  });
  const [showPass, setShowPass] = useState(false);
  const [otpModal, setOtpModal] = useState(false);
  const [sendingOtp, setSendingOtp] = useState(false);
  const [saving, setSaving] = useState(false);

  const set = k => e => setForm(p => ({ ...p, [k]: e.target.value }));

  const handleRequestOTP = async () => {
    setSendingOtp(true);
    try {
      await authApi.requestProfileOTP();
      toast('Confirmation code sent to your email');
      setOtpModal(true);
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setSendingOtp(false);
    }
  };

  const handleConfirm = async (otp) => {
    setSaving(true);
    try {
      const payload = { otp };
      if (form.name.trim()) payload.name = form.name.trim();
      if (form.dob) payload.dob = form.dob;
      if (form.newPassword) payload.newPassword = form.newPassword;

      const { user: updated } = await authApi.updateProfile(payload);
      onUpdated(updated);
      toast('Profile updated successfully');
      setOtpModal(false);
      setForm(p => ({ ...p, newPassword: '' }));
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <Card>
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
            <User className="w-5 h-5 text-primary" />
          </div>
          <div>
            <h2 className="font-bold text-lg">Profile Settings</h2>
            <p className="text-xs text-muted-foreground">Changes require email confirmation</p>
          </div>
        </div>

        <div className="flex flex-col gap-4">
          <Input
            label="Full Name"
            value={form.name}
            onChange={set('name')}
            placeholder="Your full name"
          />
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium">Date of Birth</label>
            <input
              type="date"
              className="input-field"
              value={form.dob}
              onChange={set('dob')}
              max={new Date().toISOString().split('T')[0]}
            />
          </div>

          <div className="divider pt-2">
            <div className="flex items-center gap-2 mb-4 pt-4">
              <Lock className="w-4 h-4 text-primary" />
              <p className="font-medium text-sm">Change Password</p>
            </div>
            <div className="relative">
              <input
                type={showPass ? 'text' : 'password'}
                className="input-field pr-10"
                placeholder="New password (leave blank to keep current)"
                value={form.newPassword}
                onChange={set('newPassword')}
              />
              <button
                type="button"
                onClick={() => setShowPass(v => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
              >
                {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            {form.newPassword && (
              <p className="text-xs text-muted-foreground mt-1">Must be 8+ chars with uppercase, lowercase and number</p>
            )}
          </div>

          <Button onClick={handleRequestOTP} loading={sendingOtp} className="w-full mt-2">
            <ShieldCheck className="w-4 h-4" /> Save Changes
          </Button>
        </div>
      </Card>

      <OTPModal
        open={otpModal}
        onClose={() => setOtpModal(false)}
        onConfirm={handleConfirm}
        loading={saving}
      />
    </>
  );
};

// ── Delete Account Section ────────────────────────────────────────────────────
const DeleteSection = ({ toast, onDeleted }) => {
  const [deleteModal, setDeleteModal] = useState(false);
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleDelete = async () => {
    if (!password) { setError('Please enter your password'); return; }
    setError('');
    setLoading(true);
    try {
      const { deletionDate } = await authApi.scheduleDelete({ password });
      setDeleteModal(false);
      onDeleted(deletionDate);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Card className="border-destructive/20">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-xl bg-destructive/10 flex items-center justify-center">
            <Trash2 className="w-5 h-5 text-destructive" />
          </div>
          <div>
            <h2 className="font-bold text-lg text-destructive">Delete Account</h2>
            <p className="text-xs text-muted-foreground">This action schedules permanent deletion</p>
          </div>
        </div>
        <p className="text-sm text-muted-foreground mb-4 leading-relaxed">
          Your account will be permanently deleted after <strong>14 days</strong>. You can cancel by logging in again before that date.
        </p>
        <Button variant="destructive" onClick={() => setDeleteModal(true)} className="w-full">
          <Trash2 className="w-4 h-4" /> Delete My Account
        </Button>
      </Card>

      <Modal open={deleteModal} onClose={() => { setDeleteModal(false); setPassword(''); setError(''); }} title="Delete Account" className="max-w-sm">
        <div className="flex items-center gap-3 p-4 rounded-xl bg-destructive/10 border border-destructive/20 mb-5">
          <AlertTriangle className="w-5 h-5 text-destructive shrink-0" />
          <p className="text-sm text-destructive">
            Your account will be scheduled for deletion in <strong>14 days</strong>. Log in before then to cancel.
          </p>
        </div>
        <p className="text-sm text-muted-foreground mb-4">Enter your password to confirm:</p>
        {error && (
          <div className="px-4 py-3 rounded-xl bg-destructive/10 border border-destructive/20 text-destructive text-sm mb-4">
            {error}
          </div>
        )}
        <div className="relative mb-4">
          <input
            type={showPass ? 'text' : 'password'}
            className="input-field pr-10"
            placeholder="Your password"
            value={password}
            onChange={e => { setPassword(e.target.value); setError(''); }}
          />
          <button
            type="button"
            onClick={() => setShowPass(v => !v)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
          >
            {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
        </div>
        <div className="flex gap-3">
          <Button variant="secondary" onClick={() => { setDeleteModal(false); setPassword(''); setError(''); }} className="flex-1">
            Cancel
          </Button>
          <Button variant="destructive" onClick={handleDelete} loading={loading} className="flex-1">
            Confirm Delete
          </Button>
        </div>
      </Modal>
    </>
  );
};

// ── Deletion Scheduled Screen ─────────────────────────────────────────────────
const DeletionScheduledScreen = ({ deletionDate }) => (
  <div className="min-h-screen flex items-center justify-center p-4">
    <Card className="max-w-md w-full text-center glass-strong border-destructive/20">
      <div className="w-16 h-16 rounded-2xl bg-destructive/10 flex items-center justify-center mx-auto mb-4">
        <AlertTriangle className="w-8 h-8 text-destructive" />
      </div>
      <h2 className="text-2xl font-bold mb-2">Account Deletion Scheduled</h2>
      <p className="text-muted-foreground mb-2">
        Your account is scheduled for permanent deletion on:
      </p>
      <p className="text-destructive font-bold text-lg mb-4">
        {new Date(deletionDate).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}
      </p>
      <p className="text-sm text-muted-foreground mb-6">
        To cancel the deletion, simply <strong>log in again</strong> before this date. Your account will be fully restored.
      </p>
      <p className="text-xs text-muted-foreground">You have been signed out automatically.</p>
    </Card>
  </div>
);

// ── Main Settings Page ────────────────────────────────────────────────────────
export default function SettingsPage() {
  const { user, updateUser, logout, isAdmin } = useAuth();
  const navigate = useNavigate();
  const { toasts, toast, removeToast } = useToast();
  const [deletionDate, setDeletionDate] = useState(null);

  const handleDeleted = (date) => {
    setDeletionDate(date);
    logout();
  };

  if (deletionDate) return <DeletionScheduledScreen deletionDate={deletionDate} />;

  return (
    <>
      <ToastContainer toasts={toasts} removeToast={removeToast} />
      <div className="min-h-screen py-24">
        <div className="page-container max-w-2xl">
          <div className="mb-8 animate-slide-up">
            <h1 className="text-3xl font-black">Account Settings</h1>
            <p className="text-muted-foreground mt-1">Manage your profile and account preferences.</p>
          </div>

          <div className="flex flex-col gap-6">
            <ProfileSection
              user={user}
              onUpdated={updateUser}
              toast={toast}
            />
            {/* Account deletion only for non-admin users */}
            {!isAdmin && (
              <DeleteSection toast={toast} onDeleted={handleDeleted} />
            )}
          </div>
        </div>
      </div>
    </>
  );
}
