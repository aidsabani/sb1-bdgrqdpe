import { useState, useEffect } from 'react';
import {
  Sparkles, X, Send, Mic, Brain, TrendingUp, Users,
  Target, Lightbulb, CheckCircle, XCircle, Clock
} from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';
import { useLanguage } from '../../contexts/LanguageContext';

interface Suggestion {
  id: string;
  suggestion_type: string;
  suggestion_data: any;
  confidence_score: number;
  status: string;
  created_at: string;
}

export default function AIAssistant() {
  const { user } = useAuth();
  const { t } = useLanguage();
  const [isOpen, setIsOpen] = useState(false);
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [isListening, setIsListening] = useState(false);

  useEffect(() => {
    if (isOpen && user) {
      loadSuggestions();
    }
  }, [isOpen, user]);

  const loadSuggestions = async () => {
    if (!user) return;

    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('ai_suggestions')
        .select('*')
        .eq('user_id', user.id)
        .eq('status', 'pending')
        .order('confidence_score', { ascending: false })
        .limit(5);

      if (error) throw error;
      setSuggestions(data || []);
    } catch (err) {
      console.error('Error loading suggestions:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSuggestionAction = async (id: string, action: 'accepted' | 'dismissed') => {
    try {
      await supabase
        .from('ai_suggestions')
        .update({ status: action })
        .eq('id', id);

      setSuggestions(prev => prev.filter(s => s.id !== id));
    } catch (err) {
      console.error('Error updating suggestion:', err);
    }
  };

  const getSuggestionIcon = (type: string) => {
    const icons: Record<string, any> = {
      connection: Users,
      training: Target,
      event: Clock,
      sponsor: TrendingUp,
    };
    return icons[type] || Lightbulb;
  };

  const getSuggestionTitle = (suggestion: Suggestion) => {
    const titles: Record<string, string> = {
      connection: 'New Connection Suggestion',
      training: 'Training Recommendation',
      event: 'Upcoming Event',
      sponsor: 'Sponsor Opportunity',
    };
    return titles[suggestion.suggestion_type] || 'Suggestion';
  };

  const getSuggestionDescription = (suggestion: Suggestion) => {
    return suggestion.suggestion_data?.description || 'AI-powered recommendation for you';
  };

  const handleVoiceInput = () => {
    if (!('webkitSpeechRecognition' in window)) {
      alert('Voice input is not supported in your browser');
      return;
    }

    const recognition = new (window as any).webkitSpeechRecognition();
    recognition.lang = 'en-US';
    recognition.continuous = false;

    recognition.onstart = () => {
      setIsListening(true);
    };

    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      setMessage(transcript);
      setIsListening(false);
    };

    recognition.onerror = () => {
      setIsListening(false);
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognition.start();
  };

  const handleSendMessage = () => {
    if (!message.trim()) return;

    console.log('AI Query:', message);
    setMessage('');
  };

  if (!isOpen) {
    return (
      <button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-6 right-6 bg-gradient-to-r from-purple-600 to-blue-600 text-white p-4 rounded-full shadow-2xl hover:shadow-3xl transition-all transform hover:scale-110 z-50"
      >
        <Sparkles className="w-6 h-6" />
      </button>
    );
  }

  return (
    <div className="fixed bottom-6 right-6 w-96 bg-white border-2 border-gray-200 rounded-2xl shadow-2xl z-50 flex flex-col max-h-[600px]">
      <div className="bg-gradient-to-r from-purple-600 to-blue-600 text-white p-4 rounded-t-xl flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="bg-white/20 backdrop-blur-sm p-2 rounded-lg">
            <Brain className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-bold">{t('ai.assistant')}</h3>
            <p className="text-xs text-purple-100">Powered by AI</p>
          </div>
        </div>
        <button
          onClick={() => setIsOpen(false)}
          className="hover:bg-white/20 p-2 rounded-lg transition"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {loading ? (
          <div className="flex items-center justify-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600"></div>
          </div>
        ) : suggestions.length === 0 ? (
          <div className="text-center py-8">
            <Sparkles className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-600 text-sm">No suggestions available</p>
            <p className="text-gray-500 text-xs mt-1">
              AI is analyzing your activity to provide personalized recommendations
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            <h4 className="font-bold text-sm text-gray-900 flex items-center space-x-2">
              <Lightbulb className="w-4 h-4 text-yellow-500" />
              <span>{t('ai.suggestions')}</span>
            </h4>

            {suggestions.map((suggestion) => {
              const Icon = getSuggestionIcon(suggestion.suggestion_type);
              const confidence = Math.round(suggestion.confidence_score * 100);

              return (
                <div
                  key={suggestion.id}
                  className="bg-gradient-to-br from-purple-50 to-blue-50 border border-purple-200 rounded-lg p-3"
                >
                  <div className="flex items-start space-x-3 mb-3">
                    <div className="bg-purple-600 text-white p-2 rounded-lg">
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="flex-1">
                      <h5 className="font-bold text-sm text-gray-900 mb-1">
                        {getSuggestionTitle(suggestion)}
                      </h5>
                      <p className="text-xs text-gray-600 mb-2">
                        {getSuggestionDescription(suggestion)}
                      </p>
                      <div className="flex items-center space-x-2">
                        <div className="bg-white px-2 py-1 rounded text-xs font-medium text-purple-700">
                          {confidence}% match
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => handleSuggestionAction(suggestion.id, 'accepted')}
                      className="flex-1 bg-purple-600 text-white py-2 rounded-lg hover:bg-purple-700 transition text-xs font-medium flex items-center justify-center space-x-1"
                    >
                      <CheckCircle className="w-3 h-3" />
                      <span>Accept</span>
                    </button>
                    <button
                      onClick={() => handleSuggestionAction(suggestion.id, 'dismissed')}
                      className="flex-1 bg-gray-200 text-gray-700 py-2 rounded-lg hover:bg-gray-300 transition text-xs font-medium flex items-center justify-center space-x-1"
                    >
                      <XCircle className="w-3 h-3" />
                      <span>Dismiss</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        <div className="bg-gray-50 border border-gray-200 rounded-lg p-3">
          <h4 className="font-bold text-xs text-gray-900 mb-2">Quick Actions</h4>
          <div className="grid grid-cols-2 gap-2">
            <button className="bg-white border border-gray-200 rounded p-2 text-xs hover:border-purple-600 hover:text-purple-600 transition">
              Find Partners
            </button>
            <button className="bg-white border border-gray-200 rounded p-2 text-xs hover:border-purple-600 hover:text-purple-600 transition">
              View Events
            </button>
            <button className="bg-white border border-gray-200 rounded p-2 text-xs hover:border-purple-600 hover:text-purple-600 transition">
              Get Sponsors
            </button>
            <button className="bg-white border border-gray-200 rounded p-2 text-xs hover:border-purple-600 hover:text-purple-600 transition">
              Analytics
            </button>
          </div>
        </div>
      </div>

      <div className="border-t-2 border-gray-200 p-3">
        <div className="flex items-center space-x-2">
          <input
            type="text"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
            placeholder="Ask AI anything..."
            className="flex-1 px-3 py-2 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-purple-600 text-sm"
          />
          <button
            onClick={handleVoiceInput}
            disabled={isListening}
            className={`p-2 rounded-lg transition ${
              isListening
                ? 'bg-red-600 text-white animate-pulse'
                : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
            }`}
          >
            <Mic className="w-5 h-5" />
          </button>
          <button
            onClick={handleSendMessage}
            className="bg-gradient-to-r from-purple-600 to-blue-600 text-white p-2 rounded-lg hover:opacity-90 transition"
          >
            <Send className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
}
