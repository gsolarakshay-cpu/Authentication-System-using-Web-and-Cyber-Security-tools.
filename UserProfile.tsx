import React, { useState, useEffect } from 'react';
import { User, UserCircle, Mail, Calendar, Clock } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { format } from 'date-fns';
import toast from 'react-hot-toast';

export function UserProfile() {
  const [user, setUser] = useState<{
    id: string;
    email: string;
    created_at: string;
    last_sign_in_at: string;
  } | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function getProfile() {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (user) {
          setUser({
            id: user.id,
            email: user.email!,
            created_at: user.created_at,
            last_sign_in_at: user.last_sign_in_at!
          });
        }
      } catch (error) {
        console.error('Error fetching user:', error);
        toast.error('Failed to load profile');
      } finally {
        setLoading(false);
      }
    }

    getProfile();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-6 flex items-center justify-center">
        <div className="animate-pulse text-indigo-600">Loading profile...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-6">
      <div className="max-w-2xl mx-auto">
        <div className="bg-white rounded-xl shadow-lg p-8">
          <div className="text-center mb-8">
            <div className="inline-block p-3 rounded-full bg-indigo-100 mb-4">
              <UserCircle className="w-16 h-16 text-indigo-600" />
            </div>
            <h1 className="text-2xl font-bold text-gray-900">User Profile</h1>
          </div>

          <div className="space-y-6">
            <div className="flex items-center gap-4 p-4 bg-gray-50 rounded-lg">
              <User className="w-5 h-5 text-indigo-600" />
              <div>
                <p className="text-sm text-gray-500">User ID</p>
                <p className="font-mono text-sm">{user?.id}</p>
              </div>
            </div>

            <div className="flex items-center gap-4 p-4 bg-gray-50 rounded-lg">
              <Mail className="w-5 h-5 text-indigo-600" />
              <div>
                <p className="text-sm text-gray-500">Email Address</p>
                <p className="font-medium">{user?.email}</p>
              </div>
            </div>

            <div className="flex items-center gap-4 p-4 bg-gray-50 rounded-lg">
              <Calendar className="w-5 h-5 text-indigo-600" />
              <div>
                <p className="text-sm text-gray-500">Account Created</p>
                <p className="font-medium">
                  {user?.created_at && format(new Date(user.created_at), 'PPP')}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-4 p-4 bg-gray-50 rounded-lg">
              <Clock className="w-5 h-5 text-indigo-600" />
              <div>
                <p className="text-sm text-gray-500">Last Sign In</p>
                <p className="font-medium">
                  {user?.last_sign_in_at && format(new Date(user.last_sign_in_at), 'PPP p')}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}