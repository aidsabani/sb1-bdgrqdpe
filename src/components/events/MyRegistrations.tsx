import { useState, useEffect } from 'react';
import { Calendar, MapPin, Clock, CheckCircle, XCircle, AlertCircle, Trash2 } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';
import { EventRegistration } from '../../types/events';

export default function MyRegistrations() {
  const { user } = useAuth();
  const [registrations, setRegistrations] = useState<EventRegistration[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadRegistrations();
  }, [user]);

  const loadRegistrations = async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from('event_registrations')
        .select(`
          *,
          event:events(
            *,
            venue:gym_venues(*)
          )
        `)
        .eq('user_id', user.id)
        .order('registered_at', { ascending: false });

      if (error) throw error;
      setRegistrations(data || []);
    } catch (err) {
      console.error('Error loading registrations:', err);
    } finally {
      setLoading(false);
    }
  };

  const cancelRegistration = async (registrationId: string) => {
    if (!confirm('Are you sure you want to cancel this registration?')) return;

    try {
      const { error } = await supabase
        .from('event_registrations')
        .update({ registration_status: 'cancelled' })
        .eq('id', registrationId);

      if (error) throw error;
      loadRegistrations();
    } catch (err) {
      console.error('Error canceling registration:', err);
      alert('Failed to cancel registration');
    }
  };

  const getStatusBadge = (status: string) => {
    const badges: Record<string, { icon: any; color: string; text: string }> = {
      pending: { icon: AlertCircle, color: 'bg-yellow-100 text-yellow-800 border-yellow-300', text: 'Pending' },
      approved: { icon: CheckCircle, color: 'bg-green-100 text-green-800 border-green-300', text: 'Approved' },
      waitlisted: { icon: AlertCircle, color: 'bg-orange-100 text-orange-800 border-orange-300', text: 'Waitlisted' },
      cancelled: { icon: XCircle, color: 'bg-red-100 text-red-800 border-red-300', text: 'Cancelled' },
      checked_in: { icon: CheckCircle, color: 'bg-blue-100 text-blue-800 border-blue-300', text: 'Checked In' },
    };

    const badge = badges[status] || badges.pending;
    const Icon = badge.icon;

    return (
      <div className={`inline-flex items-center space-x-1 px-3 py-1 rounded border ${badge.color}`}>
        <Icon className="w-4 h-4" />
        <span className="text-sm font-medium">{badge.text}</span>
      </div>
    );
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-black"></div>
      </div>
    );
  }

  if (registrations.length === 0) {
    return (
      <div className="bg-gray-50 border-2 border-gray-200 rounded-lg p-12 text-center">
        <Calendar className="w-16 h-16 text-gray-400 mx-auto mb-4" />
        <h3 className="text-xl font-bold text-gray-900 mb-2">No Registrations Yet</h3>
        <p className="text-gray-600 mb-6">You haven't registered for any events yet</p>
        <button className="bg-black text-white px-6 py-3 hover:bg-gray-800 transition font-medium">
          Browse Events
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">My Event Registrations</h2>
          <p className="text-gray-600">Manage your registered events</p>
        </div>
        <div className="text-sm text-gray-600">
          {registrations.length} {registrations.length === 1 ? 'registration' : 'registrations'}
        </div>
      </div>

      <div className="space-y-4">
        {registrations.map((registration) => {
          const event = registration.event;
          if (!event) return null;

          const eventDate = new Date(event.event_date);
          const isPastEvent = eventDate < new Date();

          return (
            <div
              key={registration.id}
              className="bg-white border-2 border-gray-200 rounded-lg p-6 hover:border-gray-400 transition"
            >
              <div className="flex justify-between items-start mb-4">
                <div className="flex-1">
                  <h3 className="text-xl font-bold text-gray-900 mb-1">{event.title}</h3>
                  {getStatusBadge(registration.registration_status)}
                </div>
                {registration.registration_status === 'pending' && !isPastEvent && (
                  <button
                    onClick={() => cancelRegistration(registration.id)}
                    className="text-red-600 hover:text-red-800 p-2"
                    title="Cancel registration"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                )}
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <div className="flex items-center space-x-2 text-gray-700">
                    <Calendar className="w-4 h-4 text-gray-500" />
                    <span className="text-sm">
                      {eventDate.toLocaleDateString('en-US', {
                        weekday: 'short',
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric',
                      })}
                    </span>
                  </div>

                  <div className="flex items-center space-x-2 text-gray-700">
                    <Clock className="w-4 h-4 text-gray-500" />
                    <span className="text-sm">
                      {eventDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} ({event.duration_minutes} min)
                    </span>
                  </div>

                  {event.venue && (
                    <div className="flex items-center space-x-2 text-gray-700">
                      <MapPin className="w-4 h-4 text-gray-500" />
                      <span className="text-sm">{event.venue.name}</span>
                    </div>
                  )}
                </div>

                <div className="space-y-2">
                  {registration.weight_at_registration && (
                    <div className="text-sm">
                      <span className="text-gray-500">Weight:</span>{' '}
                      <span className="font-medium">{registration.weight_at_registration} kg</span>
                    </div>
                  )}

                  {registration.selected_weight_class && (
                    <div className="text-sm">
                      <span className="text-gray-500">Weight Class:</span>{' '}
                      <span className="font-medium">{registration.selected_weight_class}</span>
                    </div>
                  )}

                  {registration.matched_opponent_id && (
                    <div className="text-sm">
                      <span className="text-green-600 font-medium">✓ Opponent Matched</span>
                    </div>
                  )}

                  {registration.payment_status === 'paid' && (
                    <div className="text-sm">
                      <span className="text-green-600 font-medium">✓ Payment Confirmed</span>
                    </div>
                  )}
                </div>
              </div>

              {registration.notes && (
                <div className="mt-4 pt-4 border-t border-gray-200">
                  <p className="text-sm text-gray-600">
                    <span className="font-medium">Notes:</span> {registration.notes}
                  </p>
                </div>
              )}

              {registration.emergency_contact_name && (
                <div className="mt-4 pt-4 border-t border-gray-200">
                  <p className="text-sm text-gray-600">
                    <span className="font-medium">Emergency Contact:</span> {registration.emergency_contact_name} ({registration.emergency_contact_phone})
                  </p>
                </div>
              )}

              {isPastEvent && registration.registration_status === 'checked_in' && (
                <div className="mt-4 bg-blue-50 border border-blue-200 rounded p-3">
                  <p className="text-sm text-blue-800">
                    This event has been completed. Check your profile for updated fight records.
                  </p>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
