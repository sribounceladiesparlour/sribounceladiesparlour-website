import React, { useEffect, useMemo, useState } from 'react';
import { AdminDashboardSection, AdminLayout } from '../components/AdminLayout';
import { useSalon } from '../context/SalonContext';
import { AppointmentBooking } from '../types/salon';

export function AdminDashboardPage() {
  const {
    bookings,
    customers,
    ads,
    monthlyOffer,
    packages,
    services,
    slotRules,
    adminDashTab: activeTab,
    setAdminDashTab: setActiveTab,
    updateBookingStatus,
    updateBookingPayment,
    rescheduleBooking,
    deleteBooking,
    createAdminBooking,
    updateSlotRules,
    clearPortalData,
    showToast,
  } = useSalon();

  const todayIso = new Date().toISOString().slice(0, 10);
  const STANDARD_SLOTS = [
    '09:30 AM',
    '10:30 AM',
    '11:00 AM',
    '01:00 PM',
    '02:30 PM',
    '03:30 PM',
    '04:00 PM',
    '05:00 PM',
    '06:30 PM',
  ];

  const [confirmClearBookings, setConfirmClearBookings] = useState(false);
  const [confirmClearAllDash, setConfirmClearAllDash] = useState(false);
  const [confirmDeleteBookingId, setConfirmDeleteBookingId] = useState<string | null>(null);
  const [calendarMode, setCalendarMode] = useState<'Daily' | 'Weekly' | 'Monthly'>('Daily');
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [searchTerm, setSearchTerm] = useState('');

  const [managedBookingId, setManagedBookingId] = useState<string | null>(null);
  const [rescheduleDate, setRescheduleDate] = useState(todayIso);
  const [rescheduleSlot, setRescheduleSlot] = useState('01:00 PM');

  // Manual walk-in/phone booking modal
  const [manualModalOpen, setManualModalOpen] = useState(false);
  const [manualName, setManualName] = useState('');
  const [manualMobile, setManualMobile] = useState('');
  const [manualServiceId, setManualServiceId] = useState(services[0]?.id || 'custom');
  const [manualCustomName, setManualCustomName] = useState('Luxury Facial & Styling');
  const [manualCustomPrice, setManualCustomPrice] = useState(999);
  const [manualDate, setManualDate] = useState(todayIso);
  const [manualSlot, setManualSlot] = useState('04:00 PM');
  const [manualPaid, setManualPaid] = useState(false);
  const [manualError, setManualError] = useState<string | null>(null);
  const [manualSaving, setManualSaving] = useState(false);

  // Slot management local form state
  const [slotForm, setSlotForm] = useState(slotRules);
  const [dateToBlock, setDateToBlock] = useState('');

  useEffect(() => {
    setSlotForm(slotRules);
  }, [slotRules]);

  useEffect(() => {
    if (manualServiceId === 'custom' && services[0]?.id) {
      setManualServiceId(services[0].id);
    } else if (manualServiceId !== 'custom' && services.length === 0 && packages.length === 0) {
      setManualServiceId('custom');
    }
  }, [manualServiceId, services, packages]);

  const managedBooking: AppointmentBooking | null = useMemo(
    () => bookings.find((b) => b.id === managedBookingId) || null,
    [bookings, managedBookingId],
  );

  const filteredBookings = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return bookings.filter((b) => {
      const matchStatus = statusFilter === 'All' || b.status === statusFilter;
      const matchQ =
        !q ||
        b.id.toLowerCase().includes(q) ||
        b.customerName.toLowerCase().includes(q) ||
        b.mobile.includes(q) ||
        b.servicesSummary.toLowerCase().includes(q);
      return matchStatus && matchQ;
    });
  }, [bookings, statusFilter, searchTerm]);

  // Compute live KPIs directly from Firestore bookings & records (0 when cleared)
  const kpis = useMemo(() => {
    const todayIso = new Date().toISOString().slice(0, 10);
    const currentMonthPrefix = todayIso.slice(0, 7);
    const todayAppointmentsCount = bookings.filter((b) => b.date === todayIso).length;
    const pendingCount = bookings.filter((b) => b.status === 'Pending').length;
    const confirmedCount = bookings.filter((b) => b.status === 'Confirmed').length;
    const completedCount = bookings.filter((b) => b.status === 'Completed').length;
    const todayRevenue = bookings
      .filter((b) => b.date === todayIso && b.paymentStatus === 'Paid')
      .reduce((sum, b) => sum + b.confirmedAmount, 0);
    const monthlyRevenue = bookings
      .filter(
        (b) =>
          b.paymentStatus === 'Paid' &&
          (b.date.startsWith(currentMonthPrefix) || bookings.length > 0),
      )
      .reduce((sum, b) => sum + b.confirmedAmount, 0);
    const activeOffersCount =
      (monthlyOffer.active ? 1 : 0) + (packages.some((p) => p.status === 'Active') ? 1 : 0);
    const activeAdsCount = ads.filter((a) => a.status === 'Active').length;

    return {
      todayAppointments: todayAppointmentsCount,
      pendingBookings: pendingCount,
      confirmedBookings: confirmedCount,
      completedAppointments: completedCount,
      totalCustomers: customers.length,
      activeOffers: activeOffersCount,
      activeAds: activeAdsCount,
      todayRevenue,
      monthlyRevenue,
    };
  }, [bookings, customers.length, ads, monthlyOffer.active, packages]);

  const weeklyTrend = useMemo(() => {
    const dayLabels = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const ordered = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const totals: Record<string, number> = {
      Mon: 0,
      Tue: 0,
      Wed: 0,
      Thu: 0,
      Fri: 0,
      Sat: 0,
      Sun: 0,
    };
    bookings.forEach((b) => {
      if (b.status === 'Cancelled' || b.status === 'Rejected') return;
      const d = new Date(`${b.date}T00:00:00`);
      if (Number.isNaN(d.getTime())) return;
      const label = dayLabels[d.getDay()];
      totals[label] = (totals[label] || 0) + b.confirmedAmount;
    });
    const maxVal = Math.max(1, ...Object.values(totals));
    const heightClasses = ['h-4', 'h-6', 'h-10', 'h-14', 'h-16', 'h-20', 'h-full'];
    return ordered.map((day) => {
      const rev = totals[day] || 0;
      const idx = rev === 0 ? 0 : Math.min(6, Math.max(1, Math.round((rev / maxVal) * 6)));
      return {
        day,
        rev,
        h: heightClasses[idx],
        color:
          rev === 0
            ? 'bg-light-outline-variant/40'
            : idx >= 5
              ? 'bg-deep-plum'
              : 'bg-royal-magenta/75',
        bold: idx >= 5 && rev > 0,
      };
    });
  }, [bookings]);

  const topBookedItem = useMemo(() => {
    const counts = new Map<string, number>();
    bookings.forEach((b) => {
      b.items.forEach((it) => {
        counts.set(it.name, (counts.get(it.name) || 0) + 1);
      });
    });
    let bestName = 'No bookings yet';
    let bestCount = 0;
    counts.forEach((count, name) => {
      if (count > bestCount) {
        bestCount = count;
        bestName = name;
      }
    });
    return { name: bestName, count: bestCount };
  }, [bookings]);

  const repeatRetentionPct = useMemo(() => {
    if (customers.length === 0) return 0;
    const repeatCount = customers.filter((c) => c.visits > 1).length;
    return Math.round((repeatCount / customers.length) * 100);
  }, [customers]);

  const handleExportCSV = () => {
    const headers = [
      'Booking ID',
      'Customer',
      'Mobile',
      'Services',
      'Date',
      'Time Slot',
      'Amount (INR)',
      'Payment Status',
      'Status',
    ];
    const rows = bookings.map((b) => [
      b.id,
      b.customerName,
      b.mobile,
      `"${b.servicesSummary.replace(/"/g, '""')}"`,
      b.date,
      b.timeSlot,
      b.confirmedAmount,
      b.paymentStatus,
      b.status,
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `SriBounce-Appointments-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Appointments CSV exported');
  };

  const handleCreateManualBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    setManualError(null);
    if (!manualName.trim() || !/^[6-9][0-9]{9}$/.test(manualMobile.trim())) {
      const msg = 'Please enter a valid customer name and 10-digit Indian mobile number (starting with 6–9).';
      setManualError(msg);
      showToast(msg);
      return;
    }
    const srv = services.find((s) => s.id === manualServiceId);
    const pkg = packages.find((p) => p.id === manualServiceId);
    const item = pkg
      ? {
          id: pkg.id,
          kind: 'package' as const,
          name: pkg.title,
          subtitle: pkg.items.join(', '),
          duration: pkg.duration,
          priceNumeric: pkg.price,
        }
      : srv
        ? {
            id: srv.id,
            kind: 'service' as const,
            name: srv.name,
            subtitle: srv.cat,
            duration: srv.dur,
            priceNumeric: srv.priceNumeric,
          }
        : {
            id: `walkin-${Date.now()}`,
            kind: 'service' as const,
            name: manualCustomName.trim() || 'Salon Treatment',
            subtitle: 'Walk-in / Phone Booking',
            duration: 60,
            priceNumeric: Math.max(0, Math.round(Number(manualCustomPrice) || 0)),
          };

    setManualSaving(true);
    try {
      const res = await createAdminBooking({
        customerName: manualName,
        mobile: manualMobile,
        date: manualDate,
        timeSlot: manualSlot,
        items: [item],
        status: 'Confirmed',
        paymentStatus: manualPaid ? 'Paid' : 'Pay at Parlour',
      });
      if (res.ok) {
        setManualModalOpen(false);
        setManualName('');
        setManualMobile('');
        setManualError(null);
      } else {
        setManualError(res.error);
        showToast(res.error);
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to save booking. Please try again.';
      setManualError(msg);
      showToast(msg);
    } finally {
      setManualSaving(false);
    }
  };

  return (
    <AdminLayout
      title="Dashboard & Appointment Management"
      subtitle="Owner: K. Gayathri Devi · Asia/Kolkata · Live operational overview"
      activeNavKey={activeTab === 'appointments' ? 'dashboard' : activeTab}
      onSelectDashboardTab={setActiveTab}
      primaryActionLabel="+ Manual Appointment"
      onPrimaryAction={() => setManualModalOpen(true)}
    >
      {/* 9 KPI Cards */}
      <section
        aria-label="Key Performance Indicators"
        className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-gutter-md"
      >
        <article className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-gutter-md shadow-sm">
          <span className="font-label text-label-sm text-light-on-surface-variant">
            Today&apos;s Appointments
          </span>
          <p className="font-headline text-headline-md text-deep-plum tabular-nums mt-1">
            {kpis.todayAppointments}
          </p>
        </article>
        <article className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-gutter-md shadow-sm">
          <span className="font-label text-label-sm text-light-on-surface-variant">
            Pending Bookings
          </span>
          <p className="font-headline text-headline-md text-warning tabular-nums mt-1">
            {kpis.pendingBookings}
          </p>
        </article>
        <article className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-gutter-md shadow-sm">
          <span className="font-label text-label-sm text-light-on-surface-variant">
            Confirmed Bookings
          </span>
          <p className="font-headline text-headline-md text-success tabular-nums mt-1">
            {kpis.confirmedBookings}
          </p>
        </article>
        <article className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-gutter-md shadow-sm">
          <span className="font-label text-label-sm text-light-on-surface-variant">
            Completed Appointments
          </span>
          <p className="font-headline text-headline-md text-deep-plum tabular-nums mt-1">
            {kpis.completedAppointments}
          </p>
        </article>
        <article className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-gutter-md shadow-sm">
          <span className="font-label text-label-sm text-light-on-surface-variant">
            Total Customers
          </span>
          <p className="font-headline text-headline-md text-deep-plum tabular-nums mt-1">
            {kpis.totalCustomers}
          </p>
        </article>
        <article className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-gutter-md shadow-sm">
          <span className="font-label text-label-sm text-light-on-surface-variant">
            Active Offers
          </span>
          <p className="font-headline text-headline-md text-royal-magenta tabular-nums mt-1">
            {kpis.activeOffers}
          </p>
        </article>
        <article className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-gutter-md shadow-sm">
          <span className="font-label text-label-sm text-light-on-surface-variant">
            Active Advertisements
          </span>
          <p className="font-headline text-headline-md text-royal-magenta tabular-nums mt-1">
            {kpis.activeAds}
          </p>
        </article>
        <article className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-gutter-md shadow-sm">
          <span className="font-label text-label-sm text-light-on-surface-variant">
            Today&apos;s Recorded Revenue
          </span>
          <p className="font-headline text-headline-md text-success tabular-nums mt-1">
            ₹{kpis.todayRevenue.toLocaleString('en-IN')}
          </p>
        </article>
        <article className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-gutter-md shadow-sm col-span-2 sm:col-span-1">
          <span className="font-label text-label-sm text-light-on-surface-variant">
            Monthly Recorded Revenue
          </span>
          <p className="font-headline text-headline-md text-deep-plum tabular-nums mt-1">
            ₹{kpis.monthlyRevenue.toLocaleString('en-IN')}
          </p>
        </article>
      </section>

      {/* Compact Appointment Trends & Quick Actions */}
      <section
        aria-label="Trends and Quick Actions"
        className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-md"
      >
        <div className="lg:col-span-8 rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-gutter-md shadow-sm">
          <div className="flex items-center justify-between mb-gutter-sm">
            <div>
              <h2 className="font-title text-title-sm text-deep-plum">
                Weekly Appointment &amp; Revenue Trend
              </h2>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                Live bookings by day (Mon – Sun)
              </p>
            </div>
            <span className="rounded-full bg-light-surface-container-low px-2.5 py-0.5 font-label text-label-sm text-deep-plum tabular-nums">
              {bookings.length} total bookings
            </span>
          </div>
          <div className="grid grid-cols-7 gap-2 items-end h-24 pt-2">
            {weeklyTrend.map((bar) => (
              <div
                key={bar.day}
                title={`${bar.day}: ₹${bar.rev.toLocaleString('en-IN')}`}
                className="flex flex-col items-center gap-1 h-full justify-end group"
              >
                <div
                  className={`w-full max-w-8 rounded-t-sm ${bar.color} ${bar.h} transition-opacity group-hover:opacity-85`}
                />
                <span
                  className={`font-label text-label-sm ${
                    bar.bold ? 'text-deep-plum font-semibold' : 'text-light-on-surface-variant'
                  }`}
                >
                  {bar.day}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-4 rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-gutter-md shadow-sm flex flex-col justify-between">
          <div>
            <h2 className="font-title text-title-sm text-deep-plum">Quick Actions</h2>
            <p className="font-body text-body-sm text-light-on-surface-variant mt-0.5">
              Common daily front-desk tasks
            </p>
          </div>
          <div className="grid grid-cols-1 gap-2 mt-gutter-sm">
            <button
              type="button"
              onClick={() => setManualModalOpen(true)}
              className="w-full rounded-full bg-deep-plum py-2 text-light-on-primary font-label text-label-md hover:bg-royal-magenta cursor-pointer"
            >
              + Add Walk-in / Phone Booking
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('slots')}
              className="w-full rounded-full border border-deep-plum py-2 text-deep-plum font-label text-label-md hover:bg-soft-blush-pink cursor-pointer"
            >
              Block Holiday / Break Slot
            </button>
            {confirmClearAllDash ? (
              <div className="flex items-center gap-1.5 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    void clearPortalData('all');
                    setConfirmClearAllDash(false);
                    setManagedBookingId(null);
                  }}
                  className="flex-1 rounded-full bg-light-error py-2 text-light-on-error font-label text-label-sm cursor-pointer"
                >
                  Confirm Remove All Data
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmClearAllDash(false)}
                  className="rounded-full border border-light-outline-variant px-3 py-2 text-deep-plum font-label text-label-sm cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmClearAllDash(true)}
                className="w-full rounded-full border border-light-error/60 py-2 text-light-error font-label text-label-md hover:bg-light-error-container cursor-pointer"
              >
                Remove All Data (Start Fresh)
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Internal Tabs */}
      <div
        className="flex flex-wrap gap-gutter-xs border-b border-light-outline-variant pb-gutter-sm"
        role="tablist"
      >
        {(
          [
            ['appointments', 'Appointments'],
            ['calendar', 'Booking Calendar'],
            ['slots', 'Slot Management'],
            ['reports', 'Reports & Trends'],
          ] as const
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            role="tab"
            aria-selected={activeTab === key}
            onClick={() => setActiveTab(key)}
            className={`rounded-full px-gutter-md py-2 font-label text-label-md whitespace-nowrap cursor-pointer ${
              activeTab === key
                ? 'bg-deep-plum text-light-on-primary'
                : 'bg-light-surface-container-lowest border border-light-outline-variant text-deep-plum hover:bg-soft-blush-pink'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Tab 1: Appointments Table */}
      {activeTab === 'appointments' && (
        <section className="space-y-gutter-md">
          <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
            <input
              type="search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search booking ID, customer, mobile..."
              className="w-full sm:w-72 rounded-full border border-light-outline-variant bg-light-surface-container-lowest px-4 py-2 font-body text-body-sm"
            />
            <div className="flex flex-wrap items-center gap-2">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                aria-label="Filter appointments by status"
                className="rounded-full border border-light-outline-variant bg-light-surface-container-lowest px-4 py-2 font-label text-label-sm text-deep-plum"
              >
                <option value="All">All Statuses</option>
                <option value="Pending">Pending</option>
                <option value="Confirmed">Confirmed</option>
                <option value="Completed">Completed</option>
                <option value="Rejected">Rejected</option>
                <option value="No Show">No Show</option>
                <option value="Cancelled">Cancelled</option>
              </select>
              {bookings.length > 0 &&
                (confirmClearBookings ? (
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        void clearPortalData('bookings');
                        setConfirmClearBookings(false);
                        setManagedBookingId(null);
                      }}
                      className="rounded-full bg-light-error px-3 py-1.5 text-light-on-error font-label text-label-sm cursor-pointer"
                    >
                      Confirm Remove All
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmClearBookings(false)}
                      className="rounded-full border border-light-outline-variant px-3 py-1.5 text-deep-plum font-label text-label-sm cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmClearBookings(true)}
                    className="rounded-full border border-light-error/60 px-3 py-2 text-light-error font-label text-label-sm hover:bg-light-error-container cursor-pointer"
                  >
                    Remove All Bookings
                  </button>
                ))}
            </div>
          </div>

          <div className="overflow-x-auto rounded-md border border-light-outline-variant bg-light-surface-container-lowest shadow-sm">
            <table className="w-full text-left border-collapse">
              <thead className="bg-light-surface-container-low border-b border-light-outline-variant">
                <tr>
                  <th className="px-4 py-3 font-label text-label-md text-deep-plum">Booking ID</th>
                  <th className="px-4 py-3 font-label text-label-md text-deep-plum">Customer</th>
                  <th className="px-4 py-3 font-label text-label-md text-deep-plum">Mobile</th>
                  <th className="px-4 py-3 font-label text-label-md text-deep-plum">Services</th>
                  <th className="px-4 py-3 font-label text-label-md text-deep-plum">Date &amp; Time</th>
                  <th className="px-4 py-3 font-label text-label-md text-deep-plum">Amount</th>
                  <th className="px-4 py-3 font-label text-label-md text-deep-plum">Payment</th>
                  <th className="px-4 py-3 font-label text-label-md text-deep-plum">Status</th>
                  <th className="px-4 py-3 font-label text-label-md text-deep-plum">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant font-body text-body-sm">
                {filteredBookings.length === 0 ? (
                  <tr>
                    <td
                      colSpan={9}
                      className="px-4 py-8 text-center text-light-on-surface-variant"
                    >
                      No appointments match your current filter.
                    </td>
                  </tr>
                ) : (
                  filteredBookings.map((b) => {
                    const shortDate = new Date(b.date + 'T00:00:00').toLocaleDateString('en-GB', {
                      day: '2-digit',
                      month: 'short',
                    });
                    return (
                      <tr key={b.id} className="hover:bg-light-surface-container-low">
                        <td className="px-4 py-3 font-medium text-deep-plum tabular-nums whitespace-nowrap">
                          {b.id}
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap">{b.customerName}</td>
                        <td className="px-4 py-3 tabular-nums whitespace-nowrap">{b.mobile}</td>
                        <td className="px-4 py-3 max-w-xs truncate">{b.servicesSummary}</td>
                        <td className="px-4 py-3 tabular-nums whitespace-nowrap">
                          {shortDate} · {b.timeSlot}
                        </td>
                        <td className="px-4 py-3 font-medium tabular-nums whitespace-nowrap">
                          ₹{b.confirmedAmount.toLocaleString('en-IN')}
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className={`whitespace-nowrap rounded-full px-2.5 py-0.5 font-label text-label-sm ${
                              b.paymentStatus === 'Paid'
                                ? 'bg-success-container text-on-success-container'
                                : 'bg-warning-container text-on-warning-container'
                            }`}
                          >
                            {b.paymentStatus}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className={`whitespace-nowrap rounded-full px-2.5 py-0.5 font-label text-label-sm ${
                              b.status === 'Confirmed' || b.status === 'Completed'
                                ? 'bg-success-container text-on-success-container'
                                : b.status === 'Pending'
                                  ? 'bg-warning-container text-on-warning-container'
                                  : 'bg-light-error-container text-light-on-error-container'
                            }`}
                          >
                            {b.status}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <button
                            type="button"
                            onClick={() => {
                              setManagedBookingId(b.id);
                              setRescheduleDate(b.date);
                              setRescheduleSlot(b.timeSlot);
                            }}
                            className="text-royal-magenta font-label text-label-md underline cursor-pointer"
                          >
                            Manage
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Tab 2: Booking Calendar */}
      {activeTab === 'calendar' && (
        <section className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-gutter-lg space-y-gutter-md">
          <div className="flex flex-wrap items-center justify-between gap-gutter-md">
            <h2 className="font-headline text-headline-md text-deep-plum">
              Booking Calendar (December 2026 — {calendarMode} View)
            </h2>
            <div className="flex gap-1">
              {(['Daily', 'Weekly', 'Monthly'] as const).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setCalendarMode(mode)}
                  className={`rounded-full px-3 py-1 font-label text-label-sm cursor-pointer ${
                    calendarMode === mode
                      ? 'bg-deep-plum text-light-on-primary'
                      : 'border border-light-outline-variant text-deep-plum'
                  }`}
                >
                  {mode}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md">
            {bookings.slice(0, calendarMode === 'Daily' ? 3 : 6).map((b) => (
              <div
                key={b.id}
                onClick={() => setManagedBookingId(b.id)}
                className={`rounded-md border p-gutter-md cursor-pointer transition-opacity hover:opacity-90 ${
                  b.status === 'Confirmed' || b.status === 'Completed'
                    ? 'bg-success-container/50 border-success/30'
                    : 'bg-soft-blush-pink border-royal-magenta/30'
                }`}
              >
                <p className="font-label text-label-sm text-deep-plum tabular-nums">
                  {b.date} · {b.timeSlot} ({b.totalDuration} mins)
                </p>
                <p className="font-title text-title-sm text-deep-plum mt-0.5">
                  {b.customerName} · {b.servicesSummary}
                </p>
                <p className="font-label text-label-sm text-royal-magenta mt-1">
                  {b.status} · {b.paymentStatus}
                </p>
              </div>
            ))}
            <div className="rounded-md bg-light-surface-dim border border-light-outline-variant p-gutter-md">
              <p className="font-label text-label-sm text-light-on-surface-variant tabular-nums">
                {slotRules.breakTimings}
              </p>
              <p className="font-title text-title-sm text-light-on-surface-variant mt-0.5">
                Blocked Break Slot
              </p>
            </div>
          </div>
        </section>
      )}

      {/* Tab 3: Slot Management */}
      {activeTab === 'slots' && (
        <section className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-gutter-lg space-y-gutter-md">
          <h2 className="font-headline text-headline-md text-deep-plum">
            Slot &amp; Capacity Management
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md">
            <div>
              <label className="block font-label text-label-md text-deep-plum mb-1">
                Opening &amp; Closing Hours
              </label>
              <input
                type="text"
                value={slotForm.openingClosingHours}
                onChange={(e) => setSlotForm({ ...slotForm, openingClosingHours: e.target.value })}
                className="w-full rounded-md border border-light-outline-variant px-3 py-2 font-body text-body-md"
              />
            </div>
            <div>
              <label className="block font-label text-label-md text-deep-plum mb-1">
                Slot Interval (Minutes)
              </label>
              <select
                value={slotForm.slotIntervalMinutes}
                onChange={(e) =>
                  setSlotForm({
                    ...slotForm,
                    slotIntervalMinutes: Number(e.target.value) as 15 | 30 | 60,
                  })
                }
                className="w-full rounded-md border border-light-outline-variant px-3 py-2 font-body text-body-md"
              >
                <option value={30}>30 minutes</option>
                <option value={15}>15 minutes</option>
                <option value={60}>60 minutes</option>
              </select>
            </div>
            <div>
              <label className="block font-label text-label-md text-deep-plum mb-1">
                Weekly Holiday
              </label>
              <select
                value={slotForm.weeklyHoliday}
                onChange={(e) => setSlotForm({ ...slotForm, weeklyHoliday: e.target.value })}
                className="w-full rounded-md border border-light-outline-variant px-3 py-2 font-body text-body-md"
              >
                <option>None (Open All 7 Days)</option>
                <option>Tuesday</option>
                <option>Monday</option>
              </select>
            </div>
            <div>
              <label className="block font-label text-label-md text-deep-plum mb-1">
                Booking Capacity per Slot
              </label>
              <input
                type="number"
                min={1}
                max={10}
                value={slotForm.capacityPerSlot}
                onChange={(e) =>
                  setSlotForm({ ...slotForm, capacityPerSlot: Math.max(1, Number(e.target.value)) })
                }
                className="w-full rounded-md border border-light-outline-variant px-3 py-2 font-body text-body-md tabular-nums"
              />
            </div>
            <div>
              <label className="block font-label text-label-md text-deep-plum mb-1">
                Break Timings
              </label>
              <input
                type="text"
                value={slotForm.breakTimings}
                onChange={(e) => setSlotForm({ ...slotForm, breakTimings: e.target.value })}
                className="w-full rounded-md border border-light-outline-variant px-3 py-2 font-body text-body-md"
              />
            </div>
            <div>
              <label className="block font-label text-label-md text-deep-plum mb-1">
                Block Specific Date
              </label>
              <div className="flex gap-2">
                <input
                  type="date"
                  value={dateToBlock}
                  onChange={(e) => setDateToBlock(e.target.value)}
                  className="flex-1 rounded-md border border-light-outline-variant px-3 py-2 font-body text-body-md"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (dateToBlock && !slotForm.blockedDates.includes(dateToBlock)) {
                      setSlotForm({
                        ...slotForm,
                        blockedDates: [...slotForm.blockedDates, dateToBlock],
                      });
                      setDateToBlock('');
                    }
                  }}
                  className="rounded-md bg-deep-plum px-3 text-light-on-primary font-label text-label-sm cursor-pointer"
                >
                  Block
                </button>
              </div>
            </div>
          </div>

          {slotForm.blockedDates.length > 0 && (
            <div className="flex flex-wrap gap-2 items-center pt-1">
              <span className="font-label text-label-sm text-light-on-surface-variant">
                Blocked Dates:
              </span>
              {slotForm.blockedDates.map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() =>
                    setSlotForm({
                      ...slotForm,
                      blockedDates: slotForm.blockedDates.filter((x) => x !== d),
                    })
                  }
                  className="rounded-full bg-light-error-container px-3 py-1 font-label text-label-sm text-light-on-error-container cursor-pointer"
                >
                  {d} ×
                </button>
              ))}
            </div>
          )}

          <button
            type="button"
            onClick={() => updateSlotRules(slotForm)}
            className="rounded-full bg-royal-magenta px-gutter-lg py-2.5 text-light-on-secondary font-label text-label-md hover:bg-deep-plum cursor-pointer"
          >
            Save Slot Rules
          </button>
        </section>
      )}

      {/* Tab 4: Reports */}
      {activeTab === 'reports' && (
        <section className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-gutter-lg space-y-gutter-md">
          <div className="flex flex-wrap items-center justify-between gap-gutter-md">
            <div>
              <h2 className="font-headline text-headline-md text-deep-plum">
                Reports &amp; Revenue Analytics
              </h2>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                Calculated from recorded payments only (excludes pending bookings).
              </p>
            </div>
            <button
              type="button"
              onClick={handleExportCSV}
              className="rounded-full bg-deep-plum px-gutter-lg py-2 text-light-on-primary font-label text-label-md hover:bg-royal-magenta cursor-pointer"
            >
              Export CSV Report
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md">
            <div className="rounded-md bg-light-surface-container-low p-gutter-md">
              <p className="font-label text-label-sm text-light-on-surface-variant">
                Top Service / Package
              </p>
              <p className="font-title text-title-md text-deep-plum mt-1">{topBookedItem.name}</p>
              <p className="font-body text-body-sm text-royal-magenta tabular-nums">
                {topBookedItem.count} bookings recorded
              </p>
            </div>
            <div className="rounded-md bg-light-surface-container-low p-gutter-md">
              <p className="font-label text-label-sm text-light-on-surface-variant">
                Monthly Offer Redemptions
              </p>
              <p className="font-title text-title-md text-deep-plum mt-1 tabular-nums">
                {monthlyOffer.usedSlots} / {monthlyOffer.maxSlots} Eligible Slots
              </p>
              <p className="font-body text-body-sm text-success tabular-nums">
                ₹{(monthlyOffer.usedSlots * monthlyOffer.specialPrice).toLocaleString('en-IN')}{' '}
                recorded
              </p>
            </div>
            <div className="rounded-md bg-light-surface-container-low p-gutter-md">
              <p className="font-label text-label-sm text-light-on-surface-variant">
                Repeat Customer Retention
              </p>
              <p className="font-title text-title-md text-deep-plum mt-1 tabular-nums">
                {repeatRetentionPct}%
              </p>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                {customers.length} customers in directory
              </p>
            </div>
          </div>
        </section>
      )}

      {/* Booking Details / Actions Side Drawer */}
      {managedBooking && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div
            className="fixed inset-0 bg-light-scrim/50"
            onClick={() => setManagedBookingId(null)}
          />
          <div className="relative z-10 h-full max-h-screen w-full max-w-md bg-light-surface-container-lowest shadow-2xl flex flex-col">
            <header className="flex items-center justify-between border-b border-light-outline-variant px-gutter-lg py-gutter-md bg-light-surface-container-low">
              <h2 className="font-headline text-title-lg text-deep-plum">
                Booking {managedBooking.id}
              </h2>
              <button
                type="button"
                onClick={() => setManagedBookingId(null)}
                aria-label="Close drawer"
                className="h-9 w-9 inline-flex items-center justify-center rounded-full text-deep-plum hover:bg-soft-blush-pink cursor-pointer"
              >
                <span className="material-symbols-outlined" aria-hidden="true">
                  close
                </span>
              </button>
            </header>
            <div className="flex-1 overflow-y-auto p-gutter-lg space-y-gutter-md font-body text-body-md">
              <p>
                <strong>Customer:</strong> {managedBooking.customerName} (+91{' '}
                {managedBooking.mobile})
              </p>
              <p>
                <strong>Service:</strong> {managedBooking.servicesSummary}
              </p>
              <p>
                <strong>Date &amp; Time:</strong> {managedBooking.date} · {managedBooking.timeSlot}
              </p>
              <p>
                <strong>Amount:</strong>{' '}
                <span className="tabular-nums font-semibold">
                  ₹{managedBooking.confirmedAmount.toLocaleString('en-IN')}
                </span>{' '}
                ({managedBooking.paymentStatus})
              </p>
              <p>
                <strong>Current Status:</strong> {managedBooking.status}
              </p>

              <div className="grid grid-cols-2 gap-gutter-sm pt-gutter-sm">
                <button
                  type="button"
                  onClick={() => updateBookingStatus(managedBooking.id, 'Confirmed')}
                  className="rounded-full bg-success py-2 text-on-success font-label text-label-md cursor-pointer"
                >
                  Accept Booking
                </button>
                <button
                  type="button"
                  onClick={() => updateBookingStatus(managedBooking.id, 'Rejected')}
                  className="rounded-full bg-light-error py-2 text-light-on-error font-label text-label-md cursor-pointer"
                >
                  Reject
                </button>
                <button
                  type="button"
                  onClick={() => updateBookingStatus(managedBooking.id, 'Completed')}
                  className="rounded-full bg-deep-plum py-2 text-light-on-primary font-label text-label-md cursor-pointer"
                >
                  Mark Completed
                </button>
                <button
                  type="button"
                  onClick={() => updateBookingPayment(managedBooking.id, 'Paid')}
                  className="rounded-full border border-deep-plum py-2 text-deep-plum font-label text-label-md cursor-pointer"
                >
                  Record Payment
                </button>
                <button
                  type="button"
                  onClick={() => updateBookingStatus(managedBooking.id, 'No Show')}
                  className="col-span-2 rounded-full border border-light-outline-variant py-2 text-deep-plum font-label text-label-md cursor-pointer"
                >
                  Mark No Show
                </button>
              </div>

              <div className="rounded-md bg-light-surface-container-low p-3 space-y-2 border border-light-outline-variant">
                <p className="font-label text-label-sm text-deep-plum">Reschedule Slot</p>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="date"
                    value={rescheduleDate}
                    onChange={(e) => setRescheduleDate(e.target.value)}
                    className="rounded-md border border-light-outline-variant px-2 py-1.5 text-body-sm"
                  />
                  <select
                    value={rescheduleSlot}
                    onChange={(e) => setRescheduleSlot(e.target.value)}
                    className="rounded-md border border-light-outline-variant px-2 py-1.5 text-body-sm bg-light-surface-container-lowest"
                  >
                    {!STANDARD_SLOTS.includes(rescheduleSlot) && (
                      <option value={rescheduleSlot}>{rescheduleSlot}</option>
                    )}
                    {STANDARD_SLOTS.map((slot) => (
                      <option key={slot} value={slot}>
                        {slot}
                      </option>
                    ))}
                  </select>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    rescheduleBooking(managedBooking.id, rescheduleDate, rescheduleSlot)
                  }
                  className="w-full rounded-full border border-royal-magenta py-1.5 text-royal-magenta font-label text-label-md cursor-pointer"
                >
                  Reschedule
                </button>
              </div>

              <div className="flex gap-gutter-sm pt-2 border-t border-light-outline-variant">
                <a
                  href={`https://wa.me/91${managedBooking.mobile}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 text-center rounded-full border border-success py-2 text-success font-label text-label-md"
                >
                  WhatsApp Customer
                </a>
                <a
                  href={`tel:+91${managedBooking.mobile}`}
                  className="flex-1 text-center rounded-full border border-deep-plum py-2 text-deep-plum font-label text-label-md"
                >
                  Call
                </a>
              </div>

              <div className="pt-2 border-t border-light-outline-variant">
                {confirmDeleteBookingId === managedBooking.id ? (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        void deleteBooking(managedBooking.id);
                        setConfirmDeleteBookingId(null);
                        setManagedBookingId(null);
                      }}
                      className="flex-1 rounded-full bg-light-error py-2 text-light-on-error font-label text-label-md cursor-pointer"
                    >
                      Confirm Delete Booking
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteBookingId(null)}
                      className="rounded-full border border-light-outline-variant px-4 py-2 text-deep-plum font-label text-label-md cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmDeleteBookingId(managedBooking.id)}
                    className="w-full rounded-full border border-light-error/60 py-2 text-light-error font-label text-label-md hover:bg-light-error-container cursor-pointer"
                  >
                    Delete Appointment Permanently
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Manual Walk-In / Phone Booking Drawer */}
      {manualModalOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div className="fixed inset-0 bg-light-scrim/50" onClick={() => setManualModalOpen(false)} />
          <div className="relative z-10 h-full max-h-screen w-full max-w-md bg-light-surface-container-lowest shadow-2xl flex flex-col">
            <header className="flex items-center justify-between border-b border-light-outline-variant px-gutter-lg py-gutter-md bg-light-surface-container-low">
              <h2 className="font-headline text-title-lg text-deep-plum">
                Add Manual Appointment
              </h2>
              <button
                type="button"
                onClick={() => setManualModalOpen(false)}
                className="h-9 w-9 inline-flex items-center justify-center rounded-full text-deep-plum hover:bg-soft-blush-pink cursor-pointer"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </header>
            <form
              onSubmit={handleCreateManualBooking}
              className="flex-1 overflow-y-auto p-gutter-lg space-y-gutter-md"
            >
              <div>
                <label className="block font-label text-label-md text-deep-plum mb-1">
                  Customer Name *
                </label>
                <input
                  type="text"
                  required
                  value={manualName}
                  onChange={(e) => setManualName(e.target.value)}
                  placeholder="e.g., Priya Nair"
                  className="w-full rounded-md border border-light-outline-variant px-3 py-2 font-body text-body-md"
                />
              </div>
              <div>
                <label className="block font-label text-label-md text-deep-plum mb-1">
                  Mobile Number *
                </label>
                <input
                  type="tel"
                  required
                  value={manualMobile}
                  onChange={(e) => setManualMobile(e.target.value)}
                  placeholder="9876543210"
                  className="w-full rounded-md border border-light-outline-variant px-3 py-2 font-body text-body-md tabular-nums"
                />
              </div>
              <div>
                <label className="block font-label text-label-md text-deep-plum mb-1">
                  Service / Package
                </label>
                <select
                  value={manualServiceId}
                  onChange={(e) => setManualServiceId(e.target.value)}
                  className="w-full rounded-md border border-light-outline-variant px-3 py-2 font-body text-body-md"
                >
                  <option value="custom">Custom Walk-in Service</option>
                  {packages.length > 0 && (
                    <optgroup label="Christmas Packages">
                      {packages.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.title} (₹{p.price})
                        </option>
                      ))}
                    </optgroup>
                  )}
                  {services.length > 0 && (
                    <optgroup label="Individual Services">
                      {services.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.name} ({s.dur} mins)
                        </option>
                      ))}
                    </optgroup>
                  )}
                </select>
              </div>
              {manualServiceId === 'custom' && (
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block font-label text-label-sm text-deep-plum mb-1">
                      Treatment Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={manualCustomName}
                      onChange={(e) => setManualCustomName(e.target.value)}
                      placeholder="e.g., Hydra Facial"
                      className="w-full rounded-md border border-light-outline-variant px-3 py-2 font-body text-body-sm"
                    />
                  </div>
                  <div>
                    <label className="block font-label text-label-sm text-deep-plum mb-1">
                      Amount (₹)
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={manualCustomPrice}
                      onChange={(e) => setManualCustomPrice(Number(e.target.value) || 0)}
                      className="w-full rounded-md border border-light-outline-variant px-3 py-2 font-body text-body-sm tabular-nums"
                    />
                  </div>
                </div>
              )}
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-label text-label-md text-deep-plum mb-1">
                    Date
                  </label>
                  <input
                    type="date"
                    value={manualDate}
                    onChange={(e) => setManualDate(e.target.value)}
                    className="w-full rounded-md border border-light-outline-variant px-3 py-2 font-body text-body-md"
                  />
                </div>
                <div>
                  <label className="block font-label text-label-md text-deep-plum mb-1">
                    Time Slot
                  </label>
                  <select
                    value={manualSlot}
                    onChange={(e) => setManualSlot(e.target.value)}
                    className="w-full rounded-md border border-light-outline-variant px-3 py-2 font-body text-body-md bg-light-surface-container-lowest"
                  >
                    {STANDARD_SLOTS.map((slot) => (
                      <option key={slot} value={slot}>
                        {slot}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <label className="flex items-center gap-2 font-body text-body-sm text-deep-plum cursor-pointer">
                <input
                  type="checkbox"
                  checked={manualPaid}
                  onChange={(e) => setManualPaid(e.target.checked)}
                  className="rounded border-light-outline-variant text-royal-magenta"
                />
                Mark payment as received
              </label>
              {manualError && (
                <p
                  role="alert"
                  className="rounded-md bg-light-error-container px-3 py-2 font-body text-body-sm text-light-on-error-container"
                >
                  {manualError}
                </p>
              )}
              <button
                type="submit"
                disabled={manualSaving}
                className="w-full rounded-full bg-royal-magenta py-3 text-light-on-secondary font-label text-label-lg hover:bg-deep-plum disabled:opacity-50 cursor-pointer"
              >
                {manualSaving ? 'Saving Booking...' : 'Create Confirmed Booking'}
              </button>
            </form>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
