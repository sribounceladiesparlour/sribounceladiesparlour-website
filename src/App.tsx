/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { ErrorBoundary } from './components/ErrorBoundary';
import { SalonProvider, useSalon } from './context/SalonContext';
import { AdminAdvertisementsPage } from './pages/AdminAdvertisementsPage';
import { AdminBusinessManagePage } from './pages/AdminBusinessManagePage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import { AppointmentBookingPage } from './pages/AppointmentBookingPage';
import { BeautyServicesPage } from './pages/BeautyServicesPage';
import { LandingPage } from './pages/LandingPage';
import { OffersPackagesPage } from './pages/OffersPackagesPage';

function AppRouter() {
  const { route, toastMessage } = useSalon();

  return (
    <>
      {route === '/' && <LandingPage />}
      {route === '/services' && <BeautyServicesPage />}
      {route === '/offers' && <OffersPackagesPage />}
      {route === '/book' && <AppointmentBookingPage />}
      {route === '/admin' && <AdminDashboardPage />}
      {route === '/admin/manage' && <AdminBusinessManagePage />}
      {route === '/admin/ads' && <AdminAdvertisementsPage />}

      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-24 md:bottom-6 left-1/2 -translate-x-1/2 z-50 rounded-full bg-deep-plum text-light-on-primary border border-metallic-gold px-5 py-2.5 font-label text-label-md shadow-xl"
        >
          {toastMessage}
        </div>
      )}
    </>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <SalonProvider>
        <AppRouter />
      </SalonProvider>
    </ErrorBoundary>
  );
}
