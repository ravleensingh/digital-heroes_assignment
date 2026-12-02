import { Link } from 'react-router-dom';
import { Trophy, Heart, Twitter, Instagram, Youtube } from 'lucide-react';

export const Footer = () => (
  <footer className="border-t border-border bg-card/30 mt-auto">
    <div className="page-container py-12">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
        <div className="md:col-span-2">
          <Link to="/" className="flex items-center gap-2.5 mb-4">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
              <Trophy className="w-4 h-4 text-primary-foreground" />
            </div>
            <span className="font-bold text-lg">Digital <span className="gradient-text">Heroes</span></span>
          </Link>
          <p className="text-muted-foreground text-sm leading-relaxed max-w-xs">
            Golf score tracking, simulated draws, and charity selection in a demo. No payments or donations are processed.
          </p>
          <div className="flex items-center gap-3 mt-4">
            <a href="https://youtube.com/@DigitalMarketingHeroes" target="_blank" rel="noopener noreferrer" className="w-8 h-8 rounded-lg bg-secondary flex items-center justify-center text-muted-foreground hover:text-primary hover:bg-primary/10 transition-colors">
              <Youtube className="w-4 h-4" />
            </a>
            <a href="https://digitalheroes.co.in" target="_blank" rel="noopener noreferrer" className="w-8 h-8 rounded-lg bg-secondary flex items-center justify-center text-muted-foreground hover:text-primary hover:bg-primary/10 transition-colors">
              <Twitter className="w-4 h-4" />
            </a>
          </div>
        </div>
        <div>
          <p className="font-semibold text-sm mb-3">Platform</p>
          <div className="flex flex-col gap-2">
            {[['/', 'Home'], ['/charities', 'Charities'], ['/how-it-works', 'How It Works'], ['/draws', 'Draw Results'], ['/subscribe', 'Subscribe']].map(([to, label]) => (
              <Link key={to} to={to} className="text-sm text-muted-foreground hover:text-foreground transition-colors">{label}</Link>
            ))}
          </div>
        </div>
        <div>
          <p className="font-semibold text-sm mb-3">Account</p>
          <div className="flex flex-col gap-2">
            {[['/login', 'Sign In'], ['/signup', 'Create Account'], ['/dashboard', 'Dashboard']].map(([to, label]) => (
              <Link key={to} to={to} className="text-sm text-muted-foreground hover:text-foreground transition-colors">{label}</Link>
            ))}
          </div>
        </div>
      </div>
      <div className="divider mt-8 pt-6 flex flex-col sm:flex-row items-center justify-between gap-2">
        <p className="text-xs text-muted-foreground">© 2026 Digital Heroes · digitalheroes.co.in</p>
        <p className="text-xs text-muted-foreground flex items-center gap-1">Made as a prototype <Heart className="w-3 h-3 text-destructive" /></p>
      </div>
    </div>
  </footer>
);
