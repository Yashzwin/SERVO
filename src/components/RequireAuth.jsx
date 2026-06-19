/**
 * RequireAuth — Route guard that redirects to onboarding if user is not logged in.
 * Used for Scanner, Map, Volunteer, Community, Settings routes.
 */

import { useEffect } from 'react';
import { isProfileComplete } from '../utils/userProfile';
import { openOnboarding } from '../utils/onboarding';

export default function RequireAuth({ children }) {
  useEffect(() => {
    if (!isProfileComplete()) {
      openOnboarding(window.location.pathname);
    }
  }, []);

  if (!isProfileComplete()) {
    return (
      <div style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontFamily: 'var(--font-display)',
      }}>
        <div style={{ textAlign: 'center', color: '#94a3b8' }}>
          <p style={{ fontSize: '1.1rem', marginBottom: 8 }}>Please log in to continue</p>
          <p style={{ fontSize: '0.85rem' }}>Setting up your profile...</p>
        </div>
      </div>
    );
  }

  return children;
}
