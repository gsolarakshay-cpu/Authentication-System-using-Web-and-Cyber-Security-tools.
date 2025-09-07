import React, { useState } from 'react';
import { Shield, CheckCircle, XCircle, AlertTriangle, RefreshCw } from 'lucide-react';
import CryptoJS from 'crypto-js';

interface SecurityCheck {
  id: string;
  name: string;
  description: string;
  status: 'success' | 'warning' | 'error' | 'pending';
  details: string;
}

export default function SecurityAudit() {
  const [isScanning, setIsScanning] = useState(false);
  const [securityChecks, setSecurityChecks] = useState<SecurityCheck[]>([
    {
      id: 'password-policy',
      name: 'Password Policy',
      description: 'Checks if password requirements meet security standards',
      status: 'pending',
      details: 'Not checked yet',
    },
    {
      id: 'session-security',
      name: 'Session Security',
      description: 'Verifies session management and timeout settings',
      status: 'pending',
      details: 'Not checked yet',
    },
    {
      id: 'data-encryption',
      name: 'Data Encryption',
      description: 'Ensures sensitive data is properly encrypted',
      status: 'pending',
      details: 'Not checked yet',
    },
    {
      id: 'auth-protection',
      name: 'Authentication Protection',
      description: 'Checks brute force protection and login security',
      status: 'pending',
      details: 'Not checked yet',
    },
  ]);

  const runSecurityCheck = async () => {
    setIsScanning(true);
    
    // Simulate security checks
    const updatedChecks = [...securityChecks];
    
    for (let check of updatedChecks) {
      // Simulate async check
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      switch (check.id) {
        case 'password-policy':
          check.status = 'success';
          check.details = 'Password policy enforces strong passwords with minimum requirements';
          break;
          
        case 'session-security':
          check.status = 'warning';
          check.details = 'Session timeout could be shortened for better security';
          break;
          
        case 'data-encryption':
          // Demo encryption check
          const testData = 'sensitive-data';
          const encrypted = CryptoJS.AES.encrypt(testData, 'test-key').toString();
          const decrypted = CryptoJS.AES.decrypt(encrypted, 'test-key').toString(CryptoJS.enc.Utf8);
          
          check.status = testData === decrypted ? 'success' : 'error';
          check.details = testData === decrypted 
            ? 'Encryption working properly'
            : 'Encryption verification failed';
          break;
          
        case 'auth-protection':
          check.status = 'success';
          check.details = 'Brute force protection and rate limiting are properly configured';
          break;
      }
      
      setSecurityChecks([...updatedChecks]);
    }
    
    setIsScanning(false);
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'success':
        return <CheckCircle className="h-6 w-6 text-green-500" />;
      case 'warning':
        return <AlertTriangle className="h-6 w-6 text-yellow-500" />;
      case 'error':
        return <XCircle className="h-6 w-6 text-red-500" />;
      default:
        return <div className="h-6 w-6 rounded-full bg-gray-300" />;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'success':
        return 'bg-green-500 bg-opacity-20 text-green-500';
      case 'warning':
        return 'bg-yellow-500 bg-opacity-20 text-yellow-500';
      case 'error':
        return 'bg-red-500 bg-opacity-20 text-red-500';
      default:
        return 'bg-gray-500 bg-opacity-20 text-gray-500';
    }
  };

  return (
    <div className="min-h-screen bg-gray-900 text-white p-8">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center">
            <Shield className="h-8 w-8 text-indigo-500 mr-3" />
            <h1 className="text-2xl font-bold">Security Audit</h1>
          </div>
          <button
            onClick={runSecurityCheck}
            disabled={isScanning}
            className="flex items-center px-4 py-2 bg-indigo-600 rounded-lg hover:bg-indigo-700 transition-colors disabled:opacity-50"
          >
            {isScanning ? (
              <RefreshCw className="h-5 w-5 mr-2 animate-spin" />
            ) : (
              <RefreshCw className="h-5 w-5 mr-2" />
            )}
            {isScanning ? 'Scanning...' : 'Run Security Check'}
          </button>
        </div>

        <div className="grid gap-6">
          {securityChecks.map((check) => (
            <div key={check.id} className="bg-gray-800 rounded-lg p-6 shadow-xl">
              <div className="flex items-start">
                <div className="flex-shrink-0">
                  {getStatusIcon(check.status)}
                </div>
                <div className="ml-4 flex-1">
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-medium">{check.name}</h3>
                    <span className={px-3 py-1 rounded-full text-xs font-medium ${getStatusBadge(check.status)}}>
                      {check.status.charAt(0).toUpperCase() + check.status.slice(1)}
                    </span>
                  </div>
                  <p className="mt-1 text-gray-400">{check.description}</p>
                  <p className="mt-2 text-sm">{check.details}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
