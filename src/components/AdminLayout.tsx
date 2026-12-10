import React, { useState } from 'react';
import { useSalon } from '../context/SalonContext';
import { STITCH_IMAGES } from '../data/initialSalonData';
import { AppRoute } from '../types/salon';
import { SafeImage } from './SafeImage';

export type AdminDashboardSection = 'appointments' | 'calendar' | 'slots' | 'reports';
export type AdminManageSection =
  | 'services'
  | 'offers'
  | 'packages'
  | 'customers'
  | 'content'
  | 'settings';

interface AdminLayoutProps {
  children: React.ReactNode;
  title: string;
  subtitle: string;
  activeNavKey: string;
  onSelectDashboardTab?: (tab: AdminDashboardSection) => void;
  onSelectManageTab?: (tab: AdminManageSection) => void;
  primaryActionLabel: string;
  onPrimaryAction: () => void;
}

export function AdminLayout({
  children,
  title,
  subtitle,
  activeNavKey,
  onSelectDashboardTab,
  onSelectManageTab,
  primaryActionLabel,
  onPrimaryAction,
}: AdminLayoutProps) {
  const {
    navigate,
    settings,
    adminAuthenticated,
    adminEmail,
    authStatus,
    authLoading,
    loginWithGoogle,
    logoutAdmin,
    setAdminDashTab,
    setAdminManageTab,
  } = useSalon();

  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [signingIn, setSigningIn] = useState(false);

  const itemClass = (key: string) =>
    `w-full flex items-center gap-2.5 rounded-md px-3 py-2 text-left transition-colors duration-state-change cursor-pointer ${
      activeNavKey === key
        ? 'bg-metallic-gold text-deep-plum font-semibold'
        : 'text-soft-blush-pink hover:bg-light-on-primary/10'
    }`;

  const goDash = (tab: AdminDashboardSection) => {
    setMobileNavOpen(false);
    setAdminDashTab(tab);
    if (onSelectDashboardTab) {
      onSelectDashboardTab(tab);
    } else {
      navigate('/admin');
    }
  };

  const goManage = (tab: AdminManageSection) => {
    setMobileNavOpen(false);
    setAdminManageTab(tab);
    if (onSelectManageTab) {
      onSelectManageTab(tab);
    } else {
      navigate('/admin/manage');
    }
  };

  const goRoute = (to: AppRoute) => {
    setMobileNavOpen(false);
    if (to === '/admin') {
      setAdminDashTab('appointments');
    }
    navigate(to);
  };

  const handleGoogleSignIn = async () => {
    setAuthError(null);
    setSigningIn(true);
    const res = await loginWithGoogle();
    setSigningIn(false);
    if (!res.ok) {
      setAuthError(res.error || 'Could not sign in with Google.');
    }
  };

  return (
    <div className="min-h-screen flex bg-luxury-ivory text-dark-text">
      {/* Deep Plum Sidebar (Desktop) */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:shrink-0 bg-deep-plum text-light-on-primary border-r border-metallic-gold/30 min-h-screen">
        <div className="p-gutter-lg border-b border-light-on-primary/10 flex items-center gap-gutter-sm">
          <SafeImage
            src={STITCH_IMAGES.logo}
            alt="Sri Bounce Logo"
            className="h-11 w-11 rounded-full object-contain bg-luxury-ivory p-0.5 border border-metallic-gold"
          />
          <div>
            <p className="font-headline text-title-md text-light-on-primary leading-tight">
              {settings.shortName}
            </p>
            <p className="font-label text-label-sm text-metallic-gold">Admin Portal</p>
          </div>
        </div>

        <nav
          aria-label="Admin Navigation"
          className="flex-1 p-gutter-md space-y-1 overflow-y-auto font-label text-label-md"
        >
          <button
            type="button"
            onClick={() => goRoute('/admin')}
            className={itemClass('dashboard')}
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              dashboard
            </span>
            Dashboard
          </button>
          <button
            type="button"
            onClick={() => goDash('appointments')}
            className={itemClass('appointments')}
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              event_note
            </span>
            Appointments
          </button>
          <button
            type="button"
            onClick={() => goDash('calendar')}
            className={itemClass('calendar')}
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              calendar_month
            </span>
            Booking Calendar
          </button>
          <button type="button" onClick={() => goDash('slots')} className={itemClass('slots')}>
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              schedule
            </span>
            Manage Slots
          </button>
          <button
            type="button"
            onClick={() => goManage('services')}
            className={itemClass('services')}
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              spa
            </span>
            Services
          </button>
          <button type="button" onClick={() => goManage('offers')} className={itemClass('offers')}>
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              local_offer
            </span>
            Offers
          </button>
          <button
            type="button"
            onClick={() => goManage('packages')}
            className={itemClass('packages')}
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              redeem
            </span>
            Packages
          </button>
          <button
            type="button"
            onClick={() => goRoute('/admin/ads')}
            className={itemClass('ads')}
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              campaign
            </span>
            Advertisements
          </button>
          <button
            type="button"
            onClick={() => goManage('customers')}
            className={itemClass('customers')}
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              group
            </span>
            Customers
          </button>
          <button
            type="button"
            onClick={() => goManage('content')}
            className={itemClass('content')}
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              photo_library
            </span>
            Gallery &amp; Content
          </button>
          <button type="button" onClick={() => goDash('reports')} className={itemClass('reports')}>
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              analytics
            </span>
            Reports
          </button>
          <button
            type="button"
            onClick={() => goManage('settings')}
            className={itemClass('settings')}
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              settings
            </span>
            Settings
          </button>
        </nav>

        <div className="p-gutter-md border-t border-light-on-primary/10 space-y-1">
          {adminAuthenticated ? (
            <>
              {adminEmail && (
                <p className="px-3 py-1 font-body text-body-sm text-soft-blush-pink/80 truncate">
                  {adminEmail}
                </p>
              )}
              <button
                type="button"
                onClick={() => void logoutAdmin()}
                className="w-full flex items-center gap-2.5 rounded-md px-3 py-2 text-soft-blush-pink hover:bg-light-on-primary/10 font-label text-label-md cursor-pointer"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  logout
                </span>
                Sign Out
              </button>
            </>
          ) : (
            <div className="px-3 py-2 flex items-center gap-2 text-metallic-gold font-label text-label-md">
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                lock
              </span>
              Sign In Required
            </div>
          )}
        </div>
      </aside>

      {/* Main Workspace */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 border-b border-light-outline-variant bg-light-surface-container-lowest px-gutter-md lg:px-gutter-lg flex items-center justify-between gap-gutter-md">
          <div className="flex items-center gap-gutter-sm min-w-0">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              aria-label="Open sidebar"
              className="lg:hidden h-9 w-9 inline-flex items-center justify-center rounded-md border border-light-outline-variant text-deep-plum shrink-0 cursor-pointer"
            >
              <span className="material-symbols-outlined" aria-hidden="true">
                menu
              </span>
            </button>
            <div className="min-w-0">
              <h1 className="font-headline text-title-lg text-deep-plum truncate">{title}</h1>
              <p className="font-body text-body-sm text-light-on-surface-variant hidden sm:block truncate">
                {subtitle}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-gutter-sm shrink-0">
            {adminAuthenticated && (
              <button
                type="button"
                onClick={onPrimaryAction}
                className="rounded-full bg-royal-magenta px-gutter-md py-2 text-light-on-secondary font-label text-label-md hover:bg-deep-plum transition-colors duration-state-change whitespace-nowrap shrink-0 cursor-pointer"
              >
                {primaryActionLabel}
              </button>
            )}
            <button
              type="button"
              onClick={() => navigate('/')}
              className="hidden sm:inline-flex rounded-full border border-deep-plum px-gutter-md py-2 text-deep-plum font-label text-label-md hover:bg-soft-blush-pink transition-colors duration-state-change whitespace-nowrap shrink-0 cursor-pointer"
            >
              View Live Site
            </button>
          </div>
        </header>

        <main className="flex-1 p-gutter-md lg:p-gutter-lg space-y-gutter-lg">
          {authLoading ? (
            <div className="max-w-md mx-auto my-12 rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-gutter-xl text-center shadow-sm">
              <p className="font-body text-body-md text-light-on-surface-variant">
                Checking Firebase authentication session...
              </p>
            </div>
          ) : !adminAuthenticated ? (
            <section
              aria-label="Administrator Authentication"
              className="max-w-md mx-auto my-8 rounded-xl border-2 border-metallic-gold bg-light-surface-container-lowest p-gutter-xl shadow-lg"
            >
              <div className="space-y-gutter-md text-center">
                <SafeImage
                  src={STITCH_IMAGES.logo}
                  alt="Sri Bounce Logo"
                  className="h-16 w-16 rounded-full mx-auto border border-metallic-gold object-contain bg-luxury-ivory p-0.5"
                />
                <div>
                  <p className="font-decorative text-decorative-md italic text-royal-magenta">
                    Protected Business Portal
                  </p>
                  <h2 className="font-headline text-headline-md text-deep-plum">
                    {authStatus.authenticated ? 'Administrator Access Restricted' : 'Admin Sign In'}
                  </h2>
                  <p className="font-body text-body-sm text-light-on-surface-variant mt-1">
                    {authStatus.authenticated
                      ? `Currently signed in as ${authStatus.email}. Sign in with the authorized owner Google account (sribounceladiesparlour@gmail.com) to access appointments and CRM records.`
                      : `Sign in with Google (${settings.ownerName}) to manage bookings, services, offers, and customer records.`}
                  </p>
                </div>

                {authError && (
                  <p
                    role="alert"
                    className="rounded-md bg-light-error-container px-3 py-2 font-body text-body-sm text-light-on-error-container text-left"
                  >
                    {authError}
                  </p>
                )}

                <button
                  type="button"
                  disabled={signingIn}
                  onClick={() => void handleGoogleSignIn()}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-royal-magenta py-3 text-light-on-secondary font-label text-label-lg hover:bg-deep-plum disabled:opacity-50 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    verified_user
                  </span>
                  {signingIn
                    ? 'Signing in with Google...'
                    : authStatus.authenticated
                      ? 'Switch Google Account'
                      : 'Sign In with Google'}
                </button>

                {authStatus.authenticated && (
                  <button
                    type="button"
                    onClick={() => void logoutAdmin()}
                    className="w-full rounded-full border border-light-outline-variant py-2.5 text-light-on-surface-variant font-label text-label-md hover:bg-light-surface-container-low cursor-pointer"
                  >
                    Sign Out
                  </button>
                )}

                <a
                  href={typeof window !== 'undefined' ? `${window.location.origin}/#/admin` : '#/admin'}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-1.5 rounded-full border border-metallic-gold bg-luxury-ivory py-2.5 text-deep-plum font-label text-label-md hover:bg-soft-blush-pink"
                >
                  <span className="material-symbols-outlined text-title-sm" aria-hidden="true">
                    open_in_new
                  </span>
                  Open Admin Portal in New Tab
                </a>

                <button
                  type="button"
                  onClick={() => navigate('/')}
                  className="w-full rounded-full border border-deep-plum py-2.5 text-deep-plum font-label text-label-md hover:bg-soft-blush-pink cursor-pointer"
                >
                  Return to Public Website
                </button>
              </div>
            </section>
          ) : (
            children
          )}
        </main>
      </div>

      {/* Mobile Admin Drawer */}
      {mobileNavOpen && (
        <div className="fixed inset-0 z-50 flex">
          <div className="fixed inset-0 bg-light-scrim/50" onClick={() => setMobileNavOpen(false)} />
          <div className="relative z-10 h-full w-72 bg-deep-plum text-light-on-primary p-gutter-lg shadow-2xl flex flex-col">
            <div className="flex items-center justify-between pb-gutter-md border-b border-light-on-primary/10">
              <span className="font-headline text-title-lg">{settings.shortName} Admin</span>
              <button
                type="button"
                onClick={() => setMobileNavOpen(false)}
                aria-label="Close admin sidebar"
                className="text-light-on-primary cursor-pointer"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <nav className="flex flex-col gap-2 py-gutter-md font-label text-label-md">
              <button
                type="button"
                onClick={() => goRoute('/admin')}
                className="py-2 text-left text-metallic-gold"
              >
                Dashboard &amp; Appointments
              </button>
              <button
                type="button"
                onClick={() => goRoute('/admin/manage')}
                className="py-2 text-left text-soft-blush-pink"
              >
                Business Management
              </button>
              <button
                type="button"
                onClick={() => goRoute('/admin/ads')}
                className="py-2 text-left text-soft-blush-pink"
              >
                Advertisements
              </button>
              <button
                type="button"
                onClick={() => goRoute('/')}
                className="py-2 text-left text-soft-blush-pink border-t border-light-on-primary/10 mt-2 pt-3"
              >
                View Live Site
              </button>
              {adminAuthenticated && (
                <button
                  type="button"
                  onClick={() => {
                    setMobileNavOpen(false);
                    void logoutAdmin();
                  }}
                  className="py-2 text-left text-metallic-gold"
                >
                  Sign Out
                </button>
              )}
            </nav>
          </div>
        </div>
      )}
    </div>
  );
}
