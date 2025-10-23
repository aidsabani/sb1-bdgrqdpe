import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { Users, Award, MapPin, Target, MessageCircle } from 'lucide-react';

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

export default function FindFighters() {
  const { user } = useAuth();
  const [fighters, setFighters] = useState<Fighter[]>([]);
  const [disciplines, setDisciplines] = useState<Discipline[]>([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    discipline_id: '',
    canton: '',
    skill_level: '',
  });

  useEffect(() => {
    loadDisciplines();
    loadFighters();
  }, [filters, user]);

  const loadDisciplines = async () => {
    try {
      const { data, error } = await supabase
        .from('martial_arts_disciplines')
        .select('id, name')
        .order('name');

      if (error) throw error;
      setDisciplines(data || []);
    } catch (err) {
      console.error('Error loading disciplines:', err);
    }
  };

  const loadFighters = async () => {
    if (!user) return;

    try {
      setLoading(true);

      let query = supabase
        .from('fighter_profiles')
        .select(`
          *,
          discipline:martial_arts_disciplines(id, name),
          profile:profiles!user_id(full_name, city, canton)
        `)
        .eq('is_available', true)
        .neq('user_id', user.id);

      if (filters.discipline_id) {
        query = query.eq('discipline_id', filters.discipline_id);
      }

      if (filters.skill_level) {
        query = query.eq('skill_level', filters.skill_level);
      }

      const { data, error } = await query;

      if (error) throw error;

      let filteredData = data || [];

      if (filters.canton) {
        filteredData = filteredData.filter(
          (f: any) => f.profile.canton === filters.canton
        );
      }

      setFighters(filteredData);
    } catch (err) {
      console.error('Error loading fighters:', err);
    } finally {
      setLoading(false);
    }
  };

  const updateFilter = (field: string, value: string) => {
    setFilters(prev => ({ ...prev, [field]: value }));
  };

  const clearFilters = () => {
    setFilters({
      discipline_id: '',
      canton: '',
      skill_level: '',
    });
  };

  if (loading) {
    return (
      <div className="flex justify-center py-12">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-red-600"></div>
      </div>
    );
  }

  return (
    <div>
      <div className="bg-white rounded-xl shadow-sm border border-black200 p-6 mb-6">
        <h2 className="text-xl font-bold text-gray-900 mb-4">Find Training Partners</h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Discipline
            </label>
            <select
              value={filters.discipline_id}
              onChange={(e) => updateFilter('discipline_id', e.target.value)}
              className="w-full px-3 py-2 border border-black300 rounded-lg focus:outline-none focus:ring-2 focus:ring-black"
            >
              <option value="">All Disciplines</option>
              {disciplines.map(d => (
                <option key={d.id} value={d.id}>{d.name}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Canton
            </label>
            <select
              value={filters.canton}
              onChange={(e) => updateFilter('canton', e.target.value)}
              className="w-full px-3 py-2 border border-black300 rounded-lg focus:outline-none focus:ring-2 focus:ring-black"
            >
              <option value="">All Cantons</option>
              {SWISS_CANTONS.map(c => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Skill Level
            </label>
            <select
              value={filters.skill_level}
              onChange={(e) => updateFilter('skill_level', e.target.value)}
              className="w-full px-3 py-2 border border-black300 rounded-lg focus:outline-none focus:ring-2 focus:ring-black"
            >
              <option value="">All Levels</option>
              <option value="beginner">Beginner</option>
              <option value="intermediate">Intermediate</option>
              <option value="advanced">Advanced</option>
              <option value="professional">Professional</option>
            </select>
          </div>
        </div>

        {(filters.discipline_id || filters.canton || filters.skill_level) && (
          <button
            onClick={clearFilters}
            className="mt-4 text-sm text-white600 hover:text-white700 font-medium"
          >
            Clear Filters
          </button>
        )}
      </div>

      {fighters.length === 0 ? (
        <div className="bg-white rounded-xl shadow-sm border border-black200 p-12 text-center">
          <Users className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">No fighters found</h3>
          <p className="text-gray-600">
            Try adjusting your filters to find available training partners.
          </p>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {fighters.map((fighter) => (
            <div
              key={fighter.id}
              className="bg-white rounded-xl shadow-sm border border-black200 hover:shadow-md transition overflow-hidden"
            >
              <div className="p-6">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1">
                    <h3 className="text-lg font-bold text-gray-900 mb-1">
                      {fighter.profile.full_name}
                    </h3>
                    <div className="flex items-center text-sm text-gray-600 mb-2">
                      <MapPin className="w-3.5 h-3.5 mr-1" />
                      <span>{fighter.profile.city}, {fighter.profile.canton}</span>
                    </div>
                  </div>
                  <div className="bg-black100 p-2 rounded-lg">
                    <Award className="w-5 h-5 text-white600" />
                  </div>
                </div>

                <div className="space-y-2 mb-4">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-600">Discipline:</span>
                    <span className="font-medium text-gray-900">{fighter.discipline.name}</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-600">Skill Level:</span>
                    <span className="font-medium text-gray-900 capitalize">{fighter.skill_level}</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-600">Experience:</span>
                    <span className="font-medium text-gray-900">{fighter.experience_years} years</span>
                  </div>
                  {fighter.weight_kg && (
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-600">Weight:</span>
                      <span className="font-medium text-gray-900">{fighter.weight_kg} kg</span>
                    </div>
                  )}
                </div>

                <div className="pt-3 border-t border-black200">
                  <div className="text-sm text-center">
                    <span className="text-gray-600">Record: </span>
                    <span className="font-semibold text-gray-900">
                      {fighter.wins}W - {fighter.losses}L - {fighter.draws}D
                    </span>
                  </div>
                </div>

                <button
                  className="w-full mt-4 flex items-center justify-center space-x-2 px-4 py-2.5 bg-black600 text-white rounded-lg hover:bg-black700 transition"
                  onClick={() => alert('Messaging feature coming soon!')}
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Request Sparring</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
