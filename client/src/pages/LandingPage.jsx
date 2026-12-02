import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { charitiesApi, drawsApi, subscriptionsApi } from '@/api';
import { Card, Badge, Skeleton } from '@/components/ui';
import { Trophy, Heart, Zap, ArrowRight, Star, Target, ChevronRight, Play } from 'lucide-react';

const HeroSection = () => (
  <section className="relative min-h-screen flex items-center overflow-hidden">
    {/* Background effects */}
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/8 rounded-full blur-3xl animate-pulse-slow" />
      <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-primary/5 rounded-full blur-3xl animate-pulse-slow" style={{ animationDelay: '1s' }} />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-primary/3 rounded-full blur-3xl" />
    </div>

    <div className="page-container relative z-10 py-32">
      <div className="max-w-4xl mx-auto text-center">
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 text-primary text-sm font-medium mb-8 animate-fade-in">
          <Heart className="w-4 h-4" />
          Golf that gives back
        </div>

        <h1 className="text-5xl md:text-7xl font-black tracking-tight mb-6 animate-slide-up leading-[1.05]">
          Play Golf.<br />
          <span className="gradient-text">Win Prizes.</span><br />
          Change Lives.
        </h1>

        <p className="text-xl text-muted-foreground max-w-2xl mx-auto mb-10 animate-slide-up leading-relaxed" style={{ animationDelay: '0.1s' }}>
          Explore a golf-and-charity prototype: track Stableford scores, set a charity preference, and try simulated monthly draws. No payments or donations are processed.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 animate-slide-up" style={{ animationDelay: '0.2s' }}>
          <Link to="/subscribe" className="btn-primary text-base px-8 py-4 animate-glow">
            Start Your Journey <ArrowRight className="w-5 h-5" />
          </Link>
          <Link to="/how-it-works" className="btn-secondary text-base px-8 py-4">
            <Play className="w-4 h-4" /> How It Works
          </Link>
        </div>

        {/* Trust indicators */}
        <div className="flex flex-wrap items-center justify-center gap-6 mt-14 animate-fade-in" style={{ animationDelay: '0.4s' }}>
          {[
            { icon: Target, label: 'Recent Scores', value: '5' },
            { icon: Trophy, label: 'Draw Match Tiers', value: '3' },
            { icon: Heart, label: 'Charity Preference', value: '10–100%' },
          ].map(({ icon: Icon, label, value }) => (
            <div key={label} className="flex items-center gap-2 text-sm">
              <Icon className="w-4 h-4 text-primary" />
              <span className="font-bold">{value}</span>
              <span className="text-muted-foreground">{label}</span>
            </div>
          ))}
        </div>
      </div>
    </div>

    {/* Scroll indicator */}
    <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 animate-bounce-slow">
      <div className="w-px h-8 bg-gradient-to-b from-primary/50 to-transparent" />
    </div>
  </section>
);

const HowItWorksSection = () => {
  const steps = [
    { icon: Star, step: '01', title: 'Choose a Plan', desc: 'Explore monthly or yearly demo plans. Activation is simulated; no money is collected.' },
    { icon: Target, step: '02', title: 'Enter Your Scores', desc: 'Log your last 5 Stableford scores. Your scores are your draw entries — the more you play, the better.' },
    { icon: Zap, step: '03', title: 'Simulated Draw', desc: 'Explore the three match tiers in the prototype. No real prizes are paid.' },
    { icon: Heart, step: '04', title: 'Charity Preference', desc: 'Choose a charity and contribution percentage. The prototype records preferences but does not transfer donations.' },
  ];

  return (
    <section className="section bg-card/20">
      <div className="page-container">
        <div className="text-center mb-14">
          <p className="text-primary font-semibold text-sm uppercase tracking-widest mb-3">Simple & Transparent</p>
          <h2 className="section-title mb-4">How Digital Heroes Works</h2>
          <p className="section-subtitle max-w-xl mx-auto">A prototype for score tracking, simulated draws, and recording charity preferences.</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {steps.map(({ icon: Icon, step, title, desc }, i) => (
            <div key={step} className="card-hover group relative" style={{ animationDelay: `${i * 0.1}s` }}>
              <div className="absolute top-4 right-4 text-5xl font-black text-primary/5 group-hover:text-primary/10 transition-colors">{step}</div>
              <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-4 group-hover:bg-primary/20 transition-colors">
                <Icon className="w-6 h-6 text-primary" />
              </div>
              <h3 className="font-bold text-lg mb-2">{title}</h3>
              <p className="text-muted-foreground text-sm leading-relaxed">{desc}</p>
              {i < steps.length - 1 && (
                <ChevronRight className="hidden lg:block absolute -right-3 top-1/2 -translate-y-1/2 w-6 h-6 text-primary/30 z-10" />
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

const PrizePoolSection = () => {
  const tiers = [
    { match: '5 Numbers', share: '40%', jackpot: true, color: 'from-yellow-400/20 to-amber-400/10 border-yellow-400/30', textColor: 'text-yellow-400' },
    { match: '4 Numbers', share: '35%', jackpot: false, color: 'from-primary/20 to-primary/10 border-primary/30', textColor: 'text-primary' },
    { match: '3 Numbers', share: '25%', jackpot: false, color: 'from-blue-400/20 to-blue-400/10 border-blue-400/30', textColor: 'text-blue-400' },
  ];

  return (
    <section className="section">
      <div className="page-container">
        <div className="text-center mb-14">
          <p className="text-primary font-semibold text-sm uppercase tracking-widest mb-3">Monthly Draw</p>
          <h2 className="section-title mb-4">Prize Pool Distribution</h2>
          <p className="section-subtitle max-w-xl mx-auto">Example allocation settings for the simulated prize pool; these are not based on live revenue.</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-3xl mx-auto">
          {tiers.map(({ match, share, jackpot, color, textColor }) => (
            <div key={match} className={`rounded-2xl bg-gradient-to-br ${color} border p-6 text-center`}>
              {jackpot && <Badge variant="gold" className="mb-3">Jackpot Rollover</Badge>}
              <p className={`text-4xl font-black mb-2 ${textColor}`}>{share}</p>
              <p className="font-semibold">{match}</p>
              <p className="text-xs text-muted-foreground mt-1">of prize pool</p>
            </div>
          ))}
        </div>
        <p className="text-center text-sm text-muted-foreground mt-6">
          Prototype rules roll an unmatched jackpot into the next simulated draw. Example prizes are not paid.
        </p>
      </div>
    </section>
  );
};

const FeaturedCharitySection = ({ charity, loading }) => {
  if (loading) return (
    <section className="section bg-card/20">
      <div className="page-container"><Skeleton className="h-64 w-full rounded-2xl" /></div>
    </section>
  );
  if (!charity) return null;

  return (
    <section className="section bg-card/20">
      <div className="page-container">
        <div className="text-center mb-10">
          <p className="text-primary font-semibold text-sm uppercase tracking-widest mb-3">Spotlight</p>
          <h2 className="section-title mb-4">Featured Charity</h2>
        </div>
        <div className="max-w-4xl mx-auto rounded-2xl overflow-hidden border border-primary/20 bg-gradient-to-br from-primary/5 to-transparent">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-0">
            {charity.images?.[0] && (
              <div className="h-64 md:h-auto overflow-hidden">
                <img src={charity.images[0]} alt={charity.name} className="w-full h-full object-cover" />
              </div>
            )}
            <div className="p-8 flex flex-col justify-center">
              <Badge variant="green" className="w-fit mb-4">{charity.category}</Badge>
              <h3 className="text-2xl font-bold mb-3">{charity.name}</h3>
              <p className="text-muted-foreground leading-relaxed mb-6">{charity.description}</p>
              <Link to="/charities" className="btn-primary w-fit">
                Explore All Charities <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

const CTASection = () => (
  <section className="section">
    <div className="page-container">
      <div className="relative rounded-3xl overflow-hidden bg-gradient-to-br from-primary/20 via-primary/10 to-transparent border border-primary/20 p-12 md:p-16 text-center">
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-0 right-0 w-64 h-64 bg-primary/10 rounded-full blur-3xl" />
          <div className="absolute bottom-0 left-0 w-48 h-48 bg-primary/8 rounded-full blur-3xl" />
        </div>
        <div className="relative z-10">
          <div className="w-16 h-16 rounded-2xl bg-primary/20 flex items-center justify-center mx-auto mb-6">
            <Trophy className="w-8 h-8 text-primary" />
          </div>
          <h2 className="text-4xl md:text-5xl font-black mb-4">Ready to be a Hero?</h2>
          <p className="text-xl text-muted-foreground max-w-xl mx-auto mb-8">
            Explore the prototype. Account, subscription, and prize workflows are demonstrations only; no payments or charity transfers occur.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link to="/subscribe" className="btn-primary text-base px-8 py-4">
              Subscribe Now <ArrowRight className="w-5 h-5" />
            </Link>
            <Link to="/charities" className="btn-secondary text-base px-8 py-4">
              Browse Charities
            </Link>
          </div>
        </div>
      </div>
    </div>
  </section>
);

export default function LandingPage() {
  const [featuredCharity, setFeaturedCharity] = useState(null);
  const [loadingCharity, setLoadingCharity] = useState(true);

  useEffect(() => {
    charitiesApi.getFeatured()
      .then(({ charity }) => setFeaturedCharity(charity))
      .catch(() => {})
      .finally(() => setLoadingCharity(false));
  }, []);

  return (
    <div>
      <HeroSection />
      <HowItWorksSection />
      <PrizePoolSection />
      <FeaturedCharitySection charity={featuredCharity} loading={loadingCharity} />
      <CTASection />
    </div>
  );
}
