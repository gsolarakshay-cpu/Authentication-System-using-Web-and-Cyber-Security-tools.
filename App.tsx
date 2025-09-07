import React, { useState, useEffect } from 'react';
import { AlertTriangle } from 'lucide-react';
import { supabase } from './lib/supabase';
import { Toaster } from 'react-hot-toast';
import { Login } from './components/Login';
import { SignUp } from './components/SignUp';
import { PasswordRecovery } from './components/PasswordRecovery';
import { ResetPassword } from './components/ResetPassword';
import { SecurityDashboard } from './components/SecurityDashboard';
import { VulnerabilityScanner } from './components/VulnerabilityScanner';
import { UserProfile } from './components/UserProfile';
import { SecureNotes } from './components/SecureNotes';

type View = 'login' | 'signup' | 'recovery' | 'reset-password' | 'dashboard' | 'scanner' | 'profile' | 'notes';

function App() {
  const [currentView, setCurrentView] = useState<View>('login');

  useEffect(() => {
    if (window.location.pathname === '/reset-password') {
      setCurrentView('reset-password');
    }
  }, []);

  if (!supabase) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white rounded-xl shadow-lg p-8 space-y-6">
          <div className="text-center">
            <div className="inline-block p-3 rounded-full bg-amber-100 mb-4">
              <AlertTriangle className="w-8 h-8 text-amber-600" />
            </div>
            <h1 className="text-2xl font-bold text-gray-900">Setup Required</h1>
            <p className="mt-2 text-gray-600">
              Please connect to Supabase using the "Connect to Supabase" button in the top right corner to continue.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {currentView === 'login' && (
        <Login 
          onSwitch={() => setCurrentView('signup')}
          onForgotPassword={() => setCurrentView('recovery')}
          onLoginSuccess={() => setCurrentView('profile')}
        />
      )}
      {currentView === 'signup' && (
        <SignUp onSwitch={() => setCurrentView('login')} />
      )}
      {currentView === 'recovery' && (
        <PasswordRecovery onBack={() => setCurrentView('login')} />
      )}
      {currentView === 'reset-password' && (
        <ResetPassword />
      )}
      {currentView === 'scanner' && (
        <VulnerabilityScanner />
      )}
      {currentView === 'dashboard' && (
        <SecurityDashboard />
      )}
      {currentView === 'profile' && (
        <UserProfile />
      )}
      {currentView === 'notes' && (
        <SecureNotes />
      )}
      <Toaster position="top-right" />
      
      {/* Navigation Menu */}
      {currentView !== 'login' && currentView !== 'signup' && currentView !== 'recovery' && currentView !== 'reset-password' && (
        <div className="fixed bottom-4 right-4 space-x-2">
          <button
            onClick={() => setCurrentView('profile')}
            className="bg-indigo-600 text-white px-4 py-2 rounded-lg shadow-lg hover:bg-indigo-700 transition-colors"
          >
            Profile
          </button>
          <button
            onClick={() => setCurrentView('notes')}
            className="bg-indigo-600 text-white px-4 py-2 rounded-lg shadow-lg hover:bg-indigo-700 transition-colors"
          >
            Secure Notes
          </button>
          <button
            onClick={() => setCurrentView('scanner')}
            className="bg-indigo-600 text-white px-4 py-2 rounded-lg shadow-lg hover:bg-indigo-700 transition-colors"
          >
            Scanner
          </button>
          <button
            onClick={() => setCurrentView('dashboard')}
            className="bg-indigo-600 text-white px-4 py-2 rounded-lg shadow-lg hover:bg-indigo-700 transition-colors"
          >
            Security Dashboard
          </button>
          <button
            onClick={() => setCurrentView('login')}
            className="bg-red-600 text-white px-4 py-2 rounded-lg shadow-lg hover:bg-red-700 transition-colors"
          >
            Logout
          </button>
        </div>
      )}
    </div>
  );
}

export default App;