import React, { useMemo, useState } from 'react';
import { PublicLayout } from '../components/PublicLayout';
import { SafeImage } from '../components/SafeImage';
import { useSalon } from '../context/SalonContext';
import { SERVICE_CATEGORIES } from '../data/initialSalonData';
import { BeautyService } from '../types/salon';

export function BeautyServicesPage() {
  const { services, cart, addServiceToCart, removeFromCart, navigate, settings } = useSalon();
  const [activeCat, setActiveCat] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [drawerService, setDrawerService] = useState<BeautyService | null>(null);

  const filteredServices = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return services.filter((s) => {
      if (!s.enabled) return false;
      const matchesCat = activeCat === 'All' || s.cat === activeCat;
      const matchesQuery =
        !q ||
        s.name.toLowerCase().includes(q) ||
        s.cat.toLowerCase().includes(q) ||
        s.desc.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });
  }, [services, activeCat, searchQuery]);

  const isInCart = (id: string) => cart.some((c) => c.id === id);

  return (
    <PublicLayout>
      <div className="max-w-7xl w-full mx-auto px-gutter-md lg:px-gutter-lg py-gutter-xl pb-28">
        {/* Page Header & Search */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-gutter-lg mb-gutter-lg">
          <div>
            <p className="font-decorative text-decorative-md italic text-royal-magenta">
              Personalized Care Menu
            </p>
            <h1 className="font-headline text-display-md-mobile md:text-display-md text-deep-plum">
              Beauty Services Catalog
            </h1>
            <p className="font-body text-body-md text-light-on-surface-variant mt-1">
              Select one or multiple treatments to add to your appointment booking.
            </p>
          </div>
          <div className="w-full lg:w-80 relative">
            <span
              className="material-symbols-outlined absolute left-3.5 top-1/2 -translate-y-1/2 text-light-on-surface-variant"
              aria-hidden="true"
            >
              search
            </span>
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search facials, laser, hair spa..."
              aria-label="Search services"
              className="w-full rounded-full border border-light-outline-variant bg-light-surface-container-lowest pl-10 pr-4 py-2.5 font-body text-body-md text-dark-text focus:outline-none focus:border-royal-magenta focus:ring-1 focus:ring-royal-magenta"
            />
          </div>
        </div>

        {/* 12 Service Category Tabs */}
        <div
          className="flex items-center gap-gutter-xs overflow-x-auto pb-gutter-md mb-gutter-lg"
          role="tablist"
          aria-label="Service Categories"
        >
          {SERVICE_CATEGORIES.map((cat) => {
            const label = cat === 'All' ? 'All Categories' : cat;
            const active = activeCat === cat;
            return (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveCat(cat)}
                className={`shrink-0 whitespace-nowrap rounded-full px-gutter-md py-2 font-label text-label-md transition-colors duration-state-change cursor-pointer ${
                  active
                    ? 'bg-deep-plum text-light-on-primary'
                    : 'border border-light-outline-variant bg-light-surface-container-lowest text-deep-plum hover:bg-soft-blush-pink'
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>

        {/* 2-Column Catalog + Sticky Booking Bag */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
          <div className="lg:col-span-9 grid grid-cols-1 md:grid-cols-2 gap-gutter-lg items-stretch">
            {filteredServices.length === 0 ? (
              <div className="col-span-full rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-gutter-xl text-center space-y-gutter-md">
                <p className="font-headline text-headline-md text-deep-plum">
                  No matching services found
                </p>
                <p className="font-body text-body-md text-light-on-surface-variant">
                  Try clearing your search or selecting another service category.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setActiveCat('All');
                    setSearchQuery('');
                  }}
                  className="rounded-full bg-royal-magenta px-gutter-lg py-2.5 text-light-on-secondary font-label text-label-md cursor-pointer"
                >
                  Reset Filters
                </button>
              </div>
            ) : (
              filteredServices.map((s) => {
                const added = isInCart(s.id);
                return (
                  <article
                    key={s.id}
                    className="h-full flex flex-col justify-between rounded-md border border-light-outline-variant bg-light-surface-container-lowest overflow-hidden shadow-sm"
                  >
                    <div>
                      <SafeImage
                        src={s.img}
                        alt={s.name}
                        className="w-full h-44 object-cover"
                      />
                      <div className="p-gutter-md space-y-1.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="rounded-full bg-soft-blush-pink px-2.5 py-0.5 font-label text-label-sm text-deep-plum">
                            {s.cat}
                          </span>
                          <span className="font-label text-label-sm text-light-on-surface-variant tabular-nums">
                            {s.dur} mins
                          </span>
                        </div>
                        <h2 className="font-title text-title-md text-deep-plum">{s.name}</h2>
                        <p className="font-body text-body-sm text-light-on-surface-variant">
                          {s.desc}
                        </p>
                        {s.consult && (
                          <p className="font-label text-label-sm text-royal-magenta">
                            Consultation recommended
                          </p>
                        )}
                      </div>
                    </div>

                    <footer className="p-gutter-md pt-gutter-sm border-t border-light-outline-variant space-y-gutter-sm">
                      <div className="flex items-center justify-between">
                        <span className="font-title text-title-sm text-deep-plum tabular-nums">
                          {s.priceNumeric !== null
                            ? `₹${s.priceNumeric.toLocaleString('en-IN')}`
                            : 'Price on Enquiry'}
                        </span>
                        <button
                          type="button"
                          onClick={() => setDrawerService(s)}
                          className="font-label text-label-md text-royal-magenta underline cursor-pointer"
                        >
                          View Details
                        </button>
                      </div>
                      <div className="flex items-center gap-gutter-xs">
                        <button
                          type="button"
                          onClick={() =>
                            added ? removeFromCart(s.id) : addServiceToCart(s)
                          }
                          className={`flex-1 rounded-full py-2 font-label text-label-md transition-colors duration-state-change cursor-pointer ${
                            added
                              ? 'bg-festive-emerald text-light-on-primary hover:bg-deep-plum'
                              : 'bg-royal-magenta text-light-on-secondary hover:bg-deep-plum'
                          }`}
                        >
                          {added ? 'Added to Bag ✓' : 'Add to Booking'}
                        </button>
                        <a
                          href={`https://wa.me/${settings.whatsappNumber}?text=${encodeURIComponent(
                            `Hello Sri Bounce, I would like to enquire about ${s.name}`,
                          )}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="rounded-full border border-deep-plum px-3 py-2 text-deep-plum font-label text-label-md hover:bg-soft-blush-pink whitespace-nowrap"
                        >
                          WhatsApp
                        </a>
                      </div>
                    </footer>
                  </article>
                );
              })
            )}
          </div>

          {/* Sticky Booking Bag Summary */}
          <aside
            aria-label="Booking Bag Summary"
            className="lg:col-span-3 lg:sticky lg:top-24 rounded-xl bg-deep-plum text-light-on-primary border-2 border-metallic-gold p-gutter-lg shadow-lg space-y-gutter-md"
          >
            <div className="flex items-center justify-between border-b border-light-on-primary/15 pb-gutter-sm">
              <span className="font-label text-label-sm text-metallic-gold uppercase tracking-wider">
                Your Booking Bag
              </span>
              <span className="material-symbols-outlined text-metallic-gold" aria-hidden="true">
                shopping_bag
              </span>
            </div>
            <div>
              <p className="font-headline text-headline-md text-light-on-primary tabular-nums">
                {cart.length} {cart.length === 1 ? 'Service' : 'Services'} Selected
              </p>
              <p className="font-body text-body-sm text-soft-blush-pink mt-1">
                Combine treatments &amp; packages. Pay at Parlour upon confirmation.
              </p>
            </div>
            {cart.length > 0 && (
              <ul className="space-y-1.5 border-t border-light-on-primary/15 pt-gutter-sm max-h-48 overflow-y-auto">
                {cart.map((item) => (
                  <li
                    key={item.id}
                    className="flex items-center justify-between gap-2 font-body text-body-sm text-soft-blush-pink"
                  >
                    <span className="truncate">{item.name}</span>
                    <button
                      type="button"
                      onClick={() => removeFromCart(item.id)}
                      aria-label={`Remove ${item.name}`}
                      className="text-metallic-gold hover:text-light-on-primary shrink-0 cursor-pointer"
                    >
                      ×
                    </button>
                  </li>
                ))}
              </ul>
            )}
            <div className="space-y-gutter-xs pt-gutter-xs">
              <button
                type="button"
                onClick={() => navigate('/book')}
                className="w-full inline-flex items-center justify-center rounded-full bg-royal-magenta py-3 font-label text-label-lg text-light-on-secondary hover:bg-metallic-gold hover:text-deep-plum transition-colors duration-state-change cursor-pointer"
              >
                Continue to Book
              </button>
              <a
                href={`https://wa.me/${settings.whatsappNumber}?text=${encodeURIComponent(
                  'Hello Sri Bounce, I would like a service consultation.',
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center rounded-full border border-metallic-gold py-2.5 font-label text-label-md text-light-on-primary hover:bg-light-on-primary/10"
              >
                WhatsApp Consultation
              </a>
            </div>
          </aside>
        </div>
      </div>

      {/* Service Details Side Drawer */}
      {drawerService && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div className="fixed inset-0 bg-light-scrim/50" onClick={() => setDrawerService(null)} />
          <div className="relative z-10 h-full max-h-screen w-full max-w-md bg-light-surface-container-lowest shadow-2xl flex flex-col">
            <header className="flex items-center justify-between border-b border-light-outline-variant px-gutter-lg py-gutter-md bg-light-surface-container-low">
              <h2 className="font-headline text-title-lg text-deep-plum">{drawerService.name}</h2>
              <button
                type="button"
                onClick={() => setDrawerService(null)}
                aria-label="Close drawer"
                className="h-9 w-9 inline-flex items-center justify-center rounded-full text-deep-plum hover:bg-soft-blush-pink cursor-pointer"
              >
                <span className="material-symbols-outlined" aria-hidden="true">
                  close
                </span>
              </button>
            </header>
            <div className="flex-1 overflow-y-auto p-gutter-lg space-y-gutter-md">
              <SafeImage
                src={drawerService.img}
                alt={drawerService.name}
                className="w-full h-52 object-cover rounded-md"
              />
              <span className="inline-block rounded-full bg-soft-blush-pink px-3 py-1 font-label text-label-sm text-deep-plum">
                {drawerService.cat}
              </span>
              <p className="font-body text-body-md text-light-on-surface-variant">
                {drawerService.desc}
              </p>
              <div className="rounded-md bg-light-surface-container-low border border-light-outline-variant p-gutter-md space-y-2">
                <div className="flex justify-between font-body text-body-sm">
                  <span className="text-light-on-surface-variant">Estimated Duration</span>
                  <span className="font-medium text-deep-plum tabular-nums">
                    {drawerService.dur} mins
                  </span>
                </div>
                <div className="flex justify-between font-body text-body-sm">
                  <span className="text-light-on-surface-variant">Pricing</span>
                  <span className="font-semibold text-royal-magenta">
                    {drawerService.priceNumeric !== null
                      ? `₹${drawerService.priceNumeric.toLocaleString('en-IN')}`
                      : 'Price on Enquiry'}
                  </span>
                </div>
                {drawerService.consult && (
                  <div className="pt-2 border-t border-light-outline-variant font-body text-body-sm text-deep-plum">
                    Prior skin/beauty consultation recommended before treatment.
                  </div>
                )}
              </div>
              <div className="flex flex-col gap-gutter-sm pt-gutter-sm">
                <button
                  type="button"
                  onClick={() => {
                    addServiceToCart(drawerService);
                    setDrawerService(null);
                  }}
                  className="w-full rounded-full bg-royal-magenta py-3 text-light-on-secondary font-label text-label-lg hover:bg-deep-plum cursor-pointer"
                >
                  Add to Booking
                </button>
                <a
                  href={`https://wa.me/${settings.whatsappNumber}?text=${encodeURIComponent(
                    `Hello Sri Bounce, I would like to book a consultation / enquire about ${drawerService.name}`,
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full text-center rounded-full border border-deep-plum py-3 text-deep-plum font-label text-label-lg hover:bg-soft-blush-pink"
                >
                  WhatsApp Enquiry / Book Consultation
                </a>
              </div>
            </div>
          </div>
        </div>
      )}
    </PublicLayout>
  );
}
