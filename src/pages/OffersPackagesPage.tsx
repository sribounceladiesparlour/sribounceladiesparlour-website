import React, { useEffect, useState } from 'react';
import { PublicLayout } from '../components/PublicLayout';
import { SafeImage } from '../components/SafeImage';
import { useSalon } from '../context/SalonContext';
import { STITCH_IMAGES } from '../data/initialSalonData';

type OfferTab = 'all' | 'monthly' | 'festival' | 'beauty';

function getISTCountdown() {
  const now = new Date();
  const istNowStr = now.toLocaleString('en-US', { timeZone: 'Asia/Kolkata' });
  const istNow = new Date(istNowStr);
  const target = new Date(istNow.getFullYear(), istNow.getMonth() + 1, 1, 9, 0, 0);
  const diff = Math.max(0, target.getTime() - istNow.getTime());
  const d = Math.floor(diff / 86400000);
  const h = Math.floor((diff % 86400000) / 3600000);
  const m = Math.floor((diff % 3600000) / 60000);
  const s = Math.floor((diff % 60000) / 1000);
  return `${d}d : ${String(h).padStart(2, '0')}h : ${String(m).padStart(2, '0')}m : ${String(s).padStart(2, '0')}s`;
}

export function OffersPackagesPage() {
  const {
    monthlyOffer,
    packages,
    cart,
    addPackageToCart,
    addMonthlyOfferToCart,
    navigate,
    settings,
  } = useSalon();

  const [tab, setTab] = useState<OfferTab>('all');
  const [stateFilter, setStateFilter] = useState<string>('all');
  const [countdown, setCountdown] = useState<string>(getISTCountdown);

  useEffect(() => {
    const id = window.setInterval(() => setCountdown(getISTCountdown()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const filteredPackages = packages.filter(
    (p) => stateFilter === 'all' || p.status === stateFilter,
  );
  const remainingSlots = Math.max(0, monthlyOffer.maxSlots - monthlyOffer.usedSlots);
  const savings = Math.max(0, monthlyOffer.regularPrice - monthlyOffer.specialPrice);

  return (
    <PublicLayout>
      <div className="max-w-7xl w-full mx-auto px-gutter-md lg:px-gutter-lg py-gutter-xl space-y-gutter-xl">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-gutter-md">
          <div>
            <p className="font-decorative text-decorative-md italic text-royal-magenta">
              Exclusive Salon Promotions
            </p>
            <h1 className="font-headline text-display-md-mobile md:text-display-md text-deep-plum">
              Offers &amp; Beauty Packages
            </h1>
          </div>

          <div className="flex flex-wrap gap-gutter-xs" role="tablist" aria-label="Offer Categories">
            {(
              [
                ['all', 'All Offers'],
                ['monthly', 'Monthly Offer'],
                ['festival', 'Festival Packages'],
                ['beauty', 'Beauty Packages'],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={tab === key}
                onClick={() => setTab(key)}
                className={`rounded-full px-gutter-md py-2 font-label text-label-md whitespace-nowrap transition-colors duration-state-change cursor-pointer ${
                  tab === key
                    ? 'bg-deep-plum text-light-on-primary'
                    : 'border border-light-outline-variant bg-light-surface-container-lowest text-deep-plum hover:bg-soft-blush-pink'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* GRAND MONTHLY SPECIAL OFFER */}
        {tab !== 'festival' && tab !== 'beauty' && (
          <section className="rounded-xl border-2 border-metallic-gold bg-soft-blush-pink/60 p-gutter-lg lg:p-gutter-xl shadow-md">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-center">
              <div className="lg:col-span-5">
                <SafeImage
                  src={monthlyOffer.posterImg}
                  alt="Grand Monthly Special Offer Poster"
                  className="w-full rounded-lg border border-metallic-gold shadow-sm"
                />
              </div>
              <div className="lg:col-span-7 space-y-gutter-md">
                <div className="flex flex-wrap items-center gap-gutter-sm">
                  <span className="rounded-full bg-royal-magenta px-gutter-md py-1 font-label text-label-md text-light-on-secondary">
                    60% OFF
                  </span>
                  <span className="rounded-full bg-success-container px-gutter-md py-1 font-label text-label-md text-on-success-container">
                    {monthlyOffer.active ? 'Active on 1st of Every Month' : 'Currently Paused'}
                  </span>
                </div>
                <h2 className="font-headline text-headline-lg text-deep-plum">
                  {monthlyOffer.title}
                </h2>

                <div className="flex flex-wrap items-baseline gap-gutter-lg">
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
                  <div>
                    <span className="block font-label text-label-sm text-success">You Save</span>
                    <span className="font-title text-title-lg text-success tabular-nums">
                      ₹{savings.toLocaleString('en-IN')}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
                  <div className="rounded-md bg-light-surface-container-lowest border border-light-outline-variant p-gutter-md">
                    <span className="block font-label text-label-sm text-light-on-surface-variant">
                      Remaining Availability
                    </span>
                    <p className="font-title text-title-md text-deep-plum tabular-nums">
                      {remainingSlots} of {monthlyOffer.maxSlots} Eligible Slots Left
                    </p>
                    <p className="font-body text-body-sm text-light-on-surface-variant">
                      First {monthlyOffer.maxSlots} eligible bookings only
                    </p>
                  </div>
                  <div className="rounded-md bg-light-surface-container-lowest border border-light-outline-variant p-gutter-md">
                    <span className="block font-label text-label-sm text-light-on-surface-variant">
                      Next 1st Date Countdown (IST)
                    </span>
                    <p className="font-title text-title-md text-royal-magenta tabular-nums">
                      {countdown}
                    </p>
                    <p className="font-body text-body-sm text-light-on-surface-variant">
                      Asia/Kolkata time zone
                    </p>
                  </div>
                </div>

                <p className="font-body text-body-sm text-light-on-surface-variant">
                  <strong>Terms &amp; Conditions:</strong> {monthlyOffer.terms}
                </p>

                <div className="flex flex-wrap gap-gutter-sm">
                  <button
                    type="button"
                    disabled={!monthlyOffer.active || remainingSlots === 0}
                    onClick={() => {
                      addMonthlyOfferToCart();
                      navigate('/book');
                    }}
                    className="rounded-full bg-royal-magenta px-gutter-xl py-3 text-light-on-secondary font-label text-label-lg hover:bg-deep-plum transition-colors duration-state-change disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                  >
                    {remainingSlots === 0 ? 'Slots Filled for This Cycle' : 'Book This Offer'}
                  </button>
                  <a
                    href={`https://wa.me/${settings.whatsappNumber}?text=${encodeURIComponent(
                      `Hello Sri Bounce, I want to claim the ₹${monthlyOffer.specialPrice.toLocaleString('en-IN')} Monthly Special Offer.`,
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-full border border-deep-plum bg-light-surface-container-lowest px-gutter-lg py-3 text-deep-plum font-label text-label-lg hover:bg-soft-blush-pink"
                  >
                    WhatsApp Enquiry
                  </a>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* CHRISTMAS FESTIVAL BEAUTY PACKAGES */}
        {tab !== 'monthly' && (
          <section className="space-y-gutter-lg">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-gutter-md rounded-xl bg-festive-crimson text-light-on-primary p-gutter-lg border-2 border-metallic-gold">
              <div>
                <span className="inline-block rounded-full bg-festive-emerald px-gutter-sm py-0.5 font-label text-label-sm text-light-on-primary mb-1">
                  Christmas Festival Collection
                </span>
                <h2 className="font-headline text-headline-lg text-light-on-primary">
                  Six Curated Christmas Beauty Packages
                </h2>
                <p className="font-body text-body-sm text-soft-blush-pink">
                  Fixed promotional pricing · Combine with individual services in your booking bag.
                </p>
              </div>
              <div className="flex items-center gap-gutter-sm">
                <SafeImage
                  src={STITCH_IMAGES.christmasPoster}
                  alt="Christmas Festival Packages Poster"
                  className="h-24 w-16 object-cover rounded-sm border border-metallic-gold"
                />
                <select
                  value={stateFilter}
                  onChange={(e) => setStateFilter(e.target.value)}
                  aria-label="Filter offer state"
                  className="rounded-full bg-light-surface-container-lowest text-deep-plum font-label text-label-md px-4 py-2 border-0"
                >
                  <option value="all">Show All States</option>
                  <option value="Active">Active Only</option>
                  <option value="Upcoming">Upcoming</option>
                  <option value="Sold Out">Sold Out</option>
                  <option value="Expired">Expired</option>
                </select>
              </div>
            </div>

            {filteredPackages.length === 0 ? (
              <div className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-gutter-xl text-center font-body text-body-md text-light-on-surface-variant">
                No packages currently in the &quot;{stateFilter}&quot; state.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter-lg items-stretch">
                {filteredPackages.map((p) => {
                  const inBag = cart.some((c) => c.id === p.id);
                  const unavailable = p.status === 'Sold Out' || p.status === 'Expired';
                  return (
                    <article
                      key={p.id}
                      className="h-full flex flex-col justify-between rounded-md border-2 border-metallic-gold/70 bg-light-surface-container-lowest overflow-hidden shadow-sm"
                    >
                      <div>
                        <div className="relative">
                          <SafeImage
                            src={p.img}
                            alt={p.title}
                            className="w-full h-40 object-cover"
                          />
                          <span
                            className={`absolute top-3 left-3 rounded-full px-2.5 py-0.5 font-label text-label-sm text-light-on-primary ${
                              p.status === 'Active'
                                ? 'bg-festive-emerald'
                                : p.status === 'Upcoming'
                                  ? 'bg-warning'
                                  : 'bg-light-outline'
                            }`}
                          >
                            {p.status}
                          </span>
                          <span className="absolute top-3 right-3 rounded-full bg-festive-crimson px-3 py-1 font-headline text-title-md text-light-on-primary tabular-nums">
                            ₹{p.price.toLocaleString('en-IN')}
                          </span>
                        </div>
                        <div className="p-gutter-md">
                          <div className="flex items-center justify-between mb-gutter-xs">
                            <h3 className="font-headline text-title-lg text-deep-plum">{p.title}</h3>
                            <span className="font-label text-label-sm text-light-on-surface-variant tabular-nums">
                              {p.duration} mins
                            </span>
                          </div>
                          <p className="font-label text-label-sm text-royal-magenta mb-gutter-sm">
                            Validity: {p.validity}
                          </p>
                          <ul className="space-y-1.5 font-body text-body-sm text-light-on-surface-variant">
                            {p.items.map((item) => (
                              <li key={item} className="flex items-start gap-1.5">
                                <span
                                  className="material-symbols-outlined text-festive-emerald text-title-sm shrink-0"
                                  aria-hidden="true"
                                >
                                  check_circle
                                </span>
                                <span>{item}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>

                      <footer className="p-gutter-md pt-gutter-sm border-t border-light-outline-variant flex items-center gap-gutter-xs">
                        <button
                          type="button"
                          disabled={unavailable}
                          onClick={() => {
                            addPackageToCart(p);
                            navigate('/book');
                          }}
                          className={`flex-1 text-center rounded-full py-2.5 font-label text-label-md transition-colors duration-state-change cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
                            inBag
                              ? 'bg-festive-emerald text-light-on-primary hover:bg-deep-plum'
                              : 'bg-royal-magenta text-light-on-secondary hover:bg-deep-plum'
                          }`}
                        >
                          {inBag ? 'In Bag · Book Now' : 'Add to Booking'}
                        </button>
                        <a
                          href={`https://wa.me/${settings.whatsappNumber}?text=${encodeURIComponent(
                            `Hello Sri Bounce, I would like to book the Christmas ${p.title}`,
                          )}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="rounded-full border border-deep-plum px-3 py-2.5 text-deep-plum font-label text-label-md hover:bg-soft-blush-pink"
                        >
                          WhatsApp
                        </a>
                      </footer>
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        )}
      </div>
    </PublicLayout>
  );
}
