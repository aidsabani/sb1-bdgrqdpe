import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import { supabase } from '../lib/supabase';
import { Shield, Calendar, Users, Plus, LogOut, User, Trophy, Handshake, Crown, Headphones, Swords } from 'lucide-react';
import SparringSessionsList from './SparringSessionsList';
import CreateSession from './CreateSession';
import FighterProfile from './FighterProfile';
import FindFighters from './FindFighters';
import CustomerService from './CustomerService';
import EventsManagement from './events/EventsManagement';
import SponsorManagement from './sponsors/SponsorManagement';
import AthleteNetwork from './network/AthleteNetwork';
import PremiumMembership from './premium/PremiumMembership';
import LanguageSelector from './common/LanguageSelector';
import SmartNotifications from './notifications/SmartNotifications';

type Tab = 'network' | 'sponsors' | 'premium' | 'profile' | 'support' | 'events';

interface Profile {
  id: string;
  full_name: string;
}

export default function Dashboard() {
  const { user, signOut } = useAuth();
  const { t } = useLanguage();
  const [activeTab, setActiveTab] = useState<Tab>('network');
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadProfile();
  }, [user]);

  const loadProfile = async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('id, full_name')
        .eq('id', user.id)
        .maybeSingle();

      if (error) throw error;
      setProfile(data);
    } catch (err) {
      console.error('Error loading profile:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-black"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      <header className="bg-white border-b-2 border-black sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center space-x-3">
              <div className="bg-black p-2.5">
                <Shield className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-black">NEXTEAM</h1>
                <p className="text-xs text-gray-600">Global Athlete Network</p>
              </div>
            </div>

            <div className="flex items-center space-x-3">
              <SmartNotifications />
              <LanguageSelector />
              <button
                onClick={() => signOut()}
                className="flex items-center space-x-2 px-4 py-2 text-black hover:bg-gray-100 border-2 border-black transition"
              >
                <LogOut className="w-4 h-4" />
                <span className="hidden sm:inline">{t('nav.signOut')}</span>
              </button>
            </div>
          </div>

          <nav className="flex space-x-1 overflow-x-auto pb-px -mb-px">
            <button
              onClick={() => setActiveTab('network')}
              className={`flex items-center space-x-2 px-4 py-3 border-b-2 transition whitespace-nowrap ${
                activeTab === 'network'
                  ? 'border-black text-black font-medium'
                  : 'border-transparent text-gray-600 hover:text-black'
              }`}
            >
              <Users className="w-4 h-4" />
              <span>Athlete Network</span>
            </button>

            <button
              onClick={() => setActiveTab('events')}
              className={`flex items-center space-x-2 px-4 py-3 border-b-2 transition whitespace-nowrap ${
                activeTab === 'events'
                  ? 'border-black text-black font-medium'
                  : 'border-transparent text-gray-600 hover:text-black'
              }`}
            >
              <Swords className="w-4 h-4" />
              <span>Fight Events</span>
            </button>

            <button
              onClick={() => setActiveTab('sponsors')}
              className={`flex items-center space-x-2 px-4 py-3 border-b-2 transition whitespace-nowrap ${
                activeTab === 'sponsors'
                  ? 'border-black text-black font-medium'
                  : 'border-transparent text-gray-600 hover:text-black'
              }`}
            >
              <Handshake className="w-4 h-4" />
              <span>Find Sponsors</span>
            </button>

            <button
              onClick={() => setActiveTab('premium')}
              className={`flex items-center space-x-2 px-4 py-3 border-b-2 transition whitespace-nowrap ${
                activeTab === 'premium'
                  ? 'border-black text-black font-medium'
                  : 'border-transparent text-gray-600 hover:text-black'
              }`}
            >
              <Crown className="w-4 h-4" />
              <span>Go Premium</span>
            </button>

            <button
              onClick={() => setActiveTab('profile')}
              className={`flex items-center space-x-2 px-4 py-3 border-b-2 transition whitespace-nowrap ${
                activeTab === 'profile'
                  ? 'border-black text-black font-medium'
                  : 'border-transparent text-gray-600 hover:text-black'
              }`}
            >
              <User className="w-4 h-4" />
              <span>My Profile</span>
            </button>

            <button
              onClick={() => setActiveTab('support')}
              className={`flex items-center space-x-2 px-4 py-3 border-b-2 transition whitespace-nowrap ${
                activeTab === 'support'
                  ? 'border-black text-black font-medium'
                  : 'border-transparent text-gray-600 hover:text-black'
              }`}
            >
              <Headphones className="w-4 h-4" />
              <span>Customer Service</span>
            </button>
          </nav>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === 'network' && <AthleteNetwork />}
        {activeTab === 'sponsors' && <SponsorManagement />}
        {activeTab === 'premium' && <PremiumMembership />}
        {activeTab === 'profile' && <FighterProfile profile={profile} onProfileUpdated={loadProfile} />}
        {activeTab === 'events' && <EventsManagement />}
        {activeTab === 'support' && <CustomerService />}
      </main>
    </div>
  );
}
