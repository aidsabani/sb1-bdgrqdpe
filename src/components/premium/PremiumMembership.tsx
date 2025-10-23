import { useState, useEffect } from 'react';
import {
  Crown, Check, Zap, Shield, TrendingUp, Users, Star,
  BarChart3, Award, MessageCircle, Eye, Target, Lock
} from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';

interface Membership {
  id: string;
  tier: string;
  status: string;
  end_date: string;
  billing_cycle: string;
}

export default function PremiumMembership() {
  const { user } = useAuth();
  const [membership, setMembership] = useState<Membership | null>(null);
  const [loading, setLoading] = useState(true);
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'yearly'>('monthly');

  useEffect(() => {
    loadMembership();
  }, [user]);

  const loadMembership = async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from('premium_memberships')
        .select('*')
        .eq('user_id', user.id)
        .maybeSingle();

      if (error) throw error;
      setMembership(data);
    } catch (err) {
      console.error('Error loading membership:', err);
    } finally {
      setLoading(false);
    }
  };

  const tiers = [
    {
      id: 'free',
      name: 'Free',
      price: { monthly: 0, yearly: 0 },
      description: 'Perfect for getting started',
      features: [
        'Create your athlete profile',
        'Browse athlete directory',
        'Basic search filters',
        'Up to 5 connections per month',
        'View public profiles',
        'Join community events',
        'Standard support',
      ],
      limitations: [
        'Limited to 5 connections monthly',
        'No advanced filters',
        'No profile analytics',
        'Standard match priority',
      ],
      color: 'border-gray-300',
      bgColor: 'bg-white',
      textColor: 'text-gray-900',
      buttonStyle: 'border-2 border-black text-black hover:bg-gray-50',
    },
    {
      id: 'pro',
      name: 'Pro',
      price: { monthly: 12.99, yearly: 129.99 },
      description: 'For serious athletes',
      popular: true,
      features: [
        'Everything in Free, plus:',
        'Unlimited connections',
        'Advanced search filters',
        'Smart AI matching algorithm',
        'Profile analytics dashboard',
        'Priority search ranking',
        'Verified athlete badge',
        'Save unlimited athletes',
        'See who viewed your profile',
        'Priority customer support',
        'Early event access',
        'Video profile introduction',
      ],
      color: 'border-black ring-4 ring-gray-200',
      bgColor: 'bg-gradient-to-br from-gray-900 to-black',
      textColor: 'text-white',
      buttonStyle: 'bg-white text-black hover:bg-gray-100',
      icon: Star,
    },
    {
      id: 'elite',
      name: 'Elite',
      price: { monthly: 24.99, yearly: 249.99 },
      description: 'For professional athletes',
      features: [
        'Everything in Pro, plus:',
        'Dedicated account manager',
        'Premium sponsor visibility',
        'Featured profile placement',
        'Custom match criteria',
        'Advanced analytics & insights',
        'Priority event registration',
        'Exclusive networking events',
        'Professional brand consultation',
        'Media kit creation',
        'Contract template access',
        'Legal support resources',
        '24/7 VIP support',
      ],
      color: 'border-yellow-400',
      bgColor: 'bg-gradient-to-br from-yellow-400 via-amber-500 to-yellow-600',
      textColor: 'text-black',
      buttonStyle: 'bg-black text-white hover:bg-gray-900',
      icon: Crown,
    },
  ];

  const benefits = [
    {
      icon: Users,
      title: 'Unlimited Connections',
      description: 'Connect with any athlete worldwide without monthly limits',
      tier: 'pro',
    },
    {
      icon: Target,
      title: 'Smart Matching',
      description: 'AI-powered algorithm finds your perfect training partners',
      tier: 'pro',
    },
    {
      icon: BarChart3,
      title: 'Profile Analytics',
      description: 'Track views, engagement, and connection success rates',
      tier: 'pro',
    },
    {
      icon: Shield,
      title: 'Verified Badge',
      description: 'Stand out with official athlete verification',
      tier: 'pro',
    },
    {
      icon: Eye,
      title: 'Profile Visitors',
      description: 'See exactly who is viewing your athlete profile',
      tier: 'pro',
    },
    {
      icon: TrendingUp,
      title: 'Priority Ranking',
      description: 'Appear higher in search results and recommendations',
      tier: 'pro',
    },
    {
      icon: Award,
      title: 'Sponsor Visibility',
      description: 'Get discovered by brands looking for athletes',
      tier: 'elite',
    },
    {
      icon: Zap,
      title: 'Featured Placement',
      description: 'Premium positioning in athlete directory',
      tier: 'elite',
    },
  ];

  if (loading) {
    return (
      <div className="flex justify-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-black"></div>
      </div>
    );
  }

  const currentTier = membership?.tier || 'free';

  return (
    <div className="space-y-8">
      <div className="bg-gradient-to-r from-gray-900 via-black to-gray-900 rounded-2xl shadow-2xl p-8 text-white">
        <div className="max-w-3xl mx-auto text-center">
          <Crown className="w-16 h-16 mx-auto mb-4 text-yellow-400" />
          <h2 className="text-4xl font-bold mb-3">Upgrade Your Athletic Journey</h2>
          <p className="text-xl text-gray-300">
            Join thousands of elite athletes who have unlocked their full potential
          </p>
        </div>
      </div>

      {currentTier !== 'free' && membership && (
        <div className="bg-gradient-to-r from-green-50 to-emerald-50 border-2 border-green-200 rounded-lg p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="bg-green-600 text-white p-3 rounded-lg">
                <Check className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-green-900">
                  {membership.tier === 'pro' ? 'Pro' : 'Elite'} Member
                </h3>
                <p className="text-green-700">
                  Your membership is active until{' '}
                  {new Date(membership.end_date).toLocaleDateString()}
                </p>
              </div>
            </div>
            <button className="px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition font-medium">
              Manage Subscription
            </button>
          </div>
        </div>
      )}

      <div className="text-center mb-8">
        <div className="inline-flex bg-gray-100 rounded-lg p-1">
          <button
            onClick={() => setBillingCycle('monthly')}
            className={`px-6 py-2 rounded-lg font-medium transition ${
              billingCycle === 'monthly'
                ? 'bg-black text-white'
                : 'text-gray-700 hover:text-black'
            }`}
          >
            Monthly
          </button>
          <button
            onClick={() => setBillingCycle('yearly')}
            className={`px-6 py-2 rounded-lg font-medium transition ${
              billingCycle === 'yearly'
                ? 'bg-black text-white'
                : 'text-gray-700 hover:text-black'
            }`}
          >
            Yearly{' '}
            <span className="text-green-600 text-xs font-bold">Save 17%</span>
          </button>
        </div>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        {tiers.map((tier) => {
          const Icon = tier.icon;
          const price = billingCycle === 'monthly' ? tier.price.monthly : tier.price.yearly;
          const monthlyCost = billingCycle === 'yearly' ? (tier.price.yearly / 12).toFixed(2) : price;
          const isCurrentTier = currentTier === tier.id;

          return (
            <div
              key={tier.id}
              className={`border-2 rounded-xl overflow-hidden ${tier.color} ${
                tier.popular ? 'transform md:scale-105 shadow-2xl' : ''
              }`}
            >
              {tier.popular && (
                <div className="bg-black text-white text-center py-2 text-sm font-bold">
                  MOST POPULAR
                </div>
              )}

              <div className={`p-6 ${tier.bgColor} ${tier.textColor}`}>
                <div className="text-center mb-6">
                  {Icon && <Icon className="w-12 h-12 mx-auto mb-3" />}
                  <h3 className="text-2xl font-bold mb-2">{tier.name}</h3>
                  <p className={`text-sm mb-4 ${tier.id === 'free' ? 'text-gray-600' : 'opacity-90'}`}>
                    {tier.description}
                  </p>

                  {tier.price.monthly > 0 ? (
                    <>
                      <div className="text-4xl font-bold mb-1">
                        €{monthlyCost}
                      </div>
                      <div className={`text-sm ${tier.id === 'free' ? 'text-gray-600' : 'opacity-75'}`}>
                        /month
                      </div>
                      {billingCycle === 'yearly' && (
                        <div className={`text-xs mt-1 ${tier.id === 'free' ? 'text-green-600' : 'opacity-75'}`}>
                          Billed €{tier.price.yearly}/year
                        </div>
                      )}
                    </>
                  ) : (
                    <>
                      <div className="text-4xl font-bold mb-1">Free</div>
                      <div className="text-sm text-gray-600">Forever</div>
                    </>
                  )}
                </div>

                <ul className="space-y-3 mb-6 min-h-[300px]">
                  {tier.features.map((feature, idx) => (
                    <li key={idx} className="flex items-start space-x-2 text-sm">
                      <Check
                        className={`w-5 h-5 flex-shrink-0 mt-0.5 ${
                          tier.id === 'free' ? 'text-green-600' : ''
                        }`}
                      />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>

                <button
                  disabled={isCurrentTier}
                  className={`w-full py-3 rounded-lg font-bold transition ${
                    isCurrentTier
                      ? 'bg-gray-300 text-gray-600 cursor-not-allowed'
                      : tier.buttonStyle
                  }`}
                >
                  {isCurrentTier ? 'Current Plan' : tier.price.monthly > 0 ? 'Upgrade Now' : 'Current Plan'}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      <div className="bg-white border-2 border-gray-200 rounded-xl p-8">
        <h3 className="text-2xl font-bold text-center text-gray-900 mb-8">
          Premium Features Breakdown
        </h3>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {benefits.map((benefit, idx) => {
            const Icon = benefit.icon;
            return (
              <div
                key={idx}
                className="bg-gray-50 border border-gray-200 rounded-lg p-4 hover:border-black transition"
              >
                <div className="bg-black text-white p-3 rounded-lg inline-block mb-3">
                  <Icon className="w-6 h-6" />
                </div>
                <h4 className="font-bold text-gray-900 mb-2">{benefit.title}</h4>
                <p className="text-sm text-gray-600 mb-2">{benefit.description}</p>
                <span className="text-xs font-medium text-gray-500 uppercase">
                  {benefit.tier === 'pro' ? 'Pro+' : 'Elite Only'}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      <div className="bg-gradient-to-r from-blue-50 to-cyan-50 border-2 border-blue-200 rounded-xl p-8">
        <div className="max-w-3xl mx-auto text-center">
          <Lock className="w-12 h-12 text-blue-600 mx-auto mb-4" />
          <h3 className="text-2xl font-bold text-gray-900 mb-3">
            30-Day Money-Back Guarantee
          </h3>
          <p className="text-gray-700 mb-6">
            Try premium risk-free. If you're not completely satisfied within 30 days, we'll refund
            your payment in full—no questions asked.
          </p>
          <div className="flex items-center justify-center space-x-6 text-sm text-gray-600">
            <div className="flex items-center space-x-2">
              <Check className="w-5 h-5 text-green-600" />
              <span>Cancel anytime</span>
            </div>
            <div className="flex items-center space-x-2">
              <Check className="w-5 h-5 text-green-600" />
              <span>Secure payments</span>
            </div>
            <div className="flex items-center space-x-2">
              <Check className="w-5 h-5 text-green-600" />
              <span>Instant access</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
