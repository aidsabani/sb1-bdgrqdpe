import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { Calendar, MapPin, Clock, Users, Award, UserPlus, CheckCircle } from 'lucide-react';

interface Session {
  id: string;
  title: string;
  description: string | null;
  session_date: string;
  duration_minutes: number;
  skill_level: string;
  max_participants: number;
  city: string;
  canton: string;
  status: string;
  organizer_id: string;
  discipline: {
    name: string;
  };
  organizer: {
    full_name: string;
  };
  participant_count: number;
  is_participant: boolean;
}

export default function SparringSessionsList() {
  const { user } = useAuth();
  const [sessions, setSessions] = useState<Session[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'my-sessions'>('all');

  useEffect(() => {
    loadSessions();
  }, [filter, user]);

  const loadSessions = async () => {
    if (!user) return;

    try {
      setLoading(true);

      let query = supabase
        .from('sparring_sessions')
        .select(`
          *,
          discipline:martial_arts_disciplines(name),
          organizer:profiles!organizer_id(full_name)
        `)
        .eq('status', 'scheduled')
        .gte('session_date', new Date().toISOString())
        .order('session_date', { ascending: true });

      if (filter === 'my-sessions') {
        query = query.eq('organizer_id', user.id);
      }

      const { data: sessionsData, error: sessionsError } = await query;

      if (sessionsError) throw sessionsError;

      const sessionsWithCounts = await Promise.all(
        (sessionsData || []).map(async (session) => {
          const { count } = await supabase
            .from('session_participants')
            .select('*', { count: 'exact', head: true })
            .eq('session_id', session.id);

          const { data: participation } = await supabase
            .from('session_participants')
            .select('id')
            .eq('session_id', session.id)
            .eq('user_id', user.id)
            .maybeSingle();

          return {
            ...session,
            participant_count: count || 0,
            is_participant: !!participation,
          };
        })
      );

      setSessions(sessionsWithCounts);
    } catch (err) {
      console.error('Error loading sessions:', err);
    } finally {
      setLoading(false);
    }
  };

  const joinSession = async (sessionId: string) => {
    if (!user) return;

    try {
      const { error } = await supabase
        .from('session_participants')
        .insert({
          session_id: sessionId,
          user_id: user.id,
          status: 'confirmed',
        });

      if (error) throw error;
      await loadSessions();
    } catch (err) {
      console.error('Error joining session:', err);
    }
  };

  const leaveSession = async (sessionId: string) => {
    if (!user) return;

    try {
      const { error } = await supabase
        .from('session_participants')
        .delete()
        .eq('session_id', sessionId)
        .eq('user_id', user.id);

      if (error) throw error;
      await loadSessions();
    } catch (err) {
      console.error('Error leaving session:', err);
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (loading) {
    return (
      <div className="flex justify-center py-12">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-black"></div>
      </div>
    );
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-black">Upcoming Sessions</h2>
        <div className="flex space-x-2">
          <button
            onClick={() => setFilter('all')}
            className={`px-4 py-2 transition ${
              filter === 'all'
                ? 'bg-black text-white'
                : 'bg-white text-black border border-black hover:bg-gray-100'
            }`}
          >
            All Sessions
          </button>
          <button
            onClick={() => setFilter('my-sessions')}
            className={`px-4 py-2 transition ${
              filter === 'my-sessions'
                ? 'bg-black text-white'
                : 'bg-white text-black border border-black hover:bg-gray-100'
            }`}
          >
            My Sessions
          </button>
        </div>
      </div>

      {sessions.length === 0 ? (
        <div className="bg-white border border-black p-12 text-center">
          <Calendar className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-black mb-2">No sessions found</h3>
          <p className="text-gray-600">
            {filter === 'my-sessions'
              ? 'You haven\'t created any sessions yet.'
              : 'Be the first to create a sparring session!'}
          </p>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2">
          {sessions.map((session) => (
            <div
              key={session.id}
              className="bg-white border border-black hover:border-2 transition"
            >
              <div className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-2">
                      <span className="inline-flex items-center px-2.5 py-0.5 text-xs font-medium bg-black text-white">
                        {session.discipline.name}
                      </span>
                      <span className="inline-flex items-center px-2.5 py-0.5 text-xs font-medium border border-black text-black capitalize">
                        {session.skill_level}
                      </span>
                    </div>
                    <h3 className="text-lg font-bold text-black mb-1">
                      {session.title}
                    </h3>
                    <p className="text-sm text-gray-600">
                      Organized by {session.organizer.full_name}
                    </p>
                  </div>
                </div>

                {session.description && (
                  <p className="text-sm text-gray-700 mb-4 line-clamp-2">
                    {session.description}
                  </p>
                )}

                <div className="space-y-2 mb-4">
                  <div className="flex items-center text-sm text-gray-600">
                    <Calendar className="w-4 h-4 mr-2 text-gray-400" />
                    <span>{formatDate(session.session_date)}</span>
                  </div>
                  <div className="flex items-center text-sm text-gray-600">
                    <Clock className="w-4 h-4 mr-2 text-gray-400" />
                    <span>{formatTime(session.session_date)} ({session.duration_minutes} min)</span>
                  </div>
                  <div className="flex items-center text-sm text-gray-600">
                    <MapPin className="w-4 h-4 mr-2 text-gray-400" />
                    <span>{session.city}, {session.canton}</span>
                  </div>
                  <div className="flex items-center text-sm text-gray-600">
                    <Users className="w-4 h-4 mr-2 text-gray-400" />
                    <span>
                      {session.participant_count} / {session.max_participants} participants
                    </span>
                  </div>
                </div>

                {session.organizer_id === user?.id ? (
                  <div className="bg-white border border-black px-4 py-2 text-sm text-gray-600 text-center">
                    You organized this session
                  </div>
                ) : session.is_participant ? (
                  <button
                    onClick={() => leaveSession(session.id)}
                    className="w-full flex items-center justify-center space-x-2 px-4 py-2 bg-white text-black border border-black hover:bg-gray-100 transition"
                  >
                    <CheckCircle className="w-4 h-4" />
                    <span>Leave Session</span>
                  </button>
                ) : session.participant_count >= session.max_participants ? (
                  <div className="bg-white border border-black px-4 py-2 text-sm text-gray-600 text-center">
                    Session Full
                  </div>
                ) : (
                  <button
                    onClick={() => joinSession(session.id)}
                    className="w-full flex items-center justify-center space-x-2 px-4 py-2 bg-black text-white hover:bg-gray-800 transition"
                  >
                    <UserPlus className="w-4 h-4" />
                    <span>Join Session</span>
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
