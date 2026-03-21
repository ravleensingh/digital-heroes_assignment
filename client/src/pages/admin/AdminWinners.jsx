import { useState, useEffect, useCallback } from 'react';
import { winnersApi } from '@/api';
import { useToast } from '@/hooks/useToast';
import { Card, Button, Badge, Modal, Skeleton, EmptyState, Pagination, ToastContainer } from '@/components/ui';
import { Trophy, Check, X, Image, ExternalLink } from 'lucide-react';
import { AdminNav } from './AdminDashboard';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const paymentVariant = { pending: 'gold', paid: 'green', rejected: 'red' };

export default function AdminWinners() {
  const [winners, setWinners] = useState([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [proofModal, setProofModal] = useState(null);
  const [verifyLoading, setVerifyLoading] = useState('');
  const { toasts, toast, removeToast } = useToast();

  const fetchWinners = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page, limit: 15 };
      if (statusFilter) params.status = statusFilter;
      const { winners, total, totalPages } = await winnersApi.getAll(params);
      setWinners(winners);
      setTotal(total);
      setTotalPages(totalPages);
    } catch {}
    finally { setLoading(false); }
  }, [page, statusFilter]);

  useEffect(() => { fetchWinners(); }, [fetchWinners]);

  const handleVerify = async (winner, action) => {
    setVerifyLoading(winner.winnerId + action);
    try {
      await winnersApi.verify(winner.drawId, winner.winnerId, action);
      toast(`Winner ${action === 'approve' ? 'approved and marked as paid' : 'rejected'}`);
      fetchWinners();
    } catch (err) { toast(err.message, 'error'); }
    finally { setVerifyLoading(''); }
  };

  const tierColor = { '5-match': 'text-yellow-400', '4-match': 'text-primary', '3-match': 'text-blue-400' };

  return (
    <>
      <ToastContainer toasts={toasts} removeToast={removeToast} />
      <div className="min-h-screen py-24">
        <div className="page-container">
          <div className="mb-8 animate-slide-up">
            <p className="text-primary font-semibold text-sm uppercase tracking-widest mb-1">Admin Panel</p>
            <h1 className="text-3xl font-black">Winners Management</h1>
          </div>

          <AdminNav />

          <div className="flex items-center gap-3 mb-6">
            {['', 'pending', 'paid', 'rejected'].map(s => (
              <button
                key={s}
                onClick={() => { setStatusFilter(s); setPage(1); }}
                className={`px-4 py-2 rounded-xl text-sm font-medium transition-colors border ${statusFilter === s ? 'bg-primary text-primary-foreground border-primary' : 'bg-secondary border-border text-muted-foreground hover:border-primary/30'}`}
              >
                {s || 'All'}
              </button>
            ))}
            <span className="text-xs text-muted-foreground ml-auto">{total} winners</span>
          </div>

          {loading ? (
            <div className="flex flex-col gap-3">{Array(6).fill(0).map((_, i) => <Skeleton key={i} className="h-24" />)}</div>
          ) : winners.length === 0 ? (
            <EmptyState icon={Trophy} title="No winners found" description="Winners will appear here after draws are published" />
          ) : (
            <>
              <div className="flex flex-col gap-3 mb-6">
                {winners.map(w => (
                  <Card key={w.winnerId} className="glass-strong">
                    <div className="flex items-start gap-4">
                      <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold shrink-0">
                        {w.user?.name?.[0]?.toUpperCase() || '?'}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap mb-1">
                          <p className="font-medium text-sm">{w.user?.name || 'Unknown'}</p>
                          <p className="text-xs text-muted-foreground">{w.user?.email}</p>
                        </div>
                        <div className="flex items-center gap-2 flex-wrap text-xs">
                          <span className="text-muted-foreground">{MONTHS[w.month - 1]} {w.year}</span>
                          <span className={`font-bold ${tierColor[w.tier]}`}>{w.tier}</span>
                          <span className="text-primary font-semibold">£{(w.prizeAmount / 100).toFixed(2)}</span>
                        </div>
                        {w.matchedNumbers?.length > 0 && (
                          <div className="flex gap-1 mt-1.5">
                            {w.matchedNumbers.map(n => (
                              <span key={n} className="w-6 h-6 rounded-full bg-primary/20 text-primary text-xs flex items-center justify-center font-bold">{n}</span>
                            ))}
                          </div>
                        )}
                      </div>
                      <div className="flex flex-col items-end gap-2 shrink-0">
                        <Badge variant={paymentVariant[w.paymentStatus]}>{w.paymentStatus}</Badge>
                        {w.proofUrl && (
                          <button
                            onClick={() => setProofModal(w)}
                            className="flex items-center gap-1 text-xs text-primary hover:underline"
                          >
                            <Image className="w-3 h-3" /> View Proof
                          </button>
                        )}
                        {w.paymentStatus === 'pending' && w.proofUrl && (
                          <div className="flex gap-2">
                            <button
                              onClick={() => handleVerify(w, 'approve')}
                              disabled={!!verifyLoading}
                              className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-primary/10 text-primary text-xs font-medium hover:bg-primary/20 transition-colors disabled:opacity-50"
                            >
                              <Check className="w-3 h-3" /> Approve
                            </button>
                            <button
                              onClick={() => handleVerify(w, 'reject')}
                              disabled={!!verifyLoading}
                              className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-destructive/10 text-destructive text-xs font-medium hover:bg-destructive/20 transition-colors disabled:opacity-50"
                            >
                              <X className="w-3 h-3" /> Reject
                            </button>
                          </div>
                        )}
                        {w.paymentStatus === 'pending' && !w.proofUrl && (
                          <span className="text-xs text-muted-foreground">Awaiting proof</span>
                        )}
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
              <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
            </>
          )}
        </div>
      </div>

      <Modal open={!!proofModal} onClose={() => setProofModal(null)} title="Winner Proof">
        {proofModal && (
          <div className="flex flex-col gap-4">
            <p className="text-sm text-muted-foreground">
              Submitted by <strong>{proofModal.user?.name}</strong> for {MONTHS[proofModal.month - 1]} {proofModal.year} draw
            </p>
            <img
              src={`${import.meta.env.VITE_API_URL?.replace('/api', '') || ''}${proofModal.proofUrl}`}
              alt="Proof"
              className="w-full rounded-xl border border-border"
            />
            {proofModal.paymentStatus === 'pending' && (
              <div className="flex gap-3">
                <Button onClick={() => { handleVerify(proofModal, 'approve'); setProofModal(null); }} className="flex-1">
                  <Check className="w-4 h-4" /> Approve & Pay
                </Button>
                <Button variant="destructive" onClick={() => { handleVerify(proofModal, 'reject'); setProofModal(null); }} className="flex-1">
                  <X className="w-4 h-4" /> Reject
                </Button>
              </div>
            )}
          </div>
        )}
      </Modal>
    </>
  );
}
