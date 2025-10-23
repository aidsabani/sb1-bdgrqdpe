import { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Shield } from 'lucide-react';

const COUNTRIES = [
  'Switzerland', 'Germany', 'Austria', 'France', 'Italy', 'Spain', 'United Kingdom',
  'Netherlands', 'Belgium', 'Portugal', 'Poland', 'Czech Republic', 'Sweden',
  'Norway', 'Denmark', 'Finland', 'Ireland', 'Greece', 'Croatia', 'Romania',
  'United States', 'Canada', 'Australia', 'New Zealand', 'Brazil', 'Mexico',
  'Argentina', 'Other'
];

export default function Auth() {
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [canton, setCanton] = useState('');
  const [city, setCity] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { signUp, signIn } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (isSignUp) {
        if (!fullName || !canton || !city) {
          setError('Please fill in all fields');
          setLoading(false);
          return;
        }
        const { error } = await signUp(email, password, fullName, canton, city);
        if (error) throw error;
      } else {
        const { error } = await signIn(email, password);
        if (error) throw error;
      }
    } catch (err: any) {
      setError(err.message || 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-white flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="bg-white/95 backdrop-blur-sm border-2 border-black p-8 shadow-xl">
          <div className="flex items-center justify-center mb-8">
            <div className="bg-black p-3">
              <Shield className="w-8 h-8 text-white" />
            </div>
          </div>

          <h1 className="text-3xl font-bold text-center mb-2 text-black">
            NEXTEAM
          </h1>
          <p className="text-center text-gray-600 mb-8">
            Your AI-Powered Global Athlete Network
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            {isSignUp && (
              <>
                <div>
                  <label htmlFor="fullName" className="block text-sm font-medium text-black mb-1.5">
                    Full Name
                  </label>
                  <input
                    id="fullName"
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full px-4 py-2 bg-white border border-black text-black placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-black transition"
                    placeholder="John Doe"
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="canton" className="block text-sm font-medium text-black mb-1.5">
                      Country
                    </label>
                    <select
                      id="canton"
                      value={canton}
                      onChange={(e) => setCanton(e.target.value)}
                      className="w-full px-4 py-2 bg-white border border-black text-black focus:outline-none focus:ring-2 focus:ring-black transition"
                      required
                    >
                      <option value="" className="bg-white">Select</option>
                      {COUNTRIES.map(c => (
                        <option key={c} value={c} className="bg-white">{c}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label htmlFor="city" className="block text-sm font-medium text-black mb-1.5">
                      City
                    </label>
                    <input
                      id="city"
                      type="text"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      className="w-full px-4 py-2 bg-white border border-black text-black placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-black transition"
                      placeholder="Zurich"
                      required
                    />
                  </div>
                </div>
              </>
            )}

            <div>
              <label htmlFor="email" className="block text-sm font-medium text-black mb-1.5">
                Email
              </label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-2 bg-white border border-black text-black placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-black transition"
                placeholder="you@example.com"
                required
              />
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium text-black mb-1.5">
                Password
              </label>
              <input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-2 bg-white border border-black text-black placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-black transition"
                placeholder="••••••••"
                required
                minLength={6}
              />
            </div>

            {error && (
              <div className="bg-white border-2 border-black text-black px-4 py-3 text-sm">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-black hover:bg-gray-800 text-white font-semibold py-3 px-4 transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Please wait...' : isSignUp ? 'Sign Up' : 'Sign In'}
            </button>
          </form>

          <div className="mt-6 text-center">
            <button
              onClick={() => {
                setIsSignUp(!isSignUp);
                setError('');
              }}
              className="text-gray-600 hover:text-black transition text-sm underline"
            >
              {isSignUp ? 'Already have an account? Sign in' : "Don't have an account? Sign up"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
