import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { User, Award, Plus, Edit, Trash2 } from 'lucide-react';

interface Discipline {
  id: string;
  name: string;
}

interface FighterProfileData {
  id: string;
  discipline_id: string;
  skill_level: string;
  weight_kg: number | null;
  height_cm: number | null;
  experience_years: number;
  wins: number;
  losses: number;
  draws: number;
  is_available: boolean;
  discipline: {
    name: string;
  };
}

interface Profile {
  id: string;
  full_name: string;
  canton: string;
  city: string;
}

interface FighterProfileProps {
  profile: Profile | null;
  onProfileUpdated: () => void;
}

export default function FighterProfile({ profile, onProfileUpdated }: FighterProfileProps) {
  const { user } = useAuth();
  const [disciplines, setDisciplines] = useState<Discipline[]>([]);
  const [fighterProfiles, setFighterProfiles] = useState<FighterProfileData[]>([]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [formData, setFormData] = useState({
    discipline_id: '',
    skill_level: 'beginner',
    weight_kg: '',
    height_cm: '',
    experience_years: 0,
    is_available: true,
  });

  useEffect(() => {
    loadDisciplines();
    loadFighterProfiles();
  }, [user]);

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

  const loadFighterProfiles = async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from('fighter_profiles')
        .select(`
          *,
          discipline:martial_arts_disciplines(name)
        `)
        .eq('user_id', user.id);

      if (error) throw error;
      setFighterProfiles(data || []);
    } catch (err) {
      console.error('Error loading fighter profiles:', err);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    setError('');
    setLoading(true);

    try {
      const { error: insertError } = await supabase
        .from('fighter_profiles')
        .insert({
          user_id: user.id,
          discipline_id: formData.discipline_id,
          skill_level: formData.skill_level,
          weight_kg: formData.weight_kg ? parseFloat(formData.weight_kg) : null,
          height_cm: formData.height_cm ? parseInt(formData.height_cm) : null,
          experience_years: formData.experience_years,
          is_available: formData.is_available,
        });

      if (insertError) throw insertError;

      setFormData({
        discipline_id: '',
        skill_level: 'beginner',
        weight_kg: '',
        height_cm: '',
        experience_years: 0,
        is_available: true,
      });
      setShowAddForm(false);
      await loadFighterProfiles();
    } catch (err: any) {
      setError(err.message || 'Failed to add fighter profile');
    } finally {
      setLoading(false);
    }
  };

  const deleteProfile = async (profileId: string) => {
    if (!confirm('Are you sure you want to delete this fighter profile?')) return;

    try {
      const { error } = await supabase
        .from('fighter_profiles')
        .delete()
        .eq('id', profileId);

      if (error) throw error;
      await loadFighterProfiles();
    } catch (err) {
      console.error('Error deleting profile:', err);
    }
  };

  const toggleAvailability = async (profileId: string, currentStatus: boolean) => {
    try {
      const { error } = await supabase
        .from('fighter_profiles')
        .update({ is_available: !currentStatus })
        .eq('id', profileId);

      if (error) throw error;
      await loadFighterProfiles();
    } catch (err) {
      console.error('Error updating availability:', err);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="bg-white rounded-xl shadow-sm border border-black200 p-6">
        <div className="flex items-center space-x-4 mb-6">
          <div className="bg-black p-4 rounded-full">
            <User className="w-8 h-8 text-white" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-gray-900">{profile?.full_name}</h2>
            <p className="text-gray-600">{profile?.city}, {profile?.canton}</p>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-black200 p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-bold text-gray-900">Fighter Profiles</h3>
          {!showAddForm && (
            <button
              onClick={() => setShowAddForm(true)}
              className="flex items-center space-x-2 px-4 py-2 bg-black text-white rounded-lg hover:bg-gray-800 transition"
            >
              <Plus className="w-4 h-4" />
              <span>Add Discipline</span>
            </button>
          )}
        </div>

        {showAddForm && (
          <div className="mb-6 p-4 bg-gray-50 rounded-lg border border-black200">
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">
                    Discipline
                  </label>
                  <select
                    value={formData.discipline_id}
                    onChange={(e) => setFormData({ ...formData, discipline_id: e.target.value })}
                    className="w-full px-3 py-2 border border-black300 rounded-lg focus:outline-none focus:ring-2 focus:ring-black"
                    required
                  >
                    <option value="">Select discipline</option>
                    {disciplines.map(d => (
                      <option key={d.id} value={d.id}>{d.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">
                    Skill Level
                  </label>
                  <select
                    value={formData.skill_level}
                    onChange={(e) => setFormData({ ...formData, skill_level: e.target.value })}
                    className="w-full px-3 py-2 border border-black300 rounded-lg focus:outline-none focus:ring-2 focus:ring-black"
                    required
                  >
                    <option value="beginner">Beginner</option>
                    <option value="intermediate">Intermediate</option>
                    <option value="advanced">Advanced</option>
                    <option value="professional">Professional</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">
                    Weight (kg)
                  </label>
                  <input
                    type="number"
                    value={formData.weight_kg}
                    onChange={(e) => setFormData({ ...formData, weight_kg: e.target.value })}
                    className="w-full px-3 py-2 border border-black300 rounded-lg focus:outline-none focus:ring-2 focus:ring-black"
                    step="0.1"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">
                    Height (cm)
                  </label>
                  <input
                    type="number"
                    value={formData.height_cm}
                    onChange={(e) => setFormData({ ...formData, height_cm: e.target.value })}
                    className="w-full px-3 py-2 border border-black300 rounded-lg focus:outline-none focus:ring-2 focus:ring-black"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">
                    Experience (years)
                  </label>
                  <input
                    type="number"
                    value={formData.experience_years}
                    onChange={(e) => setFormData({ ...formData, experience_years: parseInt(e.target.value) })}
                    className="w-full px-3 py-2 border border-black300 rounded-lg focus:outline-none focus:ring-2 focus:ring-black"
                    min="0"
                    required
                  />
                </div>

                <div className="flex items-center">
                  <input
                    type="checkbox"
                    id="available"
                    checked={formData.is_available}
                    onChange={(e) => setFormData({ ...formData, is_available: e.target.checked })}
                    className="w-4 h-4 text-white focus:ring-black border-black300 rounded"
                  />
                  <label htmlFor="available" className="ml-2 text-sm text-gray-700">
                    Available for sparring
                  </label>
                </div>
              </div>

              {error && (
                <div className="bg-red-50 border border-red-200 text-red-800 px-3 py-2 rounded text-sm">
                  {error}
                </div>
              )}

              <div className="flex space-x-3">
                <button
                  type="submit"
                  disabled={loading}
                  className="px-4 py-2 bg-black text-white rounded-lg hover:bg-gray-800 transition disabled:opacity-50"
                >
                  {loading ? 'Adding...' : 'Add Profile'}
                </button>
                <button
                  type="button"
                  onClick={() => setShowAddForm(false)}
                  className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}

        {fighterProfiles.length === 0 ? (
          <div className="text-center py-12">
            <Award className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-600">No fighter profiles yet. Add your first discipline!</p>
          </div>
        ) : (
          <div className="space-y-4">
            {fighterProfiles.map((fp) => (
              <div
                key={fp.id}
                className="border border-black200 rounded-lg p-4 hover:border-black300 transition"
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-2">
                      <h4 className="text-lg font-bold text-gray-900">{fp.discipline.name}</h4>
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${
                        fp.is_available
                          ? 'bg-green-100 text-green-800'
                          : 'bg-gray-100 text-gray-800'
                      }`}>
                        {fp.is_available ? 'Available' : 'Not Available'}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                      <div>
                        <span className="text-gray-600">Skill:</span>
                        <span className="ml-1 font-medium capitalize">{fp.skill_level}</span>
                      </div>
                      <div>
                        <span className="text-gray-600">Experience:</span>
                        <span className="ml-1 font-medium">{fp.experience_years} years</span>
                      </div>
                      {fp.weight_kg && (
                        <div>
                          <span className="text-gray-600">Weight:</span>
                          <span className="ml-1 font-medium">{fp.weight_kg} kg</span>
                        </div>
                      )}
                      {fp.height_cm && (
                        <div>
                          <span className="text-gray-600">Height:</span>
                          <span className="ml-1 font-medium">{fp.height_cm} cm</span>
                        </div>
                      )}
                    </div>

                    <div className="mt-2 text-sm">
                      <span className="text-gray-600">Record:</span>
                      <span className="ml-1 font-medium">
                        {fp.wins}W - {fp.losses}L - {fp.draws}D
                      </span>
                    </div>
                  </div>

                  <div className="flex space-x-2">
                    <button
                      onClick={() => toggleAvailability(fp.id, fp.is_available)}
                      className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition"
                      title="Toggle availability"
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => deleteProfile(fp.id)}
                      className="p-2 text-white hover:text-red-700 hover:bg-red-50 rounded-lg transition"
                      title="Delete profile"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
