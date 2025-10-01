import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { getAllSponsors, Sponsor } from '@/lib/sponsors';
import SponsorTable from '@/components/admin/SponsorTable';
import { Button } from '@/components/ui/button';
import { Plus, ArrowLeft } from 'lucide-react';
import SponsorForm from '@/components/admin/SponsorForm';

export default function Sponsors() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [sponsors, setSponsors] = useState<Sponsor[]>([]);
  const [loading, setLoading] = useState(true);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingSponsor, setEditingSponsor] = useState<Sponsor | null>(null);

  useEffect(() => {
    if (!user) {
      navigate('/auth');
      return;
    }
    loadSponsors();
  }, [user, navigate]);

  const loadSponsors = async () => {
    setLoading(true);
    try {
      const data = await getAllSponsors();
      setSponsors(data);
    } catch (error) {
      console.error('Failed to load sponsors:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (sponsor: Sponsor) => {
    setEditingSponsor(sponsor);
    setIsFormOpen(true);
  };

  const handleCreate = () => {
    setEditingSponsor(null);
    setIsFormOpen(true);
  };

  const handleFormClose = () => {
    setIsFormOpen(false);
    setEditingSponsor(null);
    loadSponsors();
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="sm" onClick={() => navigate('/')}>
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back
            </Button>
            <h1 className="text-3xl font-bold">Manage Sponsors</h1>
          </div>
          <Button onClick={handleCreate}>
            <Plus className="h-4 w-4 mr-2" />
            Add Sponsor
          </Button>
        </div>

        {loading ? (
          <div className="text-center py-12">Loading...</div>
        ) : (
          <SponsorTable 
            sponsors={sponsors} 
            onEdit={handleEdit}
            onRefresh={loadSponsors}
          />
        )}

        {isFormOpen && (
          <SponsorForm
            sponsor={editingSponsor}
            open={isFormOpen}
            onClose={handleFormClose}
          />
        )}
      </div>
    </div>
  );
}
