import React, { useState, useEffect } from 'react';
import { Shield, AlertTriangle, Lock, UserX, RefreshCw, Clock } from 'lucide-react';
import { getSecurityMetrics, analyzeSecurityStatus, generateSecurityReport } from '../lib/security';

export function SecurityDashboard() {
  const [metrics, setMetrics] = useState(getSecurityMetrics());
  const [securityStatus, setSecurityStatus] = useState<{
    riskLevel: 'low' | 'medium' | 'high';
    recommendations: string[];
  }>({ riskLevel: 'low', recommendations: [] });
  const [report, setReport] = useState('');

  useEffect(() => {
    const updateMetrics = async () => {
      setMetrics(getSecurityMetrics());
      const status = await analyzeSecurityStatus();
      setSecurityStatus(status);
      const securityReport = await generateSecurityReport();
      setReport(securityReport);
    };

    updateMetrics();
    const interval = setInterval(updateMetrics, 60000); // Update every minute
    return () => clearInterval(interval);
  }, []);

  const getRiskColor = (riskLevel: string) => {
    switch (riskLevel) {
      case 'low': return 'bg-green-100 text-green-800';
      case 'medium': return 'bg-yellow-100 text-yellow-800';
      case 'high': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-6">
      <div className="bg-white rounded-xl shadow-lg p-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <Shield className="w-8 h-8 text-indigo-600" />
            <h1 className="text-2xl font-bold text-gray-900">Security Dashboard</h1>
          </div>
          <div className={`px-4 py-2 rounded-full ${getRiskColor(securityStatus.riskLevel)}`}>
            Risk Level: {securityStatus.riskLevel.toUpperCase()}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          {/* Pre-Login Security Metrics */}
          <div className="bg-blue-50 rounded-lg p-6">
            <h2 className="text-lg font-semibold text-blue-900 mb-4 flex items-center gap-2">
              <Lock className="w-5 h-5" />
              Pre-Login Security
            </h2>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-blue-700">Failed Logins:</span>
                <span className="font-mono">{metrics.failedLogins}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-blue-700">Rate Limit Hits:</span>
                <span className="font-mono">{metrics.rateLimitHits}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-blue-700">Invalid Inputs:</span>
                <span className="font-mono">{metrics.invalidInputs}</span>
              </div>
            </div>
          </div>

          {/* Post-Login Security Metrics */}
          <div className="bg-purple-50 rounded-lg p-6">
            <h2 className="text-lg font-semibold text-purple-900 mb-4 flex items-center gap-2">
              <UserX className="w-5 h-5" />
              Post-Login Security
            </h2>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-purple-700">Session Validations:</span>
                <span className="font-mono">{metrics.sessionValidations}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-purple-700">CSRF Attempts:</span>
                <span className="font-mono">{metrics.csrfAttempts}</span>
              </div>
            </div>
          </div>

          {/* Real-time Monitoring */}
          <div className="bg-emerald-50 rounded-lg p-6">
            <h2 className="text-lg font-semibold text-emerald-900 mb-4 flex items-center gap-2">
              <RefreshCw className="w-5 h-5" />
              Real-time Monitoring
            </h2>
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-emerald-600" />
                <span className="text-emerald-700">Auto-updates every minute</span>
              </div>
            </div>
          </div>
        </div>

        {/* Security Recommendations */}
        <div className="bg-gray-50 rounded-lg p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <AlertTriangle className="w-5 h-5" />
            Security Recommendations
          </h2>
          <ul className="space-y-2">
            {securityStatus.recommendations.map((recommendation, index) => (
              <li key={index} className="flex items-start gap-2 text-gray-700">
                <span className="text-red-500">•</span>
                {recommendation}
              </li>
            ))}
            {securityStatus.recommendations.length === 0 && (
              <li className="text-green-700">No immediate security concerns detected.</li>
            )}
          </ul>
        </div>

        {/* Security Report */}
        <div className="mt-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Detailed Security Report</h2>
          <pre className="bg-gray-900 text-gray-100 p-4 rounded-lg overflow-x-auto whitespace-pre-wrap">
            {report}
          </pre>
        </div>
      </div>

      {/* Best Practices */}
      <div className="bg-white rounded-xl shadow-lg p-6">
        <h2 className="text-xl font-bold text-gray-900 mb-4">Security Best Practices</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h3 className="font-semibold text-gray-900 mb-2">Pre-Authentication</h3>
            <ul className="space-y-2 text-gray-700">
              <li>• Implement strong password policies (min. length, complexity)</li>
              <li>• Enable rate limiting for failed login attempts</li>
              <li>• Use CAPTCHA for suspicious login patterns</li>
              <li>• Sanitize and validate all input fields</li>
              <li>• Implement account lockout policies</li>
            </ul>
          </div>
          <div>
            <h3 className="font-semibold text-gray-900 mb-2">Post-Authentication</h3>
            <ul className="space-y-2 text-gray-700">
              <li>• Implement session timeout (15-30 minutes)</li>
              <li>• Use secure session management</li>
              <li>• Apply principle of least privilege</li>
              <li>• Implement CSRF protection</li>
              <li>• Regular security audits and monitoring</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}