import React, { useState } from 'react';
import { useSalon } from '../context/SalonContext';
import { STITCH_IMAGES } from '../data/initialSalonData';
import { AppRoute } from '../types/salon';
import { SafeImage } from './SafeImage';

interface PublicLayoutProps {
  children: React.ReactNode;
  showAnnouncement?: boolean;
  showFloatingActions?: boolean;
}

export function PublicLayout({
  children,
  showAnnouncement = true,
  showFloatingActions = true,
}: PublicLayoutProps) {
  const { route, navigate, cart, settings, content, monthlyOffer } = useSalon();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [policyTitle, setPolicyTitle] = useState<string | null>(null);

  const navLinkClass = (target: AppRoute) =>
    `font-label text-label-lg whitespace-nowrap shrink-0 transition-colors duration-state-change ${
      route === target
        ? 'text-royal-magenta font-semibold'
        : 'text-deep-plum hover:text-royal-magenta'
    }`;

  return (
    <div className="min-h-screen flex flex-col bg-luxury-ivory text-dark-text">
      {/* Dynamic Announcement Bar */}
      {showAnnouncement && monthlyOffer.active && (
        <div className="bg-deep-plum text-light-on-primary px-gutter-md py-2 text-center">
          <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-center gap-gutter-sm">
            <span
              className="material-symbols-outlined text-metallic-gold text-title-sm"
              aria-hidden="true"
            >
              auto_awesome
            </span>
            <p className="font-label text-label-md">
              {content.announcementText.includes('₹2,000') ? (
                <>
                  Grand Monthly Special: Luxury Services Worth ₹
                  {monthlyOffer.regularPrice.toLocaleString('en-IN')} at Just{' '}
                  <span className="text-metallic-gold font-semibold tabular-nums">
                    ₹{monthlyOffer.specialPrice.toLocaleString('en-IN')}
                  </span>{' '}
                  (60% OFF) — Every Month 1st Date Only · First {monthlyOffer.maxSlots} Bookings!
                </>
              ) : (
                content.announcementText
              )}
            </p>
            <button
              type="button"
              onClick={() => navigate('/offers')}
              className="underline decoration-metallic-gold underline-offset-4 font-label text-label-md text-metallic-gold hover:text-light-on-primary transition-colors duration-state-change whitespace-nowrap shrink-0 cursor-pointer"
            >
              Claim Offer
            </button>
          </div>
        </div>
      )}

      {/* Sticky Navigation */}
      <header className="sticky top-0 z-40 border-b border-light-outline-variant bg-light-surface-container-lowest/95 backdrop-blur-sm shadow-sm">
        <div className="max-w-7xl mx-auto px-gutter-md lg:px-gutter-lg h-20 flex items-center justify-between gap-gutter-md">
          <button
            type="button"
            onClick={() => navigate('/')}
            className="flex items-center gap-gutter-sm shrink-0 text-left cursor-pointer"
          >
            <SafeImage
              src={STITCH_IMAGES.logo}
              alt={`${settings.businessName} Golden Floral Logo`}
              className="h-12 w-12 rounded-full object-contain bg-luxury-ivory p-0.5 border border-metallic-gold"
            />
            <div>
              <span className="block font-headline text-title-md text-deep-plum leading-tight whitespace-nowrap">
                {settings.shortName}
              </span>
              <span className="block font-decorative text-label-sm text-royal-magenta italic whitespace-nowrap">
                {settings.subtitle}
              </span>
            </div>
          </button>

          <nav aria-label="Primary Navigation" className="hidden lg:flex items-center gap-gutter-lg">
            <button
              type="button"
              onClick={() => navigate('/')}
              className={`${navLinkClass('/')} cursor-pointer`}
            >
              Home
            </button>
            <button
              type="button"
              onClick={() => navigate('/services')}
              className={`${navLinkClass('/services')} cursor-pointer`}
            >
              Services
            </button>
            <button
              type="button"
              onClick={() => navigate('/offers')}
              className={`${navLinkClass('/offers')} cursor-pointer`}
            >
              Offers &amp; Packages
            </button>
            <button
              type="button"
              onClick={() => navigate('/', 'gallery')}
              className="font-label text-label-lg text-deep-plum hover:text-royal-magenta transition-colors duration-state-change whitespace-nowrap shrink-0 cursor-pointer"
            >
              Gallery
            </button>
            <button
              type="button"
              onClick={() => navigate('/', 'contact')}
              className="font-label text-label-lg text-deep-plum hover:text-royal-magenta transition-colors duration-state-change whitespace-nowrap shrink-0 cursor-pointer"
            >
              Contact
            </button>
          </nav>

          <div className="flex items-center gap-gutter-sm shrink-0">
            <button
              type="button"
              onClick={() => navigate('/book')}
              aria-label={`Booking Cart (${cart.length} items)`}
              className="relative inline-flex h-10 w-10 items-center justify-center rounded-full border border-light-outline-variant bg-light-surface-container-low text-deep-plum hover:bg-soft-blush-pink transition-colors duration-state-change cursor-pointer"
            >
              <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                shopping_bag
              </span>
              <span className="absolute -top-1 -right-1 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-royal-magenta px-1 text-light-on-secondary font-label text-label-sm tabular-nums">
                {cart.length}
              </span>
            </button>

            <button
              type="button"
              onClick={() => navigate('/admin')}
              className="hidden xl:inline-flex items-center justify-center rounded-full border border-deep-plum/40 px-gutter-md py-2 text-deep-plum hover:bg-soft-blush-pink transition-colors duration-state-change font-label text-label-md whitespace-nowrap shrink-0 cursor-pointer"
            >
              Admin Login
            </button>

            <button
              type="button"
              onClick={() => navigate('/book')}
              className="hidden sm:inline-flex items-center justify-center gap-gutter-xs rounded-full bg-royal-magenta px-gutter-lg py-2.5 text-light-on-secondary shadow-sm hover:bg-deep-plum transition-colors duration-state-change font-label text-label-lg whitespace-nowrap shrink-0 cursor-pointer"
            >
              Book Appointment
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open menu"
              className="lg:hidden inline-flex h-10 w-10 items-center justify-center rounded-full border border-light-outline-variant text-deep-plum hover:bg-soft-blush-pink cursor-pointer"
            >
              <span className="material-symbols-outlined" aria-hidden="true">
                menu
              </span>
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1">{children}</main>

      {/* Official Footer */}
      <footer className="bg-deep-plum text-light-on-primary border-t border-metallic-gold/40 pb-20 md:pb-0">
        <div className="max-w-7xl mx-auto px-gutter-md lg:px-gutter-lg py-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-gutter-xl">
          <div className="space-y-gutter-sm">
            <div className="flex items-center gap-gutter-sm">
              <SafeImage
                src={STITCH_IMAGES.logo}
                alt={`${settings.shortName} Logo`}
                className="h-12 w-12 rounded-full object-contain bg-luxury-ivory p-0.5 border border-metallic-gold"
              />
              <div>
                <p className="font-headline text-title-lg text-light-on-primary">
                  {settings.shortName}
                </p>
                <p className="font-decorative text-body-sm text-metallic-gold italic">
                  {settings.subtitle}
                </p>
              </div>
            </div>
            <p className="font-body text-body-sm text-soft-blush-pink">
              {content.primaryTagline} Owned by {settings.ownerName}.
            </p>
            <p className="font-body text-body-sm text-soft-blush-pink/90">
              {settings.address} Call: {settings.phone}
            </p>
          </div>

          <div>
            <h3 className="font-title text-title-sm text-metallic-gold mb-gutter-sm">Quick Links</h3>
            <ul className="space-y-2 font-body text-body-sm text-soft-blush-pink">
              <li>
                <button
                  type="button"
                  onClick={() => navigate('/')}
                  className="hover:text-light-on-primary cursor-pointer"
                >
                  Home
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate('/services')}
                  className="hover:text-light-on-primary cursor-pointer"
                >
                  Beauty Services
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate('/offers')}
                  className="hover:text-light-on-primary cursor-pointer"
                >
                  Offers &amp; Packages
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate('/book')}
                  className="hover:text-light-on-primary cursor-pointer"
                >
                  Book Appointment
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate('/admin')}
                  className="text-metallic-gold hover:text-light-on-primary cursor-pointer"
                >
                  Admin Portal
                </button>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-title text-title-sm text-metallic-gold mb-gutter-sm">
              Policies &amp; Care
            </h3>
            <ul className="space-y-2 font-body text-body-sm text-soft-blush-pink">
              <li>
                <button
                  type="button"
                  onClick={() => setPolicyTitle('Booking & Cancellation Policy')}
                  className="hover:text-light-on-primary text-left cursor-pointer"
                >
                  Booking &amp; Cancellation Policy
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setPolicyTitle('Privacy Policy')}
                  className="hover:text-light-on-primary text-left cursor-pointer"
                >
                  Privacy Policy
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setPolicyTitle('Monthly Offer Terms')}
                  className="hover:text-light-on-primary text-left cursor-pointer"
                >
                  Monthly Offer Terms
                </button>
              </li>
              <li className="pt-1 tabular-nums text-soft-blush-pink/90">
                Hours: {settings.workingHours} (IST)
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-title text-title-sm text-metallic-gold mb-gutter-sm">
              Connect on Instagram
            </h3>
            <p className="font-body text-body-sm text-soft-blush-pink mb-gutter-sm">
              Follow us for bridal looks &amp; seasonal offers.
            </p>
            <a
              href={settings.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-metallic-gold px-gutter-md py-2 font-label text-label-md text-light-on-primary hover:bg-metallic-gold hover:text-deep-plum transition-colors duration-state-change"
            >
              <span className="material-symbols-outlined text-title-sm" aria-hidden="true">
                photo_camera
              </span>
              {settings.instagramHandle}
            </a>
          </div>
        </div>
        <div className="border-t border-light-outline-variant/20 py-4 text-center font-body text-body-sm text-soft-blush-pink">
          © 2026 {settings.businessName}, Bachupally. All rights reserved.
        </div>
      </footer>

      {/* Floating WhatsApp & Call Buttons */}
      {showFloatingActions && (
        <>
          <div className="fixed bottom-20 md:bottom-6 right-4 z-40 flex flex-col gap-gutter-sm">
            <a
              href={`https://wa.me/${settings.whatsappNumber}`}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Chat on WhatsApp"
              className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-success text-on-success shadow-lg hover:scale-105 transition-transform duration-state-change"
            >
              <span className="material-symbols-outlined" aria-hidden="true">
                chat
              </span>
            </a>
            <a
              href={`tel:+${settings.whatsappNumber}`}
              aria-label="Call Parlour"
              className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-deep-plum text-light-on-primary border border-metallic-gold shadow-lg hover:scale-105 transition-transform duration-state-change"
            >
              <span className="material-symbols-outlined" aria-hidden="true">
                call
              </span>
            </a>
          </div>

          {/* Sticky Mobile Book Appointment CTA */}
          <div className="md:hidden fixed inset-x-0 bottom-0 z-40 bg-light-surface-container-lowest border-t border-light-outline-variant p-3 shadow-lg">
            <button
              type="button"
              onClick={() => navigate('/book')}
              className="w-full inline-flex items-center justify-center gap-gutter-xs rounded-full bg-royal-magenta py-3 text-light-on-secondary font-label text-label-lg cursor-pointer"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                calendar_add_on
              </span>
              Book Appointment ({cart.length})
            </button>
          </div>
        </>
      )}

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-light-scrim/50"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative z-10 h-full w-72 bg-light-surface-container-lowest p-gutter-lg shadow-2xl flex flex-col">
            <div className="flex items-center justify-between pb-gutter-md border-b border-light-outline-variant">
              <span className="font-headline text-title-lg text-deep-plum">{settings.shortName}</span>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close menu"
                className="h-9 w-9 inline-flex items-center justify-center rounded-full text-deep-plum hover:bg-soft-blush-pink cursor-pointer"
              >
                <span className="material-symbols-outlined" aria-hidden="true">
                  close
                </span>
              </button>
            </div>
            <nav className="flex flex-col gap-gutter-md py-gutter-lg font-label text-label-lg text-deep-plum">
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  navigate('/');
                }}
                className={`text-left ${route === '/' ? 'text-royal-magenta font-semibold' : ''}`}
              >
                Home
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  navigate('/services');
                }}
                className={`text-left ${route === '/services' ? 'text-royal-magenta font-semibold' : ''}`}
              >
                Services
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  navigate('/offers');
                }}
                className={`text-left ${route === '/offers' ? 'text-royal-magenta font-semibold' : ''}`}
              >
                Offers &amp; Packages
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  navigate('/', 'gallery');
                }}
                className="text-left"
              >
                Gallery
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  navigate('/', 'contact');
                }}
                className="text-left"
              >
                Contact
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  navigate('/book');
                }}
                className="mt-2 inline-flex items-center justify-center rounded-full bg-royal-magenta py-2.5 text-light-on-secondary"
              >
                Book Appointment
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  navigate('/admin');
                }}
                className="mt-2 text-left text-label-md text-royal-magenta underline"
              >
                Admin Portal
              </button>
            </nav>
          </div>
        </div>
      )}

      {/* Policy Drawer */}
      {policyTitle && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div className="fixed inset-0 bg-light-scrim/50" onClick={() => setPolicyTitle(null)} />
          <div className="relative z-10 h-full w-full max-w-md bg-light-surface-container-lowest shadow-2xl flex flex-col">
            <header className="flex items-center justify-between border-b border-light-outline-variant px-gutter-lg py-gutter-md bg-light-surface-container-low">
              <h2 className="font-headline text-title-lg text-deep-plum">{policyTitle}</h2>
              <button
                type="button"
                onClick={() => setPolicyTitle(null)}
                aria-label="Close policy"
                className="h-9 w-9 inline-flex items-center justify-center rounded-full text-deep-plum hover:bg-soft-blush-pink cursor-pointer"
              >
                <span className="material-symbols-outlined" aria-hidden="true">
                  close
                </span>
              </button>
            </header>
            <div className="p-gutter-lg space-y-gutter-md font-body text-body-md text-light-on-surface-variant">
              <p>
                Appointments at {settings.businessName} are subject to parlour confirmation. Payment
                is collected at the parlour upon service completion.
              </p>
              <p>
                For the ₹{monthlyOffer.specialPrice.toLocaleString('en-IN')} Grand Monthly Special
                Offer, availability is strictly limited to the 1st date of every month and the first{' '}
                {monthlyOffer.maxSlots} eligible bookings.
              </p>
              <p>
                To reschedule or cancel, please contact us at +91 {settings.phone} or use the Manage
                Booking drawer on the Booking page.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
