import React, { useState } from 'react';
import { Mail, ArrowLeft, Shield, AlertTriangle } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { sanitizeInput } from '../lib/security';
import toast from 'react-hot-toast';

interface PasswordRecoveryProps {
  onBack: () => void;
}

export function PasswordRecovery({ onBack }: PasswordRecoveryProps) {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handlePasswordRecovery = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    
    try {
      setLoading(true);
      
      // Sanitize and validate email
      const sanitizedEmail = sanitizeInput(email);
      
      const { error } = await supabase.auth.resetPasswordForEmail(sanitizedEmail, {
        redirectTo: `${window.location.origin}/reset-password`,
      });

      if (error) {
        setError(error.message);
        toast.error('Failed to send recovery email');
      } else {
        setSent(true);
        toast.success('Password recovery email sent! Please check your inbox.');
      }
    } catch (error) {
      console.error('Error:', error);
      setError('An unexpected error occurred');
      toast.error('An unexpected error occurred');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-xl shadow-lg p-8 space-y-6">
        <div className="text-center">
          <div className="inline-block p-3 rounded-full bg-blue-100 mb-4">
            <Shield className="w-8 h-8 text-blue-600" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900">Password Recovery</h1>
          <p className="mt-2 text-gray-600">
            {sent 
              ? 'Check your email for recovery instructions'
              : 'Enter your email to reset your password'
            }
          </p>
        </div>

        {error && (
          <div className="bg-red-50 p-4 rounded-lg flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-red-500 flex-shrink-0" />
            <p className="text-sm text-red-700">{error}</p>
          </div>
        )}

        {!sent ? (
          <form onSubmit={handlePasswordRecovery} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Email Address
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="pl-10 w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Enter your email"
                  required
                  maxLength={256}
                  disabled={loading}
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className={`w-full py-2 px-4 border border-transparent rounded-lg shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 ${
                loading && 'opacity-50 cursor-not-allowed'
              }`}
            >
              {loading ? 'Sending...' : 'Send Recovery Email'}
            </button>
          </form>
        ) : (
          <div className="text-center space-y-4">
            <div className="bg-green-50 p-4 rounded-lg">
              <p className="text-sm text-green-700">
                We've sent recovery instructions to <strong>{email}</strong>. 
                Please check your email and follow the instructions to reset your password.
              </p>
            </div>
            <div className="text-sm text-gray-600">
              <p>Didn't receive the email?</p>
              <ul className="mt-2 space-y-1">
                <li>• Check your spam folder</li>
                <li>• Make sure the email address is correct</li>
                <li>• Wait a few minutes and try again</li>
              </ul>
            </div>
            <button
              onClick={onBack}
              className="text-blue-600 hover:text-blue-500 font-medium text-sm"
            >
              Return to login
            </button>
          </div>
        )}

        {!sent && (
          <div className="text-center">
            <button
              onClick={onBack}
              className="inline-flex items-center text-sm text-blue-600 hover:text-blue-500 font-medium"
            >
              <ArrowLeft className="w-4 h-4 mr-1" />
              Back to login
            </button>
          </div>
        )}

        <div className="text-center text-xs text-gray-500">
          <p>For security reasons, password reset links expire after 24 hours.</p>
        </div>
      </div>
    </div>
  );
}