import { useState, useEffect, useCallback, useRef } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { scoresApi, charitiesApi, drawsApi, winnersApi, subscriptionsApi } from '@/api';
import { useToast } from '@/hooks/useToast';
import { Card, Button, Badge, Modal, Skeleton, EmptyState, StatCard, ToastContainer, ConfirmDialog } from '@/components/ui';
import { Trophy, Target, Heart, Calendar, Plus, Edit2, Trash2, Upload, CreditCard, TrendingUp, Award, AlertCircle, Check, X, Zap } from 'lucide-react';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

// ── Subscription Status Card ──────────────────────────────────────────────────
const SubscriptionCard = ({ user, onCancel, loading }) => {
  const sub = user?.subscription;
  const isActive = sub?.status === 'active';
  const renewDate = sub?.currentPeriodEnd ? new Date(sub.currentPeriodEnd).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : null;

  return (
    <Card className={`glass-strong border-2 ${isActive ? 'border-primary/30' : 'border-destructive/30'}`}>
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${isActive ? 'bg-primary/20' : 'bg-destructive/20'}`}>
            <CreditCard className={`w-6 h-6 ${isActive ? 'text-primary' : 'text-destructive'}`} />
          </div>
          <div>
            <p className="font-bold">Subscription</p>
            <div className="flex items-center gap-2 mt-0.5">
              <Badge variant={isActive ? 'green' : 'red'}>{sub?.status || 'inactive'}</Badge>
              {sub?.plan && <Badge variant="gray">{sub.plan}</Badge>}
            </div>
          </div>
        </div>
        {isActive ? (
          <Button variant="secondary" size="sm" onClick={onCancel} loading={loading}>Cancel Plan</Button>
        ) : (
          <Link to="/subscribe" className="btn-primary text-sm px-4 py-2">Subscribe</Link>
        )}
      </div>
      {isActive && renewDate && (
        <p className="text-xs text-muted-foreground mt-3 flex items-center gap-1">
          <Calendar className="w-3 h-3" />
          {sub?.cancelAtPeriodEnd ? `Cancels on ${renewDate}` : `Renews on ${renewDate}`}
        </p>
      )}
    </Card>
  );
};

// ── Score Entry ───────────────────────────────────────────────────────────────
const ScoreForm = ({ onAdd, loading }) => {
  const [form, setForm] = useState({ value: '', date: new Date().toISOString().split('T')[0] });
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    const val = Number(form.value);
    if (val < 1 || val > 45) { setError('Score must be between 1 and 45'); return; }
    setError('');
    await onAdd({ value: val, date: form.date });
    setForm(p => ({ ...p, value: '' }));
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3">
      <div className="flex-1">
        <input
          type="number" min="1" max="45" placeholder="Score (1–45)"
          className="input-field" value={form.value}
          onChange={e => { setForm(p => ({ ...p, value: e.target.value })); setError(''); }}
          required
        />
        {error && <p className="text-xs text-destructive mt-1">{error}</p>}
      </div>
      <input type="date" className="input-field sm:w-44" value={form.date} onChange={e => setForm(p => ({ ...p, date: e.target.value }))} required />
      <Button type="submit" loading={loading} className="shrink-0"><Plus className="w-4 h-4" /> Add Score</Button>
    </form>
  );
};

const ScoreRow = ({ score, onDelete, onEdit }) => {
  const [editing, setEditing] = useState(false);
  const [val, setVal] = useState(score.value);
  const [date, setDate] = useState(score.date?.split('T')[0]);
  const [loading, setLoading] = useState(false);

  const handleSave = async () => {
    setLoading(true);
    await onEdit(score._id, { value: Number(val), date });
    setEditing(false);
    setLoading(false);
  };

  if (editing) return (
    <div className="flex items-center gap-2 p-3 rounded-xl bg-secondary border border-primary/20">
      <input type="number" min="1" max="45" className="input-field w-20 py-1.5 text-sm" value={val} onChange={e => setVal(e.target.value)} />
      <input type="date" className="input-field flex-1 py-1.5 text-sm" value={date} onChange={e => setDate(e.target.value)} />
      <button onClick={handleSave} disabled={loading} className="text-primary hover:text-primary/80 transition-colors"><Check className="w-4 h-4" /></button>
      <button onClick={() => setEditing(false)} className="text-muted-foreground hover:text-foreground transition-colors"><X className="w-4 h-4" /></button>
    </div>
  );

  return (
    <div className="flex items-center gap-3 p-3 rounded-xl bg-secondary/50 hover:bg-secondary transition-colors group">
      <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold text-sm shrink-0">
        {score.value}
      </div>
      <div className="flex-1">
        <p className="font-medium text-sm">{score.value} points</p>
        <p className="text-xs text-muted-foreground">{new Date(score.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}</p>
      </div>
      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
        <button onClick={() => setEditing(true)} className="p-1.5 rounded-lg hover:bg-primary/10 text-muted-foreground hover:text-primary transition-colors"><Edit2 className="w-3.5 h-3.5" /></button>
        <button onClick={() => onDelete(score._id)} className="p-1.5 rounded-lg hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-colors"><Trash2 className="w-3.5 h-3.5" /></button>
      </div>
    </div>
  );
};

const ScoresSection = ({ isSubscribed }) => {
  const [scores, setScores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [addLoading, setAddLoading] = useState(false);
  const { toast } = useToast();

  const fetchScores = useCallback(async () => {
    if (!isSubscribed) { setLoading(false); return; }
    try {
      const { scores } = await scoresApi.getAll();
      setScores(scores);
    } catch {}
    finally { setLoading(false); }
  }, [isSubscribed]);

  useEffect(() => { fetchScores(); }, [fetchScores]);

  const handleAdd = async (data) => {
    setAddLoading(true);
    try {
      const { scores } = await scoresApi.add(data);
      setScores(scores);
      toast('Score added successfully');
    } catch (err) { toast(err.message, 'error'); }
    finally { setAddLoading(false); }
  };

  const handleEdit = async (id, data) => {
    try {
      const { scores } = await scoresApi.update(id, data);
      setScores(scores);
      toast('Score updated');
    } catch (err) { toast(err.message, 'error'); }
  };

  const handleDelete = async (id) => {
    try {
      const { scores } = await scoresApi.delete(id);
      setScores(scores);
      toast('Score deleted');
    } catch (err) { toast(err.message, 'error'); }
  };

  if (!isSubscribed) return (
    <Card>
      <div className="flex items-center gap-3 mb-4">
        <Target className="w-5 h-5 text-primary" />
        <h2 className="font-bold text-lg">My Scores</h2>
      </div>
      <EmptyState icon={AlertCircle} title="Subscription required" description="Subscribe to start entering scores and joining draws" action={<Link to="/subscribe" className="btn-primary">Subscribe Now</Link>} />
    </Card>
  );

  return (
    <Card>
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <Target className="w-5 h-5 text-primary" />
          <h2 className="font-bold text-lg">My Scores</h2>
        </div>
        <Badge variant="gray">{scores.length}/5 scores</Badge>
      </div>
      <p className="text-sm text-muted-foreground mb-4">Enter your Stableford scores (1–45). Only your latest 5 are kept — each is a draw entry.</p>
      <ScoreForm onAdd={handleAdd} loading={addLoading} />
      <div className="flex flex-col gap-2 mt-4">
        {loading ? Array(3).fill(0).map((_, i) => <Skeleton key={i} className="h-16" />) :
          scores.length === 0 ? <p className="text-sm text-muted-foreground text-center py-4">No scores yet. Add your first score above.</p> :
          scores.map(s => <ScoreRow key={s._id} score={s} onDelete={handleDelete} onEdit={handleEdit} />)
        }
      </div>
    </Card>
  );
};

// ── Charity Section ───────────────────────────────────────────────────────────
const CharitySection = ({ user }) => {
  const [charities, setCharities] = useState([]);
  const [selected, setSelected] = useState(user?.charity?.charityId?._id || '');
  const [percent, setPercent] = useState(user?.charity?.contributionPercent || 10);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    charitiesApi.getAll({ limit: 50 }).then(({ charities }) => setCharities(charities)).catch(() => {});
  }, []);

  const handleSave = async () => {
    if (!selected) return;
    setLoading(true);
    try {
      await charitiesApi.select({ charityId: selected, contributionPercent: percent });
      toast('Charity preference saved');
    } catch (err) { toast(err.message, 'error'); }
    finally { setLoading(false); }
  };

  const currentCharity = charities.find(c => c._id === selected);

  return (
    <Card>
      <div className="flex items-center gap-3 mb-4">
        <Heart className="w-5 h-5 text-primary" />
        <h2 className="font-bold text-lg">My Charity</h2>
      </div>
      {currentCharity && (
        <div className="flex items-center gap-3 p-3 rounded-xl bg-primary/5 border border-primary/20 mb-4">
          {currentCharity.images?.[0] && <img src={currentCharity.images[0]} alt="" className="w-10 h-10 rounded-lg object-cover" />}
          <div className="flex-1 min-w-0">
            <p className="font-medium text-sm truncate">{currentCharity.name}</p>
            <p className="text-xs text-muted-foreground">{currentCharity.category}</p>
          </div>
          <Badge variant="green">{percent}%</Badge>
        </div>
      )}
      <div className="flex flex-col gap-3">
        <div>
          <label className="text-sm font-medium mb-1.5 block">Select Charity</label>
          <select className="input-field" value={selected} onChange={e => setSelected(e.target.value)}>
            <option value="">Choose a charity...</option>
            {charities.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
          </select>
        </div>
        <div>
          <label className="text-sm font-medium mb-1.5 block">Contribution: {percent}%</label>
          <input type="range" min="10" max="100" step="5" value={percent} onChange={e => setPercent(Number(e.target.value))} className="w-full accent-primary" />
          <div className="flex justify-between text-xs text-muted-foreground mt-1"><span>10% (min)</span><span>100%</span></div>
        </div>
        <Button onClick={handleSave} loading={loading} disabled={!selected} className="w-full">Save Charity Preference</Button>
      </div>
    </Card>
  );
};

// ── Draw Participation ────────────────────────────────────────────────────────
const DrawParticipationSection = ({ isSubscribed }) => {
  const [participation, setParticipation] = useState([]);
  const [currentDraw, setCurrentDraw] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isSubscribed) { setLoading(false); return; }
    Promise.all([
      drawsApi.getMyParticipation(),
      drawsApi.getCurrent().catch(() => ({ draw: null }))
    ])
      .then(([{ participation }, { draw }]) => {
        setParticipation(participation);
        setCurrentDraw(draw);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [isSubscribed]);

  const now = new Date();
  const upcomingMonth = MONTHS[now.getMonth()];
  const upcomingYear = now.getFullYear();

  return (
    <Card>
      <div className="flex items-center gap-3 mb-4">
        <TrendingUp className="w-5 h-5 text-primary" />
        <h2 className="font-bold text-lg">Draw Participation</h2>
      </div>

      {/* Upcoming draw banner */}
      <div className="p-4 rounded-xl bg-primary/5 border border-primary/20 mb-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Zap className="w-4 h-4 text-primary" />
            <p className="text-sm font-semibold">Upcoming Draw — {upcomingMonth} {upcomingYear}</p>
          </div>
          <Badge variant={currentDraw?.status === 'published' ? 'green' : currentDraw?.status === 'simulated' ? 'gold' : 'gray'}>
            {currentDraw?.status || 'pending'}
          </Badge>
        </div>
        <p className="text-xs text-muted-foreground mt-1">
          {currentDraw
            ? `Prize pool: £${((currentDraw.prizePool?.total || 0) / 100).toFixed(2)} · ${currentDraw.activeSubscriberCount} subscribers`
            : 'Draw not yet configured for this month — check back soon'}
        </p>
      </div>

      {loading ? <Skeleton className="h-32" /> :
        participation.length === 0
          ? <p className="text-sm text-muted-foreground text-center py-4">No past draws yet. Keep your scores updated!</p>
          : <div className="flex flex-col gap-3">
              {participation.map(p => (
                <div key={`${p.month}-${p.year}`} className="flex items-center gap-3 p-3 rounded-xl bg-secondary/50">
                  <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center text-xs font-bold text-primary shrink-0">
                    {MONTHS[p.month - 1]}
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium">{MONTHS[p.month - 1]} {p.year}</p>
                    {p.drawNumbers?.length > 0 && (
                      <div className="flex gap-1 mt-1">
                        {p.drawNumbers.map(n => (
                          <span key={n} className="w-6 h-6 rounded-full bg-primary/20 text-primary text-xs flex items-center justify-center font-bold">{n}</span>
                        ))}
                      </div>
                    )}
                  </div>
                  {p.winner ? (
                    <Badge variant={p.winner.tier === '5-match' ? 'gold' : 'green'}>
                      {p.winner.tier === '5-match' ? '🏆' : '🎯'} {p.winner.tier}
                    </Badge>
                  ) : (
                    <Badge variant="gray">No match</Badge>
                  )}
                </div>
              ))}
            </div>
      }
    </Card>
  );
};

// ── Winnings Section ──────────────────────────────────────────────────────────
const WinningsSection = ({ isSubscribed }) => {
  const [winnings, setWinnings] = useState([]);
  const [totalWon, setTotalWon] = useState(0);
  const [loading, setLoading] = useState(true);
  const [proofModal, setProofModal] = useState(null);
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef();
  const { toast } = useToast();

  useEffect(() => {
    if (!isSubscribed) { setLoading(false); return; }
    winnersApi.getMy()
      .then(({ winnings, totalWon }) => { setWinnings(winnings); setTotalWon(totalWon); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [isSubscribed]);

  const handleProofUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file || !proofModal) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('proof', file);
      await winnersApi.submitProof(proofModal.drawId, fd);
      toast('Proof submitted successfully!');
      setProofModal(null);
      const { winnings, totalWon } = await winnersApi.getMy();
      setWinnings(winnings);
      setTotalWon(totalWon);
    } catch (err) { toast(err.message, 'error'); }
    finally { setUploading(false); }
  };

  return (
    <>
      <Card>
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <Award className="w-5 h-5 text-yellow-400" />
            <h2 className="font-bold text-lg">My Winnings</h2>
          </div>
          {totalWon > 0 && <Badge variant="gold">Total: £{(totalWon / 100).toFixed(2)}</Badge>}
        </div>
        {loading ? <Skeleton className="h-32" /> :
          winnings.length === 0 ? <p className="text-sm text-muted-foreground text-center py-4">No winnings yet. Keep playing!</p> :
          <div className="flex flex-col gap-3">
            {winnings.map(w => (
              <div key={w.drawId} className="p-4 rounded-xl bg-yellow-400/5 border border-yellow-400/20">
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div>
                    <p className="font-semibold">{MONTHS[w.month - 1]} {w.year} Draw</p>
                    <p className="text-sm text-yellow-400 font-bold">£{(w.prizeAmount / 100).toFixed(2)} — {w.tier}</p>
                  </div>
                  <Badge variant={w.paymentStatus === 'paid' ? 'green' : w.paymentStatus === 'rejected' ? 'red' : 'gold'}>
                    {w.paymentStatus}
                  </Badge>
                </div>
                {w.paymentStatus === 'pending' && !w.proofUrl && (
                  <Button size="sm" variant="secondary" onClick={() => setProofModal(w)} className="mt-2">
                    <Upload className="w-3.5 h-3.5" /> Submit Proof
                  </Button>
                )}
                {w.proofUrl && <p className="text-xs text-muted-foreground mt-1">✓ Proof submitted — awaiting review</p>}
              </div>
            ))}
          </div>
        }
      </Card>

      <Modal open={!!proofModal} onClose={() => setProofModal(null)} title="Submit Winning Proof">
        <p className="text-muted-foreground text-sm mb-4">Upload a screenshot of your scores from your golf platform to verify your win.</p>
        <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleProofUpload} />
        <Button onClick={() => fileRef.current?.click()} loading={uploading} className="w-full">
          <Upload className="w-4 h-4" /> Choose Screenshot
        </Button>
      </Modal>
    </>
  );
};

// ── Main Dashboard ────────────────────────────────────────────────────────────
export default function DashboardPage() {
  const { user, isSubscribed, loadUser } = useAuth();
  const [searchParams] = useSearchParams();
  const { toasts, toast, removeToast } = useToast();
  const [cancelConfirm, setCancelConfirm] = useState(false);
  const [cancelLoading, setCancelLoading] = useState(false);

  useEffect(() => {
    if (searchParams.get('subscription') === 'success') toast('Subscription activated! Welcome to Digital Heroes 🎉');
  }, [searchParams]);

  const handleCancel = async () => {
    setCancelLoading(true);
    try {
      await subscriptionsApi.cancel();
      await loadUser();
      toast('Subscription will cancel at period end');
      setCancelConfirm(false);
    } catch (err) { toast(err.message, 'error'); }
    finally { setCancelLoading(false); }
  };

  return (
    <>
      <ToastContainer toasts={toasts} removeToast={removeToast} />
      <div className="min-h-screen py-24">
        <div className="page-container">
          <div className="mb-8 animate-slide-up">
            <h1 className="text-3xl font-black">Welcome back, <span className="gradient-text">{user?.name?.split(' ')[0]}</span> 👋</h1>
            <p className="text-muted-foreground mt-1">Manage your scores, charity, and track your draw participation.</p>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            <StatCard label="Subscription" value={isSubscribed ? 'Active' : 'Inactive'} icon={CreditCard} color={isSubscribed ? 'primary' : 'red'} />
            <StatCard label="Scores Entered" value={user?.scores?.length || 0} icon={Target} />
            <StatCard label="Charity %" value={`${user?.charity?.contributionPercent || 0}%`} icon={Heart} color="gold" />
            <StatCard label="Plan" value={user?.subscription?.plan || '—'} icon={Trophy} />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 flex flex-col gap-6">
              <SubscriptionCard user={user} onCancel={() => setCancelConfirm(true)} loading={cancelLoading} />
              <ScoresSection isSubscribed={isSubscribed} />
              <DrawParticipationSection isSubscribed={isSubscribed} />
            </div>
            <div className="flex flex-col gap-6">
              <CharitySection user={user} />
              <WinningsSection isSubscribed={isSubscribed} />
            </div>
          </div>
        </div>
      </div>

      <ConfirmDialog
        open={cancelConfirm}
        onClose={() => setCancelConfirm(false)}
        onConfirm={handleCancel}
        loading={cancelLoading}
        title="Cancel Subscription"
        description="Your subscription will remain active until the end of the current billing period. Are you sure?"
        confirmLabel="Yes, Cancel"
      />
    </>
  );
}
