import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { charitiesApi } from '@/api';
import { useAuth } from '@/context/AuthContext';
import { Card, Button, Badge, Input, Skeleton, EmptyState, Pagination, Modal } from '@/components/ui';
import { Search, Heart, ExternalLink, Calendar, MapPin, Users } from 'lucide-react';

const CharityCard = ({ charity, onSelect, isSelected }) => (
  <div className={`card-hover group cursor-pointer ${isSelected ? 'border-primary/50 bg-primary/5' : ''}`} onClick={() => onSelect(charity)}>
    {charity.images?.[0] && (
      <div className="h-40 -mx-6 -mt-6 mb-4 overflow-hidden rounded-t-2xl">
        <img src={charity.images[0]} alt={charity.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
      </div>
    )}
    <div className="flex items-start justify-between gap-2 mb-2">
      <Badge variant="green">{charity.category}</Badge>
      {charity.isFeatured && <Badge variant="gold">⭐ Featured</Badge>}
    </div>
    <h3 className="font-bold text-lg mb-2 group-hover:text-primary transition-colors">{charity.name}</h3>
    <p className="text-muted-foreground text-sm leading-relaxed line-clamp-3 mb-4">{charity.description}</p>
    <div className="flex items-center justify-between text-xs text-muted-foreground">
      <span className="flex items-center gap-1"><Users className="w-3 h-3" /> {charity.subscriberCount} supporters</span>
      {charity.website && (
        <a href={charity.website} target="_blank" rel="noopener noreferrer" onClick={e => e.stopPropagation()} className="flex items-center gap-1 hover:text-primary transition-colors">
          <ExternalLink className="w-3 h-3" /> Website
        </a>
      )}
    </div>
  </div>
);

const CharityModal = ({ charity, onClose, onSelect, isSelected }) => {
  if (!charity) return null;
  return (
    <Modal open={!!charity} onClose={onClose} title={charity.name} className="max-w-2xl">
      {charity.images?.length > 0 && (
        <div className="flex gap-2 mb-4 overflow-x-auto pb-2">
          {charity.images.map((img, i) => (
            <img key={i} src={img} alt="" className="h-32 w-48 object-cover rounded-xl shrink-0" />
          ))}
        </div>
      )}
      <div className="flex items-center gap-2 mb-3">
        <Badge variant="green">{charity.category}</Badge>
        {charity.isFeatured && <Badge variant="gold">⭐ Featured</Badge>}
      </div>
      <p className="text-muted-foreground leading-relaxed mb-4">{charity.description}</p>
      {charity.website && (
        <a href={charity.website} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-primary text-sm hover:underline mb-4">
          <ExternalLink className="w-4 h-4" /> {charity.website}
        </a>
      )}
      {charity.events?.length > 0 && (
        <div className="mb-4">
          <h4 className="font-semibold mb-3 flex items-center gap-2"><Calendar className="w-4 h-4 text-primary" /> Upcoming Events</h4>
          <div className="flex flex-col gap-2">
            {charity.events.map(ev => (
              <div key={ev._id} className="p-3 rounded-xl bg-secondary border border-border">
                <p className="font-medium text-sm">{ev.title}</p>
                <div className="flex items-center gap-3 mt-1 text-xs text-muted-foreground">
                  <span className="flex items-center gap-1"><Calendar className="w-3 h-3" /> {new Date(ev.date).toLocaleDateString()}</span>
                  {ev.location && <span className="flex items-center gap-1"><MapPin className="w-3 h-3" /> {ev.location}</span>}
                </div>
                {ev.description && <p className="text-xs text-muted-foreground mt-1">{ev.description}</p>}
              </div>
            ))}
          </div>
        </div>
      )}
      <Button onClick={() => { onSelect(charity); onClose(); }} className="w-full" variant={isSelected ? 'secondary' : 'primary'}>
        <Heart className="w-4 h-4" /> {isSelected ? 'Currently Selected' : 'Support This Charity'}
      </Button>
    </Modal>
  );
};

export default function CharitiesPage() {
  const { user, isSubscribed } = useAuth();
  const navigate = useNavigate();

  const [charities, setCharities] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [selectedCharity, setSelectedCharity] = useState(null);
  const [modalCharity, setModalCharity] = useState(null);
  const [selectLoading, setSelectLoading] = useState(false);

  useEffect(() => {
    charitiesApi.getCategories().then(({ categories }) => setCategories(categories)).catch(() => {});
    if (user) setSelectedCharity(user.charity?.charityId?._id || user.charity?.charityId);
  }, [user]);

  const fetchCharities = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page, limit: 9 };
      if (search) params.search = search;
      if (category) params.category = category;
      const { charities, totalPages } = await charitiesApi.getAll(params);
      setCharities(charities);
      setTotalPages(totalPages);
    } catch {}
    finally { setLoading(false); }
  }, [search, category, page]);

  useEffect(() => {
    const t = setTimeout(fetchCharities, search ? 400 : 0);
    return () => clearTimeout(t);
  }, [fetchCharities, search]);

  const handleSelect = async (charity) => {
    if (!user) return navigate('/login');
    if (!isSubscribed) return navigate('/subscribe');
    setSelectLoading(true);
    try {
      await charitiesApi.select({ charityId: charity._id, contributionPercent: 10 });
      setSelectedCharity(charity._id);
    } catch {}
    finally { setSelectLoading(false); }
  };

  return (
    <div className="min-h-screen py-24">
      <div className="page-container">
        <div className="text-center mb-12 animate-slide-up">
          <p className="text-primary font-semibold text-sm uppercase tracking-widest mb-3">Make a Difference</p>
          <h1 className="section-title mb-4">Our Charity Partners</h1>
          <p className="section-subtitle max-w-xl mx-auto">Every subscription supports a cause you believe in. Browse our verified charity partners and choose yours.</p>
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-3 mb-8">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input className="input-field pl-9" placeholder="Search charities..." value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} />
          </div>
          <select className="input-field sm:w-48" value={category} onChange={e => { setCategory(e.target.value); setPage(1); }}>
            <option value="">All Categories</option>
            {categories.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array(6).fill(0).map((_, i) => <Skeleton key={i} className="h-64" />)}
          </div>
        ) : charities.length === 0 ? (
          <EmptyState icon={Heart} title="No charities found" description="Try adjusting your search or filters" />
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
              {charities.map(c => (
                <CharityCard key={c._id} charity={c} onSelect={setModalCharity} isSelected={selectedCharity === c._id} />
              ))}
            </div>
            <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
          </>
        )}
      </div>

      <CharityModal
        charity={modalCharity}
        onClose={() => setModalCharity(null)}
        onSelect={handleSelect}
        isSelected={selectedCharity === modalCharity?._id}
      />
    </div>
  );
}
