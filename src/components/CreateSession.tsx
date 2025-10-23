import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { Calendar, MapPin, Clock, Users, Award, Plus } from 'lucide-react';

const SWISS_CANTONS = [
  'Aargau', 'Appenzell Ausserrhoden', 'Appenzell Innerrhoden', 'Basel-Landschaft',
  'Basel-Stadt', 'Bern', 'Fribourg', 'Geneva', 'Glarus', 'Graubünden',
  'Jura', 'Lucerne', 'Neuchâtel', 'Nidwalden', 'Obwalden', 'Schaffhausen',
  'Schwyz', 'Solothurn', 'St. Gallen', 'Thurgau', 'Ticino', 'Uri',
  'Valais', 'Vaud', 'Zug', 'Zurich'
];

interface Discipline {
  id: string;
  name: string;
}

interface CreateSessionProps {
  onSessionCreated: () => void;
}

export default function CreateSession({ onSessionCreated }: CreateSessionProps) {
  const { user } = useAuth();
  const [disciplines, setDisciplines] = useState<Discipline[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    discipline_id: '',
    session_date: '',
    session_time: '',
    duration_minutes: 60,
    skill_level: 'any',
    max_participants: 10,
    city: '',
    canton: '',
    location_address: '',
  });

  useEffect(() => {
    loadDisciplines();
  }, []);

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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    setError('');
    setSuccess(false);
    setLoading(true);

    try {
      const sessionDateTime = new Date(`${formData.session_date}T${formData.session_time}`);

      if (sessionDateTime < new Date()) {
        throw new Error('Session date must be in the future');
      }

      const { error: insertError } = await supabase
        .from('sparring_sessions')
        .insert({
          organizer_id: user.id,
          discipline_id: formData.discipline_id,
          title: formData.title,
          description: formData.description || null,
          session_date: sessionDateTime.toISOString(),
          duration_minutes: formData.duration_minutes,
          skill_level: formData.skill_level,
          max_participants: formData.max_participants,
          city: formData.city,
          canton: formData.canton,
          location_address: formData.location_address || null,
          status: 'scheduled',
        });

      if (insertError) throw insertError;

      setSuccess(true);
      setFormData({
        title: '',
        description: '',
        discipline_id: '',
        session_date: '',
        session_time: '',
        duration_minutes: 60,
        skill_level: 'any',
        max_participants: 10,
        city: '',
        canton: '',
        location_address: '',
      });

      setTimeout(() => {
        onSessionCreated();
      }, 1500);
    } catch (err: any) {
      setError(err.message || 'Failed to create session');
    } finally {
      setLoading(false);
    }
  };

  const updateFormData = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  return (
    <div className="max-w-3xl mx-auto">
      <div className="bg-white border-2 border-black p-6 md:p-8">
        <div className="flex items-center space-x-3 mb-6">
          <div className="bg-black p-2">
            <Plus className="w-6 h-6 text-white" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-black">Create Sparring Session</h2>
            <p className="text-sm text-gray-600">Organize a training session in your area</p>
          </div>
        </div>

        {error && (
          <div className="mb-6 bg-white border-2 border-black text-black px-4 py-3 text-sm">
            {error}
          </div>
        )}

        {success && (
          <div className="mb-6 bg-white border-2 border-black text-black px-4 py-3 text-sm">
            Session created successfully! Redirecting...
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-black mb-2">
              Session Title
            </label>
            <input
              type="text"
              value={formData.title}
              onChange={(e) => updateFormData('title', e.target.value)}
              className="w-full px-4 py-2.5 border border-black focus:outline-none focus:ring-2 focus:ring-black"
              placeholder="e.g., Evening Muay Thai Sparring"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-black00 mb-2">
              Discipline
            </label>
            <select
              value={formData.discipline_id}
              onChange={(e) => updateFormData('discipline_id', e.target.value)}
              className="w-full px-4 py-2.5 border border-black focus:outline-none focus:ring-2 focus:ring-black"
              required
            >
              <option value="">Select a discipline</option>
              {disciplines.map(d => (
                <option key={d.id} value={d.id}>{d.name}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-black00 mb-2">
              Description (Optional)
            </label>
            <textarea
              value={formData.description}
              onChange={(e) => updateFormData('description', e.target.value)}
              className="w-full px-4 py-2.5 border border-black focus:outline-none focus:ring-2 focus:ring-black"
              rows={3}
              placeholder="Describe your sparring session, rules, or expectations..."
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-black00 mb-2">
                Date
              </label>
              <input
                type="date"
                value={formData.session_date}
                onChange={(e) => updateFormData('session_date', e.target.value)}
                className="w-full px-4 py-2.5 border border-black focus:outline-none focus:ring-2 focus:ring-black"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-black00 mb-2">
                Time
              </label>
              <input
                type="time"
                value={formData.session_time}
                onChange={(e) => updateFormData('session_time', e.target.value)}
                className="w-full px-4 py-2.5 border border-black focus:outline-none focus:ring-2 focus:ring-black"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-black00 mb-2">
                Duration (minutes)
              </label>
              <input
                type="number"
                value={formData.duration_minutes}
                onChange={(e) => updateFormData('duration_minutes', parseInt(e.target.value))}
                className="w-full px-4 py-2.5 border border-black focus:outline-none focus:ring-2 focus:ring-black"
                min="15"
                step="15"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-black00 mb-2">
                Max Participants
              </label>
              <input
                type="number"
                value={formData.max_participants}
                onChange={(e) => updateFormData('max_participants', parseInt(e.target.value))}
                className="w-full px-4 py-2.5 border border-black focus:outline-none focus:ring-2 focus:ring-black"
                min="2"
                max="50"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-black00 mb-2">
              Skill Level
            </label>
            <select
              value={formData.skill_level}
              onChange={(e) => updateFormData('skill_level', e.target.value)}
              className="w-full px-4 py-2.5 border border-black focus:outline-none focus:ring-2 focus:ring-black"
              required
            >
              <option value="any">Any Level</option>
              <option value="beginner">Beginner</option>
              <option value="intermediate">Intermediate</option>
              <option value="advanced">Advanced</option>
            </select>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-black00 mb-2">
                Canton
              </label>
              <select
                value={formData.canton}
                onChange={(e) => updateFormData('canton', e.target.value)}
                className="w-full px-4 py-2.5 border border-black focus:outline-none focus:ring-2 focus:ring-black"
                required
              >
                <option value="">Select canton</option>
                {SWISS_CANTONS.map(c => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-black00 mb-2">
                City
              </label>
              <input
                type="text"
                value={formData.city}
                onChange={(e) => updateFormData('city', e.target.value)}
                className="w-full px-4 py-2.5 border border-black focus:outline-none focus:ring-2 focus:ring-black"
                placeholder="e.g., Zurich"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-black00 mb-2">
              Location Address (Optional)
            </label>
            <input
              type="text"
              value={formData.location_address}
              onChange={(e) => updateFormData('location_address', e.target.value)}
              className="w-full px-4 py-2.5 border border-black focus:outline-none focus:ring-2 focus:ring-black"
              placeholder="e.g., Main Street Gym, 123 Main St"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-black hover:bg-gray-800 text-white font-semibold py-3 px-4 transition disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? 'Creating...' : 'Create Session'}
          </button>
        </form>
      </div>
    </div>
  );
}
