import React, { useMemo, useState } from 'react';
import { AdminLayout } from '../components/AdminLayout';
import { SafeImage } from '../components/SafeImage';
import { useSalon } from '../context/SalonContext';
import { STITCH_IMAGES } from '../data/initialSalonData';
import { AdStatus, Advertisement, AppRoute } from '../types/salon';
import { readSafeCompressedImage } from '../utils/imageUpload';

const CAMPAIGNS = [
  'Christmas',
  'Monthly Special Offers',
  'New Year',
  'Sankranti',
  "Valentine's Day",
  "Women's Day",
  'Ugadi',
  'Wedding Season',
  'Dasara',
  'Diwali',
];

const FORMATS = [
  'Homepage Hero Banner (1920×800)',
  'Mobile Banner (1080×1350)',
  'Square Pop-up (1080×1080)',
  'Announcement Bar',
  'Promotional Video',
];

const CTA_OPTIONS: { label: string; route: AppRoute }[] = [
  { label: 'Book Now', route: '/book' },
  { label: 'Claim Offer', route: '/offers' },
  { label: 'Explore Packages', route: '/offers' },
  { label: 'WhatsApp Now', route: '/services' },
  { label: 'Follow on Instagram', route: '/' },
];

export function AdminAdvertisementsPage() {
  const { ads, upsertAd, deleteAd } = useSalon();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [confirmDeleteAdId, setConfirmDeleteAdId] = useState<string | null>(null);
  const [previewMode, setPreviewMode] = useState<'desktop' | 'mobile'>('desktop');
  const [editingAd, setEditingAd] = useState<Advertisement>({
    id: '',
    name: 'Christmas Festival Packages',
    campaign: 'Christmas',
    type: 'Festival Advertisement',
    format: FORMATS[0],
    placement: 'Homepage Feature Banner',
    ctaText: 'Book Now',
    ctaRoute: '/offers',
    schedule: '15 Dec – 31 Dec',
    status: 'Active',
    impressions: 0,
    clicks: 0,
    attributedBookings: 0,
    desktopPoster: STITCH_IMAGES.christmasPoster,
    mobilePoster: STITCH_IMAGES.christmasPoster,
    headline: 'Christmas Festival Beauty Packages',
    subcopy: 'Starting from ₹499 · Book Now',
  });

  const kpis = useMemo(() => {
    const active = ads.filter((a) => a.status === 'Active').length;
    const scheduled = ads.filter((a) => a.status === 'Scheduled').length;
    const expired = ads.filter((a) => a.status === 'Expired').length;
    const impressions = ads.reduce((sum, a) => sum + a.impressions, 0);
    const clicks = ads.reduce((sum, a) => sum + a.clicks, 0);
    const bookings = ads.reduce((sum, a) => sum + a.attributedBookings, 0);
    return {
      total: ads.length,
      active,
      scheduled,
      expired,
      impressions,
      clicks,
      bookings,
    };
  }, [ads]);

  const openCreate = () => {
    setEditingAd({
      id: `ad-${Date.now()}`,
      name: 'New Festive Campaign',
      campaign: 'Christmas',
      type: 'Festival Advertisement',
      format: FORMATS[0],
      placement: 'Homepage Feature Banner',
      ctaText: 'Book Now',
      ctaRoute: '/offers',
      schedule: '15 Dec – 31 Dec',
      status: 'Active',
      impressions: 0,
      clicks: 0,
      attributedBookings: 0,
      desktopPoster: STITCH_IMAGES.christmasPoster,
      mobilePoster: STITCH_IMAGES.christmasPoster,
      headline: 'Christmas Festival Beauty Packages',
      subcopy: 'Starting from ₹499 · Book Now',
    });
    setDrawerOpen(true);
  };

  const openEdit = (ad: Advertisement) => {
    setEditingAd({ ...ad });
    setDrawerOpen(true);
  };

  const handlePosterUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    target: 'desktopPoster' | 'mobilePoster',
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await readSafeCompressedImage(file);
      setEditingAd((prev) => ({ ...prev, [target]: compressed }));
    } catch {
      // ignore unsupported files
    }
  };

  const saveAdWithStatus = (status: AdStatus) => {
    upsertAd({ ...editingAd, status });
    setDrawerOpen(false);
  };

  return (
    <AdminLayout
      title="Website Advertisement Management"
      subtitle="Publish banners, festival campaigns & pop-ups without code · Asia/Kolkata"
      activeNavKey="ads"
      primaryActionLabel="+ Create Advertisement"
      onPrimaryAction={openCreate}
    >
      {/* 7 KPI Overview Cards */}
      <section className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-gutter-sm">
        <article className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-3 shadow-sm">
          <span className="font-label text-label-sm text-light-on-surface-variant">Total Ads</span>
          <p className="font-headline text-headline-md text-deep-plum tabular-nums">
            {kpis.total}
          </p>
        </article>
        <article className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-3 shadow-sm">
          <span className="font-label text-label-sm text-light-on-surface-variant">Active</span>
          <p className="font-headline text-headline-md text-success tabular-nums">{kpis.active}</p>
        </article>
        <article className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-3 shadow-sm">
          <span className="font-label text-label-sm text-light-on-surface-variant">Scheduled</span>
          <p className="font-headline text-headline-md text-warning tabular-nums">
            {kpis.scheduled}
          </p>
        </article>
        <article className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-3 shadow-sm">
          <span className="font-label text-label-sm text-light-on-surface-variant">Expired</span>
          <p className="font-headline text-headline-md text-light-outline tabular-nums">
            {kpis.expired}
          </p>
        </article>
        <article className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-3 shadow-sm">
          <span className="font-label text-label-sm text-light-on-surface-variant">
            Impressions
          </span>
          <p className="font-headline text-headline-md text-deep-plum tabular-nums">
            {kpis.impressions.toLocaleString('en-IN')}
          </p>
        </article>
        <article className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-3 shadow-sm">
          <span className="font-label text-label-sm text-light-on-surface-variant">Clicks</span>
          <p className="font-headline text-headline-md text-royal-magenta tabular-nums">
            {kpis.clicks.toLocaleString('en-IN')}
          </p>
        </article>
        <article className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-3 shadow-sm col-span-2 sm:col-span-1">
          <span className="font-label text-label-sm text-light-on-surface-variant">
            Attributed Bookings
          </span>
          <p className="font-headline text-headline-md text-success tabular-nums">
            {kpis.bookings}
          </p>
        </article>
      </section>

      {/* Advertisement Management Table */}
      <section className="overflow-x-auto rounded-md border border-light-outline-variant bg-light-surface-container-lowest shadow-sm">
        <table className="w-full text-left border-collapse">
          <thead className="bg-light-surface-container-low border-b border-light-outline-variant">
            <tr>
              <th className="px-4 py-3 font-label text-label-md text-deep-plum">Creative</th>
              <th className="px-4 py-3 font-label text-label-md text-deep-plum">
                Advertisement Name
              </th>
              <th className="px-4 py-3 font-label text-label-md text-deep-plum">Type</th>
              <th className="px-4 py-3 font-label text-label-md text-deep-plum">Placement</th>
              <th className="px-4 py-3 font-label text-label-md text-deep-plum">Schedule</th>
              <th className="px-4 py-3 font-label text-label-md text-deep-plum">Status</th>
              <th className="px-4 py-3 font-label text-label-md text-deep-plum">Impr / Clicks</th>
              <th className="px-4 py-3 font-label text-label-md text-deep-plum">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-light-outline-variant font-body text-body-sm">
            {ads.map((ad) => (
              <tr key={ad.id} className="hover:bg-light-surface-container-low">
                <td className="px-4 py-3">
                  <SafeImage
                    src={ad.desktopPoster}
                    alt={ad.name}
                    className="h-10 w-16 object-cover rounded-sm border border-light-outline-variant"
                  />
                </td>
                <td className="px-4 py-3 font-medium text-deep-plum">{ad.name}</td>
                <td className="px-4 py-3">{ad.type}</td>
                <td className="px-4 py-3">{ad.placement}</td>
                <td className="px-4 py-3 tabular-nums whitespace-nowrap">{ad.schedule}</td>
                <td className="px-4 py-3">
                  <span
                    className={`rounded-full px-2 py-0.5 font-label text-label-sm ${
                      ad.status === 'Active'
                        ? 'bg-success-container text-on-success-container'
                        : ad.status === 'Scheduled'
                          ? 'bg-warning-container text-on-warning-container'
                          : 'bg-light-surface-dim text-light-outline'
                    }`}
                  >
                    {ad.status}
                  </span>
                </td>
                <td className="px-4 py-3 tabular-nums whitespace-nowrap">
                  {ad.impressions.toLocaleString('en-IN')} / {ad.clicks.toLocaleString('en-IN')}
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => openEdit(ad)}
                      className="text-royal-magenta underline font-label text-label-md cursor-pointer"
                    >
                      Edit / Preview
                    </button>
                    {confirmDeleteAdId === ad.id ? (
                      <button
                        type="button"
                        onClick={() => {
                          void deleteAd(ad.id);
                          setConfirmDeleteAdId(null);
                        }}
                        className="text-light-error font-label text-label-sm font-semibold underline cursor-pointer"
                      >
                        Confirm?
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteAdId(ad.id)}
                        className="text-light-error/80 hover:text-light-error underline font-label text-label-sm cursor-pointer"
                      >
                        Delete
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      {/* Create / Edit Advertisement Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div className="fixed inset-0 bg-light-scrim/50" onClick={() => setDrawerOpen(false)} />
          <div className="relative z-10 h-full max-h-screen w-full max-w-lg bg-light-surface-container-lowest shadow-2xl flex flex-col">
            <header className="flex items-center justify-between border-b border-light-outline-variant px-gutter-lg py-gutter-md bg-light-surface-container-low">
              <h2 className="font-headline text-title-lg text-deep-plum">
                Create / Edit Advertisement
              </h2>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="h-9 w-9 inline-flex items-center justify-center rounded-full text-deep-plum hover:bg-soft-blush-pink cursor-pointer"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </header>

            <div className="flex-1 overflow-y-auto p-gutter-lg space-y-gutter-md">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm">
                <div>
                  <label className="block font-label text-label-sm text-deep-plum mb-1">
                    Advertisement Name
                  </label>
                  <input
                    type="text"
                    value={editingAd.name}
                    onChange={(e) => setEditingAd({ ...editingAd, name: e.target.value })}
                    className="w-full rounded-md border border-light-outline-variant px-3 py-2 font-body text-body-sm"
                  />
                </div>
                <div>
                  <label className="block font-label text-label-sm text-deep-plum mb-1">
                    Festival Campaign
                  </label>
                  <select
                    value={editingAd.campaign}
                    onChange={(e) => setEditingAd({ ...editingAd, campaign: e.target.value })}
                    className="w-full rounded-md border border-light-outline-variant px-3 py-2 font-body text-body-sm"
                  >
                    {CAMPAIGNS.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-label text-label-sm text-deep-plum mb-1">
                    Format
                  </label>
                  <select
                    value={editingAd.format}
                    onChange={(e) => setEditingAd({ ...editingAd, format: e.target.value })}
                    className="w-full rounded-md border border-light-outline-variant px-3 py-2 font-body text-body-sm"
                  >
                    {FORMATS.map((f) => (
                      <option key={f} value={f}>
                        {f}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-label text-label-sm text-deep-plum mb-1">
                    CTA Option
                  </label>
                  <select
                    value={editingAd.ctaText}
                    onChange={(e) => {
                      const opt = CTA_OPTIONS.find((o) => o.label === e.target.value);
                      setEditingAd({
                        ...editingAd,
                        ctaText: e.target.value,
                        ctaRoute: opt?.route || '/offers',
                      });
                    }}
                    className="w-full rounded-md border border-light-outline-variant px-3 py-2 font-body text-body-sm"
                  >
                    {CTA_OPTIONS.map((o) => (
                      <option key={o.label} value={o.label}>
                        {o.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <label className="block font-label text-label-sm text-deep-plum mb-1">
                    Campaign Headline
                  </label>
                  <input
                    type="text"
                    value={editingAd.headline}
                    onChange={(e) => setEditingAd({ ...editingAd, headline: e.target.value })}
                    className="w-full rounded-md border border-light-outline-variant px-3 py-2 font-body text-body-sm"
                  />
                </div>
              </div>

              {/* Poster Upload Dropzones */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm">
                <label className="flex flex-col items-center justify-center rounded-md border-2 border-dashed border-metallic-gold/70 bg-light-surface-container-low p-gutter-md text-center cursor-pointer hover:bg-soft-blush-pink/60 transition-colors duration-state-change">
                  <span
                    className="material-symbols-outlined text-royal-magenta text-headline-md mb-1"
                    aria-hidden="true"
                  >
                    cloud_upload
                  </span>
                  <span className="font-title text-title-sm text-deep-plum">Desktop Poster</span>
                  <span className="font-body text-body-sm text-light-on-surface-variant">
                    1920 × 800 px · JPG/PNG
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => handlePosterUpload(e, 'desktopPoster')}
                    className="sr-only"
                  />
                </label>
                <label className="flex flex-col items-center justify-center rounded-md border-2 border-dashed border-metallic-gold/70 bg-light-surface-container-low p-gutter-md text-center cursor-pointer hover:bg-soft-blush-pink/60 transition-colors duration-state-change">
                  <span
                    className="material-symbols-outlined text-royal-magenta text-headline-md mb-1"
                    aria-hidden="true"
                  >
                    smartphone
                  </span>
                  <span className="font-title text-title-sm text-deep-plum">Mobile Poster</span>
                  <span className="font-body text-body-sm text-light-on-surface-variant">
                    1080 × 1350 px · JPG/PNG
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => handlePosterUpload(e, 'mobilePoster')}
                    className="sr-only"
                  />
                </label>
              </div>

              {/* Responsive Desktop & Mobile Preview */}
              <div className="rounded-md border border-light-outline-variant bg-light-surface-container-low p-gutter-md space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-label text-label-sm text-deep-plum">
                    Responsive Creative Preview
                  </span>
                  <div className="flex gap-1">
                    <button
                      type="button"
                      onClick={() => setPreviewMode('desktop')}
                      className={`rounded-full px-2.5 py-0.5 font-label text-label-sm cursor-pointer ${
                        previewMode === 'desktop'
                          ? 'bg-deep-plum text-light-on-primary'
                          : 'border border-deep-plum text-deep-plum'
                      }`}
                    >
                      Desktop 1920×800
                    </button>
                    <button
                      type="button"
                      onClick={() => setPreviewMode('mobile')}
                      className={`rounded-full px-2.5 py-0.5 font-label text-label-sm cursor-pointer ${
                        previewMode === 'mobile'
                          ? 'bg-deep-plum text-light-on-primary'
                          : 'border border-deep-plum text-deep-plum'
                      }`}
                    >
                      Mobile 1080×1350
                    </button>
                  </div>
                </div>
                <div
                  className={`${
                    previewMode === 'mobile' ? 'mx-auto w-48' : 'w-full'
                  } rounded-md overflow-hidden border border-metallic-gold bg-deep-plum text-light-on-primary p-4 text-center transition-all`}
                >
                  <SafeImage
                    src={
                      previewMode === 'mobile' ? editingAd.mobilePoster : editingAd.desktopPoster
                    }
                    alt="Poster Preview"
                    className="mx-auto max-h-36 rounded-sm object-contain mb-2"
                  />
                  <p className="font-headline text-title-md">{editingAd.headline}</p>
                  <p className="font-body text-body-sm text-soft-blush-pink">{editingAd.subcopy}</p>
                </div>
              </div>

              <div className="flex gap-gutter-sm pt-2">
                <button
                  type="button"
                  onClick={() => saveAdWithStatus('Active')}
                  className="flex-1 rounded-full bg-royal-magenta py-2.5 text-light-on-secondary font-label text-label-md hover:bg-deep-plum cursor-pointer"
                >
                  Publish Now
                </button>
                <button
                  type="button"
                  onClick={() => saveAdWithStatus('Scheduled')}
                  className="rounded-full border border-deep-plum px-4 py-2.5 text-deep-plum font-label text-label-md hover:bg-soft-blush-pink cursor-pointer"
                >
                  Schedule
                </button>
                {ads.some((a) => a.id === editingAd.id) && (
                  <button
                    type="button"
                    onClick={() => {
                      void deleteAd(editingAd.id);
                      setDrawerOpen(false);
                    }}
                    className="rounded-full border border-light-error/60 px-4 py-2.5 text-light-error font-label text-label-md hover:bg-light-error-container cursor-pointer"
                  >
                    Delete
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
