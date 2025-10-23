import { useState } from 'react';
import { Handshake, Building, MessageSquare } from 'lucide-react';
import SponsorDirectory from './SponsorDirectory';

type SponsorTab = 'directory' | 'my_sponsors' | 'outreach';

export default function SponsorManagement() {
  const [activeTab, setActiveTab] = useState<SponsorTab>('directory');
  const [selectedSponsor, setSelectedSponsor] = useState<any>(null);

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-br from-green-900 via-teal-900 to-black rounded-2xl shadow-2xl p-8 text-white">
        <div className="flex items-center space-x-4">
          <div className="bg-white/20 backdrop-blur-sm rounded-full p-4">
            <Handshake className="w-8 h-8" />
          </div>
          <div>
            <h2 className="text-3xl font-bold">Sponsor Network</h2>
            <p className="text-teal-200">Connect with brands looking to sponsor athletes</p>
          </div>
        </div>
      </div>

      <div className="border-b-2 border-gray-200">
        <nav className="flex space-x-1 -mb-px overflow-x-auto">
          <button
            onClick={() => setActiveTab('directory')}
            className={`flex items-center space-x-2 px-6 py-3 border-b-2 transition whitespace-nowrap ${
              activeTab === 'directory'
                ? 'border-black text-black font-medium'
                : 'border-transparent text-gray-600 hover:text-black'
            }`}
          >
            <Building className="w-4 h-4" />
            <span>Browse Sponsors</span>
          </button>

          <button
            onClick={() => setActiveTab('my_sponsors')}
            className={`flex items-center space-x-2 px-6 py-3 border-b-2 transition whitespace-nowrap ${
              activeTab === 'my_sponsors'
                ? 'border-black text-black font-medium'
                : 'border-transparent text-gray-600 hover:text-black'
            }`}
          >
            <Handshake className="w-4 h-4" />
            <span>My Sponsors</span>
          </button>

          <button
            onClick={() => setActiveTab('outreach')}
            className={`flex items-center space-x-2 px-6 py-3 border-b-2 transition whitespace-nowrap ${
              activeTab === 'outreach'
                ? 'border-black text-black font-medium'
                : 'border-transparent text-gray-600 hover:text-black'
            }`}
          >
            <MessageSquare className="w-4 h-4" />
            <span>Outreach Tools</span>
          </button>
        </nav>
      </div>

      {activeTab === 'directory' && (
        <div className="space-y-6">
          <div className="bg-white border-2 border-black rounded-lg p-6">
            <h3 className="text-2xl font-bold text-gray-900 mb-2">Find Your Perfect Sponsor</h3>
            <p className="text-gray-600 mb-4">
              Browse verified sponsors actively looking to partner with athletes like you
            </p>
          </div>
          <SponsorDirectory onSelectSponsor={setSelectedSponsor} />
        </div>
      )}

      {activeTab === 'my_sponsors' && (
        <div className="bg-gray-50 border-2 border-gray-200 rounded-lg p-12 text-center">
          <Handshake className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-xl font-bold text-gray-900 mb-2">No Active Sponsors Yet</h3>
          <p className="text-gray-600 mb-6">
            Start connecting with sponsors to build your sponsorship portfolio
          </p>
          <button
            onClick={() => setActiveTab('directory')}
            className="bg-black text-white px-6 py-3 hover:bg-gray-800 transition font-medium"
          >
            Browse Sponsors
          </button>
        </div>
      )}

      {activeTab === 'outreach' && (
        <div className="space-y-6">
          <div className="bg-white border-2 border-black rounded-lg p-8">
            <h3 className="text-2xl font-bold text-gray-900 mb-4">Outreach Strategy Guide</h3>

            <div className="space-y-6">
              <div>
                <h4 className="font-bold text-lg text-gray-900 mb-3">
                  Step 1: Research Your Target Sponsors
                </h4>
                <div className="bg-gray-50 border border-gray-200 rounded p-4">
                  <ul className="space-y-2 text-gray-700">
                    <li className="flex items-start space-x-2">
                      <span className="text-green-600 mt-1">✓</span>
                      <span>Review sponsor profiles in our directory</span>
                    </li>
                    <li className="flex items-start space-x-2">
                      <span className="text-green-600 mt-1">✓</span>
                      <span>Identify companies whose values align with yours</span>
                    </li>
                    <li className="flex items-start space-x-2">
                      <span className="text-green-600 mt-1">✓</span>
                      <span>Check their previous sponsorship history</span>
                    </li>
                    <li className="flex items-start space-x-2">
                      <span className="text-green-600 mt-1">✓</span>
                      <span>Note their preferred contact methods</span>
                    </li>
                  </ul>
                </div>
              </div>

              <div>
                <h4 className="font-bold text-lg text-gray-900 mb-3">
                  Step 2: Prepare Your Pitch
                </h4>
                <div className="bg-gray-50 border border-gray-200 rounded p-4">
                  <p className="text-gray-700 mb-3">Key elements to include:</p>
                  <ul className="space-y-2 text-gray-700">
                    <li>• Your athletic achievements and credentials</li>
                    <li>• Audience demographics and reach (social media, events)</li>
                    <li>• Previous successful brand collaborations</li>
                    <li>• Specific partnership ideas aligned with their goals</li>
                    <li>• Clear ROI expectations and metrics</li>
                  </ul>
                </div>
              </div>

              <div>
                <h4 className="font-bold text-lg text-gray-900 mb-3">Step 3: Initial Outreach</h4>
                <div className="bg-blue-50 border-2 border-blue-200 rounded p-4">
                  <p className="font-medium text-gray-900 mb-2">Email Template Available:</p>
                  <p className="text-gray-700 mb-3">
                    Use our proven initial contact template that includes:
                  </p>
                  <ul className="space-y-1 text-gray-700 text-sm">
                    <li>• Personalized greeting</li>
                    <li>• Your value proposition</li>
                    <li>• Key achievements highlighted</li>
                    <li>• Clear call-to-action</li>
                  </ul>
                  <button className="mt-4 bg-black text-white px-4 py-2 hover:bg-gray-800 transition text-sm font-medium">
                    Access Email Templates
                  </button>
                </div>
              </div>

              <div>
                <h4 className="font-bold text-lg text-gray-900 mb-3">
                  Step 4: Follow-Up Sequence
                </h4>
                <div className="bg-gray-50 border border-gray-200 rounded p-4">
                  <div className="space-y-3">
                    <div className="flex items-start space-x-3">
                      <div className="bg-black text-white w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0">
                        1
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">
                          Wait 5-7 days after initial contact
                        </p>
                        <p className="text-sm text-gray-600">Send first follow-up with additional value</p>
                      </div>
                    </div>
                    <div className="flex items-start space-x-3">
                      <div className="bg-black text-white w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0">
                        2
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">Wait another 7-10 days</p>
                        <p className="text-sm text-gray-600">
                          Send final follow-up with recent achievements
                        </p>
                      </div>
                    </div>
                    <div className="flex items-start space-x-3">
                      <div className="bg-black text-white w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0">
                        3
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">If no response after 3 attempts</p>
                        <p className="text-sm text-gray-600">
                          Move on to other prospects, reconnect in 3-6 months
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div>
                <h4 className="font-bold text-lg text-gray-900 mb-3">
                  Step 5: Track Your Outreach
                </h4>
                <div className="bg-yellow-50 border-2 border-yellow-200 rounded p-4">
                  <p className="text-gray-700 mb-3">Use our built-in tracking system to:</p>
                  <ul className="space-y-1 text-gray-700 text-sm">
                    <li>• Log all sponsor interactions</li>
                    <li>• Set follow-up reminders</li>
                    <li>• Track response rates</li>
                    <li>• Monitor proposal status</li>
                    <li>• Analyze what works best</li>
                  </ul>
                </div>
              </div>
            </div>

            <div className="mt-8 pt-8 border-t-2 border-gray-200">
              <h4 className="font-bold text-lg text-gray-900 mb-3">Pro Tips for Success:</h4>
              <div className="grid md:grid-cols-2 gap-4">
                <div className="bg-green-50 border border-green-200 rounded p-4">
                  <p className="font-medium text-green-900 mb-2">DO:</p>
                  <ul className="space-y-1 text-sm text-green-800">
                    <li>✓ Personalize every message</li>
                    <li>✓ Show genuine interest in their brand</li>
                    <li>✓ Provide specific partnership ideas</li>
                    <li>✓ Be professional and persistent</li>
                    <li>✓ Track all communications</li>
                  </ul>
                </div>
                <div className="bg-red-50 border border-red-200 rounded p-4">
                  <p className="font-medium text-red-900 mb-2">DON'T:</p>
                  <ul className="space-y-1 text-sm text-red-800">
                    <li>✗ Send generic mass emails</li>
                    <li>✗ Be pushy or desperate</li>
                    <li>✗ Make unrealistic promises</li>
                    <li>✗ Give up after one attempt</li>
                    <li>✗ Forget to follow up</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
