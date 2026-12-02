import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { drawsApi } from '@/api';
import { Card, Badge, Skeleton, EmptyState } from '@/components/ui';
import { Trophy, Target, Zap, Heart, Star, Check, ArrowRight, Calendar } from 'lucide-react';

export const HowItWorksPage = () => {
  const steps = [
    {
      icon: Star, step: '01', title: 'Subscribe to Digital Heroes',
      desc: 'Explore a monthly or yearly demo plan. Subscription activation is simulated; no payment is processed.',
      details: ['Monthly or yearly plan options', 'No payment processor integrated', 'Activation is simulated', 'No charity funds are transferred']
    },
    {
      icon: Target, step: '02', title: 'Enter Your Golf Scores',
      desc: 'Log your Stableford scores (1–45) with dates. We keep your latest 5 scores — each one is a draw entry.',
      details: ['Stableford format (1–45)', 'Up to 5 scores stored', 'Newest replaces oldest', 'Scores shown newest first']
    },
    {
      icon: Zap, step: '03', title: 'Monthly Draw',
      desc: 'The prototype simulates five-number draws with three matching tiers; no cash prizes are paid.',
      details: ['Five numbers per simulated draw', '3-match: 25% of example pool', '4-match: 35% of example pool', '5-match: 40% (example jackpot)']
    },
    {
      icon: Trophy, step: '04', title: 'Win & Verify',
      desc: 'The prototype supports email notifications and proof review, but it does not pay real prizes.',
      details: ['Email notification when configured', 'Upload proof screenshot', 'Admin verification flow', 'No prize payout integration']
    },
    {
      icon: Heart, step: '05', title: 'Charity Impact',
      desc: 'Choose a charity and contribution percentage preference. The prototype does not collect or transfer donations.',
      details: ['Set a 10–100% preference', 'Change your preference', 'Choose from listed charities', 'No donations are processed']
    },
  ];

  return (
    <div className="min-h-screen py-24">
      <div className="page-container">
        <div className="text-center mb-16 animate-slide-up">
          <p className="text-primary font-semibold text-sm uppercase tracking-widest mb-3">Transparent & Simple</p>
          <h1 className="section-title mb-4">How Digital Heroes Works</h1>
          <p className="section-subtitle max-w-xl mx-auto">Everything you need to know about playing, winning, and giving back.</p>
        </div>

        <div className="flex flex-col gap-6 max-w-3xl mx-auto mb-16">
          {steps.map(({ icon: Icon, step, title, desc, details }, i) => (
            <div key={step} className="card-hover flex gap-6">
              <div className="flex flex-col items-center gap-2 shrink-0">
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                  <Icon className="w-6 h-6 text-primary" />
                </div>
                {i < steps.length - 1 && <div className="w-px flex-1 bg-border min-h-8" />}
              </div>
              <div className="flex-1 pb-6">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-xs font-bold text-primary/60 uppercase tracking-widest">{step}</span>
                </div>
                <h3 className="text-xl font-bold mb-2">{title}</h3>
                <p className="text-muted-foreground leading-relaxed mb-4">{desc}</p>
                <div className="grid grid-cols-2 gap-2">
                  {details.map(d => (
                    <div key={d} className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Check className="w-3.5 h-3.5 text-primary shrink-0" /> {d}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Prize pool breakdown */}
        <div className="max-w-3xl mx-auto">
          <h2 className="text-2xl font-bold text-center mb-8">Example Prize Pool Breakdown</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
            {[
              { tier: '5-Number Match', share: '40%', note: 'Example jackpot rollover rule', color: 'border-yellow-400/30 bg-yellow-400/5', text: 'text-yellow-400' },
              { tier: '4-Number Match', share: '35%', note: 'Example allocation among winners', color: 'border-primary/30 bg-primary/5', text: 'text-primary' },
              { tier: '3-Number Match', share: '25%', note: 'Example allocation among winners', color: 'border-blue-400/30 bg-blue-400/5', text: 'text-blue-400' },
            ].map(({ tier, share, note, color, text }) => (
              <div key={tier} className={`rounded-2xl border p-5 text-center ${color}`}>
                <p className={`text-3xl font-black mb-1 ${text}`}>{share}</p>
                <p className="font-semibold text-sm mb-1">{tier}</p>
                <p className="text-xs text-muted-foreground">{note}</p>
              </div>
            ))}
          </div>
          <div className="text-center">
            <Link to="/subscribe" className="btn-primary text-base px-8 py-4">
              Join Now <ArrowRight className="w-5 h-5" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export const DrawResultsPage = () => {
  const [draws, setDraws] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    drawsApi.getPublished()
      .then(({ draws }) => setDraws(draws))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  return (
    <div className="min-h-screen py-24">
      <div className="page-container">
        <div className="text-center mb-12 animate-slide-up">
          <p className="text-primary font-semibold text-sm uppercase tracking-widest mb-3">Monthly Draws</p>
          <h1 className="section-title mb-4">Draw Results</h1>
          <p className="section-subtitle max-w-xl mx-auto">All published draw results. Check if your scores matched the winning numbers.</p>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {Array(4).fill(0).map((_, i) => <Skeleton key={i} className="h-48" />)}
          </div>
        ) : draws.length === 0 ? (
          <EmptyState icon={Trophy} title="No draws published yet" description="Check back after the first monthly draw" />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {draws.map(draw => {
              const fiveWinners = draw.winners?.filter(w => w.tier === '5-match').length || 0;
              const fourWinners = draw.winners?.filter(w => w.tier === '4-match').length || 0;
              const threeWinners = draw.winners?.filter(w => w.tier === '3-match').length || 0;

              return (
                <Card key={draw._id} className="glass-strong">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-primary" />
                      <span className="font-bold">{months[draw.month - 1]} {draw.year}</span>
                    </div>
                    <Badge variant="green">Published</Badge>
                  </div>

                  <div className="flex flex-wrap gap-2 mb-4">
                    {draw.drawNumbers?.map(n => (
                      <div key={n} className="w-10 h-10 rounded-full bg-primary/20 border border-primary/30 flex items-center justify-center text-primary font-bold text-sm">
                        {n}
                      </div>
                    ))}
                  </div>

                  <div className="grid grid-cols-3 gap-2 text-center text-sm">
                    <div className="p-2 rounded-lg bg-yellow-400/10 border border-yellow-400/20">
                      <p className="font-bold text-yellow-400">{fiveWinners}</p>
                      <p className="text-xs text-muted-foreground">5-match</p>
                    </div>
                    <div className="p-2 rounded-lg bg-primary/10 border border-primary/20">
                      <p className="font-bold text-primary">{fourWinners}</p>
                      <p className="text-xs text-muted-foreground">4-match</p>
                    </div>
                    <div className="p-2 rounded-lg bg-blue-400/10 border border-blue-400/20">
                      <p className="font-bold text-blue-400">{threeWinners}</p>
                      <p className="text-xs text-muted-foreground">3-match</p>
                    </div>
                  </div>

                  {draw.jackpotRolledOver && (
                    <div className="mt-3 px-3 py-2 rounded-lg bg-yellow-400/10 border border-yellow-400/20 text-xs text-yellow-400 text-center">
                      🎰 Jackpot rolled over — no 5-match winner
                    </div>
                  )}

                  <div className="mt-3 flex justify-between text-xs text-muted-foreground">
                    <span>Prize pool: £{((draw.prizePool?.total || 0) / 100).toFixed(2)}</span>
                    <span>{draw.activeSubscriberCount} subscribers</span>
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
