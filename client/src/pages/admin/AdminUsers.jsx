import { useState, useEffect, useCallback } from 'react';
import { adminApi } from '@/api';
import { useToast } from '@/hooks/useToast';
import { Card, Button, Badge, Input, Modal, Skeleton, EmptyState, Pagination, ToastContainer, ConfirmDialog } from '@/components/ui';
import { Users, Search, Edit2, ToggleLeft, ToggleRight, Plus, Trash2, Check, X } from 'lucide-react';
import { AdminNav } from './AdminDashboard';

const ScoreEditor = ({ scores, onSave, loading }) => {
  const [localScores, setLocalScores] = useState(scores.map(s => ({ ...s, date: s.date?.split('T')[0] })));

  const update = (i, field, val) => setLocalScores(prev => prev.map((s, idx) => idx === i ? { ...s, [field]: val } : s));
  const remove = (i) => setLocalScores(prev => prev.filter((_, idx) => idx !== i));
  const add = () => {
    if (localScores.length >= 5) return;
    setLocalScores(prev => [...prev, { value: '', date: new Date().toISOString().split('T')[0] }]);
  };

  return (
    <div className="flex flex-col gap-3">
      {localScores.map((s, i) => (
        <div key={i} className="flex items-center gap-2">
          <input type="number" min="1" max="45" placeholder="1-45" className="input-field w-20 py-2 text-sm" value={s.value} onChange={e => update(i, 'value', e.target.value)} />
          <input type="date" className="input-field flex-1 py-2 text-sm" value={s.date} onChange={e => update(i, 'date', e.target.value)} />
          <button onClick={() => remove(i)} className="p-1.5 rounded-lg hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-colors"><Trash2 className="w-3.5 h-3.5" /></button>
        </div>
      ))}
      {localScores.length < 5 && (
        <button onClick={add} className="flex items-center gap-2 text-sm text-primary hover:text-primary/80 transition-colors py-1">
          <Plus className="w-4 h-4" /> Add Score
        </button>
      )}
      <Button onClick={() => onSave(localScores.filter(s => s.value && s.date).map(s => ({ value: Number(s.value), date: s.date })))} loading={loading} className="w-full mt-2">
        Save Scores
      </Button>
    </div>
  );
};

export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [loading, setLoading] = useState(true);
  const [selectedUser, setSelectedUser] = useState(null);
  const [scoreLoading, setScoreLoading] = useState(false);
  const [toggleConfirm, setToggleConfirm] = useState(null);
  const [toggleLoading, setToggleLoading] = useState(false);
  const { toasts, toast, removeToast } = useToast();

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page, limit: 15 };
      if (search) params.search = search;
      if (status) params.status = status;
      const { users, total, totalPages } = await adminApi.getUsers(params);
      setUsers(users);
      setTotal(total);
      setTotalPages(totalPages);
    } catch {}
    finally { setLoading(false); }
  }, [page, search, status]);

  useEffect(() => {
    const t = setTimeout(fetchUsers, search ? 400 : 0);
    return () => clearTimeout(t);
  }, [fetchUsers, search]);

  const handleSaveScores = async (scores) => {
    setScoreLoading(true);
    try {
      await adminApi.updateUserScores(selectedUser._id, scores);
      toast('Scores updated');
      setSelectedUser(null);
      fetchUsers();
    } catch (err) { toast(err.message, 'error'); }
    finally { setScoreLoading(false); }
  };

  const handleToggle = async () => {
    setToggleLoading(true);
    try {
      const { isActive } = await adminApi.toggleUserStatus(toggleConfirm._id);
      toast(`User ${isActive ? 'activated' : 'deactivated'}`);
      setToggleConfirm(null);
      fetchUsers();
    } catch (err) { toast(err.message, 'error'); }
    finally { setToggleLoading(false); }
  };

  return (
    <>
      <ToastContainer toasts={toasts} removeToast={removeToast} />
      <div className="min-h-screen py-24">
        <div className="page-container">
          <div className="mb-8 animate-slide-up">
            <p className="text-primary font-semibold text-sm uppercase tracking-widest mb-1">Admin Panel</p>
            <h1 className="text-3xl font-black">User Management</h1>
          </div>

          <AdminNav />

          <Card className="mb-6">
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <input className="input-field pl-9" placeholder="Search by name or email..." value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} />
              </div>
              <select className="input-field sm:w-44" value={status} onChange={e => { setStatus(e.target.value); setPage(1); }}>
                <option value="">All Statuses</option>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
                <option value="cancelled">Cancelled</option>
                <option value="lapsed">Lapsed</option>
              </select>
            </div>
            <p className="text-xs text-muted-foreground mt-3">{total} users found</p>
          </Card>

          {loading ? (
            <div className="flex flex-col gap-3">{Array(8).fill(0).map((_, i) => <Skeleton key={i} className="h-16" />)}</div>
          ) : users.length === 0 ? (
            <EmptyState icon={Users} title="No users found" description="Try adjusting your search or filters" />
          ) : (
            <>
              <div className="flex flex-col gap-3 mb-6">
                {users.map(u => (
                  <div key={u._id} className="card flex items-center gap-4">
                    <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold shrink-0">
                      {u.name?.[0]?.toUpperCase()}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="font-medium text-sm">{u.name}</p>
                        {!u.isActive && <Badge variant="red">Deactivated</Badge>}
                      </div>
                      <p className="text-xs text-muted-foreground truncate">{u.email}</p>
                    </div>
                    <div className="hidden sm:flex items-center gap-2">
                      <Badge variant={u.subscription?.status === 'active' ? 'green' : 'gray'}>{u.subscription?.status || 'inactive'}</Badge>
                      {u.subscription?.plan && <Badge variant="gray">{u.subscription.plan}</Badge>}
                    </div>
                    <p className="hidden md:block text-xs text-muted-foreground">{u.scores?.length || 0}/5 scores</p>
                    <div className="flex items-center gap-2 shrink-0">
                      <Button variant="secondary" size="sm" onClick={() => setSelectedUser(u)}>
                        <Edit2 className="w-3.5 h-3.5" /> Scores
                      </Button>
                      <button onClick={() => setToggleConfirm(u)} className={`p-2 rounded-lg transition-colors ${u.isActive ? 'hover:bg-destructive/10 text-muted-foreground hover:text-destructive' : 'hover:bg-primary/10 text-muted-foreground hover:text-primary'}`}>
                        {u.isActive ? <ToggleRight className="w-5 h-5" /> : <ToggleLeft className="w-5 h-5" />}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
              <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
            </>
          )}
        </div>
      </div>

      <Modal open={!!selectedUser} onClose={() => setSelectedUser(null)} title={`Edit Scores — ${selectedUser?.name}`}>
        {selectedUser && (
          <ScoreEditor scores={selectedUser.scores || []} onSave={handleSaveScores} loading={scoreLoading} />
        )}
      </Modal>

      <ConfirmDialog
        open={!!toggleConfirm}
        onClose={() => setToggleConfirm(null)}
        onConfirm={handleToggle}
        loading={toggleLoading}
        title={toggleConfirm?.isActive ? 'Deactivate User' : 'Activate User'}
        description={`Are you sure you want to ${toggleConfirm?.isActive ? 'deactivate' : 'activate'} ${toggleConfirm?.name}?`}
        confirmLabel={toggleConfirm?.isActive ? 'Deactivate' : 'Activate'}
        variant={toggleConfirm?.isActive ? 'destructive' : 'primary'}
      />
    </>
  );
}
