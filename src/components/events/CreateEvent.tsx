import { useState, useEffect } from 'react';
import { X, Plus, Trash2 } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';
import { EventType, SkillLevel, WeightClass, GymVenue } from '../../types/events';

interface CreateEventProps {
  onClose: () => void;
  onSuccess: () => void;
}

export default function CreateEvent({ onClose, onSuccess }: CreateEventProps) {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [venues, setVenues] = useState<GymVenue[]>([]);

  const [formData, setFormData] = useState({
    event_type: 'sparring' as EventType,
    title: '',
    description: '',
    event_date: '',
    event_time: '',
    duration_minutes: 120,
    venue_id: '',
    skill_level: ['beginner'] as SkillLevel[],
    max_participants: 20,
    entry_fee: 0,
    requires_medical: true,
    requires_insurance: true,
    requires_waiver: true,
    rules: '',
    prize_details: '',
  });

  const [weightClasses, setWeightClasses] = useState<WeightClass[]>([]);
  const [equipment, setEquipment] = useState<string[]>([]);
  const [newEquipment, setNewEquipment] = useState('');

  useEffect(() => {
    loadVenues();
  }, []);

  const loadVenues = async () => {
    const { data } = await supabase.from('gym_venues').select('*').order('name');
    setVenues(data || []);
  };

  const addWeightClass = () => {
    setWeightClasses([
      ...weightClasses,
      { min: 0, max: 0, unit: 'kg', name: '' },
    ]);
  };

  const removeWeightClass = (index: number) => {
    setWeightClasses(weightClasses.filter((_, i) => i !== index));
  };

  const updateWeightClass = (index: number, field: keyof WeightClass, value: any) => {
    const updated = [...weightClasses];
    updated[index] = { ...updated[index], [field]: value };
    setWeightClasses(updated);
  };

  const addEquipment = () => {
    if (newEquipment.trim()) {
      setEquipment([...equipment, newEquipment.trim()]);
      setNewEquipment('');
    }
  };

  const removeEquipment = (index: number) => {
    setEquipment(equipment.filter((_, i) => i !== index));
  };

  const toggleSkillLevel = (level: SkillLevel) => {
    if (formData.skill_level.includes(level)) {
      setFormData({
        ...formData,
        skill_level: formData.skill_level.filter((l) => l !== level),
      });
    } else {
      setFormData({
        ...formData,
        skill_level: [...formData.skill_level, level],
      });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    setLoading(true);

    try {
      const eventDateTime = new Date(`${formData.event_date}T${formData.event_time}`);

      const { error } = await supabase.from('events').insert({
        created_by: user.id,
        event_type: formData.event_type,
        title: formData.title,
        description: formData.description,
        event_date: eventDateTime.toISOString(),
        duration_minutes: formData.duration_minutes,
        venue_id: formData.venue_id || null,
        skill_level: formData.skill_level,
        weight_classes: weightClasses,
        required_equipment: equipment,
        max_participants: formData.max_participants,
        entry_fee: formData.entry_fee,
        status: 'open',
        requires_medical: formData.requires_medical,
        requires_insurance: formData.requires_insurance,
        requires_waiver: formData.requires_waiver,
        rules: formData.rules,
        prize_details: formData.prize_details,
      });

      if (error) throw error;

      onSuccess();
    } catch (err) {
      console.error('Error creating event:', err);
      alert('Failed to create event. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 overflow-y-auto">
      <div className="bg-white rounded-xl max-w-4xl w-full my-8">
        <div className="bg-black text-white p-6 rounded-t-xl flex justify-between items-center">
          <h2 className="text-2xl font-bold">Create New Event</h2>
          <button onClick={onClose} className="text-white hover:text-gray-300">
            <X className="w-6 h-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6 max-h-[calc(100vh-200px)] overflow-y-auto">
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Event Type *</label>
              <select
                required
                value={formData.event_type}
                onChange={(e) => setFormData({ ...formData, event_type: e.target.value as EventType })}
                className="w-full px-4 py-2 border-2 border-gray-300 rounded focus:ring-2 focus:ring-black focus:border-black"
              >
                <option value="sparring">Sparring Session</option>
                <option value="amateur_fight">Amateur Fight</option>
                <option value="professional_bout">Professional Bout</option>
                <option value="tournament">Tournament</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Title *</label>
              <input
                type="text"
                required
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                className="w-full px-4 py-2 border-2 border-gray-300 rounded focus:ring-2 focus:ring-black focus:border-black"
                placeholder="Friday Night Fights"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              rows={3}
              className="w-full px-4 py-2 border-2 border-gray-300 rounded focus:ring-2 focus:ring-black focus:border-black"
              placeholder="Describe the event..."
            />
          </div>

          <div className="grid md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Date *</label>
              <input
                type="date"
                required
                value={formData.event_date}
                onChange={(e) => setFormData({ ...formData, event_date: e.target.value })}
                className="w-full px-4 py-2 border-2 border-gray-300 rounded focus:ring-2 focus:ring-black focus:border-black"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Time *</label>
              <input
                type="time"
                required
                value={formData.event_time}
                onChange={(e) => setFormData({ ...formData, event_time: e.target.value })}
                className="w-full px-4 py-2 border-2 border-gray-300 rounded focus:ring-2 focus:ring-black focus:border-black"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Duration (min) *</label>
              <input
                type="number"
                required
                value={formData.duration_minutes}
                onChange={(e) => setFormData({ ...formData, duration_minutes: parseInt(e.target.value) })}
                className="w-full px-4 py-2 border-2 border-gray-300 rounded focus:ring-2 focus:ring-black focus:border-black"
              />
            </div>
          </div>

          <div className="grid md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Venue</label>
              <select
                value={formData.venue_id}
                onChange={(e) => setFormData({ ...formData, venue_id: e.target.value })}
                className="w-full px-4 py-2 border-2 border-gray-300 rounded focus:ring-2 focus:ring-black focus:border-black"
              >
                <option value="">No venue</option>
                {venues.map((venue) => (
                  <option key={venue.id} value={venue.id}>
                    {venue.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Max Participants *</label>
              <input
                type="number"
                required
                value={formData.max_participants}
                onChange={(e) => setFormData({ ...formData, max_participants: parseInt(e.target.value) })}
                className="w-full px-4 py-2 border-2 border-gray-300 rounded focus:ring-2 focus:ring-black focus:border-black"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Entry Fee ($)</label>
              <input
                type="number"
                step="0.01"
                value={formData.entry_fee}
                onChange={(e) => setFormData({ ...formData, entry_fee: parseFloat(e.target.value) })}
                className="w-full px-4 py-2 border-2 border-gray-300 rounded focus:ring-2 focus:ring-black focus:border-black"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Skill Levels *</label>
            <div className="flex flex-wrap gap-3">
              {(['beginner', 'intermediate', 'advanced'] as SkillLevel[]).map((level) => (
                <label key={level} className="flex items-center space-x-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.skill_level.includes(level)}
                    onChange={() => toggleSkillLevel(level)}
                    className="w-4 h-4"
                  />
                  <span className="text-gray-700 capitalize">{level}</span>
                </label>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Weight Classes</label>
            <div className="space-y-2">
              {weightClasses.map((wc, idx) => (
                <div key={idx} className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Name (optional)"
                    value={wc.name}
                    onChange={(e) => updateWeightClass(idx, 'name', e.target.value)}
                    className="flex-1 px-3 py-2 border-2 border-gray-300 rounded"
                  />
                  <input
                    type="number"
                    placeholder="Min"
                    value={wc.min}
                    onChange={(e) => updateWeightClass(idx, 'min', parseFloat(e.target.value))}
                    className="w-24 px-3 py-2 border-2 border-gray-300 rounded"
                  />
                  <input
                    type="number"
                    placeholder="Max"
                    value={wc.max}
                    onChange={(e) => updateWeightClass(idx, 'max', parseFloat(e.target.value))}
                    className="w-24 px-3 py-2 border-2 border-gray-300 rounded"
                  />
                  <select
                    value={wc.unit}
                    onChange={(e) => updateWeightClass(idx, 'unit', e.target.value)}
                    className="w-20 px-3 py-2 border-2 border-gray-300 rounded"
                  >
                    <option value="kg">kg</option>
                    <option value="lbs">lbs</option>
                  </select>
                  <button
                    type="button"
                    onClick={() => removeWeightClass(idx)}
                    className="p-2 text-red-600 hover:bg-red-50"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
              ))}
              <button
                type="button"
                onClick={addWeightClass}
                className="flex items-center space-x-2 text-black hover:text-gray-600"
              >
                <Plus className="w-5 h-5" />
                <span>Add Weight Class</span>
              </button>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Required Equipment</label>
            <div className="space-y-2">
              <div className="flex flex-wrap gap-2">
                {equipment.map((eq, idx) => (
                  <span
                    key={idx}
                    className="inline-flex items-center space-x-1 px-3 py-1 bg-gray-100 text-gray-700 text-sm border border-gray-300"
                  >
                    <span>{eq}</span>
                    <button type="button" onClick={() => removeEquipment(idx)} className="text-red-600">
                      <X className="w-4 h-4" />
                    </button>
                  </span>
                ))}
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newEquipment}
                  onChange={(e) => setNewEquipment(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addEquipment())}
                  className="flex-1 px-3 py-2 border-2 border-gray-300 rounded"
                  placeholder="e.g., Gloves, Mouthguard"
                />
                <button
                  type="button"
                  onClick={addEquipment}
                  className="px-4 py-2 bg-gray-200 text-gray-700 hover:bg-gray-300"
                >
                  Add
                </button>
              </div>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Safety Requirements</label>
            <div className="space-y-2">
              <label className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  checked={formData.requires_medical}
                  onChange={(e) => setFormData({ ...formData, requires_medical: e.target.checked })}
                  className="w-4 h-4"
                />
                <span className="text-gray-700">Require medical clearance</span>
              </label>
              <label className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  checked={formData.requires_insurance}
                  onChange={(e) => setFormData({ ...formData, requires_insurance: e.target.checked })}
                  className="w-4 h-4"
                />
                <span className="text-gray-700">Require insurance verification</span>
              </label>
              <label className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  checked={formData.requires_waiver}
                  onChange={(e) => setFormData({ ...formData, requires_waiver: e.target.checked })}
                  className="w-4 h-4"
                />
                <span className="text-gray-700">Require liability waiver</span>
              </label>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Rules</label>
            <textarea
              value={formData.rules}
              onChange={(e) => setFormData({ ...formData, rules: e.target.value })}
              rows={4}
              className="w-full px-4 py-2 border-2 border-gray-300 rounded focus:ring-2 focus:ring-black focus:border-black"
              placeholder="Event rules and regulations..."
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Prize Details</label>
            <textarea
              value={formData.prize_details}
              onChange={(e) => setFormData({ ...formData, prize_details: e.target.value })}
              rows={3}
              className="w-full px-4 py-2 border-2 border-gray-300 rounded focus:ring-2 focus:ring-black focus:border-black"
              placeholder="Prize information..."
            />
          </div>

          <div className="flex space-x-4 pt-4 border-t">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 bg-white text-gray-700 py-3 px-6 border-2 border-gray-300 hover:bg-gray-50 transition font-medium"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 bg-black text-white py-3 px-6 hover:bg-gray-800 transition font-medium disabled:opacity-50"
            >
              {loading ? 'Creating...' : 'Create Event'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
