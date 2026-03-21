import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { adminApi } from '@/api';
import { Card, StatCard, Badge, Skeleton } from '@/components/ui';
import { Users, Trophy, Heart, TrendingUp, AlertCircle, DollarSign, BarChart2, Shield } from 'lucide-react';

const AdminNav = () => (
  <div className="flex flex-wrap gap-2 mb-8">
    {[
      ['/admin', 'Overview', Shield],
      ['/admin/users', 'Users', Users],
      ['/admin/draws', 'Draws', Trophy],
      ['/admin/charities', 'Charities', Heart],
      ['/admin/winners', 'Winners', BarChart2],
    ].map(([to, label, Icon]) => (
      <Link key={to} to={to} className="flex items-center gap-2 px-4 py-2 rounded-xl bg-secondary border border-border text-sm font-medium hover:border-primary/30 hover:text-primary transition-colors">
        <Icon className="w-4 h-4" /> {label}
      </Link>
    ))}
  </div>
);

export { AdminNav };

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [recentUsers, setRecentUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminApi.getAnalytics()
      .then(({ stats, recentUsers }) => { setStats(stats); setRecentUsers(recentUsers); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="min-h-screen py-24">
      <div className="page-container">
        <div className="mb-8 animate-slide-up">
          <p className="text-primary font-semibold text-sm uppercase tracking-widest mb-1">Admin Panel</p>
          <h1 className="text-3xl font-black">Dashboard Overview</h1>
        </div>

        <AdminNav />

        {loading ? (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            {Array(8).fill(0).map((_, i) => <Skeleton key={i} className="h-24" />)}
          </div>
        ) : stats && (
          <>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
              <StatCard label="Total Users" value={stats.totalUsers} icon={Users} />
              <StatCard label="Active Subscribers" value={stats.activeSubscribers} icon={TrendingUp} color="primary" />
              <StatCard label="Monthly Subs" value={stats.monthlySubscribers} icon={BarChart2} />
              <StatCard label="Yearly Subs" value={stats.yearlySubscribers} icon={BarChart2} color="gold" />
              <StatCard label="Total Revenue" value={`£${(stats.totalRevenue / 100).toFixed(0)}`} icon={DollarSign} color="gold" />
              <StatCard label="Prize Pool" value={`£${(stats.totalPrizePool / 100).toFixed(0)}`} icon={Trophy} color="primary" />
              <StatCard label="Charity Contributions" value={`£${(stats.totalCharityContributions / 100).toFixed(0)}`} icon={Heart} color="primary" />
              <StatCard label="Pending Verifications" value={stats.pendingVerifications} icon={AlertCircle} color={stats.pendingVerifications > 0 ? 'red' : 'primary'} />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <h2 className="font-bold text-lg mb-4">Recent Users</h2>
                <div className="flex flex-col gap-3">
                  {recentUsers.map(u => (
                    <div key={u._id} className="flex items-center gap-3 p-3 rounded-xl bg-secondary/50">
                      <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-primary text-xs font-bold shrink-0">
                        {u.name?.[0]?.toUpperCase()}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">{u.name}</p>
                        <p className="text-xs text-muted-foreground truncate">{u.email}</p>
                      </div>
                      <Badge variant={u.subscription?.status === 'active' ? 'green' : 'gray'}>
                        {u.subscription?.status || 'inactive'}
                      </Badge>
                    </div>
                  ))}
                </div>
                <Link to="/admin/users" className="btn-secondary w-full justify-center mt-4 text-sm">View All Users</Link>
              </Card>

              <Card>
                <h2 className="font-bold text-lg mb-4">Quick Actions</h2>
                <div className="flex flex-col gap-3">
                  <Link to="/admin/draws" className="flex items-center gap-3 p-4 rounded-xl bg-primary/5 border border-primary/20 hover:bg-primary/10 transition-colors">
                    <Trophy className="w-5 h-5 text-primary" />
                    <div>
                      <p className="font-medium text-sm">Manage Draws</p>
                      <p className="text-xs text-muted-foreground">Configure, simulate & publish monthly draws</p>
                    </div>
                  </Link>
                  <Link to="/admin/winners" className="flex items-center gap-3 p-4 rounded-xl bg-yellow-400/5 border border-yellow-400/20 hover:bg-yellow-400/10 transition-colors">
                    <AlertCircle className="w-5 h-5 text-yellow-400" />
                    <div>
                      <p className="font-medium text-sm">Verify Winners</p>
                      <p className="text-xs text-muted-foreground">{stats.pendingVerifications} pending verification{stats.pendingVerifications !== 1 ? 's' : ''}</p>
                    </div>
                  </Link>
                  <Link to="/admin/charities" className="flex items-center gap-3 p-4 rounded-xl bg-secondary border border-border hover:border-primary/30 transition-colors">
                    <Heart className="w-5 h-5 text-primary" />
                    <div>
                      <p className="font-medium text-sm">Manage Charities</p>
                      <p className="text-xs text-muted-foreground">{stats.totalCharities} active charities</p>
                    </div>
                  </Link>
                </div>
              </Card>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
