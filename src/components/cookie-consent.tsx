'use client';

import CookieConsent from 'react-cookie-consent';
import Link from 'next/link';

/**
 * Cookie Consent Banner Component
 *
 * GDPR-compliant cookie consent banner that appears on first visit
 * Stores user preference in localStorage and cookie
 */
export function CookieBanner() {
  const handleAccept = () => {
    // Store acceptance in localStorage for additional tracking
    if (typeof window !== 'undefined') {
      localStorage.setItem('cookieConsent', 'accepted');
      localStorage.setItem('cookieConsentDate', new Date().toISOString());
    }
  };

  const handleDecline = () => {
    // Store decline in localStorage
    if (typeof window !== 'undefined') {
      localStorage.setItem('cookieConsent', 'declined');
      localStorage.setItem('cookieConsentDate', new Date().toISOString());
    }
  };

  return (
    <CookieConsent
      location="bottom"
      buttonText="Accept All"
      declineButtonText="Decline"
      enableDeclineButton
      cookieName="haiec-cookie-consent"
      style={{
        background: 'rgba(0, 0, 0, 0.95)',
        padding: '20px',
        alignItems: 'center',
      }}
      buttonStyle={{
        background: '#4F46E5',
        color: 'white',
        fontSize: '14px',
        borderRadius: '6px',
        padding: '10px 24px',
        fontWeight: '600',
      }}
      declineButtonStyle={{
        background: 'transparent',
        color: 'white',
        fontSize: '14px',
        borderRadius: '6px',
        padding: '10px 24px',
        border: '1px solid rgba(255, 255, 255, 0.3)',
      }}
      expires={365} // Cookie expires in 1 year
      onAccept={handleAccept}
      onDecline={handleDecline}
    >
      <div className="flex flex-col gap-2">
        <p className="text-sm text-white">
          We use cookies to enhance your experience, analyze site traffic, and serve
          personalized content. By clicking &quot;Accept All&quot;, you consent to our use of cookies.
        </p>
        <p className="text-xs text-gray-300">
          Read our{' '}
          <Link href="/privacy" className="underline hover:text-white">
            Privacy Policy
          </Link>{' '}
          and{' '}
          <Link href="/cookies" className="underline hover:text-white">
            Cookie Policy
          </Link>{' '}
          to learn more.
        </p>
      </div>
    </CookieConsent>
  );
}

/**
 * Get current cookie consent status
 */
export function getCookieConsent(): 'accepted' | 'declined' | null {
  if (typeof window === 'undefined') return null;

  const consent = localStorage.getItem('cookieConsent');
  if (consent === 'accepted') return 'accepted';
  if (consent === 'declined') return 'declined';
  return null;
}

/**
 * Check if analytics/tracking should be enabled
 */
export function shouldEnableTracking(): boolean {
  return getCookieConsent() === 'accepted';
}
