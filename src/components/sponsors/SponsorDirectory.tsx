import { useState, useEffect } from 'react';
import { Search, Building, MapPin, DollarSign, Target, ExternalLink } from 'lucide-react';
import { supabase } from '../../lib/supabase';

interface SponsorProfile {
  id: string;
  company_name: string;
  industry: string;
  budget_range: string;
  brand_values: string;
  website: string;
  logo_url: string;
  is_verified: boolean;
  category_id: string;
  decision_maker_name: string;
  preferred_contact_method: string;
}

interface SponsorCategory {
  id: string;
  name: string;
  description: string;
}

interface SponsorDirectoryProps {
  onSelectSponsor: (sponsor: SponsorProfile) => void;
}

export default function SponsorDirectory({ onSelectSponsor }: SponsorDirectoryProps) {
  const [sponsors, setSponsors] = useState<SponsorProfile[]>([]);
  const [categories, setCategories] = useState<SponsorCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [sponsorsRes, categoriesRes] = await Promise.all([
        supabase
          .from('sponsor_profiles')
          .select('*')
          .eq('is_verified', true)
          .order('company_name'),
        supabase
          .from('sponsor_categories')
          .select('*')
          .order('name'),
      ]);

      setSponsors(sponsorsRes.data || []);
      setCategories(categoriesRes.data || []);
    } catch (err) {
      console.error('Error loading sponsors:', err);
    } finally {
      setLoading(false);
    }
  };

  const filteredSponsors = sponsors.filter((sponsor) => {
    const matchesSearch =
      sponsor.company_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      sponsor.industry.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory =
      selectedCategory === 'all' || sponsor.category_id === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-black"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row gap-4">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
          <input
            type="text"
            placeholder="Search sponsors by name or industry..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-3 border-2 border-gray-300 rounded focus:ring-2 focus:ring-black focus:border-black"
          />
        </div>

        <select
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
          className="px-4 py-3 border-2 border-gray-300 rounded focus:ring-2 focus:ring-black focus:border-black"
        >
          <option value="all">All Categories</option>
          {categories.map((cat) => (
            <option key={cat.id} value={cat.id}>
              {cat.name}
            </option>
          ))}
        </select>
      </div>

      {filteredSponsors.length === 0 ? (
        <div className="bg-gray-50 border-2 border-gray-200 rounded-lg p-12 text-center">
          <Building className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-xl font-bold text-gray-900 mb-2">No Sponsors Found</h3>
          <p className="text-gray-600">Try adjusting your search or filters</p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredSponsors.map((sponsor) => (
            <div
              key={sponsor.id}
              onClick={() => onSelectSponsor(sponsor)}
              className="bg-white border-2 border-gray-200 rounded-lg p-6 hover:border-black hover:shadow-lg transition cursor-pointer"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  {sponsor.logo_url ? (
                    <img
                      src={sponsor.logo_url}
                      alt={sponsor.company_name}
                      className="h-12 object-contain mb-2"
                    />
                  ) : (
                    <div className="w-12 h-12 bg-gray-200 rounded flex items-center justify-center mb-2">
                      <Building className="w-6 h-6 text-gray-500" />
                    </div>
                  )}
                  <h3 className="font-bold text-lg text-gray-900">{sponsor.company_name}</h3>
                </div>
                {sponsor.is_verified && (
                  <span className="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded font-medium">
                    Verified
                  </span>
                )}
              </div>

              <div className="space-y-2 text-sm text-gray-700 mb-4">
                <div className="flex items-center space-x-2">
                  <Building className="w-4 h-4 text-gray-500" />
                  <span>{sponsor.industry}</span>
                </div>

                {sponsor.budget_range && (
                  <div className="flex items-center space-x-2">
                    <DollarSign className="w-4 h-4 text-gray-500" />
                    <span>{sponsor.budget_range}</span>
                  </div>
                )}

                {sponsor.brand_values && (
                  <div className="flex items-start space-x-2">
                    <Target className="w-4 h-4 text-gray-500 mt-0.5" />
                    <span className="line-clamp-2">{sponsor.brand_values}</span>
                  </div>
                )}
              </div>

              <button className="w-full bg-black text-white py-2 hover:bg-gray-800 transition font-medium">
                View Details & Connect
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
