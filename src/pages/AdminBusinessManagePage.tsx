import React, { useEffect, useState } from 'react';
import { AdminLayout, AdminManageSection } from '../components/AdminLayout';
import { SafeImage } from '../components/SafeImage';
import { sanitizeBookingPrefix, useSalon } from '../context/SalonContext';
import { SERVICE_CATEGORIES, STITCH_IMAGES } from '../data/initialSalonData';
import { BeautyPackage, BeautyService, PackageState } from '../types/salon';
import { readSafeCompressedImage } from '../utils/imageUpload';

export function AdminBusinessManagePage() {
  const {
    services,
    upsertService,
    deleteService,
    toggleServiceEnabled,
    monthlyOffer,
    updateMonthlyOffer,
    packages,
    upsertPackage,
    deletePackage,
    customers,
    updateCustomerNotes,
    deleteCustomer,
    gallery,
    addGalleryItem,
    removeGalleryItem,
    content,
    updateContent,
    settings,
    updateSettings,
    clearPortalData,
    restoreStarterCatalog,
    adminManageTab: tab,
    setAdminManageTab: setTab,
    showToast,
  } = useSalon();

  const [customerSearch, setCustomerSearch] = useState('');
  const [confirmResetScope, setConfirmResetScope] = useState<'bookings' | 'customers' | 'all' | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  // Service / Package / Offer Drawer State
  const [drawerMode, setDrawerMode] = useState<'service' | 'package' | 'offer' | null>(null);
  const [editService, setEditService] = useState<BeautyService>({
    id: '',
    name: '',
    cat: 'Luxury Mummy Facials',
    desc: '',
    dur: 60,
    priceNumeric: null,
    consult: false,
    img: STITCH_IMAGES.mummyFacial,
    enabled: true,
  });
  const [editPkg, setEditPkg] = useState<BeautyPackage | null>(null);
  const [offerForm, setOfferForm] = useState(monthlyOffer);

  // Content & Settings local forms
  const [contentForm, setContentForm] = useState(content);
  const [settingsForm, setSettingsForm] = useState(settings);

  useEffect(() => {
    setOfferForm(monthlyOffer);
  }, [monthlyOffer]);

  useEffect(() => {
    setContentForm(content);
  }, [content]);

  useEffect(() => {
    setSettingsForm(settings);
  }, [settings]);

  const openNewService = () => {
    setEditService({
      id: `srv-${Date.now()}`,
      name: '',
      cat: 'Luxury Mummy Facials',
      desc: 'Personalized luxury salon care.',
      dur: 60,
      priceNumeric: null,
      consult: false,
      img: STITCH_IMAGES.mummyFacial,
      enabled: true,
    });
    setDrawerMode('service');
  };

  const openNewPackage = () => {
    setEditPkg({
      id: `pkg-${Date.now()}`,
      price: 999,
      title: '',
      duration: 90,
      validity: 'Confirmable Festival Dates',
      status: 'Active',
      img: STITCH_IMAGES.christmasPoster,
      items: ['Luxury Facial', 'Hair Spa'],
    });
    setDrawerMode('package');
  };

  const handlePrimaryAction = () => {
    if (tab === 'packages') {
      openNewPackage();
    } else if (tab === 'offers') {
      setOfferForm(monthlyOffer);
      setDrawerMode('offer');
    } else {
      openNewService();
    }
  };

  const handleGalleryUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await readSafeCompressedImage(file);
      await addGalleryItem({
        id: `gal-${Date.now()}`,
        img: compressed,
        title: file.name.replace(/\.[^/.]+$/, '').slice(0, 120) || 'Parlour Showcase',
        category: 'Parlour Showcase',
        publicVisible: true,
      });
    } catch {
      // handled cleanly by user re-selecting valid image
    }
  };

  const filteredCustomers = customers.filter((c) => {
    const q = customerSearch.trim().toLowerCase();
    return !q || c.name.toLowerCase().includes(q) || c.mobile.includes(q);
  });

  return (
    <AdminLayout
      title="Business Management Workspace"
      subtitle="Manage services, offers, Christmas packages, customers, content & settings"
      activeNavKey={tab}
      onSelectManageTab={setTab}
      primaryActionLabel={
        tab === 'packages'
          ? '+ Add Package'
          : tab === 'offers'
            ? 'Edit Offer Rules'
            : '+ Add Service'
      }
      onPrimaryAction={handlePrimaryAction}
    >
      {/* 6 Tabs */}
      <div
        className="flex flex-wrap gap-gutter-xs border-b border-light-outline-variant pb-gutter-sm"
        role="tablist"
      >
        {(
          [
            ['services', 'Services'],
            ['offers', 'Offers'],
            ['packages', 'Beauty Packages'],
            ['customers', 'Customers'],
            ['content', 'Gallery & Website Content'],
            ['settings', 'Business Settings'],
          ] as const
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            role="tab"
            aria-selected={tab === key}
            onClick={() => setTab(key)}
            className={`rounded-full px-gutter-md py-2 font-label text-label-md whitespace-nowrap cursor-pointer ${
              tab === key
                ? 'bg-deep-plum text-light-on-primary'
                : 'bg-light-surface-container-lowest border border-light-outline-variant text-deep-plum hover:bg-soft-blush-pink'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Tab 1: Services */}
      {tab === 'services' && (
        <section className="space-y-gutter-md">
          <div className="overflow-x-auto rounded-md border border-light-outline-variant bg-light-surface-container-lowest shadow-sm">
            <table className="w-full text-left border-collapse">
              <thead className="bg-light-surface-container-low border-b border-light-outline-variant">
                <tr>
                  <th className="px-4 py-3 font-label text-label-md text-deep-plum">Service</th>
                  <th className="px-4 py-3 font-label text-label-md text-deep-plum">Category</th>
                  <th className="px-4 py-3 font-label text-label-md text-deep-plum">Duration</th>
                  <th className="px-4 py-3 font-label text-label-md text-deep-plum">Price</th>
                  <th className="px-4 py-3 font-label text-label-md text-deep-plum">Status</th>
                  <th className="px-4 py-3 font-label text-label-md text-deep-plum">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant font-body text-body-sm">
                {services.length === 0 ? (
                  <tr>
                    <td
                      colSpan={6}
                      className="px-4 py-8 text-center text-light-on-surface-variant space-y-3"
                    >
                      <p>No services added yet.</p>
                      <div className="flex flex-wrap justify-center gap-2">
                        <button
                          type="button"
                          onClick={openNewService}
                          className="rounded-full bg-royal-magenta px-4 py-2 text-light-on-secondary font-label text-label-sm cursor-pointer"
                        >
                          + Add First Service
                        </button>
                        <button
                          type="button"
                          onClick={() => void restoreStarterCatalog()}
                          className="rounded-full border border-deep-plum px-4 py-2 text-deep-plum font-label text-label-sm hover:bg-soft-blush-pink cursor-pointer"
                        >
                          Load Starter Catalog
                        </button>
                      </div>
                    </td>
                  </tr>
                ) : (
                  services.map((s) => (
                    <tr key={s.id} className="hover:bg-light-surface-container-low">
                      <td className="px-4 py-3 font-medium text-deep-plum">{s.name}</td>
                      <td className="px-4 py-3">{s.cat}</td>
                      <td className="px-4 py-3 tabular-nums">{s.dur} mins</td>
                      <td className="px-4 py-3 tabular-nums">
                        {s.priceNumeric !== null
                          ? `₹${s.priceNumeric.toLocaleString('en-IN')}`
                          : 'Price on Enquiry'}
                      </td>
                      <td className="px-4 py-3">
                        <button
                          type="button"
                          onClick={() => toggleServiceEnabled(s.id)}
                          className={`rounded-full px-2.5 py-0.5 font-label text-label-sm cursor-pointer ${
                            s.enabled
                              ? 'bg-success-container text-on-success-container'
                              : 'bg-light-surface-dim text-light-outline'
                          }`}
                        >
                          {s.enabled ? 'Enabled' : 'Disabled'}
                        </button>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <button
                            type="button"
                            onClick={() => {
                              setEditService(s);
                              setDrawerMode('service');
                            }}
                            className="text-royal-magenta underline font-label text-label-md cursor-pointer"
                          >
                            Edit
                          </button>
                          {confirmDeleteId === s.id ? (
                            <button
                              type="button"
                              onClick={() => {
                                void deleteService(s.id);
                                setConfirmDeleteId(null);
                              }}
                              className="text-light-error font-label text-label-sm font-semibold underline cursor-pointer"
                            >
                              Confirm?
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(s.id)}
                              className="text-light-error/80 hover:text-light-error underline font-label text-label-sm cursor-pointer"
                            >
                              Delete
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Tab 2: Offers */}
      {tab === 'offers' && (
        <section className="space-y-gutter-md">
          <div className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-gutter-lg flex flex-wrap items-center justify-between gap-gutter-md">
            <div>
              <span
                className={`rounded-full px-2.5 py-0.5 font-label text-label-sm ${
                  monthlyOffer.active
                    ? 'bg-success-container text-on-success-container'
                    : 'bg-warning-container text-on-warning-container'
                }`}
              >
                {monthlyOffer.active ? 'Recurring Active' : 'Paused'}
              </span>
              <h2 className="font-title text-title-lg text-deep-plum mt-1">
                {monthlyOffer.title} (₹{monthlyOffer.regularPrice.toLocaleString('en-IN')} → ₹
                {monthlyOffer.specialPrice.toLocaleString('en-IN')})
              </h2>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                Every 1st Date · Max {monthlyOffer.maxSlots} Bookings ·{' '}
                {monthlyOffer.usedSlots} Used
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setOfferForm(monthlyOffer);
                setDrawerMode('offer');
              }}
              className="rounded-full bg-deep-plum px-gutter-lg py-2 text-light-on-primary font-label text-label-md hover:bg-royal-magenta cursor-pointer"
            >
              Edit Offer Rules
            </button>
          </div>
        </section>
      )}

      {/* Tab 3: Beauty Packages */}
      {tab === 'packages' && (
        <section className="space-y-gutter-md">
          {packages.length === 0 ? (
            <div className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-gutter-xl text-center space-y-3">
              <p className="font-body text-body-md text-light-on-surface-variant">
                No beauty packages added yet.
              </p>
              <div className="flex flex-wrap justify-center gap-2">
                <button
                  type="button"
                  onClick={openNewPackage}
                  className="rounded-full bg-royal-magenta px-5 py-2 text-light-on-secondary font-label text-label-md cursor-pointer"
                >
                  + Add First Package
                </button>
                <button
                  type="button"
                  onClick={() => void restoreStarterCatalog()}
                  className="rounded-full border border-deep-plum px-5 py-2 text-deep-plum font-label text-label-md hover:bg-soft-blush-pink cursor-pointer"
                >
                  Load Starter Catalog
                </button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter-md">
              {packages.map((p) => (
                <div
                  key={p.id}
                  className="rounded-md border border-metallic-gold bg-light-surface-container-lowest p-gutter-md flex flex-col justify-between gap-3"
                >
                <div>
                  <div className="flex justify-between font-title text-title-md text-deep-plum">
                    <span>{p.title}</span>
                    <span className="text-festive-crimson tabular-nums">
                      ₹{p.price.toLocaleString('en-IN')}
                    </span>
                  </div>
                  <p className="font-body text-body-sm text-light-on-surface-variant mt-1">
                    {p.items.join(', ')}
                  </p>
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-light-outline-variant">
                  <span className="font-label text-label-sm text-success">
                    {p.status} · {p.duration} mins
                  </span>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        setEditPkg(p);
                        setDrawerMode('package');
                      }}
                      className="text-royal-magenta underline font-label text-label-sm cursor-pointer"
                    >
                      Edit Package
                    </button>
                    {confirmDeleteId === p.id ? (
                      <button
                        type="button"
                        onClick={() => {
                          void deletePackage(p.id);
                          setConfirmDeleteId(null);
                        }}
                        className="text-light-error underline font-label text-label-sm font-semibold cursor-pointer"
                      >
                        Confirm?
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(p.id)}
                        className="text-light-error/80 hover:text-light-error underline font-label text-label-sm cursor-pointer"
                      >
                        Delete
                      </button>
                    )}
                  </div>
                </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Tab 4: Customers */}
      {tab === 'customers' && (
        <section className="space-y-gutter-md">
          <div className="flex flex-wrap items-center justify-between gap-gutter-md">
            <div>
              <h2 className="font-headline text-headline-md text-deep-plum">
                Customer Directory (Protected Access)
              </h2>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                Search customer visit history, recorded spending, and private salon notes.
              </p>
            </div>
            <input
              type="search"
              value={customerSearch}
              onChange={(e) => setCustomerSearch(e.target.value)}
              placeholder="Search by name or mobile..."
              className="w-full sm:w-64 rounded-full border border-light-outline-variant bg-light-surface-container-lowest px-4 py-2 font-body text-body-sm"
            />
          </div>
          <div className="overflow-x-auto rounded-md border border-light-outline-variant bg-light-surface-container-lowest shadow-sm">
            <table className="w-full text-left border-collapse">
              <thead className="bg-light-surface-container-low border-b border-light-outline-variant">
                <tr>
                  <th className="px-4 py-3 font-label text-label-md text-deep-plum">Customer</th>
                  <th className="px-4 py-3 font-label text-label-md text-deep-plum">Mobile</th>
                  <th className="px-4 py-3 font-label text-label-md text-deep-plum">Last Visit</th>
                  <th className="px-4 py-3 font-label text-label-md text-deep-plum">Visits</th>
                  <th className="px-4 py-3 font-label text-label-md text-deep-plum">
                    Recorded Spend
                  </th>
                  <th className="px-4 py-3 font-label text-label-md text-deep-plum">
                    Internal Notes
                  </th>
                  <th className="px-4 py-3 font-label text-label-md text-deep-plum">Contact</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant font-body text-body-sm">
                {filteredCustomers.map((c) => (
                  <tr key={c.id}>
                    <td className="px-4 py-3 font-medium text-deep-plum">{c.name}</td>
                    <td className="px-4 py-3 tabular-nums">{c.mobile}</td>
                    <td className="px-4 py-3 tabular-nums">{c.lastVisit}</td>
                    <td className="px-4 py-3 tabular-nums">{c.visits}</td>
                    <td className="px-4 py-3 tabular-nums font-medium">
                      ₹{c.recordedSpend.toLocaleString('en-IN')}
                    </td>
                    <td className="px-4 py-3">
                      <input
                        type="text"
                        defaultValue={c.internalNotes}
                        onBlur={(e) => {
                          if (e.target.value !== c.internalNotes) {
                            updateCustomerNotes(c.id, e.target.value);
                          }
                        }}
                        aria-label={`Internal notes for ${c.name}`}
                        className="w-full rounded border border-transparent hover:border-light-outline-variant focus:border-royal-magenta px-2 py-1 text-light-on-surface-variant"
                      />
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <a
                          href={`https://wa.me/91${c.mobile}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-success font-label text-label-md underline"
                        >
                          WhatsApp
                        </a>
                        {confirmDeleteId === c.id ? (
                          <button
                            type="button"
                            onClick={() => {
                              void deleteCustomer(c.id);
                              setConfirmDeleteId(null);
                            }}
                            className="text-light-error font-label text-label-sm font-semibold underline cursor-pointer"
                          >
                            Confirm?
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(c.id)}
                            className="text-light-error/80 hover:text-light-error font-label text-label-sm underline cursor-pointer"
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
          </div>
        </section>
      )}

      {/* Tab 5: Gallery & Website Content */}
      {tab === 'content' && (
        <section className="space-y-gutter-lg">
          <div className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-gutter-lg space-y-gutter-md">
            <div className="flex flex-wrap items-center justify-between gap-gutter-md">
              <div>
                <h2 className="font-headline text-headline-md text-deep-plum">
                  Gallery Media Manager
                </h2>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  Upload parlour photos &amp; videos directly to the website gallery.
                </p>
              </div>
              <label className="inline-flex items-center gap-1.5 rounded-full bg-royal-magenta px-gutter-lg py-2 text-light-on-secondary font-label text-label-md cursor-pointer hover:bg-deep-plum">
                <span className="material-symbols-outlined text-title-sm" aria-hidden="true">
                  cloud_upload
                </span>
                Upload Photo / Video
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleGalleryUpload}
                  className="sr-only"
                />
              </label>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-gutter-md">
              {gallery.map((g) => (
                <div key={g.id} className="relative group">
                  <SafeImage
                    src={g.img}
                    alt={g.title}
                    className="w-full h-32 object-cover rounded-md border border-light-outline-variant"
                  />
                  <button
                    type="button"
                    onClick={() => removeGalleryItem(g.id)}
                    aria-label={`Remove ${g.title}`}
                    className="absolute top-1.5 right-1.5 h-6 w-6 rounded-full bg-deep-plum/80 text-light-on-primary text-xs opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-gutter-lg space-y-gutter-md">
            <h3 className="font-title text-title-lg text-deep-plum">
              Homepage Copy &amp; Policies
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
              <div>
                <label className="block font-label text-label-sm text-deep-plum mb-1">
                  Welcome Headline
                </label>
                <input
                  type="text"
                  value={contentForm.welcomeHeadline}
                  onChange={(e) =>
                    setContentForm({ ...contentForm, welcomeHeadline: e.target.value })
                  }
                  className="w-full rounded-md border border-light-outline-variant px-3 py-2 font-body text-body-md"
                />
              </div>
              <div>
                <label className="block font-label text-label-sm text-deep-plum mb-1">
                  Primary Tagline
                </label>
                <input
                  type="text"
                  value={contentForm.primaryTagline}
                  onChange={(e) =>
                    setContentForm({ ...contentForm, primaryTagline: e.target.value })
                  }
                  className="w-full rounded-md border border-light-outline-variant px-3 py-2 font-body text-body-md"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block font-label text-label-sm text-deep-plum mb-1">
                  Hero Description
                </label>
                <input
                  type="text"
                  value={contentForm.heroDescription}
                  onChange={(e) =>
                    setContentForm({ ...contentForm, heroDescription: e.target.value })
                  }
                  className="w-full rounded-md border border-light-outline-variant px-3 py-2 font-body text-body-md"
                />
              </div>
            </div>
            <button
              type="button"
              onClick={() => updateContent(contentForm)}
              className="rounded-full bg-deep-plum px-gutter-lg py-2 text-light-on-primary font-label text-label-md hover:bg-royal-magenta cursor-pointer"
            >
              Publish Content Updates
            </button>
          </div>
        </section>
      )}

      {/* Tab 6: Business Settings */}
      {tab === 'settings' && (
        <section className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-gutter-lg space-y-gutter-md">
          <h2 className="font-headline text-headline-md text-deep-plum">Business Settings</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
            <div>
              <label className="block font-label text-label-sm text-deep-plum mb-1">
                Business Name
              </label>
              <input
                type="text"
                value={settingsForm.businessName}
                onChange={(e) =>
                  setSettingsForm({ ...settingsForm, businessName: e.target.value })
                }
                className="w-full rounded-md border border-light-outline-variant px-3 py-2 font-body text-body-md"
              />
            </div>
            <div>
              <label className="block font-label text-label-sm text-deep-plum mb-1">
                Owner Name
              </label>
              <input
                type="text"
                value={settingsForm.ownerName}
                onChange={(e) => setSettingsForm({ ...settingsForm, ownerName: e.target.value })}
                className="w-full rounded-md border border-light-outline-variant px-3 py-2 font-body text-body-md"
              />
            </div>
            <div>
              <label className="block font-label text-label-sm text-deep-plum mb-1">
                Contact &amp; WhatsApp
              </label>
              <input
                type="text"
                value={settingsForm.phone}
                onChange={(e) =>
                  setSettingsForm({
                    ...settingsForm,
                    phone: e.target.value,
                    whatsappNumber: `91${e.target.value.replace(/\D/g, '').slice(-10)}`,
                  })
                }
                className="w-full rounded-md border border-light-outline-variant px-3 py-2 font-body text-body-md tabular-nums"
              />
            </div>
            <div>
              <label className="block font-label text-label-sm text-deep-plum mb-1">
                Currency &amp; Time Zone
              </label>
              <input
                type="text"
                value={settingsForm.currencyTimezone}
                onChange={(e) =>
                  setSettingsForm({ ...settingsForm, currencyTimezone: e.target.value })
                }
                className="w-full rounded-md border border-light-outline-variant px-3 py-2 font-body text-body-md"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block font-label text-label-sm text-deep-plum mb-1">
                Salon Address
              </label>
              <input
                type="text"
                value={settingsForm.address}
                onChange={(e) => setSettingsForm({ ...settingsForm, address: e.target.value })}
                className="w-full rounded-md border border-light-outline-variant px-3 py-2 font-body text-body-md"
              />
            </div>
            <div>
              <label className="block font-label text-label-sm text-deep-plum mb-1">
                Booking ID Prefix (Uppercase Letters, Numbers &amp; Hyphens)
              </label>
              <input
                type="text"
                value={settingsForm.bookingIdPrefix ?? 'SB-2026-'}
                onChange={(e) =>
                  setSettingsForm({
                    ...settingsForm,
                    bookingIdPrefix: e.target.value.toUpperCase().replace(/[^A-Z0-9-]/g, ''),
                  })
                }
                placeholder="SB-2026-"
                className="w-full rounded-md border border-light-outline-variant px-3 py-2 font-body text-body-md uppercase"
              />
              <p className="font-body text-body-sm text-light-on-surface-variant mt-1">
                Preview Next Manual ID:{' '}
                <strong className="text-deep-plum">
                  {sanitizeBookingPrefix(settingsForm.bookingIdPrefix)}
                  {settingsForm.bookingIdStartNumber ?? 105}
                </strong>
              </p>
            </div>
            <div>
              <label className="block font-label text-label-sm text-deep-plum mb-1">
                Starting Sequence Number (Manual Bookings)
              </label>
              <input
                type="number"
                min={1}
                value={settingsForm.bookingIdStartNumber ?? 105}
                onChange={(e) =>
                  setSettingsForm({
                    ...settingsForm,
                    bookingIdStartNumber: Math.max(1, Number(e.target.value) || 1),
                  })
                }
                className="w-full rounded-md border border-light-outline-variant px-3 py-2 font-body text-body-md tabular-nums"
              />
            </div>
          </div>
          <button
            type="button"
            onClick={() => updateSettings(settingsForm)}
            className="rounded-full bg-royal-magenta px-gutter-lg py-2.5 text-light-on-secondary font-label text-label-md hover:bg-deep-plum cursor-pointer"
          >
            Save &amp; Publish Settings
          </button>

          {/* Portal Data Cleanup / Remove Info Controls */}
          <div className="pt-gutter-lg mt-gutter-lg border-t border-light-outline-variant space-y-gutter-sm">
            <h3 className="font-title text-title-md text-light-error">
              Remove Demo / Portal Information
            </h3>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              Permanently delete sample or existing records from Firebase Firestore. Deleted data
              cannot be recovered, and demo data will not re-appear once cleared.
            </p>
            <div className="flex flex-wrap gap-gutter-sm pt-1">
              {confirmResetScope ? (
                <div className="flex flex-wrap items-center gap-2 rounded-md border border-light-error bg-light-error-container px-4 py-3 w-full">
                  <span className="font-body text-body-sm text-light-on-error-container flex-1">
                    {confirmResetScope === 'all'
                      ? 'Confirm deleting ALL appointments, customers, services, packages, gallery photos, and ads?'
                      : confirmResetScope === 'bookings'
                        ? 'Confirm deleting ALL appointments, booked slots, and customer receipts?'
                        : 'Confirm deleting ALL customer records from the directory?'}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      void clearPortalData(confirmResetScope);
                      setConfirmResetScope(null);
                    }}
                    className="rounded-full bg-light-error px-4 py-2 text-light-on-error font-label text-label-sm cursor-pointer"
                  >
                    Yes, Remove Permanently
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmResetScope(null)}
                    className="rounded-full border border-light-outline-variant bg-light-surface-container-lowest px-4 py-2 text-deep-plum font-label text-label-sm cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => setConfirmResetScope('bookings')}
                    className="rounded-full border border-light-error/60 px-4 py-2 text-light-error font-label text-label-sm hover:bg-light-error-container cursor-pointer"
                  >
                    Remove All Appointments
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmResetScope('customers')}
                    className="rounded-full border border-light-error/60 px-4 py-2 text-light-error font-label text-label-sm hover:bg-light-error-container cursor-pointer"
                  >
                    Remove All Customers
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmResetScope('all')}
                    className="rounded-full bg-light-error px-4 py-2 text-light-on-error font-label text-label-sm hover:opacity-90 cursor-pointer"
                  >
                    Remove Everything (Start Fresh)
                  </button>
                </>
              )}
            </div>
          </div>
        </section>
      )}

      {/* Create / Edit Drawer */}
      {drawerMode && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div className="fixed inset-0 bg-light-scrim/50" onClick={() => setDrawerMode(null)} />
          <div className="relative z-10 h-full max-h-screen w-full max-w-md bg-light-surface-container-lowest shadow-2xl flex flex-col">
            <header className="flex items-center justify-between border-b border-light-outline-variant px-gutter-lg py-gutter-md bg-light-surface-container-low">
              <h2 className="font-headline text-title-lg text-deep-plum">
                {drawerMode === 'service'
                  ? 'Create / Edit Service'
                  : drawerMode === 'package'
                    ? 'Edit Christmas Package'
                    : 'Edit Monthly Offer Rules'}
              </h2>
              <button
                type="button"
                onClick={() => setDrawerMode(null)}
                className="h-9 w-9 inline-flex items-center justify-center rounded-full text-deep-plum hover:bg-soft-blush-pink cursor-pointer"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </header>

            <div className="flex-1 overflow-y-auto p-gutter-lg space-y-gutter-md">
              {drawerMode === 'service' && (
                <>
                  <div>
                    <label className="block font-label text-label-md text-deep-plum mb-1">
                      Title
                    </label>
                    <input
                      type="text"
                      value={editService.name}
                      onChange={(e) => setEditService({ ...editService, name: e.target.value })}
                      placeholder="Enter service name"
                      className="w-full rounded-md border border-light-outline-variant px-3 py-2 font-body text-body-md"
                    />
                  </div>
                  <div>
                    <label className="block font-label text-label-md text-deep-plum mb-1">
                      Category
                    </label>
                    <select
                      value={editService.cat}
                      onChange={(e) => setEditService({ ...editService, cat: e.target.value })}
                      className="w-full rounded-md border border-light-outline-variant px-3 py-2 font-body text-body-md"
                    >
                      {SERVICE_CATEGORIES.filter((c) => c !== 'All').map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block font-label text-label-md text-deep-plum mb-1">
                      Price (INR ₹)
                    </label>
                    <input
                      type="number"
                      value={editService.priceNumeric ?? ''}
                      onChange={(e) =>
                        setEditService({
                          ...editService,
                          priceNumeric: e.target.value === '' ? null : Number(e.target.value),
                        })
                      }
                      placeholder="Leave blank for Price on Enquiry"
                      className="w-full rounded-md border border-light-outline-variant px-3 py-2 font-body text-body-md"
                    />
                  </div>
                  <div>
                    <label className="block font-label text-label-md text-deep-plum mb-1">
                      Duration (mins)
                    </label>
                    <input
                      type="number"
                      value={editService.dur}
                      onChange={(e) =>
                        setEditService({ ...editService, dur: Number(e.target.value) || 30 })
                      }
                      className="w-full rounded-md border border-light-outline-variant px-3 py-2 font-body text-body-md tabular-nums"
                    />
                  </div>
                  <div>
                    <label className="block font-label text-label-md text-deep-plum mb-1">
                      Description
                    </label>
                    <textarea
                      rows={3}
                      value={editService.desc}
                      onChange={(e) => setEditService({ ...editService, desc: e.target.value })}
                      className="w-full rounded-md border border-light-outline-variant px-3 py-2 font-body text-body-md"
                    />
                  </div>
                  <div className="flex gap-gutter-sm pt-2">
                    <button
                      type="button"
                      onClick={() => {
                        if (!editService.name.trim()) return;
                        void upsertService(editService);
                        setDrawerMode(null);
                      }}
                      className="flex-1 rounded-full bg-royal-magenta py-2.5 text-light-on-secondary font-label text-label-md cursor-pointer"
                    >
                      Save &amp; Publish
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        void upsertService({ ...editService, enabled: false });
                        setDrawerMode(null);
                      }}
                      className="rounded-full border border-light-outline-variant px-4 py-2.5 text-deep-plum font-label text-label-md cursor-pointer"
                    >
                      Disable
                    </button>
                    {services.some((s) => s.id === editService.id) && (
                      <button
                        type="button"
                        onClick={() => {
                          void deleteService(editService.id);
                          setDrawerMode(null);
                        }}
                        className="rounded-full border border-light-error/60 px-4 py-2.5 text-light-error font-label text-label-md hover:bg-light-error-container cursor-pointer"
                      >
                        Delete
                      </button>
                    )}
                  </div>
                </>
              )}

              {drawerMode === 'package' && editPkg && (
                <>
                  <div>
                    <label className="block font-label text-label-md text-deep-plum mb-1">
                      Package Title *
                    </label>
                    <input
                      type="text"
                      value={editPkg.title}
                      onChange={(e) => setEditPkg({ ...editPkg, title: e.target.value })}
                      placeholder="e.g., Festive Glow Package"
                      className="w-full rounded-md border border-light-outline-variant px-3 py-2 font-body text-body-md"
                    />
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    <div>
                      <label className="block font-label text-label-md text-deep-plum mb-1">
                        Price (₹)
                      </label>
                      <input
                        type="number"
                        value={editPkg.price}
                        onChange={(e) => setEditPkg({ ...editPkg, price: Number(e.target.value) })}
                        className="w-full rounded-md border border-light-outline-variant px-3 py-2 font-body text-body-md tabular-nums"
                      />
                    </div>
                    <div>
                      <label className="block font-label text-label-md text-deep-plum mb-1">
                        Duration (m)
                      </label>
                      <input
                        type="number"
                        min={15}
                        value={editPkg.duration}
                        onChange={(e) =>
                          setEditPkg({ ...editPkg, duration: Math.max(15, Number(e.target.value) || 60) })
                        }
                        className="w-full rounded-md border border-light-outline-variant px-3 py-2 font-body text-body-md tabular-nums"
                      />
                    </div>
                    <div>
                      <label className="block font-label text-label-md text-deep-plum mb-1">
                        State
                      </label>
                      <select
                        value={editPkg.status}
                        onChange={(e) =>
                          setEditPkg({ ...editPkg, status: e.target.value as PackageState })
                        }
                        className="w-full rounded-md border border-light-outline-variant px-3 py-2 font-body text-body-md"
                      >
                        <option value="Active">Active</option>
                        <option value="Upcoming">Upcoming</option>
                        <option value="Sold Out">Sold Out</option>
                        <option value="Expired">Expired</option>
                      </select>
                    </div>
                  </div>
                  <div>
                    <label className="block font-label text-label-md text-deep-plum mb-1">
                      Included Treatments (comma separated)
                    </label>
                    <textarea
                      rows={3}
                      value={editPkg.items.join(', ')}
                      onChange={(e) =>
                        setEditPkg({
                          ...editPkg,
                          items: e.target.value
                            .split(',')
                            .map((x) => x.trim())
                            .filter(Boolean),
                        })
                      }
                      className="w-full rounded-md border border-light-outline-variant px-3 py-2 font-body text-body-md"
                    />
                  </div>
                  <div className="flex gap-gutter-sm">
                    <button
                      type="button"
                      onClick={() => {
                        if (!editPkg.title.trim()) {
                          showToast('Please enter a package title.');
                          return;
                        }
                        void upsertPackage(editPkg);
                        setDrawerMode(null);
                      }}
                      className="flex-1 rounded-full bg-royal-magenta py-2.5 text-light-on-secondary font-label text-label-md cursor-pointer"
                    >
                      Save &amp; Publish Package
                    </button>
                    {packages.some((p) => p.id === editPkg.id) && (
                      <button
                        type="button"
                        onClick={() => {
                          void deletePackage(editPkg.id);
                          setDrawerMode(null);
                        }}
                        className="rounded-full border border-light-error/60 px-4 py-2.5 text-light-error font-label text-label-md hover:bg-light-error-container cursor-pointer"
                      >
                        Delete
                      </button>
                    )}
                  </div>
                </>
              )}

              {drawerMode === 'offer' && (
                <>
                  <div>
                    <label className="block font-label text-label-md text-deep-plum mb-1">
                      Offer Title
                    </label>
                    <input
                      type="text"
                      value={offerForm.title}
                      onChange={(e) => setOfferForm({ ...offerForm, title: e.target.value })}
                      className="w-full rounded-md border border-light-outline-variant px-3 py-2 font-body text-body-md"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block font-label text-label-md text-deep-plum mb-1">
                        Regular Price (₹)
                      </label>
                      <input
                        type="number"
                        value={offerForm.regularPrice}
                        onChange={(e) =>
                          setOfferForm({ ...offerForm, regularPrice: Number(e.target.value) })
                        }
                        className="w-full rounded-md border border-light-outline-variant px-3 py-2 font-body text-body-md tabular-nums"
                      />
                    </div>
                    <div>
                      <label className="block font-label text-label-md text-deep-plum mb-1">
                        Special Price (₹)
                      </label>
                      <input
                        type="number"
                        value={offerForm.specialPrice}
                        onChange={(e) =>
                          setOfferForm({ ...offerForm, specialPrice: Number(e.target.value) })
                        }
                        className="w-full rounded-md border border-light-outline-variant px-3 py-2 font-body text-body-md tabular-nums"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block font-label text-label-md text-deep-plum mb-1">
                      Max Eligible Bookings
                    </label>
                    <input
                      type="number"
                      value={offerForm.maxSlots}
                      onChange={(e) =>
                        setOfferForm({ ...offerForm, maxSlots: Number(e.target.value) })
                      }
                      className="w-full rounded-md border border-light-outline-variant px-3 py-2 font-body text-body-md tabular-nums"
                    />
                  </div>
                  <label className="flex items-center gap-2 font-body text-body-sm text-deep-plum cursor-pointer">
                    <input
                      type="checkbox"
                      checked={offerForm.active}
                      onChange={(e) => setOfferForm({ ...offerForm, active: e.target.checked })}
                      className="rounded border-light-outline-variant text-royal-magenta"
                    />
                    Offer Active on Website
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      updateMonthlyOffer(offerForm);
                      setDrawerMode(null);
                    }}
                    className="w-full rounded-full bg-royal-magenta py-2.5 text-light-on-secondary font-label text-label-md cursor-pointer"
                  >
                    Save Offer Rules
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
