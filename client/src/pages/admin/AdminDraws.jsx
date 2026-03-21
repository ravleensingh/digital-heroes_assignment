import { useState, useEffect } from 'react';
import { drawsApi } from '@/api';
import { useToast } from '@/hooks/useToast';
import { Card, Button, Badge, Modal, Skeleton, EmptyState, ToastContainer, Select } from '@/components/ui';
import { Trophy, Play, Send, Settings, Calendar, Zap } from 'lucide-react';
import { AdminNav } from './AdminDashboard';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const statusVariant = { pending: 'gray', simulated: 'gold', published: 'green' };

export default function AdminDraws() {
  const [draws, setDraws] = useState([]);
  const [loading, setLoading] = useState(true);
  const [configModal, setConfigModal] = useState(false);
  const [simResult, setSimResult] = useState(null);
  const [actionLoading, setActionLoading] = useState('');
  const [form, setForm] = useState({ month: new Date().getMonth() + 1, year: new Date().getFullYear(), logic: 'random' });
  const { toasts, toast, removeToast } = useToast();

  const fetchDraws = async () => {
    setLoading(true);
    try {
      const { draws } = await drawsApi.getAll();
      setDraws(draws);
    } catch {}
    finally { setLoading(false); }
  };

  useEffect(() => { fetchDraws(); }, []);

  const handleConfigure = async (e) => {
    e.preventDefault();
    setActionLoading('configure');
    try {
      await drawsApi.configure(form);
      toast('Draw configured successfully');
      setConfigModal(false);
      fetchDraws();
    } catch (err) { toast(err.message, 'error'); }
    finally { setActionLoading(''); }
  };

  const handleSimulate = async (id) => {
    setActionLoading(id + '-sim');
    try {
      const result = await drawsApi.simulate(id);
      setSimResult(result);
      toast('Simulation complete');
      fetchDraws();
    } catch (err) { toast(err.message, 'error'); }
    finally { setActionLoading(''); }
  };

  const handlePublish = async (id) => {
    setActionLoading(id + '-pub');
    try {
      await drawsApi.publish(id);
      toast('Draw published! Emails sent to subscribers.');
      fetchDraws();
    } catch (err) { toast(err.message, 'error'); }
    finally { setActionLoading(''); }
  };

  const handleLogicChange = async (id, logic) => {
    try {
      await drawsApi.updateLogic(id, logic);
      toast('Draw logic updated');
      fetchDraws();
    } catch (err) { toast(err.message, 'error'); }
  };

  return (
    <>
      <ToastContainer toasts={toasts} removeToast={removeToast} />
      <div className="min-h-screen py-24">
        <div className="page-container">
          <div className="flex items-start justify-between mb-8 animate-slide-up">
            <div>
              <p className="text-primary font-semibold text-sm uppercase tracking-widest mb-1">Admin Panel</p>
              <h1 className="text-3xl font-black">Draw Management</h1>
            </div>
            <Button onClick={() => setConfigModal(true)}>
              <Settings className="w-4 h-4" /> New Draw
            </Button>
          </div>

          <AdminNav />

          {loading ? (
            <div className="flex flex-col gap-4">{Array(4).fill(0).map((_, i) => <Skeleton key={i} className="h-40" />)}</div>
          ) : draws.length === 0 ? (
            <EmptyState icon={Trophy} title="No draws configured" description="Create your first monthly draw" action={<Button onClick={() => setConfigModal(true)}>Configure Draw</Button>} />
          ) : (
            <div className="flex flex-col gap-4">
              {draws.map(draw => (
                <Card key={draw._id} className="glass-strong">
                  <div className="flex items-start justify-between gap-4 mb-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                        <Calendar className="w-5 h-5 text-primary" />
                      </div>
                      <div>
                        <p className="font-bold">{MONTHS[draw.month - 1]} {draw.year}</p>
                        <p className="text-xs text-muted-foreground">{draw.activeSubscriberCount} subscribers · £{((draw.prizePool?.total || 0) / 100).toFixed(2)} pool</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant={statusVariant[draw.status]}>{draw.status}</Badge>
                    </div>
                  </div>

                  {draw.drawNumbers?.length > 0 && (
                    <div className="flex flex-wrap gap-2 mb-4">
                      <p className="text-xs text-muted-foreground w-full">Drawn numbers:</p>
                      {draw.drawNumbers.map(n => (
                        <div key={n} className="w-9 h-9 rounded-full bg-primary/20 border border-primary/30 flex items-center justify-center text-primary font-bold text-sm">{n}</div>
                      ))}
                    </div>
                  )}

                  {draw.winners?.length > 0 && (
                    <div className="grid grid-cols-3 gap-2 mb-4 text-center text-sm">
                      {['5-match', '4-match', '3-match'].map(tier => {
                        const count = draw.winners.filter(w => w.tier === tier).length;
                        return (
                          <div key={tier} className="p-2 rounded-lg bg-secondary border border-border">
                            <p className="font-bold">{count}</p>
                            <p className="text-xs text-muted-foreground">{tier}</p>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  <div className="flex flex-wrap items-center gap-3">
                    {draw.status !== 'published' && (
                      <select
                        className="input-field py-2 text-sm w-auto"
                        value={draw.logic}
                        onChange={e => handleLogicChange(draw._id, e.target.value)}
                      >
                        <option value="random">Random Draw</option>
                        <option value="algorithmic">Algorithmic Draw</option>
                      </select>
                    )}

                    {draw.status !== 'published' && (
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => handleSimulate(draw._id)}
                        loading={actionLoading === draw._id + '-sim'}
                      >
                        <Play className="w-3.5 h-3.5" /> {draw.status === 'simulated' ? 'Re-simulate' : 'Simulate'}
                      </Button>
                    )}

                    {draw.status === 'simulated' && (
                      <Button
                        size="sm"
                        onClick={() => handlePublish(draw._id)}
                        loading={actionLoading === draw._id + '-pub'}
                      >
                        <Send className="w-3.5 h-3.5" /> Publish Results
                      </Button>
                    )}

                    {draw.jackpotRolledOver && (
                      <span className="text-xs text-yellow-400 flex items-center gap-1">
                        <Zap className="w-3 h-3" /> Jackpot rolled over
                      </span>
                    )}
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Configure Modal */}
      <Modal open={configModal} onClose={() => setConfigModal(false)} title="Configure New Draw">
        <form onSubmit={handleConfigure} className="flex flex-col gap-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-sm font-medium mb-1.5 block">Month</label>
              <select className="input-field" value={form.month} onChange={e => setForm(p => ({ ...p, month: Number(e.target.value) }))}>
                {MONTHS.map((m, i) => <option key={m} value={i + 1}>{m}</option>)}
              </select>
            </div>
            <div>
              <label className="text-sm font-medium mb-1.5 block">Year</label>
              <input type="number" className="input-field" value={form.year} onChange={e => setForm(p => ({ ...p, year: Number(e.target.value) }))} min="2024" max="2030" />
            </div>
          </div>
          <div>
            <label className="text-sm font-medium mb-1.5 block">Draw Logic</label>
            <select className="input-field" value={form.logic} onChange={e => setForm(p => ({ ...p, logic: e.target.value }))}>
              <option value="random">Random (standard lottery)</option>
              <option value="algorithmic">Algorithmic (weighted by scores)</option>
            </select>
          </div>
          <Button type="submit" loading={actionLoading === 'configure'} className="w-full">Create Draw</Button>
        </form>
      </Modal>

      {/* Simulation Result Modal */}
      <Modal open={!!simResult} onClose={() => setSimResult(null)} title="Simulation Results">
        {simResult && (
          <div className="flex flex-col gap-4">
            <div>
              <p className="text-sm font-medium mb-2">Drawn Numbers</p>
              <div className="flex gap-2">
                {simResult.summary?.numbers?.map(n => (
                  <div key={n} className="w-10 h-10 rounded-full bg-primary/20 border border-primary/30 flex items-center justify-center text-primary font-bold">{n}</div>
                ))}
              </div>
            </div>
            <div className="grid grid-cols-3 gap-3 text-center">
              {Object.entries(simResult.summary?.tierCounts || {}).map(([tier, count]) => (
                <div key={tier} className="p-3 rounded-xl bg-secondary border border-border">
                  <p className="text-xl font-bold">{count}</p>
                  <p className="text-xs text-muted-foreground">{tier} winners</p>
                </div>
              ))}
            </div>
            <Button onClick={() => setSimResult(null)} variant="secondary" className="w-full">Close</Button>
          </div>
        )}
      </Modal>
    </>
  );
}
