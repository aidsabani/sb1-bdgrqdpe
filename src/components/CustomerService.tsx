import { useState, useEffect } from 'react';
import { Mail, Send, MessageSquare, Clock, CheckCircle, AlertCircle } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';

interface SupportTicket {
  id: string;
  subject: string;
  message: string;
  status: 'open' | 'in_progress' | 'resolved';
  created_at: string;
  response?: string;
}

export default function CustomerService() {
  const { user } = useAuth();
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    loadTickets();
  }, [user]);

  const loadTickets = async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from('support_tickets')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setTickets(data || []);
    } catch (err) {
      console.error('Error loading tickets:', err);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !subject || !message) return;

    setLoading(true);
    setSuccess(false);

    try {
      const { error } = await supabase.from('support_tickets').insert({
        user_id: user.id,
        subject,
        message,
        status: 'open',
      });

      if (error) throw error;

      setSubject('');
      setMessage('');
      setSuccess(true);
      await loadTickets();

      setTimeout(() => setSuccess(false), 3000);
    } catch (err) {
      console.error('Error submitting ticket:', err);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'open':
        return 'bg-blue-100 text-blue-800 border-blue-300';
      case 'in_progress':
        return 'bg-yellow-100 text-yellow-800 border-yellow-300';
      case 'resolved':
        return 'bg-green-100 text-green-800 border-green-300';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-300';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'open':
        return <AlertCircle className="w-4 h-4" />;
      case 'in_progress':
        return <Clock className="w-4 h-4" />;
      case 'resolved':
        return <CheckCircle className="w-4 h-4" />;
      default:
        return <MessageSquare className="w-4 h-4" />;
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="bg-gradient-to-br from-blue-900 via-cyan-900 to-black rounded-2xl shadow-2xl p-8 text-white">
        <div className="flex items-center space-x-4 mb-4">
          <div className="bg-white/20 backdrop-blur-sm rounded-full p-4">
            <MessageSquare className="w-8 h-8" />
          </div>
          <div>
            <h2 className="text-3xl font-bold">Customer Service</h2>
            <p className="text-blue-200">We're here to help you succeed</p>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl border-2 border-gray-200 shadow-lg p-6">
        <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center space-x-2">
          <Mail className="w-5 h-5" />
          <span>Submit a Support Request</span>
        </h3>

        {success && (
          <div className="mb-4 bg-green-50 border-2 border-green-200 rounded-lg p-4 flex items-center space-x-3">
            <CheckCircle className="w-5 h-5 text-green-600" />
            <p className="text-green-800">Your support ticket has been submitted successfully!</p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="subject" className="block text-sm font-medium text-gray-900 mb-2">
              Subject
            </label>
            <input
              id="subject"
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
              placeholder="Brief description of your issue"
              required
            />
          </div>

          <div>
            <label htmlFor="message" className="block text-sm font-medium text-gray-900 mb-2">
              Message
            </label>
            <textarea
              id="message"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              rows={6}
              className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
              placeholder="Provide detailed information about your request..."
              required
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-gradient-to-r from-blue-600 to-cyan-600 text-white font-semibold py-3 px-6 rounded-lg hover:from-blue-700 hover:to-cyan-700 transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
          >
            <Send className="w-5 h-5" />
            <span>{loading ? 'Submitting...' : 'Submit Request'}</span>
          </button>
        </form>
      </div>

      <div className="bg-white rounded-xl border-2 border-gray-200 shadow-lg p-6">
        <h3 className="text-xl font-bold text-gray-900 mb-4">Your Support Tickets</h3>

        {tickets.length === 0 ? (
          <p className="text-gray-600 text-center py-8">No support tickets yet</p>
        ) : (
          <div className="space-y-4">
            {tickets.map((ticket) => (
              <div
                key={ticket.id}
                className="border-2 border-gray-200 rounded-lg p-4 hover:shadow-md transition"
              >
                <div className="flex items-start justify-between mb-3">
                  <h4 className="font-semibold text-gray-900">{ticket.subject}</h4>
                  <div
                    className={`flex items-center space-x-1 px-3 py-1 rounded-full text-xs font-medium border ${getStatusColor(
                      ticket.status
                    )}`}
                  >
                    {getStatusIcon(ticket.status)}
                    <span className="capitalize">{ticket.status.replace('_', ' ')}</span>
                  </div>
                </div>

                <p className="text-gray-600 text-sm mb-3 whitespace-pre-wrap">{ticket.message}</p>

                {ticket.response && (
                  <div className="bg-blue-50 border-l-4 border-blue-500 p-3 rounded mt-3">
                    <p className="text-sm font-medium text-blue-900 mb-1">Response:</p>
                    <p className="text-sm text-blue-800 whitespace-pre-wrap">{ticket.response}</p>
                  </div>
                )}

                <p className="text-xs text-gray-500 mt-3">
                  Submitted on {new Date(ticket.created_at).toLocaleDateString()} at{' '}
                  {new Date(ticket.created_at).toLocaleTimeString()}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="bg-gradient-to-br from-gray-50 to-white rounded-xl border-2 border-gray-200 p-6">
        <h3 className="text-lg font-bold text-gray-900 mb-3">Alternative Contact</h3>
        <div className="space-y-2 text-sm text-gray-600">
          <p className="flex items-center space-x-2">
            <Mail className="w-4 h-4" />
            <span>
              Email us directly at:{' '}
              <a
                href="mailto:support@nexteam.com"
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-600 hover:text-blue-800 font-medium underline"
              >
                support@nexteam.com
              </a>
            </span>
          </p>
          <p className="text-xs text-gray-500">
            Email responses typically take 24-48 hours. For urgent issues, please mark your ticket
            as urgent in the subject line.
          </p>
        </div>
      </div>
    </div>
  );
}
