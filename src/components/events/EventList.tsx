import { useState, useEffect } from 'react';
import { Calendar, MapPin, Users, Trophy, DollarSign, Shield, Clock } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { Event, EventType, SkillLevel } from '../../types/events';
import { useAuth } from '../../contexts/AuthContext';

interface EventListProps {
  onSelectEvent: (event: Event) => void;
  onCreateEvent: () => void;
}

export default function EventList({ onSelectEvent, onCreateEvent }: EventListProps) {
  const { user } = useAuth();
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | EventType>('all');
  const [isOrganizer, setIsOrganizer] = useState(false);

  useEffect(() => {
    loadEvents();
    checkOrganizerStatus();
  }, [user]);

  const checkOrganizerStatus = async () => {
    if (!user) return;

    const { data } = await supabase
      .from('fighter_profiles_extended')
      .select('is_event_organizer')
      .eq('id', user.id)
      .maybeSingle();

    setIsOrganizer(data?.is_event_organizer || false);
  };

  const loadEvents = async () => {
    try {
      const { data, error } = await supabase
        .from('events')
        .select(`
          *,
          venue:gym_venues(*)
        `)
        .in('status', ['open', 'full', 'in_progress', 'completed'])
        .order('event_date', { ascending: true });

      if (error) throw error;

      const eventsWithCounts = await Promise.all(
        (data || []).map(async (event) => {
          const { count } = await supabase
            .from('event_registrations')
            .select('*', { count: 'exact', head: true })
            .eq('event_id', event.id)
            .in('registration_status', ['approved', 'checked_in']);

          return { ...event, current_participants: count || 0 };
        })
      );

      setEvents(eventsWithCounts);
    } catch (err) {
      console.error('Error loading events:', err);
    } finally {
      setLoading(false);
    }
  };

  const filteredEvents = events.filter((event) => {
    if (filter === 'all') return true;
    return event.event_type === filter;
  });

  const getEventTypeLabel = (type: EventType) => {
    const labels: Record<EventType, string> = {
      sparring: 'Sparring Session',
      amateur_fight: 'Amateur Fight',
      professional_bout: 'Professional Bout',
      tournament: 'Tournament',
    };
    return labels[type];
  };

  const getEventTypeColor = (type: EventType) => {
    const colors: Record<EventType, string> = {
      sparring: 'bg-blue-100 text-blue-800 border-blue-300',
      amateur_fight: 'bg-green-100 text-green-800 border-green-300',
      professional_bout: 'bg-red-100 text-red-800 border-red-300',
      tournament: 'bg-purple-100 text-purple-800 border-purple-300',
    };
    return colors[type];
  };

  const getStatusBadge = (event: Event) => {
    if (event.status === 'completed') {
      return <span className="text-xs text-gray-500">Completed</span>;
    }
    if (event.status === 'full' || event.current_participants! >= event.max_participants) {
      return <span className="text-xs text-orange-600 font-medium">Full</span>;
    }
    if (event.status === 'in_progress') {
      return <span className="text-xs text-green-600 font-medium">In Progress</span>;
    }
    return (
      <span className="text-xs text-gray-600">
        {event.current_participants}/{event.max_participants} spots
      </span>
    );
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-black"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Fight Events</h2>
          <p className="text-gray-600">Browse and register for upcoming events</p>
        </div>
        {isOrganizer && (
          <button
            onClick={onCreateEvent}
            className="bg-black text-white px-6 py-3 hover:bg-gray-800 transition font-medium"
          >
            Create Event
          </button>
        )}
      </div>

      <div className="flex space-x-2 overflow-x-auto pb-2">
        <button
          onClick={() => setFilter('all')}
          className={`px-4 py-2 whitespace-nowrap border-2 transition ${
            filter === 'all'
              ? 'bg-black text-white border-black'
              : 'bg-white text-gray-700 border-gray-300 hover:border-gray-400'
          }`}
        >
          All Events
        </button>
        <button
          onClick={() => setFilter('sparring')}
          className={`px-4 py-2 whitespace-nowrap border-2 transition ${
            filter === 'sparring'
              ? 'bg-black text-white border-black'
              : 'bg-white text-gray-700 border-gray-300 hover:border-gray-400'
          }`}
        >
          Sparring
        </button>
        <button
          onClick={() => setFilter('amateur_fight')}
          className={`px-4 py-2 whitespace-nowrap border-2 transition ${
            filter === 'amateur_fight'
              ? 'bg-black text-white border-black'
              : 'bg-white text-gray-700 border-gray-300 hover:border-gray-400'
          }`}
        >
          Amateur
        </button>
        <button
          onClick={() => setFilter('professional_bout')}
          className={`px-4 py-2 whitespace-nowrap border-2 transition ${
            filter === 'professional_bout'
              ? 'bg-black text-white border-black'
              : 'bg-white text-gray-700 border-gray-300 hover:border-gray-400'
          }`}
        >
          Professional
        </button>
        <button
          onClick={() => setFilter('tournament')}
          className={`px-4 py-2 whitespace-nowrap border-2 transition ${
            filter === 'tournament'
              ? 'bg-black text-white border-black'
              : 'bg-white text-gray-700 border-gray-300 hover:border-gray-400'
          }`}
        >
          Tournament
        </button>
      </div>

      {filteredEvents.length === 0 ? (
        <div className="bg-gray-50 border-2 border-gray-200 rounded-lg p-12 text-center">
          <Trophy className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-xl font-bold text-gray-900 mb-2">No Events Found</h3>
          <p className="text-gray-600">Check back later for upcoming events</p>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2">
          {filteredEvents.map((event) => (
            <div
              key={event.id}
              onClick={() => onSelectEvent(event)}
              className="bg-white border-2 border-gray-200 rounded-lg p-6 hover:border-black hover:shadow-lg transition cursor-pointer"
            >
              <div className="flex justify-between items-start mb-4">
                <div className="flex-1">
                  <div
                    className={`inline-block px-3 py-1 rounded text-xs font-medium border mb-2 ${getEventTypeColor(
                      event.event_type
                    )}`}
                  >
                    {getEventTypeLabel(event.event_type)}
                  </div>
                  <h3 className="text-xl font-bold text-gray-900">{event.title}</h3>
                </div>
                {getStatusBadge(event)}
              </div>

              <p className="text-gray-600 text-sm mb-4 line-clamp-2">{event.description}</p>

              <div className="space-y-2 text-sm text-gray-700">
                <div className="flex items-center space-x-2">
                  <Calendar className="w-4 h-4 text-gray-500" />
                  <span>
                    {new Date(event.event_date).toLocaleDateString()} at{' '}
                    {new Date(event.event_date).toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </span>
                </div>

                <div className="flex items-center space-x-2">
                  <Clock className="w-4 h-4 text-gray-500" />
                  <span>{event.duration_minutes} minutes</span>
                </div>

                {event.venue && (
                  <div className="flex items-center space-x-2">
                    <MapPin className="w-4 h-4 text-gray-500" />
                    <span>{event.venue.name}</span>
                  </div>
                )}

                <div className="flex items-center space-x-2">
                  <Users className="w-4 h-4 text-gray-500" />
                  <span>
                    {event.skill_level.map((level) => level.charAt(0).toUpperCase() + level.slice(1)).join(', ')}
                  </span>
                </div>

                {event.entry_fee > 0 && (
                  <div className="flex items-center space-x-2">
                    <DollarSign className="w-4 h-4 text-gray-500" />
                    <span>Entry Fee: ${event.entry_fee}</span>
                  </div>
                )}

                {(event.requires_medical || event.requires_insurance || event.requires_waiver) && (
                  <div className="flex items-center space-x-2 text-orange-600">
                    <Shield className="w-4 h-4" />
                    <span className="text-xs">Safety verification required</span>
                  </div>
                )}
              </div>

              <div className="mt-4 pt-4 border-t border-gray-200">
                <button className="w-full bg-black text-white py-2 hover:bg-gray-800 transition font-medium">
                  View Details & Register
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
