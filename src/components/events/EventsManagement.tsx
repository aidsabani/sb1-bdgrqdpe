import { useState } from 'react';
import { Trophy, Crown, Calendar } from 'lucide-react';
import EventList from './EventList';
import EventDetails from './EventDetails';
import CreateEvent from './CreateEvent';
import MyRegistrations from './MyRegistrations';
import { Event } from '../../types/events';

type EventTab = 'browse' | 'subscription';

export default function EventsManagement() {
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null);
  const [showCreateEvent, setShowCreateEvent] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const [activeTab, setActiveTab] = useState<EventTab>('browse');

  const handleSelectEvent = (event: Event) => {
    setSelectedEvent(event);
  };

  const handleCloseDetails = () => {
    setSelectedEvent(null);
    setRefreshKey((prev) => prev + 1);
  };

  const handleCloseCreate = () => {
    setShowCreateEvent(false);
    setRefreshKey((prev) => prev + 1);
  };

  const handleRegistrationSuccess = () => {
    setSelectedEvent(null);
    setRefreshKey((prev) => prev + 1);
  };

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-br from-red-900 via-orange-900 to-black rounded-2xl shadow-2xl p-8 text-white">
        <div className="flex items-center space-x-4">
          <div className="bg-white/20 backdrop-blur-sm rounded-full p-4">
            <Trophy className="w-8 h-8" />
          </div>
          <div>
            <h2 className="text-3xl font-bold">Fight Events</h2>
            <p className="text-orange-200">Register for sparring sessions and competitive events</p>
          </div>
        </div>
      </div>

      <div className="border-b-2 border-gray-200">
        <nav className="flex space-x-1 -mb-px">
          <button
            onClick={() => setActiveTab('browse')}
            className={`flex items-center space-x-2 px-6 py-3 border-b-2 transition ${
              activeTab === 'browse'
                ? 'border-black text-black font-medium'
                : 'border-transparent text-gray-600 hover:text-black'
            }`}
          >
            <Calendar className="w-4 h-4" />
            <span>Browse Events</span>
          </button>

          <button
            onClick={() => setActiveTab('subscription')}
            className={`flex items-center space-x-2 px-6 py-3 border-b-2 transition ${
              activeTab === 'subscription'
                ? 'border-black text-black font-medium'
                : 'border-transparent text-gray-600 hover:text-black'
            }`}
          >
            <Calendar className="w-4 h-4" />
            <span>My Registrations</span>
          </button>
        </nav>
      </div>

      {activeTab === 'browse' && (
        <EventList
          key={refreshKey}
          onSelectEvent={handleSelectEvent}
          onCreateEvent={() => setShowCreateEvent(true)}
        />
      )}

      {activeTab === 'subscription' && <MyRegistrations />}

      {selectedEvent && (
        <EventDetails
          event={selectedEvent}
          onClose={handleCloseDetails}
          onRegisterSuccess={handleRegistrationSuccess}
        />
      )}

      {showCreateEvent && (
        <CreateEvent onClose={handleCloseCreate} onSuccess={handleCloseCreate} />
      )}
    </div>
  );
}
