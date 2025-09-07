import React, { useState, useEffect } from 'react';
import { Lock, Mail, Shield, AlertTriangle, Eye, EyeOff } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { checkRateLimit, sanitizeInput } from '../lib/security';
import { securityMonitor } from '../lib/security-monitor';
import toast from 'react-hot-toast';

interface LoginProps {
  onSwitch: () => void;
  onForgotPassword: () => void;
  onLoginSuccess: () => void;
}

export function Login({ onSwitch, onForgotPassword, onLoginSuccess }: LoginProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [attempts, setAttempts] = useState(0);
  const [isLocked, setIsLocked] = useState(false);
  const [lockoutEndTime, setLockoutEndTime] = useState<Date | null>(null);
  const [timeRemaining, setTimeRemaining] = useState<string>('');

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (lockoutEndTime) {
      interval = setInterval(() => {
        const now = new Date();
        if (now >= lockoutEndTime) {
          setIsLocked(false);
          setLockoutEndTime(null);
          setAttempts(0);
          setTimeRemaining('');
        } else {
          const diff = Math.round((lockoutEndTime.getTime() - now.getTime()) / 1000);
          const minutes = Math.floor(diff / 60);
          const seconds = diff % 60;
          setTimeRemaining(`${minutes}:${seconds.toString().padStart(2, '0')}`);
        }
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [lockoutEndTime]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (isLocked) {
      toast.error('Account is locked. Please try again later.');
      return;
    }

    const sanitizedEmail = sanitizeInput(email);
    if (!checkRateLimit(sanitizedEmail)) {
      const lockoutEnd = new Date(Date.now() + 3 * 60 * 1000); // 3 minutes
      setIsLocked(true);
      setLockoutEndTime(lockoutEnd);
      
      // Log rate limit event
      securityMonitor.logEvent({
        type: 'rate_limit',
        subtype: 'lockout',
        severity: 'high',
        details: { 
          email: sanitizedEmail,
          lockoutDuration: '3 minutes',
          attempts: attempts + 1
        }
      });
      
      toast.error('Too many login attempts. Account locked for 3 minutes.');
      return;
    }

    try {
      setLoading(true);
      const { error, data } = await supabase.auth.signInWithPassword({
        email: sanitizedEmail,
        password,
      });

      if (error) {
        setAttempts(prev => prev + 1);
        const remainingAttempts = 5 - (attempts + 1);
        
        // Log failed login attempt
        securityMonitor.logEvent({
          type: 'auth',
          subtype: 'login_failed',
          severity: attempts >= 3 ? 'high' : 'medium',
          details: {
            email: sanitizedEmail,
            attemptNumber: attempts + 1,
            remainingAttempts,
            errorMessage: error.message
          }
        });

        toast.error(`Login failed. ${remainingAttempts} attempts remaining.`);
        
        if (attempts >= 4) {
          const lockoutEnd = new Date(Date.now() + 3 * 60 * 1000); // 3 minutes
          setIsLocked(true);
          setLockoutEndTime(lockoutEnd);
          
          securityMonitor.logEvent({
            type: 'auth',
            subtype: 'account_locked',
            severity: 'high',
            details: {
              email: sanitizedEmail,
              reason: '5 failed login attempts',
              lockoutDuration: '3 minutes'
            }
          });
          
          toast.error('Account locked for 3 minutes due to too many failed attempts.');
        }
      } else {
        // Log successful login
        securityMonitor.logEvent({
          type: 'auth',
          subtype: 'login_success',
          severity: 'low',
          details: {
            email: sanitizedEmail,
            previousAttempts: attempts
          }
        });
        
        toast.success('Login successful!');
        setAttempts(0);
        onLoginSuccess();
      }
    } catch (error) {
      console.error('Error:', error);
      
      // Log unexpected error
      securityMonitor.logEvent({
        type: 'auth',
        subtype: 'error',
        severity: 'high',
        details: {
          email: sanitizedEmail,
          error: error instanceof Error ? error.message : 'Unknown error'
        }
      });
      
      toast.error('An unexpected error occurred');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-xl shadow-lg p-8 space-y-6">
        <div className="text-center">
          <div className="inline-block p-3 rounded-full bg-indigo-100 mb-4">
            <Shield className="w-8 h-8 text-indigo-600" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900">Secure Login</h1>
          <p className="mt-2 text-gray-600">Please sign in to continue</p>
        </div>

        {isLocked && (
          <div className="bg-red-50 p-4 rounded-lg space-y-2">
            <div className="flex items-center gap-3">
              <AlertTriangle className="w-5 h-5 text-red-500" />
              <p className="text-red-700 text-sm">
                Account is temporarily locked due to too many failed attempts
              </p>
            </div>
            {timeRemaining && (
              <p className="text-sm text-red-600 text-center">
                Try again in {timeRemaining}
              </p>
            )}
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-4">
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
                className="pl-10 w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                placeholder="Enter your email"
                required
                maxLength={256}
                disabled={isLocked}
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Password
            </label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="pl-10 pr-10 w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                placeholder="Enter your password"
                required
                disabled={isLocked}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                disabled={isLocked}
              >
                {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              </button>
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="button"
              onClick={onForgotPassword}
              className="text-sm text-indigo-600 hover:text-indigo-500"
              disabled={isLocked}
            >
              Forgot password?
            </button>
          </div>

          <button
            type="submit"
            disabled={loading || isLocked}
            className={`w-full py-2 px-4 border border-transparent rounded-lg shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 ${
              (loading || isLocked) && 'opacity-50 cursor-not-allowed'
            }`}
          >
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <div className="text-center">
          <button
            onClick={onSwitch}
            className="text-sm text-indigo-600 hover:text-indigo-500 font-medium"
            disabled={isLocked}
          >
            Don't have an account? Sign up
          </button>
        </div>

        <div className="text-center space-y-2">
          <p className="text-sm text-gray-600">
            Protected by advanced security measures
          </p>
          <div className="flex items-center justify-center gap-2 text-xs text-gray-500">
            <Shield className="w-4 h-4" />
            <span>Brute force protection enabled</span>
          </div>
        </div>
      </div>
    </div>
  );
}