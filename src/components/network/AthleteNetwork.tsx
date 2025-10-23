import { useState, useEffect } from 'react';
import {
  Search, Filter, Users, Star, MapPin, Award, MessageCircle,
  Bookmark, Eye, TrendingUp, Zap, BarChart3, Target
} from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';

interface Fighter {
  id: string;
  user_id: string;
  skill_level: string;
  weight_kg: number | null;
  height_cm: number | null;
  experience_years: number;
  wins: number;
  losses: number;
  draws: number;
  discipline: {
    id: string;
    name: string;
  };
  profile: {
    full_name: string;
    city: string;
    canton: string;
    is_premium: boolean;
  };
}

interface Discipline {
  id: string;
  name: string;
}

const SWISS_CANTONS = [
  'Aargau', 'Appenzell Ausserrhoden', 'Appenzell Innerrhoden', 'Basel-Landschaft',
  'Basel-Stadt', 'Bern', 'Fribourg', 'Geneva', 'Glarus', 'Graubünden',
  'Jura', 'Lucerne', 'Neuchâtel', 'Nidwalden', 'Obwalden', 'Schaffhausen',
  'Schwyz', 'Solothurn', 'St. Gallen', 'Thurgau', 'Ticino', 'Uri',
  'Valais', 'Vaud', 'Zug', 'Zurich'
];

export default function AthleteNetwork() {
  const { user } = useAuth();
  const [fighters, setFighters] = useState<Fighter[]>([]);
  const [disciplines, setDisciplines] = useState<Discipline[]>([]);
  const [savedAthletes, setSavedAthletes] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState<'grid' | 'list'>('grid');
  const [sortBy, setSortBy] = useState<'relevance' | 'experience' | 'record' | 'distance'>('relevance');

  const [filters, setFilters] = useState({
    search: '',
    discipline_id: '',
    canton: '',
    skill_level: '',
    weight_min: '',
    weight_max: '',
    experience_min: '',
    premium_only: false,
  });

  useEffect(() => {
    loadData();
  }, [user]);

  const loadData = async () => {
    if (!user) return;

    try {
      setLoading(true);

      const [disciplinesRes, fightersRes, savedRes] = await Promise.all([
        supabase
          .from('martial_arts_disciplines')
          .select('id, name')
          .order('name'),

        supabase
          .from('fighter_profiles')
          .select(`
            *,
            discipline:martial_arts_disciplines(id, name),
            profile:profiles!user_id(full_name, city, canton, is_premium)
          `)
          .eq('is_available', true)
          .neq('user_id', user.id),

        supabase
          .from('saved_athletes')
          .select('saved_athlete_id')
          .eq('user_id', user.id)
      ]);

      setDisciplines(disciplinesRes.data || []);
      setFighters(fightersRes.data || []);
      setSavedAthletes(new Set(savedRes.data?.map(s => s.saved_athlete_id) || []));
    } catch (err) {
      console.error('Error loading data:', err);
    } finally {
      setLoading(false);
    }
  };

  const trackProfileView = async (profileId: string) => {
    try {
      await supabase
        .from('profile_views')
        .insert({
          profile_id: profileId,
          viewer_id: user?.id
        });
    } catch (err) {
      console.error('Error tracking view:', err);
    }
  };

  const toggleSaveAthlete = async (athleteId: string) => {
    try {
      if (savedAthletes.has(athleteId)) {
        await supabase
          .from('saved_athletes')
          .delete()
          .eq('user_id', user?.id)
          .eq('saved_athlete_id', athleteId);

        setSavedAthletes(prev => {
          const newSet = new Set(prev);
          newSet.delete(athleteId);
          return newSet;
        });
      } else {
        await supabase
          .from('saved_athletes')
          .insert({
            user_id: user?.id,
            saved_athlete_id: athleteId
          });

        setSavedAthletes(prev => new Set([...prev, athleteId]));
      }
    } catch (err) {
      console.error('Error saving athlete:', err);
    }
  };

  const sendConnectionRequest = async (receiverId: string) => {
    try {
      await supabase
        .from('connection_requests')
        .insert({
          sender_id: user?.id,
          receiver_id: receiverId,
          message: 'Hi, I would like to connect for training!'
        });

      alert('Connection request sent successfully!');
    } catch (err: any) {
      if (err.code === '23505') {
        alert('You have already sent a connection request to this athlete');
      } else {
        console.error('Error sending request:', err);
        alert('Failed to send connection request');
      }
    }
  };

  const filteredFighters = fighters.filter(fighter => {
    if (filters.search && !fighter.profile.full_name.toLowerCase().includes(filters.search.toLowerCase())) {
      return false;
    }
    if (filters.discipline_id && fighter.discipline.id !== filters.discipline_id) {
      return false;
    }
    if (filters.canton && fighter.profile.canton !== filters.canton) {
      return false;
    }
    if (filters.skill_level && fighter.skill_level !== filters.skill_level) {
      return false;
    }
    if (filters.weight_min && fighter.weight_kg && fighter.weight_kg < parseInt(filters.weight_min)) {
      return false;
    }
    if (filters.weight_max && fighter.weight_kg && fighter.weight_kg > parseInt(filters.weight_max)) {
      return false;
    }
    if (filters.experience_min && fighter.experience_years < parseInt(filters.experience_min)) {
      return false;
    }
    if (filters.premium_only && !fighter.profile.is_premium) {
      return false;
    }
    return true;
  });

  const sortedFighters = [...filteredFighters].sort((a, b) => {
    switch (sortBy) {
      case 'experience':
        return b.experience_years - a.experience_years;
      case 'record':
        const aWinRate = a.wins / (a.wins + a.losses + a.draws || 1);
        const bWinRate = b.wins / (b.wins + b.losses + b.draws || 1);
        return bWinRate - aWinRate;
      default:
        return 0;
    }
  });

  const clearFilters = () => {
    setFilters({
      search: '',
      discipline_id: '',
      canton: '',
      skill_level: '',
      weight_min: '',
      weight_max: '',
      experience_min: '',
      premium_only: false,
    });
  };

  const getWinRate = (fighter: Fighter) => {
    const total = fighter.wins + fighter.losses + fighter.draws;
    if (total === 0) return 0;
    return ((fighter.wins / total) * 100).toFixed(0);
  };

  if (loading) {
    return (
      <div className="flex justify-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-black"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-slate-900 via-gray-900 to-slate-800 rounded-xl shadow-2xl p-8 text-white">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-3xl font-bold mb-2">Athlete Network</h2>
            <p className="text-gray-300">Connect with {fighters.length} athletes worldwide</p>
          </div>
          <div className="hidden md:flex items-center space-x-6 text-sm">
            <div className="text-center">
              <div className="text-2xl font-bold">{filteredFighters.length}</div>
              <div className="text-gray-400">Available</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold">{savedAthletes.size}</div>
              <div className="text-gray-400">Saved</div>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white border-2 border-gray-200 rounded-lg p-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Search athletes by name..."
              value={filters.search}
              onChange={(e) => setFilters(prev => ({ ...prev, search: e.target.value }))}
              className="w-full pl-10 pr-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-black focus:border-black"
            />
          </div>

          <div className="flex items-center space-x-3">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-black"
            >
              <option value="relevance">Most Relevant</option>
              <option value="experience">Most Experienced</option>
              <option value="record">Best Record</option>
            </select>

            <button
              onClick={() => setView(view === 'grid' ? 'list' : 'grid')}
              className="p-3 border-2 border-gray-300 rounded-lg hover:bg-gray-50"
            >
              <Filter className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="grid md:grid-cols-4 gap-4">
          <select
            value={filters.discipline_id}
            onChange={(e) => setFilters(prev => ({ ...prev, discipline_id: e.target.value }))}
            className="px-3 py-2 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-black"
          >
            <option value="">All Disciplines</option>
            {disciplines.map(d => (
              <option key={d.id} value={d.id}>{d.name}</option>
            ))}
          </select>

          <select
            value={filters.canton}
            onChange={(e) => setFilters(prev => ({ ...prev, canton: e.target.value }))}
            className="px-3 py-2 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-black"
          >
            <option value="">All Locations</option>
            {SWISS_CANTONS.map(c => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>

          <select
            value={filters.skill_level}
            onChange={(e) => setFilters(prev => ({ ...prev, skill_level: e.target.value }))}
            className="px-3 py-2 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-black"
          >
            <option value="">All Skill Levels</option>
            <option value="beginner">Beginner</option>
            <option value="intermediate">Intermediate</option>
            <option value="advanced">Advanced</option>
            <option value="professional">Professional</option>
          </select>

          <div className="flex items-center space-x-2">
            <input
              type="checkbox"
              id="premium-only"
              checked={filters.premium_only}
              onChange={(e) => setFilters(prev => ({ ...prev, premium_only: e.target.checked }))}
              className="w-4 h-4"
            />
            <label htmlFor="premium-only" className="text-sm font-medium text-gray-700 flex items-center space-x-1">
              <Star className="w-4 h-4 text-yellow-500" />
              <span>Premium Only</span>
            </label>
          </div>
        </div>

        {Object.values(filters).some(v => v !== '' && v !== false) && (
          <button
            onClick={clearFilters}
            className="mt-4 text-sm text-gray-600 hover:text-black font-medium"
          >
            Clear All Filters
          </button>
        )}
      </div>

      {sortedFighters.length === 0 ? (
        <div className="bg-gray-50 border-2 border-gray-200 rounded-lg p-12 text-center">
          <Users className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-xl font-bold text-gray-900 mb-2">No Athletes Found</h3>
          <p className="text-gray-600 mb-6">Try adjusting your filters to find more training partners</p>
          <button
            onClick={clearFilters}
            className="bg-black text-white px-6 py-3 hover:bg-gray-800 transition font-medium"
          >
            Clear Filters
          </button>
        </div>
      ) : (
        <div className={`grid gap-6 ${view === 'grid' ? 'md:grid-cols-2 lg:grid-cols-3' : 'grid-cols-1'}`}>
          {sortedFighters.map((fighter) => (
            <div
              key={fighter.id}
              className="bg-white border-2 border-gray-200 rounded-lg hover:border-black hover:shadow-lg transition group"
            >
              <div className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-1">
                      <h3 className="text-xl font-bold text-gray-900">
                        {fighter.profile.full_name}
                      </h3>
                      {fighter.profile.is_premium && (
                        <div className="bg-yellow-400 text-black text-xs px-2 py-0.5 rounded font-bold flex items-center space-x-1">
                          <Star className="w-3 h-3" />
                          <span>PRO</span>
                        </div>
                      )}
                    </div>
                    <div className="flex items-center text-sm text-gray-600">
                      <MapPin className="w-4 h-4 mr-1" />
                      <span>{fighter.profile.city}, {fighter.profile.canton}</span>
                    </div>
                  </div>

                  <button
                    onClick={() => toggleSaveAthlete(fighter.user_id)}
                    className={`p-2 rounded-lg transition ${
                      savedAthletes.has(fighter.user_id)
                        ? 'bg-yellow-400 text-white'
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}
                  >
                    <Bookmark className="w-5 h-5" fill={savedAthletes.has(fighter.user_id) ? 'currentColor' : 'none'} />
                  </button>
                </div>

                <div className="bg-gray-50 rounded-lg p-4 mb-4 space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-600">Discipline</span>
                    <span className="font-bold text-gray-900">{fighter.discipline.name}</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-600">Skill Level</span>
                    <span className="font-bold text-gray-900 capitalize">{fighter.skill_level}</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-600">Experience</span>
                    <span className="font-bold text-gray-900">{fighter.experience_years} years</span>
                  </div>
                  {fighter.weight_kg && (
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-600">Weight</span>
                      <span className="font-bold text-gray-900">{fighter.weight_kg} kg</span>
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-between mb-4 pb-4 border-b-2 border-gray-100">
                  <div className="text-center flex-1">
                    <div className="text-2xl font-bold text-green-600">{fighter.wins}</div>
                    <div className="text-xs text-gray-600">Wins</div>
                  </div>
                  <div className="text-center flex-1 border-x-2 border-gray-100">
                    <div className="text-2xl font-bold text-red-600">{fighter.losses}</div>
                    <div className="text-xs text-gray-600">Losses</div>
                  </div>
                  <div className="text-center flex-1">
                    <div className="text-2xl font-bold text-gray-600">{fighter.draws}</div>
                    <div className="text-xs text-gray-600">Draws</div>
                  </div>
                </div>

                <div className="bg-gradient-to-r from-green-50 to-emerald-50 border border-green-200 rounded-lg p-3 mb-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-green-900">Win Rate</span>
                    <span className="text-xl font-bold text-green-700">{getWinRate(fighter)}%</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => {
                      trackProfileView(fighter.user_id);
                      alert('Viewing full profile...');
                    }}
                    className="flex items-center justify-center space-x-2 px-4 py-2.5 border-2 border-black text-black rounded-lg hover:bg-black hover:text-white transition font-medium"
                  >
                    <Eye className="w-4 h-4" />
                    <span>View</span>
                  </button>
                  <button
                    onClick={() => sendConnectionRequest(fighter.user_id)}
                    className="flex items-center justify-center space-x-2 px-4 py-2.5 bg-black text-white rounded-lg hover:bg-gray-800 transition font-medium"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>Connect</span>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
