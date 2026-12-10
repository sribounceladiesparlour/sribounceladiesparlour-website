import React, { useEffect, useState } from 'react';
import { PublicLayout } from '../components/PublicLayout';
import { SafeImage } from '../components/SafeImage';
import { useSalon } from '../context/SalonContext';
import { STITCH_IMAGES } from '../data/initialSalonData';
import { GalleryItem } from '../types/salon';

export function LandingPage() {
  const {
    navigate,
    heroSlides,
    services,
    packages,
    monthlyOffer,
    ads,
    gallery,
    content,
    settings,
    addServiceToCart,
    addPackageToCart,
    addMonthlyOfferToCart,
    trackAdClick,
  } = useSalon();

  const [slideIdx, setSlideIdx] = useState(0);
  const [carouselPaused, setCarouselPaused] = useState(false);
  const [lightboxItem, setLightboxItem] = useState<GalleryItem | null>(null);

  useEffect(() => {
    if (carouselPaused || heroSlides.length <= 1) return;
    const timer = window.setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % heroSlides.length);
    }, 5500);
    return () => window.clearInterval(timer);
  }, [carouselPaused, heroSlides.length]);

  const currentSlide = heroSlides[slideIdx] || heroSlides[0];
  const featuredServices = services.filter((s) => s.enabled && s.featured).slice(0, 4);
  const tierPackages = [
    packages.find((p) => p.price === 499),
    packages.find((p) => p.price === 1999),
    packages.find((p) => p.price === 2999),
  ].filter(Boolean);
  const featuredPackages =
    tierPackages.length > 0 ? tierPackages : packages.filter((p) => p.status === 'Active').slice(0, 3);

  const activeFeatureAd =
    ads.find((a) => a.status === 'Active' && a.placement.includes('Homepage Feature')) ||
    ads.find((a) => a.status === 'Active');

  return (
    <PublicLayout>
      {/* Luxury Hero Section + Admin-Controlled Hero Carousel */}
      <section className="relative overflow-hidden bg-soft-blush-pink/50 border-b border-light-outline-variant">
        <div className="max-w-7xl mx-auto px-gutter-md lg:px-gutter-lg py-12 lg:py-20 grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-center">
          <div className="lg:col-span-6 space-y-gutter-lg">
            <p className="font-decorative text-decorative-md italic text-royal-magenta">
              {content.primaryTagline}
            </p>
            <h1 className="font-headline text-display-lg-mobile md:text-display-lg text-deep-plum text-balance">
              {content.welcomeHeadline}
            </h1>
            <p className="font-body text-body-lg text-light-on-surface-variant max-w-prose text-pretty">
              {content.heroDescription}
            </p>
            <div className="flex flex-wrap items-center gap-gutter-sm pt-gutter-xs">
              <button
                type="button"
                onClick={() => navigate('/book')}
                className="inline-flex items-center justify-center gap-gutter-xs rounded-full bg-royal-magenta px-gutter-lg py-2.5 text-light-on-secondary shadow-sm hover:bg-deep-plum transition-colors duration-state-change font-label text-label-lg whitespace-nowrap cursor-pointer"
              >
                Book Your Appointment
              </button>
              <button
                type="button"
                onClick={() => navigate('/services')}
                className="inline-flex items-center justify-center gap-gutter-xs rounded-full border border-deep-plum bg-light-surface-container-lowest px-gutter-lg py-3 text-deep-plum hover:bg-soft-blush-pink transition-colors duration-state-change font-label text-label-lg whitespace-nowrap cursor-pointer"
              >
                Explore Services
              </button>
              <a
                href={`https://wa.me/${settings.whatsappNumber}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-gutter-xs rounded-full border border-metallic-gold bg-light-surface-container-lowest px-gutter-md py-3 text-deep-plum hover:bg-light-tertiary-container transition-colors duration-state-change font-label text-label-lg whitespace-nowrap"
              >
                <span className="material-symbols-outlined text-success text-title-md" aria-hidden="true">
                  chat
                </span>
                WhatsApp Us
              </a>
              <a
                href={`tel:+${settings.whatsappNumber}`}
                className="inline-flex items-center justify-center gap-gutter-xs rounded-full border border-light-outline-variant bg-light-surface-container-lowest px-gutter-md py-3 text-deep-plum hover:bg-soft-blush-pink transition-colors duration-state-change font-label text-label-lg whitespace-nowrap"
              >
                <span
                  className="material-symbols-outlined text-royal-magenta text-title-md"
                  aria-hidden="true"
                >
                  call
                </span>
                Call Now
              </a>
            </div>
            <div className="flex flex-wrap items-center gap-gutter-md pt-gutter-sm text-light-on-surface-variant">
              <span className="inline-flex items-center gap-1.5 font-label text-label-md tabular-nums">
                <span
                  className="material-symbols-outlined text-metallic-gold text-title-sm"
                  aria-hidden="true"
                >
                  schedule
                </span>
                {settings.workingHours}
              </span>
              <span className="inline-flex items-center gap-1.5 font-label text-label-md">
                <span
                  className="material-symbols-outlined text-metallic-gold text-title-sm"
                  aria-hidden="true"
                >
                  location_on
                </span>
                Harithavanam (KRCR) Colony, Bachupally
              </span>
            </div>
          </div>

          {/* Dynamic Hero Banner Carousel */}
          <div
            className="lg:col-span-6"
            onMouseEnter={() => setCarouselPaused(true)}
            onMouseLeave={() => setCarouselPaused(false)}
          >
            <div className="relative rounded-xl overflow-hidden border-2 border-metallic-gold/60 bg-light-surface-container-lowest shadow-lg">
              {currentSlide && (
                <div className="relative">
                  <SafeImage
                    src={currentSlide.img}
                    alt={currentSlide.title}
                    className="w-full h-80 sm:h-96 lg:h-[440px] object-cover"
                  />
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-deep-plum/90 via-deep-plum/50 to-transparent p-gutter-lg text-light-on-primary">
                    <span className="inline-block rounded-full bg-metallic-gold px-gutter-sm py-0.5 font-label text-label-sm text-deep-plum font-semibold mb-gutter-xs">
                      {currentSlide.tag}
                    </span>
                    <h2 className="font-headline text-headline-md text-light-on-primary">
                      {currentSlide.title}
                    </h2>
                    <p className="font-body text-body-sm text-soft-blush-pink">{currentSlide.sub}</p>
                  </div>
                </div>
              )}
              <div className="flex items-center justify-between px-gutter-md py-2.5 bg-light-surface-container-lowest border-t border-light-outline-variant">
                <span className="font-label text-label-sm text-light-on-surface-variant">
                  Campaign Carousel (Admin Managed)
                </span>
                <div className="flex items-center gap-gutter-xs">
                  {heroSlides.map((slide, idx) => (
                    <button
                      key={slide.id}
                      type="button"
                      onClick={() => setSlideIdx(idx)}
                      aria-label={`Slide ${idx + 1}`}
                      className={`h-2.5 rounded-full transition-all duration-state-change cursor-pointer ${
                        idx === slideIdx
                          ? 'w-6 bg-royal-magenta'
                          : 'w-2.5 bg-light-outline-variant hover:bg-rose-gold'
                      }`}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Official Business Credentials Strip */}
      <section
        aria-label="Salon Highlights"
        className="bg-deep-plum text-light-on-primary border-b border-metallic-gold/40"
      >
        <div className="max-w-7xl mx-auto px-gutter-md lg:px-gutter-lg py-4 grid grid-cols-2 lg:grid-cols-4 gap-gutter-md text-center lg:text-left">
          <div className="flex items-center justify-center lg:justify-start gap-gutter-sm">
            <span className="material-symbols-outlined text-metallic-gold" aria-hidden="true">
              verified_user
            </span>
            <div>
              <p className="font-title text-title-sm text-light-on-primary">{settings.ownerName}</p>
              <p className="font-body text-body-sm text-soft-blush-pink">
                Founder &amp; Lead Stylist
              </p>
            </div>
          </div>
          <div className="flex items-center justify-center lg:justify-start gap-gutter-sm">
            <span className="material-symbols-outlined text-metallic-gold" aria-hidden="true">
              location_on
            </span>
            <div>
              <p className="font-title text-title-sm text-light-on-primary">Bachupally, Hyderabad</p>
              <p className="font-body text-body-sm text-soft-blush-pink">
                Harithavanam (KRCR) Colony
              </p>
            </div>
          </div>
          <div className="flex items-center justify-center lg:justify-start gap-gutter-sm">
            <span className="material-symbols-outlined text-metallic-gold" aria-hidden="true">
              schedule
            </span>
            <div>
              <p className="font-title text-title-sm text-light-on-primary tabular-nums">
                {settings.workingHours}
              </p>
              <p className="font-body text-body-sm text-soft-blush-pink">
                Asia/Kolkata Working Hours
              </p>
            </div>
          </div>
          <div className="flex items-center justify-center lg:justify-start gap-gutter-sm">
            <span className="material-symbols-outlined text-metallic-gold" aria-hidden="true">
              payments
            </span>
            <div>
              <p className="font-title text-title-sm text-light-on-primary">Pay at Parlour</p>
              <p className="font-body text-body-sm text-soft-blush-pink">
                No Advance Payment Required
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Services */}
      <section className="max-w-7xl mx-auto px-gutter-md lg:px-gutter-lg py-section">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-gutter-md mb-gutter-xl">
          <div>
            <p className="font-decorative text-decorative-md italic text-royal-magenta">
              Curated Salon Treatments
            </p>
            <h2 className="font-headline text-display-md-mobile md:text-display-md text-deep-plum">
              Featured Beauty Services
            </h2>
          </div>
          <button
            type="button"
            onClick={() => navigate('/services')}
            className="inline-flex items-center gap-1 font-label text-label-lg text-royal-magenta hover:text-deep-plum cursor-pointer"
          >
            View Full Service Catalog
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              arrow_forward
            </span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-gutter-lg items-stretch">
          {featuredServices.map((srv) => (
            <article
              key={srv.id}
              className="h-full flex flex-col justify-between rounded-md border border-light-outline-variant bg-light-surface-container-lowest overflow-hidden shadow-sm hover:-translate-y-0.5 transition-transform duration-state-change"
            >
              <div>
                <SafeImage
                  src={srv.img}
                  alt={srv.name}
                  className="w-full h-48 object-cover"
                />
                <div className="p-gutter-md">
                  <span className="inline-block rounded-full bg-soft-blush-pink px-2.5 py-0.5 font-label text-label-sm text-deep-plum mb-gutter-xs">
                    {srv.cat}
                  </span>
                  <h3 className="font-title text-title-md text-deep-plum mb-1">{srv.name}</h3>
                  <p className="font-body text-body-sm text-light-on-surface-variant">
                    {srv.dur} mins · {srv.desc}
                  </p>
                </div>
              </div>
              <footer className="p-gutter-md pt-gutter-sm border-t border-light-outline-variant flex items-center justify-between gap-gutter-sm">
                <span className="font-title text-title-sm text-deep-plum tabular-nums">
                  {srv.priceNumeric !== null
                    ? `₹${srv.priceNumeric.toLocaleString('en-IN')}`
                    : 'Price on Enquiry'}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    addServiceToCart(srv);
                    navigate('/book');
                  }}
                  className="rounded-full bg-royal-magenta px-gutter-md py-2 text-light-on-secondary font-label text-label-md hover:bg-deep-plum transition-colors duration-state-change cursor-pointer"
                >
                  Book
                </button>
              </footer>
            </article>
          ))}
        </div>
      </section>

      {/* Monthly Special Offer */}
      <section className="bg-soft-blush-pink/70 border-y border-light-outline-variant py-section">
        <div className="max-w-7xl mx-auto px-gutter-md lg:px-gutter-lg grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-center">
          <div className="lg:col-span-5">
            <div className="rounded-lg overflow-hidden border-2 border-metallic-gold shadow-lg bg-light-surface-container-lowest">
              <SafeImage
                src={monthlyOffer.posterImg}
                alt={`Sri Bounce ${monthlyOffer.title} Poster — ₹${monthlyOffer.specialPrice.toLocaleString('en-IN')}`}
                className="w-full h-auto object-cover"
              />
            </div>
          </div>
          <div className="lg:col-span-7 space-y-gutter-lg">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-deep-plum px-gutter-md py-1 font-label text-label-md text-metallic-gold">
              <span className="material-symbols-outlined text-title-sm" aria-hidden="true">
                verified
              </span>
              {monthlyOffer.discountLabel}
            </span>
            <h2 className="font-headline text-display-md-mobile md:text-display-md text-deep-plum">
              {monthlyOffer.title}
            </h2>
            <div className="flex flex-wrap items-baseline gap-gutter-md">
              <div>
                <span className="block font-label text-label-sm text-light-on-surface-variant">
                  Regular Price
                </span>
                <span className="font-headline text-headline-md text-light-on-surface-variant line-through tabular-nums">
                  ₹{monthlyOffer.regularPrice.toLocaleString('en-IN')}
                </span>
              </div>
              <div>
                <span className="block font-label text-label-sm text-royal-magenta">
                  Special Price
                </span>
                <span className="font-headline text-display-md text-royal-magenta tabular-nums">
                  ₹{monthlyOffer.specialPrice.toLocaleString('en-IN')}
                </span>
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
              <div className="rounded-md bg-light-surface-container-lowest border border-light-outline-variant p-gutter-md flex items-center gap-gutter-sm">
                <span className="material-symbols-outlined text-royal-magenta" aria-hidden="true">
                  calendar_month
                </span>
                <div>
                  <p className="font-title text-title-sm text-deep-plum">
                    {monthlyOffer.scheduleNote}
                  </p>
                  <p className="font-body text-body-sm text-light-on-surface-variant">
                    Asia/Kolkata recurring schedule
                  </p>
                </div>
              </div>
              <div className="rounded-md bg-light-surface-container-lowest border border-light-outline-variant p-gutter-md flex items-center gap-gutter-sm">
                <span className="material-symbols-outlined text-metallic-gold" aria-hidden="true">
                  groups
                </span>
                <div>
                  <p className="font-title text-title-sm text-deep-plum">
                    First {monthlyOffer.maxSlots} Eligible Bookings Only
                  </p>
                  <p className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
                    {Math.max(0, monthlyOffer.maxSlots - monthlyOffer.usedSlots)} of{' '}
                    {monthlyOffer.maxSlots} slots left — book early!
                  </p>
                </div>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-gutter-md">
              <button
                type="button"
                onClick={() => {
                  addMonthlyOfferToCart();
                  navigate('/offers');
                }}
                className="inline-flex items-center justify-center gap-gutter-xs rounded-full bg-royal-magenta px-gutter-xl py-3.5 text-light-on-secondary font-label text-label-lg shadow-sm hover:bg-deep-plum transition-colors duration-state-change cursor-pointer"
              >
                Book This Offer
              </button>
              <a
                href={`https://wa.me/${settings.whatsappNumber}?text=${encodeURIComponent(
                  `Hello ${settings.businessName}, I would like to enquire about the ₹${monthlyOffer.specialPrice.toLocaleString('en-IN')} Monthly Special Offer.`,
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-gutter-xs rounded-full border border-deep-plum bg-light-surface-container-lowest px-gutter-lg py-3.5 text-deep-plum font-label text-label-lg hover:bg-soft-blush-pink transition-colors duration-state-change"
              >
                WhatsApp Enquiry
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Promotional Advertisement Section (Admin-Controlled) */}
      <section className="max-w-7xl mx-auto px-gutter-md lg:px-gutter-lg pt-section">
        <div className="rounded-xl bg-deep-plum text-light-on-primary p-gutter-lg lg:p-gutter-xl grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-center border border-metallic-gold/50 shadow-md">
          <div className="lg:col-span-8 space-y-gutter-sm">
            <span className="inline-block rounded-full bg-metallic-gold px-gutter-sm py-0.5 font-label text-label-sm text-deep-plum font-semibold">
              {content.promoBannerTag}
            </span>
            <h2 className="font-headline text-headline-lg text-light-on-primary">
              {activeFeatureAd ? activeFeatureAd.headline : content.promoBannerTitle}
            </h2>
            <p className="font-body text-body-md text-soft-blush-pink max-w-prose">
              {activeFeatureAd ? activeFeatureAd.subcopy : content.promoBannerBody}
            </p>
          </div>
          <div className="lg:col-span-4 flex lg:justify-end">
            <button
              type="button"
              onClick={() => {
                if (activeFeatureAd) trackAdClick(activeFeatureAd.id);
                navigate(activeFeatureAd?.ctaRoute || '/offers');
              }}
              className="inline-flex items-center justify-center rounded-full bg-metallic-gold px-gutter-xl py-3 text-deep-plum font-label text-label-lg font-semibold hover:bg-light-on-primary transition-colors duration-state-change cursor-pointer"
            >
              {activeFeatureAd?.ctaText || 'Explore Offers'}
            </button>
          </div>
        </div>
      </section>

      {/* Christmas Beauty Packages */}
      <section className="max-w-7xl mx-auto px-gutter-md lg:px-gutter-lg py-section">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-gutter-md mb-gutter-xl">
          <div>
            <p className="font-decorative text-decorative-md italic text-festive-crimson">
              Festive Celebration Tiers
            </p>
            <h2 className="font-headline text-display-md-mobile md:text-display-md text-deep-plum">
              Christmas Beauty Packages
            </h2>
          </div>
          <button
            type="button"
            onClick={() => navigate('/offers')}
            className="inline-flex items-center justify-center rounded-full bg-festive-crimson px-gutter-lg py-2.5 text-light-on-primary font-label text-label-lg hover:bg-deep-plum transition-colors duration-state-change cursor-pointer"
          >
            View All {packages.length} Packages
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg items-stretch">
          {featuredPackages.map((pkg) => {
            if (!pkg) return null;
            return (
              <article
                key={pkg.id}
                className={`h-full flex flex-col justify-between rounded-md border-2 bg-light-surface-container-lowest p-gutter-lg ${
                  pkg.popular
                    ? 'border-metallic-gold shadow-md'
                    : 'border-metallic-gold/60 shadow-sm'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-gutter-sm">
                    <span
                      className={`rounded-full px-gutter-sm py-0.5 font-label text-label-sm text-light-on-primary ${
                        pkg.popular ? 'bg-festive-emerald' : 'bg-festive-crimson'
                      }`}
                    >
                      {pkg.badgeText || pkg.status}
                    </span>
                    <span className="font-headline text-headline-md text-festive-crimson tabular-nums">
                      ₹{pkg.price.toLocaleString('en-IN')}
                    </span>
                  </div>
                  <h3 className="font-title text-title-lg text-deep-plum mb-gutter-sm">
                    {pkg.title}
                  </h3>
                  <ul className="space-y-2 font-body text-body-md text-light-on-surface-variant mb-gutter-lg">
                    {pkg.items.slice(0, 3).map((item) => (
                      <li key={item} className="flex items-center gap-2">
                        <span
                          className="material-symbols-outlined text-festive-emerald text-title-sm"
                          aria-hidden="true"
                        >
                          check_circle
                        </span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    addPackageToCart(pkg);
                    navigate('/book');
                  }}
                  className="w-full inline-flex items-center justify-center rounded-full bg-royal-magenta py-2.5 text-light-on-secondary font-label text-label-lg hover:bg-deep-plum transition-colors duration-state-change cursor-pointer"
                >
                  Add to Booking
                </button>
              </article>
            );
          })}
        </div>
      </section>

      {/* About Us & Why Choose Us */}
      <section className="bg-light-surface-container-low border-y border-light-outline-variant py-section">
        <div className="max-w-7xl mx-auto px-gutter-md lg:px-gutter-lg grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-center">
          <div className="lg:col-span-6">
            <SafeImage
              src={STITCH_IMAGES.parlourInterior}
              alt={`${settings.businessName} Interior in Bachupally`}
              className="w-full h-80 lg:h-[400px] object-cover rounded-xl border border-metallic-gold/50 shadow-md"
            />
          </div>
          <div className="lg:col-span-6 space-y-gutter-md">
            <p className="font-decorative text-decorative-md italic text-royal-magenta">
              Sri Bounce – Your Beauty, Our Passion!
            </p>
            <h2 className="font-headline text-display-md-mobile md:text-display-md text-deep-plum">
              About {settings.businessName}
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
              Founded and led by <strong className="text-deep-plum">{settings.ownerName}</strong> in
              Harithavanam (KRCR) Colony, Bachupally, {settings.businessName} is a dedicated
              sanctuary for women&apos;s beauty, skincare, and bridal artistry.
            </p>
            <div className="flex flex-wrap gap-gutter-xs pt-gutter-xs">
              {['Beauty', 'Luxury', 'Trust', 'Cleanliness', 'Professionalism', 'Comfort'].map(
                (val) => (
                  <span
                    key={val}
                    className="rounded-full bg-light-surface-container-lowest border border-metallic-gold/60 px-gutter-md py-1.5 font-label text-label-md text-deep-plum"
                  >
                    {val}
                  </span>
                ),
              )}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md pt-gutter-sm">
              <div className="flex items-start gap-gutter-sm">
                <span className="material-symbols-outlined text-royal-magenta" aria-hidden="true">
                  clean_hands
                </span>
                <div>
                  <h3 className="font-title text-title-sm text-deep-plum">
                    Hygienic &amp; Sanitized
                  </h3>
                  <p className="font-body text-body-sm text-light-on-surface-variant">
                    Clean tools and calm, private care for every guest.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-gutter-sm">
                <span className="material-symbols-outlined text-royal-magenta" aria-hidden="true">
                  event_available
                </span>
                <div>
                  <h3 className="font-title text-title-sm text-deep-plum">Convenient Booking</h3>
                  <p className="font-body text-body-sm text-light-on-surface-variant">
                    Easy online slot selection with Pay at Parlour flexibility.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How Booking Works */}
      <section className="max-w-7xl mx-auto px-gutter-md lg:px-gutter-lg py-section">
        <div className="text-center max-w-2xl mx-auto mb-gutter-xl">
          <p className="font-decorative text-decorative-md italic text-royal-magenta">
            Simple 4-Step Experience
          </p>
          <h2 className="font-headline text-display-md-mobile md:text-display-md text-deep-plum">
            How Booking Works
          </h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-lg">
          {[
            {
              icon: 'spa',
              title: '1. Choose Services',
              desc: 'Select individual beauty services or festive packages.',
            },
            {
              icon: 'calendar_clock',
              title: '2. Select Date & Time',
              desc: 'Pick an available slot between 9:00 AM and 9:00 PM.',
            },
            {
              icon: 'person',
              title: '3. Enter Details',
              desc: 'Share your name and mobile number—no login needed.',
            },
            {
              icon: 'check_circle',
              title: '4. Submit Booking',
              desc: 'Receive your booking ID and WhatsApp confirmation option.',
            },
          ].map((step) => (
            <div
              key={step.title}
              className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-gutter-lg text-center"
            >
              <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-soft-blush-pink text-royal-magenta mb-gutter-md">
                <span className="material-symbols-outlined" aria-hidden="true">
                  {step.icon}
                </span>
              </span>
              <h3 className="font-title text-title-md text-deep-plum mb-1">{step.title}</h3>
              <p className="font-body text-body-sm text-light-on-surface-variant">{step.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Beauty Gallery */}
      <section
        id="gallery"
        className="bg-soft-blush-pink/40 border-y border-light-outline-variant py-section"
      >
        <div className="max-w-7xl mx-auto px-gutter-md lg:px-gutter-lg">
          <div className="text-center max-w-2xl mx-auto mb-gutter-xl">
            <p className="font-decorative text-decorative-md italic text-royal-magenta">
              Inside Our Parlour
            </p>
            <h2 className="font-headline text-display-md-mobile md:text-display-md text-deep-plum">
              Beauty Gallery
            </h2>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-gutter-md">
            {gallery.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setLightboxItem(item)}
                className="group relative overflow-hidden rounded-md border border-light-outline-variant text-left cursor-pointer"
              >
                <SafeImage
                  src={item.img}
                  alt={item.title}
                  className="w-full h-56 object-cover group-hover:scale-105 transition-transform duration-300"
                />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-deep-plum/85 to-transparent p-3 text-light-on-primary opacity-0 group-hover:opacity-100 transition-opacity duration-state-change">
                  <p className="font-title text-title-sm">{item.title}</p>
                  <p className="font-body text-body-sm text-soft-blush-pink">{item.category}</p>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Contact & Location */}
      <section id="contact" className="max-w-7xl mx-auto px-gutter-md lg:px-gutter-lg py-section">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-center rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-gutter-lg lg:p-gutter-xl shadow-sm">
          <div className="lg:col-span-7 space-y-gutter-md">
            <p className="font-decorative text-decorative-md italic text-royal-magenta">
              Visit Us in Bachupally
            </p>
            <h2 className="font-headline text-headline-lg text-deep-plum">
              Contact &amp; Location
            </h2>
            <div className="space-y-gutter-sm font-body text-body-md text-light-on-surface-variant">
              <p className="flex items-start gap-gutter-sm">
                <span
                  className="material-symbols-outlined text-royal-magenta shrink-0"
                  aria-hidden="true"
                >
                  location_on
                </span>
                <span>{settings.address}</span>
              </p>
              <p className="flex items-center gap-gutter-sm tabular-nums">
                <span
                  className="material-symbols-outlined text-royal-magenta shrink-0"
                  aria-hidden="true"
                >
                  call
                </span>
                <a
                  href={`tel:+${settings.whatsappNumber}`}
                  className="text-deep-plum font-medium hover:text-royal-magenta"
                >
                  {settings.phone}
                </a>
              </p>
              <p className="flex items-center gap-gutter-sm tabular-nums">
                <span className="material-symbols-outlined text-success shrink-0" aria-hidden="true">
                  chat
                </span>
                <a
                  href={`https://wa.me/${settings.whatsappNumber}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-deep-plum font-medium hover:text-royal-magenta"
                >
                  +91 {settings.phone} (WhatsApp)
                </a>
              </p>
              <p className="flex items-center gap-gutter-sm">
                <span
                  className="material-symbols-outlined text-royal-magenta shrink-0"
                  aria-hidden="true"
                >
                  schedule
                </span>
                <span className="tabular-nums">{settings.workingHours}</span>
              </p>
            </div>
            <div className="flex flex-wrap gap-gutter-sm pt-gutter-sm">
              <a
                href={settings.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-gutter-xs rounded-full bg-deep-plum px-gutter-lg py-2.5 text-light-on-primary font-label text-label-lg hover:bg-royal-magenta transition-colors duration-state-change"
              >
                Follow {settings.instagramHandle}
              </a>
              <a
                href={`https://wa.me/${settings.whatsappNumber}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-gutter-xs rounded-full border border-deep-plum px-gutter-lg py-2.5 text-deep-plum font-label text-label-lg hover:bg-soft-blush-pink transition-colors duration-state-change"
              >
                Message on WhatsApp
              </a>
            </div>
          </div>

          <div className="lg:col-span-5 flex flex-col items-center text-center p-gutter-xl rounded-lg bg-light-surface-container-low border border-metallic-gold/50 space-y-gutter-sm">
            <span className="inline-flex h-14 w-14 items-center justify-center rounded-full bg-deep-plum text-metallic-gold border border-metallic-gold shadow-sm">
              <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
                photo_camera
              </span>
            </span>
            <p className="font-decorative text-decorative-md italic text-royal-magenta">
              Follow Our Beauty Journey
            </p>
            <a
              href={settings.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="font-headline text-headline-md text-deep-plum hover:text-royal-magenta transition-colors duration-state-change"
            >
              {settings.instagramHandle}
            </a>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              Bridal transformations, skincare tips &amp; monthly salon offers on Instagram.
            </p>
            <a
              href={settings.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-gutter-xs inline-flex items-center gap-1.5 rounded-full bg-royal-magenta px-gutter-lg py-2.5 text-light-on-secondary font-label text-label-md hover:bg-deep-plum transition-colors duration-state-change"
            >
              Visit {settings.instagramHandle} on Instagram
            </a>
          </div>
        </div>
      </section>

      {/* Gallery Lightbox Modal */}
      {lightboxItem && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-deep-plum/80"
          onClick={() => setLightboxItem(null)}
        >
          <div
            className="relative max-w-2xl w-full rounded-xl overflow-hidden bg-light-surface-container-lowest border-2 border-metallic-gold shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setLightboxItem(null)}
              aria-label="Close lightbox"
              className="absolute top-3 right-3 z-10 h-9 w-9 inline-flex items-center justify-center rounded-full bg-deep-plum/80 text-light-on-primary hover:bg-royal-magenta cursor-pointer"
            >
              <span className="material-symbols-outlined">close</span>
            </button>
            <SafeImage
              src={lightboxItem.img}
              alt={lightboxItem.title}
              className="w-full max-h-[70vh] object-cover"
            />
            <div className="p-4 flex items-center justify-between">
              <div>
                <h3 className="font-headline text-title-lg text-deep-plum">{lightboxItem.title}</h3>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  {lightboxItem.category}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setLightboxItem(null);
                  navigate('/book');
                }}
                className="rounded-full bg-royal-magenta px-4 py-2 text-light-on-secondary font-label text-label-md cursor-pointer"
              >
                Book Now
              </button>
            </div>
          </div>
        </div>
      )}
    </PublicLayout>
  );
}
