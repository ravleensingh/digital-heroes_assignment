import { useState, useEffect, useRef } from 'react';
import { charitiesApi } from '@/api';
import { useToast } from '@/hooks/useToast';
import { Card, Button, Badge, Modal, Skeleton, EmptyState, ToastContainer, ConfirmDialog } from '@/components/ui';
import { Heart, Plus, Edit2, Trash2, Star, Image, Calendar, X } from 'lucide-react';
import { AdminNav } from './AdminDashboard';

const CharityForm = ({ initial, onSave, loading }) => {
  const [form, setForm] = useState({
    name: initial?.name || '',
    description: initial?.description || '',
    category: initial?.category || '',
    website: initial?.website || '',
    isFeatured: initial?.isFeatured || false,
    isActive: initial?.isActive !== false,
  });
  const [events, setEvents] = useState(initial?.events || []);
  const fileRef = useRef();
  const set = k => e => setForm(p => ({ ...p, [k]: e.target.value }));

  const addEvent = () => setEvents(p => [...p, { title: '', date: '', description: '', location: '' }]);
  const updateEvent = (i, k, v) => setEvents(p => p.map((ev, idx) => idx === i ? { ...ev, [k]: v } : ev));
  const removeEvent = (i) => setEvents(p => p.filter((_, idx) => idx !== i));

  const handleSubmit = (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    fd.set('name', form.name);
    fd.set('description', form.description);
    fd.set('category', form.category);
    fd.set('website', form.website);
    fd.set('isFeatured', form.isFeatured);
    if (!initial) fd.set('isActive', true);
    else fd.set('isActive', form.isActive);
    onSave(fd);
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <div>
        <label className="text-sm font-medium mb-1.5 block">Name *</label>
        <input className="input-field" value={form.name} onChange={set('name')} required />
      </div>
      <div>
        <label className="text-sm font-medium mb-1.5 block">Description *</label>
        <textarea className="input-field resize-none" rows={3} value={form.description} onChange={set('description')} required />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="text-sm font-medium mb-1.5 block">Category *</label>
          <input className="input-field" value={form.category} onChange={set('category')} required />
        </div>
        <div>
          <label className="text-sm font-medium mb-1.5 block">Website</label>
          <input className="input-field" type="url" value={form.website} onChange={set('website')} placeholder="https://" />
        </div>
      </div>
      <div>
        <label className="text-sm font-medium mb-1.5 block">Images</label>
        <input name="images" type="file" accept="image/*" multiple className="input-field py-2 text-sm" />
      </div>
      <div className="flex items-center gap-4">
        <label className="flex items-center gap-2 text-sm cursor-pointer">
          <input type="checkbox" checked={form.isFeatured} onChange={e => setForm(p => ({ ...p, isFeatured: e.target.checked }))} />
          Featured charity
        </label>
        {initial && (
          <label className="flex items-center gap-2 text-sm cursor-pointer">
            <input type="checkbox" checked={form.isActive} onChange={e => setForm(p => ({ ...p, isActive: e.target.checked }))} />
            Active
          </label>
        )}
      </div>

      {/* Events */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <label className="text-sm font-medium">Upcoming Events</label>
          <button type="button" onClick={addEvent} className="text-xs text-primary hover:text-primary/80 flex items-center gap-1">
            <Plus className="w-3 h-3" /> Add Event
          </button>
        </div>
        {events.map((ev, i) => (
          <div key={i} className="p-3 rounded-xl bg-secondary border border-border mb-2">
            <div className="flex justify-between mb-2">
              <p className="text-xs font-medium text-muted-foreground">Event {i + 1}</p>
              <button type="button" onClick={() => removeEvent(i)} className="text-muted-foreground hover:text-destructive"><X className="w-3.5 h-3.5" /></button>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <input className="input-field py-2 text-sm" placeholder="Title" value={ev.title} onChange={e => updateEvent(i, 'title', e.target.value)} />
              <input type="date" className="input-field py-2 text-sm" value={ev.date?.split('T')[0] || ''} onChange={e => updateEvent(i, 'date', e.target.value)} />
              <input className="input-field py-2 text-sm" placeholder="Location" value={ev.location} onChange={e => updateEvent(i, 'location', e.target.value)} />
              <input className="input-field py-2 text-sm" placeholder="Description" value={ev.description} onChange={e => updateEvent(i, 'description', e.target.value)} />
            </div>
          </div>
        ))}
      </div>

      <Button type="submit" loading={loading} className="w-full">{initial ? 'Update Charity' : 'Create Charity'}</Button>
    </form>
  );
};

export default function AdminCharities() {
  const [charities, setCharities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null); // null | 'create' | charity object
  const [saveLoading, setSaveLoading] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const { toasts, toast, removeToast } = useToast();

  const fetchCharities = async () => {
    setLoading(true);
    try {
      const { charities } = await charitiesApi.getAll({ limit: 50 });
      setCharities(charities);
    } catch {}
    finally { setLoading(false); }
  };

  useEffect(() => { fetchCharities(); }, []);

  const handleSave = async (fd) => {
    setSaveLoading(true);
    try {
      if (modal === 'create') {
        await charitiesApi.create(fd);
        toast('Charity created');
      } else {
        await charitiesApi.update(modal._id, fd);
        toast('Charity updated');
      }
      setModal(null);
      fetchCharities();
    } catch (err) { toast(err.message, 'error'); }
    finally { setSaveLoading(false); }
  };

  const handleDelete = async () => {
    setDeleteLoading(true);
    try {
      await charitiesApi.delete(deleteConfirm._id);
      toast('Charity deactivated');
      setDeleteConfirm(null);
      fetchCharities();
    } catch (err) { toast(err.message, 'error'); }
    finally { setDeleteLoading(false); }
  };

  return (
    <>
      <ToastContainer toasts={toasts} removeToast={removeToast} />
      <div className="min-h-screen py-24">
        <div className="page-container">
          <div className="flex items-start justify-between mb-8 animate-slide-up">
            <div>
              <p className="text-primary font-semibold text-sm uppercase tracking-widest mb-1">Admin Panel</p>
              <h1 className="text-3xl font-black">Charity Management</h1>
            </div>
            <Button onClick={() => setModal('create')}>
              <Plus className="w-4 h-4" /> Add Charity
            </Button>
          </div>

          <AdminNav />

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {Array(6).fill(0).map((_, i) => <Skeleton key={i} className="h-48" />)}
            </div>
          ) : charities.length === 0 ? (
            <EmptyState icon={Heart} title="No charities yet" description="Add your first charity partner" action={<Button onClick={() => setModal('create')}>Add Charity</Button>} />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {charities.map(c => (
                <Card key={c._id} className="relative">
                  {c.images?.[0] && (
                    <div className="h-32 -mx-6 -mt-6 mb-4 overflow-hidden rounded-t-2xl">
                      <img src={c.images[0]} alt={c.name} className="w-full h-full object-cover" />
                    </div>
                  )}
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <Badge variant="green">{c.category}</Badge>
                      {c.isFeatured && <Badge variant="gold"><Star className="w-2.5 h-2.5" /> Featured</Badge>}
                      {!c.isActive && <Badge variant="red">Inactive</Badge>}
                    </div>
                  </div>
                  <h3 className="font-bold mb-1">{c.name}</h3>
                  <p className="text-xs text-muted-foreground line-clamp-2 mb-3">{c.description}</p>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground mb-4">
                    <span>{c.subscriberCount} supporters</span>
                    {c.events?.length > 0 && <span>· {c.events.length} events</span>}
                  </div>
                  <div className="flex gap-2">
                    <Button variant="secondary" size="sm" onClick={() => setModal(c)} className="flex-1">
                      <Edit2 className="w-3.5 h-3.5" /> Edit
                    </Button>
                    <button onClick={() => setDeleteConfirm(c)} className="p-2 rounded-lg hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-colors">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>

      <Modal
        open={!!modal}
        onClose={() => setModal(null)}
        title={modal === 'create' ? 'Add New Charity' : `Edit — ${modal?.name}`}
        className="max-w-2xl"
      >
        {modal && (
          <CharityForm
            initial={modal === 'create' ? null : modal}
            onSave={handleSave}
            loading={saveLoading}
          />
        )}
      </Modal>

      <ConfirmDialog
        open={!!deleteConfirm}
        onClose={() => setDeleteConfirm(null)}
        onConfirm={handleDelete}
        loading={deleteLoading}
        title="Deactivate Charity"
        description={`Are you sure you want to deactivate "${deleteConfirm?.name}"? It will no longer appear in the directory.`}
        confirmLabel="Deactivate"
      />
    </>
  );
}
