import { useState, useEffect } from 'react';
import {
  X,
  Calendar,
  Clock,
  MapPin,
  Users,
  DollarSign,
  Shield,
  AlertCircle,
  CheckCircle,
  Award,
  FileText,
} from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { Event, EventRegistration, MedicalClearance, InsuranceRecord } from '../../types/events';
import { useAuth } from '../../contexts/AuthContext';

interface EventDetailsProps {
  event: Event;
  onClose: () => void;
  onRegisterSuccess: () => void;
}

export default function EventDetails({ event, onClose, onRegisterSuccess }: EventDetailsProps) {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [existingRegistration, setExistingRegistration] = useState<EventRegistration | null>(null);
  const [medicalClearance, setMedicalClearance] = useState<MedicalClearance | null>(null);
  const [insurance, setInsurance] = useState<InsuranceRecord | null>(null);
  const [showRegisterForm, setShowRegisterForm] = useState(false);

  const [formData, setFormData] = useState({
    weight_at_registration: '',
    selected_weight_class: '',
    emergency_contact_name: '',
    emergency_contact_phone: '',
    notes: '',
  });

  useEffect(() => {
    checkExistingRegistration();
    loadSafetyRecords();
  }, [event.id, user]);

  const checkExistingRegistration = async () => {
    if (!user) return;

    const { data } = await supabase
      .from('event_registrations')
      .select('*')
      .eq('event_id', event.id)
      .eq('user_id', user.id)
      .maybeSingle();

    setExistingRegistration(data);
  };

  const loadSafetyRecords = async () => {
    if (!user) return;

    const [medicalRes, insuranceRes] = await Promise.all([
      supabase
        .from('medical_clearances')
        .select('*')
        .eq('user_id', user.id)
        .eq('is_valid', true)
        .gte('expiry_date', new Date().toISOString().split('T')[0])
        .order('expiry_date', { ascending: false })
        .limit(1)
        .maybeSingle(),
      supabase
        .from('insurance_records')
        .select('*')
        .eq('user_id', user.id)
        .eq('is_verified', true)
        .gte('expiry_date', new Date().toISOString().split('T')[0])
        .order('expiry_date', { ascending: false })
        .limit(1)
        .maybeSingle(),
    ]);

    setMedicalClearance(medicalRes.data);
    setInsurance(insuranceRes.data);
  };

  const canRegister = () => {
    if (!user) return false;
    if (existingRegistration) return false;
    if (event.status !== 'open') return false;
    if (event.current_participants! >= event.max_participants) return false;

    if (event.requires_medical && !medicalClearance) return false;
    if (event.requires_insurance && !insurance) return false;

    return true;
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !canRegister()) return;

    setLoading(true);

    try {
      const { error } = await supabase.from('event_registrations').insert({
        event_id: event.id,
        user_id: user.id,
        weight_at_registration: parseFloat(formData.weight_at_registration) || null,
        selected_weight_class: formData.selected_weight_class || null,
        emergency_contact_name: formData.emergency_contact_name,
        emergency_contact_phone: formData.emergency_contact_phone,
        medical_clearance_id: medicalClearance?.id || null,
        insurance_id: insurance?.id || null,
        notes: formData.notes,
        registration_status: 'pending',
        payment_status: event.entry_fee > 0 ? 'pending' : 'waived',
      });

      if (error) throw error;

      onRegisterSuccess();
    } catch (err) {
      console.error('Error registering:', err);
      alert('Failed to register. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const getSafetyStatus = () => {
    const issues = [];
    if (event.requires_medical && !medicalClearance) {
      issues.push('Medical clearance required');
    }
    if (event.requires_insurance && !insurance) {
      issues.push('Insurance verification required');
    }
    return issues;
  };

  const safetyIssues = getSafetyStatus();

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 overflow-y-auto">
      <div className="bg-white rounded-xl max-w-4xl w-full my-8">
        <div className="bg-gradient-to-r from-gray-900 to-gray-700 text-white p-6 rounded-t-xl">
          <div className="flex justify-between items-start">
            <div>
              <div className="inline-block px-3 py-1 bg-white/20 rounded text-sm font-medium mb-2">
                {event.event_type.replace('_', ' ').toUpperCase()}
              </div>
              <h2 className="text-3xl font-bold">{event.title}</h2>
              <p className="text-gray-300 mt-2">{event.description}</p>
            </div>
            <button
              onClick={onClose}
              className="text-white hover:text-gray-300 transition"
            >
              <X className="w-6 h-6" />
            </button>
          </div>
        </div>

        <div className="p-6 space-y-6">
          <div className="grid md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <h3 className="font-bold text-lg text-gray-900">Event Details</h3>

              <div className="space-y-3">
                <div className="flex items-center space-x-3 text-gray-700">
                  <Calendar className="w-5 h-5 text-gray-500" />
                  <div>
                    <p className="text-sm text-gray-500">Date & Time</p>
                    <p className="font-medium">
                      {new Date(event.event_date).toLocaleDateString('en-US', {
                        weekday: 'long',
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric',
                      })}
                    </p>
                    <p className="text-sm">
                      {new Date(event.event_date).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </p>
                  </div>
                </div>

                <div className="flex items-center space-x-3 text-gray-700">
                  <Clock className="w-5 h-5 text-gray-500" />
                  <div>
                    <p className="text-sm text-gray-500">Duration</p>
                    <p className="font-medium">{event.duration_minutes} minutes</p>
                  </div>
                </div>

                {event.venue && (
                  <div className="flex items-center space-x-3 text-gray-700">
                    <MapPin className="w-5 h-5 text-gray-500" />
                    <div>
                      <p className="text-sm text-gray-500">Venue</p>
                      <p className="font-medium">{event.venue.name}</p>
                      <p className="text-sm">Capacity: {event.venue.capacity} people</p>
                    </div>
                  </div>
                )}

                <div className="flex items-center space-x-3 text-gray-700">
                  <Users className="w-5 h-5 text-gray-500" />
                  <div>
                    <p className="text-sm text-gray-500">Participants</p>
                    <p className="font-medium">
                      {event.current_participants} / {event.max_participants} registered
                    </p>
                  </div>
                </div>

                {event.entry_fee > 0 && (
                  <div className="flex items-center space-x-3 text-gray-700">
                    <DollarSign className="w-5 h-5 text-gray-500" />
                    <div>
                      <p className="text-sm text-gray-500">Entry Fee</p>
                      <p className="font-medium">${event.entry_fee}</p>
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="space-y-4">
              <h3 className="font-bold text-lg text-gray-900">Requirements</h3>

              <div className="space-y-3">
                <div>
                  <p className="text-sm text-gray-500 mb-2">Skill Level</p>
                  <div className="flex flex-wrap gap-2">
                    {event.skill_level.map((level) => (
                      <span
                        key={level}
                        className="px-3 py-1 bg-gray-100 text-gray-800 text-sm font-medium border border-gray-300"
                      >
                        {level.charAt(0).toUpperCase() + level.slice(1)}
                      </span>
                    ))}
                  </div>
                </div>

                {event.weight_classes && event.weight_classes.length > 0 && (
                  <div>
                    <p className="text-sm text-gray-500 mb-2">Weight Classes</p>
                    <div className="flex flex-wrap gap-2">
                      {event.weight_classes.map((wc: any, idx: number) => (
                        <span
                          key={idx}
                          className="px-3 py-1 bg-blue-50 text-blue-800 text-sm font-medium border border-blue-200"
                        >
                          {wc.name || `${wc.min}-${wc.max} ${wc.unit}`}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {event.required_equipment && event.required_equipment.length > 0 && (
                  <div>
                    <p className="text-sm text-gray-500 mb-2">Required Equipment</p>
                    <div className="flex flex-wrap gap-2">
                      {event.required_equipment.map((eq) => (
                        <span
                          key={eq}
                          className="px-3 py-1 bg-gray-100 text-gray-700 text-sm border border-gray-300"
                        >
                          {eq}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                <div className="bg-yellow-50 border-2 border-yellow-200 p-4 rounded-lg">
                  <div className="flex items-start space-x-2">
                    <Shield className="w-5 h-5 text-yellow-600 mt-0.5" />
                    <div>
                      <p className="font-medium text-yellow-900 text-sm">Safety Requirements</p>
                      <ul className="text-sm text-yellow-800 mt-1 space-y-1">
                        {event.requires_medical && <li>Medical clearance required</li>}
                        {event.requires_insurance && <li>Insurance verification required</li>}
                        {event.requires_waiver && <li>Liability waiver must be signed</li>}
                      </ul>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {event.rules && (
            <div className="bg-gray-50 border-2 border-gray-200 rounded-lg p-4">
              <div className="flex items-center space-x-2 mb-2">
                <FileText className="w-5 h-5 text-gray-700" />
                <h4 className="font-bold text-gray-900">Rules</h4>
              </div>
              <p className="text-sm text-gray-700 whitespace-pre-wrap">{event.rules}</p>
            </div>
          )}

          {event.prize_details && (
            <div className="bg-gradient-to-br from-yellow-50 to-orange-50 border-2 border-yellow-200 rounded-lg p-4">
              <div className="flex items-center space-x-2 mb-2">
                <Award className="w-5 h-5 text-yellow-600" />
                <h4 className="font-bold text-gray-900">Prizes</h4>
              </div>
              <p className="text-sm text-gray-700 whitespace-pre-wrap">{event.prize_details}</p>
            </div>
          )}

          {existingRegistration ? (
            <div className="bg-green-50 border-2 border-green-200 rounded-lg p-4">
              <div className="flex items-center space-x-3">
                <CheckCircle className="w-6 h-6 text-green-600" />
                <div>
                  <p className="font-medium text-green-900">Already Registered</p>
                  <p className="text-sm text-green-700">
                    Status: {existingRegistration.registration_status.toUpperCase()}
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <>
              {safetyIssues.length > 0 && (
                <div className="bg-red-50 border-2 border-red-200 rounded-lg p-4">
                  <div className="flex items-start space-x-3">
                    <AlertCircle className="w-6 h-6 text-red-600 mt-0.5" />
                    <div>
                      <p className="font-medium text-red-900">Cannot Register</p>
                      <ul className="text-sm text-red-700 mt-1 space-y-1">
                        {safetyIssues.map((issue, idx) => (
                          <li key={idx}>{issue}</li>
                        ))}
                      </ul>
                      <p className="text-xs text-red-600 mt-2">
                        Please complete your safety profile in the Profile section.
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {canRegister() && !showRegisterForm && (
                <button
                  onClick={() => setShowRegisterForm(true)}
                  className="w-full bg-black text-white py-3 px-6 hover:bg-gray-800 transition font-medium text-lg"
                >
                  Register for this Event
                </button>
              )}

              {showRegisterForm && (
                <form onSubmit={handleRegister} className="space-y-4 border-t-2 pt-6">
                  <h3 className="font-bold text-lg text-gray-900">Registration Information</h3>

                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Current Weight (kg)
                      </label>
                      <input
                        type="number"
                        step="0.1"
                        value={formData.weight_at_registration}
                        onChange={(e) =>
                          setFormData({ ...formData, weight_at_registration: e.target.value })
                        }
                        className="w-full px-4 py-2 border-2 border-gray-300 rounded focus:ring-2 focus:ring-black focus:border-black"
                        placeholder="75.5"
                      />
                    </div>

                    {event.weight_classes && event.weight_classes.length > 0 && (
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Select Weight Class
                        </label>
                        <select
                          value={formData.selected_weight_class}
                          onChange={(e) =>
                            setFormData({ ...formData, selected_weight_class: e.target.value })
                          }
                          className="w-full px-4 py-2 border-2 border-gray-300 rounded focus:ring-2 focus:ring-black focus:border-black"
                        >
                          <option value="">Choose...</option>
                          {event.weight_classes.map((wc: any, idx: number) => (
                            <option key={idx} value={wc.name || `${wc.min}-${wc.max}`}>
                              {wc.name || `${wc.min}-${wc.max} ${wc.unit}`}
                            </option>
                          ))}
                        </select>
                      </div>
                    )}
                  </div>

                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Emergency Contact Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={formData.emergency_contact_name}
                        onChange={(e) =>
                          setFormData({ ...formData, emergency_contact_name: e.target.value })
                        }
                        className="w-full px-4 py-2 border-2 border-gray-300 rounded focus:ring-2 focus:ring-black focus:border-black"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Emergency Contact Phone *
                      </label>
                      <input
                        type="tel"
                        required
                        value={formData.emergency_contact_phone}
                        onChange={(e) =>
                          setFormData({ ...formData, emergency_contact_phone: e.target.value })
                        }
                        className="w-full px-4 py-2 border-2 border-gray-300 rounded focus:ring-2 focus:ring-black focus:border-black"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Additional Notes
                    </label>
                    <textarea
                      value={formData.notes}
                      onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                      rows={3}
                      className="w-full px-4 py-2 border-2 border-gray-300 rounded focus:ring-2 focus:ring-black focus:border-black"
                      placeholder="Any additional information..."
                    />
                  </div>

                  <div className="flex space-x-4">
                    <button
                      type="button"
                      onClick={() => setShowRegisterForm(false)}
                      className="flex-1 bg-white text-gray-700 py-3 px-6 border-2 border-gray-300 hover:bg-gray-50 transition font-medium"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={loading}
                      className="flex-1 bg-black text-white py-3 px-6 hover:bg-gray-800 transition font-medium disabled:opacity-50"
                    >
                      {loading ? 'Submitting...' : 'Complete Registration'}
                    </button>
                  </div>
                </form>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
