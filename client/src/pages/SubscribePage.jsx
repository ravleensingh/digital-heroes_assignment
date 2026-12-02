import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { subscriptionsApi } from '@/api';
import { Button, Card, Badge, Spinner } from '@/components/ui';
import { Check, Trophy, Zap, Star, Shield } from 'lucide-react';

const FEATURES = [
  'Monthly prize draw entry',
  'Score tracking (5-score rolling)',
  'Choose a charity contribution preference',
  'Draw results & history',
  'Winner verification system',
  'Email notifications',
];

export default function SubscribePage() {
  const { user, isSubscribed, loadUser } = useAuth();
  const navigate = useNavigate();

  const [plans, setPlans] = useState([]);
  const [selectedPlan, setSelectedPlan] = useState('monthly');
  const [loading, setLoading] = useState(true);
  const [activating, setActivating] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    subscriptionsApi.getPlans()
      .then(({ plans }) => setPlans(plans))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const handleSubscribe = async () => {
    if (!user) return navigate('/signup');
    setError('');
    setActivating(true);
    try {
      await subscriptionsApi.activate(selectedPlan);
      await loadUser();
      navigate('/dashboard?subscription=success', { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setActivating(false);
    }
  };

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center">
      <Spinner size="lg" />
    </div>
  );

  if (isSubscribed) return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <Card className="max-w-md w-full text-center glass-strong">
        <div className="w-16 h-16 rounded-2xl bg-primary/20 flex items-center justify-center mx-auto mb-4">
          <Trophy className="w-8 h-8 text-primary" />
        </div>
        <h2 className="text-2xl font-bold mb-2">You're already subscribed!</h2>
        <p className="text-muted-foreground mb-6">Head to your dashboard to manage your subscription and enter scores.</p>
        <Button onClick={() => navigate('/dashboard')} className="w-full">Go to Dashboard</Button>
      </Card>
    </div>
  );

  const monthly = plans.find(p => p.id === 'monthly');
  const yearly  = plans.find(p => p.id === 'yearly');
  const selected = plans.find(p => p.id === selectedPlan);

  return (
    <div className="min-h-screen py-24 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-12 animate-slide-up">
          <p className="text-primary font-semibold text-sm uppercase tracking-widest mb-3">Join Digital Heroes</p>
          <h1 className="text-4xl md:text-5xl font-black mb-4">Choose Your Plan</h1>
          <p className="text-muted-foreground text-lg max-w-xl mx-auto">
            This demo simulates subscription activation. It does not process payments or transfer funds to charities.
          </p>
        </div>

        {error && (
          <div className="max-w-md mx-auto mb-6 px-4 py-3 rounded-xl bg-destructive/10 border border-destructive/20 text-destructive text-sm text-center">
            {error}
          </div>
        )}

        {/* Plan selector */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-10">
          {[monthly, yearly].filter(Boolean).map((plan) => {
            const isSelected = selectedPlan === plan.id;
            const isYearly   = plan.id === 'yearly';
            return (
              <button
                key={plan.id}
                onClick={() => setSelectedPlan(plan.id)}
                className={`relative rounded-2xl border-2 p-6 text-left transition-all duration-200 hover:scale-[1.01] ${
                  isSelected
                    ? 'border-primary bg-primary/5 shadow-lg shadow-primary/10'
                    : 'border-border bg-card hover:border-primary/30'
                }`}
              >
                {isYearly && plan.savings && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                    <Badge variant="gold" className="px-3 py-1"><Star className="w-3 h-3" /> {plan.savings}</Badge>
                  </div>
                )}
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <p className="font-bold text-lg">{plan.label}</p>
                    <p className="text-muted-foreground text-sm">per {plan.interval}</p>
                  </div>
                  <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-colors ${isSelected ? 'border-primary bg-primary' : 'border-border'}`}>
                    {isSelected && <div className="w-2 h-2 rounded-full bg-white" />}
                  </div>
                </div>
                <p className="text-4xl font-black mb-1">£{(plan.amount / 100).toFixed(2)}</p>
                {isYearly && (
                  <p className="text-xs text-muted-foreground">£{((plan.amount / 100) / 12).toFixed(2)}/month equivalent</p>
                )}
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
          {/* Features */}
          <Card className="glass-strong">
            <h3 className="font-bold mb-4 flex items-center gap-2"><Zap className="w-4 h-4 text-primary" /> What's included</h3>
            <div className="flex flex-col gap-3">
              {FEATURES.map(f => (
                <div key={f} className="flex items-center gap-3 text-sm">
                  <div className="w-5 h-5 rounded-full bg-primary/20 flex items-center justify-center shrink-0">
                    <Check className="w-3 h-3 text-primary" />
                  </div>
                  {f}
                </div>
              ))}
            </div>
          </Card>

          {/* Breakdown + CTA */}
          <div className="flex flex-col gap-4">
            <Card className="glass-strong">
              <h3 className="font-bold mb-3">Example plan allocation (demo only)</h3>
              <div className="flex flex-col gap-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Simulated prize pool (30%)</span>
                  <span className="font-medium text-primary">£{(((selected?.amount || 0) * 0.30) / 100).toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Charity preference (min 10%)</span>
                  <span className="font-medium text-green-400">£{(((selected?.amount || 0) * 0.10) / 100).toFixed(2)}+</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Platform</span>
                  <span className="font-medium">£{(((selected?.amount || 0) * 0.60) / 100).toFixed(2)}</span>
                </div>
              </div>
            </Card>

            <Button onClick={handleSubscribe} loading={activating} className="w-full text-base py-4">
              {user ? 'Activate Demo Plan' : 'Create Account & Try Demo'}
            </Button>

            <div className="flex items-center justify-center gap-2 text-xs text-muted-foreground">
              <Shield className="w-3.5 h-3.5" />
              Demo activation only · No payment is processed
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
