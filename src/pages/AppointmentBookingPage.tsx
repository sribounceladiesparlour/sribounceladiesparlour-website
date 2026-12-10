import React, { useMemo, useState } from 'react';
import { PublicLayout } from '../components/PublicLayout';
import { useSalon } from '../context/SalonContext';
import { AppointmentBooking } from '../types/salon';

const TIME_SLOTS = {
  morning: ['09:30 AM', '10:30 AM', '11:00 AM'],
  afternoon: ['01:00 PM', '02:30 PM', '03:30 PM'],
  evening: ['05:00 PM', '06:30 PM'],
};

type ResultSimState = 'pending' | 'confirmed' | 'unavailable' | 'failed';

export function AppointmentBookingPage() {
  const {
    cart,
    removeFromCart,
    clearCart,
    services,
    addServiceToCart,
    bookedSlots,
    slotRules,
    createPublicBooking,
    lookupPublicBooking,
    managePublicBooking,
    navigate,
    settings,
    showToast,
  } = useSalon();

  const todayIso = new Date().toISOString().slice(0, 10);
  const [step, setStep] = useState<1 | 2 | 3 | 4 | 5>(1);
  const [selectedDate, setSelectedDate] = useState(todayIso);
  const [selectedSlot, setSelectedSlot] = useState('11:00 AM');
  const [custName, setCustName] = useState('');
  const [custMobile, setCustMobile] = useState('');
  const [custEmail, setCustEmail] = useState('');
  const [custNotes, setCustNotes] = useState('');
  const [policyAccepted, setPolicyAccepted] = useState(true);
  const [formError, setFormError] = useState<string | null>(null);

  const [submittedBooking, setSubmittedBooking] = useState<AppointmentBooking | null>(null);
  const [simState, setSimState] = useState<ResultSimState>('pending');

  // Manage Booking Drawer state
  const [manageDrawerOpen, setManageDrawerOpen] = useState(false);
  const [lookupId, setLookupId] = useState('');
  const [lookupPhone, setLookupPhone] = useState('');
  const [lookupResult, setLookupResult] = useState<AppointmentBooking | null>(null);
  const [lookupMessage, setLookupMessage] = useState<string | null>(null);
  const [rescheduleDate, setRescheduleDate] = useState(todayIso);
  const [rescheduleSlot, setRescheduleSlot] = useState('01:00 PM');

  const totalDuration = cart.reduce((sum, item) => sum + item.duration, 0);
  const confirmedSubtotal = cart.reduce((sum, item) => sum + (item.priceNumeric ?? 0), 0);
  const hasEnquiryItem = cart.some((item) => item.priceNumeric === null);

  const [submittingBooking, setSubmittingBooking] = useState(false);

  const slotAvailability = useMemo(() => {
    const isDateBlocked = slotRules.blockedDates.includes(selectedDate);
    const map: Record<string, 'available' | 'booked' | 'blocked'> = {};

    const allSlots = [...TIME_SLOTS.morning, ...TIME_SLOTS.afternoon, ...TIME_SLOTS.evening];
    for (const slot of allSlots) {
      if (isDateBlocked || slotRules.blockedSlots.includes(slot)) {
        map[slot] = 'blocked';
        continue;
      }
      const activeCount = bookedSlots.filter(
        (b) => b.date === selectedDate && b.timeSlot === slot,
      ).length;
      if (activeCount >= slotRules.capacityPerSlot) {
        map[slot] = 'booked';
      } else {
        map[slot] = 'available';
      }
    }
    return map;
  }, [bookedSlots, selectedDate, slotRules]);

  const formattedDate = useMemo(() => {
    if (!selectedDate) return '';
    return new Date(selectedDate + 'T00:00:00').toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  }, [selectedDate]);

  const handleContinueFromStep3 = () => {
    if (!custName.trim()) {
      setFormError('Please enter your full name.');
      return;
    }
    if (!/^[6-9][0-9]{9}$/.test(custMobile.trim())) {
      setFormError('Please enter a valid 10-digit Indian mobile number starting with 6–9.');
      return;
    }
    if (!policyAccepted) {
      setFormError('Please acknowledge the Sri Bounce Privacy & Booking Policy to continue.');
      return;
    }
    setFormError(null);
    setStep(4);
  };

  const handleSubmitAppointment = async () => {
    if (cart.length === 0) {
      showToast('Please select at least one service or package first.');
      setStep(1);
      return;
    }
    setSubmittingBooking(true);
    const result = await createPublicBooking({
      customerName: custName,
      mobile: custMobile,
      email: custEmail,
      notes: custNotes,
      date: selectedDate,
      timeSlot: selectedSlot,
      items: cart,
    });
    setSubmittingBooking(false);
    if (!result.ok) {
      showToast(result.error);
      setSimState(result.error.toLowerCase().includes('slot') ? 'unavailable' : 'failed');
      setStep(5);
      return;
    }
    setSubmittedBooking(result.booking);
    setSimState('pending');
    setLookupId(result.booking.id);
    setLookupPhone(result.booking.mobile);
    clearCart();
    setStep(5);
  };

  const handleDownloadICS = () => {
    const b = submittedBooking;
    const title = `Sri Bounce Ladies Parlour — ${b?.servicesSummary || 'Beauty Appointment'}`;
    const ics = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Sri Bounce Ladies Parlour//Booking//EN',
      'BEGIN:VEVENT',
      `UID:${b?.id || `${settings.bookingIdPrefix || 'SB-2026-'}000`}@sribounce.in`,
      `SUMMARY:${title}`,
      `DESCRIPTION:Booking ID ${b?.id || `${settings.bookingIdPrefix || 'SB-2026-'}000`} · Pay at Parlour · Bachupally`,
      `LOCATION:${settings.address}`,
      `DTSTART:${(b?.date || selectedDate).replace(/-/g, '')}T110000`,
      `DTEND:${(b?.date || selectedDate).replace(/-/g, '')}T130000`,
      'END:VEVENT',
      'END:VCALENDAR',
    ].join('\r\n');
    const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${b?.id || 'SriBounce-Appointment'}.ics`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Calendar invite downloaded (.ics)');
  };

  const handleLookupBooking = async (overrideId?: string, overridePhone?: string) => {
    const idToCheck = (overrideId ?? lookupId).trim();
    const phoneToCheck = (overridePhone ?? lookupPhone).trim();
    const res = await lookupPublicBooking(idToCheck, phoneToCheck);
    if (!res.ok) {
      setLookupResult(null);
      setLookupMessage(res.error);
      return;
    }
    setLookupResult(res.booking);
    setRescheduleDate(res.booking.date);
    setRescheduleSlot(res.booking.timeSlot);
    setLookupMessage(null);
  };

  const displayBooking = submittedBooking || {
    id: `${settings.bookingIdPrefix || 'SB-2026-'}104`,
    customerName: custName,
    servicesSummary:
      cart.map((c) => c.name).join(', ') || 'Christmas ₹1,999 Package, 24K Gold Mummy Facial',
    date: selectedDate,
    timeSlot: selectedSlot,
    confirmedAmount: confirmedSubtotal || 1999,
    hasEnquiryItems: hasEnquiryItem,
  };

  const displayDateStr = new Date(displayBooking.date + 'T00:00:00').toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });

  const whatsappSummaryText = `Booking ID: ${displayBooking.id}\nName: ${displayBooking.customerName}\nServices: ${displayBooking.servicesSummary}\nDate: ${displayDateStr} at ${displayBooking.timeSlot}\nAmount: ₹${displayBooking.confirmedAmount.toLocaleString('en-IN')}\nStatus: ${
    simState === 'confirmed' ? 'Confirmed' : 'Pending'
  }`;

  return (
    <PublicLayout showAnnouncement={false} showFloatingActions={false}>
      {/* Sub-header action bar matching Stitch booking page */}
      <div className="border-b border-light-outline-variant bg-light-surface-container-low">
        <div className="max-w-5xl mx-auto px-gutter-md lg:px-gutter-lg py-3 flex flex-wrap items-center justify-between gap-gutter-sm">
          <span className="font-label text-label-md text-light-on-surface-variant">
            Pay at Parlour · Bachupally, Hyderabad
          </span>
          <div className="flex items-center gap-gutter-sm">
            <button
              type="button"
              onClick={() => {
                setManageDrawerOpen(true);
                setLookupMessage(null);
                if (lookupId.trim() && lookupPhone.trim()) {
                  void handleLookupBooking();
                }
              }}
              className="rounded-full border border-deep-plum px-gutter-md py-1.5 font-label text-label-md text-deep-plum hover:bg-soft-blush-pink cursor-pointer"
            >
              Manage Existing Booking
            </button>
            <button
              type="button"
              onClick={() => navigate('/services')}
              className="rounded-full bg-soft-blush-pink px-gutter-md py-1.5 font-label text-label-md text-deep-plum hover:bg-royal-magenta hover:text-light-on-secondary transition-colors duration-state-change cursor-pointer"
            >
              Add More Services
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-5xl w-full mx-auto px-gutter-md lg:px-gutter-lg py-gutter-xl space-y-gutter-xl">
        <div className="text-center">
          <p className="font-decorative text-decorative-md italic text-royal-magenta">
            Reserve Your Pampering
          </p>
          <h1 className="font-headline text-display-md-mobile md:text-display-md text-deep-plum">
            Online Appointment Booking
          </h1>
        </div>

        {/* Reusable Multi-Step Stepper */}
        <nav aria-label="Booking Steps" className="grid grid-cols-5 gap-gutter-xs sm:gap-gutter-sm">
          {(
            [
              [1, '1. Services'],
              [2, '2. Date & Time'],
              [3, '3. Details'],
              [4, '4. Review'],
              [5, '5. Result'],
            ] as const
          ).map(([num, label]) => (
            <button
              key={num}
              type="button"
              onClick={() => setStep(num)}
              className={`rounded-md border p-2.5 text-center font-label text-label-sm transition-colors duration-state-change cursor-pointer ${
                step === num
                  ? 'border-royal-magenta bg-royal-magenta text-light-on-secondary'
                  : 'border-light-outline-variant bg-light-surface-container-lowest text-deep-plum hover:bg-soft-blush-pink'
              }`}
            >
              {label}
            </button>
          ))}
        </nav>

        {/* STEP 1: Services & Shopping Cart */}
        {step === 1 && (
          <section className="rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-gutter-lg shadow-sm space-y-gutter-lg">
            <div className="flex items-center justify-between border-b border-light-outline-variant pb-gutter-md">
              <h2 className="font-headline text-headline-md text-deep-plum">
                Step 1 — Selected Services &amp; Packages
              </h2>
              <button
                type="button"
                onClick={() => navigate('/services')}
                className="font-label text-label-md text-royal-magenta underline cursor-pointer"
              >
                Edit Selection
              </button>
            </div>

            {cart.length === 0 ? (
              <div className="rounded-md bg-light-surface-container-low p-gutter-lg text-center space-y-gutter-md">
                {services.length > 0 ? (
                  <>
                    <p className="font-body text-body-md text-light-on-surface-variant">
                      Your booking bag is currently empty. Add a treatment below or explore our full
                      menu.
                    </p>
                    <div className="flex flex-wrap justify-center gap-gutter-sm">
                      {services.slice(0, 3).map((srv) => (
                        <button
                          key={srv.id}
                          type="button"
                          onClick={() => addServiceToCart(srv)}
                          className="rounded-full border border-deep-plum bg-light-surface-container-lowest px-gutter-md py-2 font-label text-label-md text-deep-plum hover:bg-soft-blush-pink cursor-pointer"
                        >
                          + {srv.name}
                        </button>
                      ))}
                    </div>
                  </>
                ) : (
                  <>
                    <p className="font-body text-body-md text-light-on-surface-variant">
                      No services are currently published in the menu. Please contact the parlour
                      on WhatsApp/Call or publish services from the Admin Portal first.
                    </p>
                    <div className="flex flex-wrap justify-center gap-gutter-sm">
                      <a
                        href={`https://wa.me/${settings.whatsappNumber}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="rounded-full bg-success px-gutter-md py-2 font-label text-label-md text-on-success"
                      >
                        Chat on WhatsApp
                      </a>
                      <button
                        type="button"
                        onClick={() => navigate('/offers')}
                        className="rounded-full border border-deep-plum px-gutter-md py-2 font-label text-label-md text-deep-plum hover:bg-soft-blush-pink cursor-pointer"
                      >
                        View Offers
                      </button>
                    </div>
                  </>
                )}
              </div>
            ) : (
              <div className="divide-y divide-light-outline-variant">
                {cart.map((item) => (
                  <div
                    key={item.id}
                    className="py-3 flex items-center justify-between gap-gutter-md"
                  >
                    <div>
                      <p className="font-title text-title-md text-deep-plum">{item.name}</p>
                      <p className="font-body text-body-sm text-light-on-surface-variant">
                        {item.subtitle} · {item.duration} mins
                      </p>
                    </div>
                    <div className="flex items-center gap-gutter-md shrink-0">
                      <span
                        className={`font-title tabular-nums ${
                          item.priceNumeric !== null
                            ? 'text-title-md text-deep-plum'
                            : 'text-title-sm text-light-on-surface-variant'
                        }`}
                      >
                        {item.priceNumeric !== null
                          ? `₹${item.priceNumeric.toLocaleString('en-IN')}`
                          : 'Price on Enquiry'}
                      </span>
                      <button
                        type="button"
                        onClick={() => removeFromCart(item.id)}
                        className="text-light-error hover:underline font-label text-label-sm cursor-pointer"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div className="rounded-md bg-light-surface-container-low p-gutter-md flex flex-wrap items-center justify-between gap-gutter-md">
              <div>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  Total Estimated Duration:{' '}
                  <strong className="text-deep-plum tabular-nums">{totalDuration} mins</strong>
                </p>
                <p className="font-title text-title-lg text-deep-plum tabular-nums">
                  Confirmed Subtotal: ₹{confirmedSubtotal.toLocaleString('en-IN')}{' '}
                  {hasEnquiryItem && (
                    <span className="font-body text-body-sm text-light-on-surface-variant">
                      (+ Enquiry item)
                    </span>
                  )}
                </p>
              </div>
              <button
                type="button"
                disabled={cart.length === 0}
                onClick={() => setStep(2)}
                className="rounded-full bg-royal-magenta px-gutter-xl py-3 text-light-on-secondary font-label text-label-lg hover:bg-deep-plum disabled:opacity-50 cursor-pointer"
              >
                Select Date &amp; Time
              </button>
            </div>
          </section>
        )}

        {/* STEP 2: Date & Time Selection */}
        {step === 2 && (
          <section className="rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-gutter-lg shadow-sm space-y-gutter-lg">
            <h2 className="font-headline text-headline-md text-deep-plum">
              Step 2 — Date &amp; Time Selection ({slotRules.openingClosingHours})
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-xl">
              <div>
                <label
                  htmlFor="booking-date"
                  className="block font-label text-label-md text-deep-plum mb-gutter-xs"
                >
                  Choose Appointment Date
                </label>
                <input
                  id="booking-date"
                  type="date"
                  value={selectedDate}
                  min={todayIso}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  className="w-full rounded-md border border-light-outline-variant px-3 py-2 font-body text-body-md text-dark-text"
                />
                {slotRules.blockedDates.includes(selectedDate) && (
                  <p className="mt-2 font-body text-body-sm text-light-error">
                    This date is currently blocked by the salon administrator. Please choose another
                    date.
                  </p>
                )}
                <div className="flex flex-wrap gap-gutter-md mt-gutter-md font-label text-label-sm text-light-on-surface-variant">
                  <span className="flex items-center gap-1">
                    <span className="h-3 w-3 rounded-full bg-light-surface-container-lowest border border-deep-plum" />
                    Available
                  </span>
                  <span className="flex items-center gap-1">
                    <span className="h-3 w-3 rounded-full bg-royal-magenta" />
                    Selected
                  </span>
                  <span className="flex items-center gap-1">
                    <span className="h-3 w-3 rounded-full bg-light-surface-dim" />
                    Booked / Blocked
                  </span>
                </div>
              </div>

              <div className="space-y-gutter-md">
                {(
                  [
                    ['Morning (9:00 AM – 12:00 PM)', TIME_SLOTS.morning],
                    ['Afternoon (12:00 PM – 4:00 PM)', TIME_SLOTS.afternoon],
                    ['Evening (4:00 PM – 9:00 PM)', TIME_SLOTS.evening],
                  ] as const
                ).map(([groupTitle, slots]) => (
                  <div key={groupTitle}>
                    <h3 className="font-title text-title-sm text-deep-plum mb-gutter-xs">
                      {groupTitle}
                    </h3>
                    <div className="flex flex-wrap gap-gutter-xs">
                      {slots.map((slot) => {
                        const status = slotAvailability[slot];
                        if (status !== 'available') {
                          return (
                            <button
                              key={slot}
                              type="button"
                              disabled
                              className="rounded-full bg-light-surface-dim px-3 py-1.5 font-label text-label-md text-light-outline line-through cursor-not-allowed tabular-nums"
                            >
                              {slot} ({status === 'booked' ? 'Booked' : 'Blocked'})
                            </button>
                          );
                        }
                        const isSelected = selectedSlot === slot;
                        return (
                          <button
                            key={slot}
                            type="button"
                            onClick={() => setSelectedSlot(slot)}
                            className={`rounded-full px-3 py-1.5 font-label text-label-md tabular-nums transition-colors duration-state-change cursor-pointer ${
                              isSelected
                                ? 'bg-royal-magenta text-light-on-secondary'
                                : 'border border-light-outline-variant text-deep-plum hover:bg-soft-blush-pink'
                            }`}
                          >
                            {slot}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex justify-between pt-gutter-md border-t border-light-outline-variant">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="rounded-full border border-deep-plum px-gutter-lg py-2.5 text-deep-plum font-label text-label-lg cursor-pointer"
              >
                Back
              </button>
              <button
                type="button"
                disabled={slotAvailability[selectedSlot] !== 'available'}
                onClick={() => setStep(3)}
                className="rounded-full bg-royal-magenta px-gutter-xl py-2.5 text-light-on-secondary font-label text-label-lg hover:bg-deep-plum disabled:opacity-50 cursor-pointer"
              >
                Continue to Details
              </button>
            </div>
          </section>
        )}

        {/* STEP 3: Customer Information */}
        {step === 3 && (
          <section className="rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-gutter-lg shadow-sm space-y-gutter-lg">
            <h2 className="font-headline text-headline-md text-deep-plum">
              Step 3 — Customer Information (Guest Booking)
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
              <div>
                <label
                  htmlFor="cust-name"
                  className="block font-label text-label-md text-deep-plum mb-1"
                >
                  Full Name *
                </label>
                <input
                  id="cust-name"
                  type="text"
                  value={custName}
                  onChange={(e) => setCustName(e.target.value)}
                  placeholder="Enter your full name"
                  required
                  className="w-full rounded-md border border-light-outline-variant px-3 py-2 font-body text-body-md"
                />
              </div>
              <div>
                <label
                  htmlFor="cust-mobile"
                  className="block font-label text-label-md text-deep-plum mb-1"
                >
                  Indian Mobile Number *
                </label>
                <input
                  id="cust-mobile"
                  type="tel"
                  value={custMobile}
                  onChange={(e) => setCustMobile(e.target.value)}
                  placeholder="10-digit mobile number"
                  required
                  className="w-full rounded-md border border-light-outline-variant px-3 py-2 font-body text-body-md tabular-nums"
                />
              </div>
              <div>
                <label
                  htmlFor="cust-email"
                  className="block font-label text-label-md text-deep-plum mb-1"
                >
                  Email Address (Optional)
                </label>
                <input
                  id="cust-email"
                  type="email"
                  value={custEmail}
                  onChange={(e) => setCustEmail(e.target.value)}
                  placeholder="ananya@example.com"
                  className="w-full rounded-md border border-light-outline-variant px-3 py-2 font-body text-body-md"
                />
              </div>
              <div>
                <label
                  htmlFor="cust-notes"
                  className="block font-label text-label-md text-deep-plum mb-1"
                >
                  Special Instructions (Optional)
                </label>
                <input
                  id="cust-notes"
                  type="text"
                  value={custNotes}
                  onChange={(e) => setCustNotes(e.target.value)}
                  placeholder="Sensitive skin preference, bridal trial note..."
                  className="w-full rounded-md border border-light-outline-variant px-3 py-2 font-body text-body-md"
                />
              </div>
            </div>

            <label className="flex items-start gap-2 font-body text-body-sm text-light-on-surface-variant cursor-pointer">
              <input
                type="checkbox"
                checked={policyAccepted}
                onChange={(e) => setPolicyAccepted(e.target.checked)}
                className="mt-1 rounded border-light-outline-variant text-royal-magenta focus:ring-royal-magenta"
              />
              <span>
                I acknowledge the Sri Bounce Ladies Parlour Privacy &amp; Booking Policy. Payment is
                Pay at Parlour, subject to business confirmation.
              </span>
            </label>

            {formError && (
              <p className="rounded-md bg-light-error-container px-gutter-md py-2 font-body text-body-sm text-light-on-error-container">
                {formError}
              </p>
            )}

            <div className="flex justify-between pt-gutter-md border-t border-light-outline-variant">
              <button
                type="button"
                onClick={() => setStep(2)}
                className="rounded-full border border-deep-plum px-gutter-lg py-2.5 text-deep-plum font-label text-label-lg cursor-pointer"
              >
                Back
              </button>
              <button
                type="button"
                onClick={handleContinueFromStep3}
                className="rounded-full bg-royal-magenta px-gutter-xl py-2.5 text-light-on-secondary font-label text-label-lg hover:bg-deep-plum cursor-pointer"
              >
                Review Booking
              </button>
            </div>
          </section>
        )}

        {/* STEP 4: Review & Submit */}
        {step === 4 && (
          <section className="rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-gutter-lg shadow-sm space-y-gutter-lg">
            <h2 className="font-headline text-headline-md text-deep-plum">
              Step 4 — Review &amp; Submit
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-lg">
              <div className="rounded-md bg-light-surface-container-low p-gutter-md space-y-2">
                <h3 className="font-title text-title-md text-deep-plum">Appointment Summary</h3>
                <p className="font-body text-body-sm">
                  <strong>Customer:</strong> {custName} (+91 {custMobile})
                </p>
                <p className="font-body text-body-sm">
                  <strong>Date &amp; Time:</strong> {formattedDate} at {selectedSlot} (IST)
                </p>
                <p className="font-body text-body-sm">
                  <strong>Estimated Duration:</strong>{' '}
                  <span className="tabular-nums">{totalDuration} mins</span>
                </p>
                <p className="font-body text-body-sm">
                  <strong>Payment Method:</strong> Pay at Parlour (subject to confirmation)
                </p>
              </div>
              <div className="rounded-md bg-light-surface-container-low p-gutter-md space-y-2">
                <h3 className="font-title text-title-md text-deep-plum">Price Breakdown</h3>
                {cart.map((item) => (
                  <div key={item.id} className="flex justify-between font-body text-body-sm">
                    <span>{item.name}</span>
                    <span className="tabular-nums">
                      {item.priceNumeric !== null
                        ? `₹${item.priceNumeric.toLocaleString('en-IN')}`
                        : 'Price on Enquiry'}
                    </span>
                  </div>
                ))}
                <div className="flex justify-between font-title text-title-md text-royal-magenta pt-2 border-t border-light-outline-variant">
                  <span>Final Confirmed Amount</span>
                  <span className="tabular-nums">
                    ₹{confirmedSubtotal.toLocaleString('en-IN')}
                  </span>
                </div>
              </div>
            </div>
            <div className="flex justify-between pt-gutter-md border-t border-light-outline-variant">
              <button
                type="button"
                onClick={() => setStep(3)}
                className="rounded-full border border-deep-plum px-gutter-lg py-2.5 text-deep-plum font-label text-label-lg cursor-pointer"
              >
                Back
              </button>
              <button
                type="button"
                disabled={submittingBooking}
                onClick={() => void handleSubmitAppointment()}
                className="rounded-full bg-royal-magenta px-gutter-xl py-3 text-light-on-secondary font-label text-label-lg hover:bg-deep-plum disabled:opacity-50 cursor-pointer"
              >
                {submittingBooking ? 'Submitting...' : 'Submit Appointment'}
              </button>
            </div>
          </section>
        )}

        {/* STEP 5: Booking Result */}
        {step === 5 && (
          <section className="rounded-xl border-2 border-metallic-gold bg-light-surface-container-lowest p-gutter-lg shadow-sm space-y-gutter-lg">
            <div className="flex flex-wrap items-center justify-between gap-gutter-md border-b border-light-outline-variant pb-gutter-md">
              <div>
                <span
                  className={`inline-flex items-center rounded-full px-gutter-md py-1 font-label text-label-md ${
                    simState === 'confirmed'
                      ? 'bg-success-container text-on-success-container'
                      : simState === 'pending'
                        ? 'bg-warning-container text-on-warning-container'
                        : 'bg-light-error-container text-light-on-error-container'
                  }`}
                >
                  {simState === 'confirmed'
                    ? 'Confirmed'
                    : simState === 'pending'
                      ? 'Pending Confirmation'
                      : simState === 'unavailable'
                        ? 'Slot Unavailable'
                        : 'Submission Failed'}
                </span>
                <h2 className="font-headline text-headline-lg text-deep-plum mt-2">
                  {simState === 'confirmed'
                    ? 'Appointment Confirmed'
                    : simState === 'pending'
                      ? 'Booking Request Received'
                      : simState === 'unavailable'
                        ? 'Selected Slot No Longer Available'
                        : 'Could Not Submit Booking'}
                </h2>
              </div>

              <div className="flex items-center gap-2">
                <label
                  htmlFor="result-state-sim"
                  className="font-label text-label-sm text-light-on-surface-variant"
                >
                  State Preview:
                </label>
                <select
                  id="result-state-sim"
                  value={simState}
                  onChange={(e) => setSimState(e.target.value as ResultSimState)}
                  className="rounded-full border border-light-outline-variant font-label text-label-sm py-1 px-3"
                >
                  <option value="pending">Pending</option>
                  <option value="confirmed">Confirmed</option>
                  <option value="unavailable">Unavailable Slot</option>
                  <option value="failed">Failed</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md font-body text-body-md">
              <p>
                <strong>Booking ID:</strong>{' '}
                <span className="tabular-nums text-deep-plum font-semibold">
                  {displayBooking.id}
                </span>
              </p>
              <p>
                <strong>Customer:</strong> {displayBooking.customerName}
              </p>
              <p>
                <strong>Services:</strong> {displayBooking.servicesSummary}
              </p>
              <p>
                <strong>Date &amp; Time:</strong> {displayDateStr} · {displayBooking.timeSlot} (IST)
              </p>
              <p>
                <strong>Total Amount:</strong>{' '}
                <span className="tabular-nums font-semibold">
                  ₹{displayBooking.confirmedAmount.toLocaleString('en-IN')}
                </span>{' '}
                {displayBooking.hasEnquiryItems && '(+ Enquiry item)'}
              </p>
            </div>

            <div className="rounded-md bg-light-surface-container-low p-gutter-md font-body text-body-sm text-light-on-surface-variant">
              Click below to open WhatsApp with your pre-filled booking summary. Please press{' '}
              <strong>Send</strong> in WhatsApp to deliver your message to {settings.businessName}.
            </div>

            <div className="flex flex-wrap gap-gutter-sm">
              <a
                href={`https://wa.me/${settings.whatsappNumber}?text=${encodeURIComponent(
                  whatsappSummaryText,
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full bg-success px-gutter-lg py-2.5 text-on-success font-label text-label-lg"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  chat
                </span>
                Send via WhatsApp
              </a>
              <a
                href={`tel:+${settings.whatsappNumber}`}
                className="inline-flex items-center gap-1.5 rounded-full border border-deep-plum px-gutter-lg py-2.5 text-deep-plum font-label text-label-lg"
              >
                Call Parlour
              </a>
              {simState === 'confirmed' && (
                <button
                  type="button"
                  onClick={handleDownloadICS}
                  className="inline-flex items-center gap-1.5 rounded-full bg-deep-plum px-gutter-lg py-2.5 text-light-on-primary font-label text-label-lg cursor-pointer"
                >
                  Add to Calendar
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setLookupId(displayBooking.id);
                  setManageDrawerOpen(true);
                  void handleLookupBooking(displayBooking.id, lookupPhone);
                }}
                className="inline-flex items-center gap-1.5 rounded-full border border-metallic-gold px-gutter-lg py-2.5 text-deep-plum font-label text-label-lg cursor-pointer"
              >
                Manage Booking
              </button>
            </div>
          </section>
        )}
      </div>

      {/* Manage Booking Drawer */}
      {manageDrawerOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div
            className="fixed inset-0 bg-light-scrim/50"
            onClick={() => setManageDrawerOpen(false)}
          />
          <div className="relative z-10 h-full max-h-screen w-full max-w-md bg-light-surface-container-lowest shadow-2xl flex flex-col">
            <header className="flex items-center justify-between border-b border-light-outline-variant px-gutter-lg py-gutter-md bg-light-surface-container-low">
              <h2 className="font-headline text-title-lg text-deep-plum">Manage Booking</h2>
              <button
                type="button"
                onClick={() => setManageDrawerOpen(false)}
                aria-label="Close drawer"
                className="h-9 w-9 inline-flex items-center justify-center rounded-full text-deep-plum hover:bg-soft-blush-pink cursor-pointer"
              >
                <span className="material-symbols-outlined" aria-hidden="true">
                  close
                </span>
              </button>
            </header>
            <div className="flex-1 overflow-y-auto p-gutter-lg space-y-gutter-md">
              <div>
                <label
                  htmlFor="lookup-id"
                  className="block font-label text-label-md text-deep-plum mb-1"
                >
                  Booking ID
                </label>
                <input
                  id="lookup-id"
                  type="text"
                  value={lookupId}
                  onChange={(e) => setLookupId(e.target.value)}
                  placeholder={`e.g., ${settings.bookingIdPrefix || 'SB-2026-'}104`}
                  className="w-full rounded-md border border-light-outline-variant px-3 py-2 font-body text-body-md"
                />
              </div>
              <div>
                <label
                  htmlFor="lookup-phone"
                  className="block font-label text-label-md text-deep-plum mb-1"
                >
                  Registered Mobile Number
                </label>
                <input
                  id="lookup-phone"
                  type="tel"
                  value={lookupPhone}
                  onChange={(e) => setLookupPhone(e.target.value)}
                  placeholder="10-digit mobile number"
                  className="w-full rounded-md border border-light-outline-variant px-3 py-2 font-body text-body-md tabular-nums"
                />
              </div>
              <button
                type="button"
                onClick={() => void handleLookupBooking()}
                className="w-full rounded-full bg-deep-plum py-2.5 text-light-on-primary font-label text-label-lg cursor-pointer"
              >
                Look Up Booking
              </button>

              {lookupMessage && (
                <p className="rounded-md bg-light-error-container p-3 font-body text-body-sm text-light-on-error-container">
                  {lookupMessage}
                </p>
              )}

              {lookupResult && (
                <div className="rounded-md border border-light-outline-variant bg-light-surface-container-low p-gutter-md space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-title text-title-sm text-deep-plum tabular-nums">
                      {lookupResult.id}
                    </span>
                    <span className="rounded-full bg-warning-container px-2.5 py-0.5 font-label text-label-sm text-on-warning-container">
                      {lookupResult.status}
                    </span>
                  </div>
                  <p className="font-body text-body-sm text-light-on-surface-variant">
                    {lookupResult.customerName} · {lookupResult.servicesSummary}
                  </p>
                  <p className="font-body text-body-sm text-deep-plum tabular-nums">
                    Scheduled: {lookupResult.date} at {lookupResult.timeSlot}
                  </p>
                  <div className="pt-2 border-t border-light-outline-variant space-y-2">
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="date"
                        value={rescheduleDate}
                        onChange={(e) => setRescheduleDate(e.target.value)}
                        className="rounded-md border border-light-outline-variant px-2 py-1.5 font-body text-body-sm"
                      />
                      <select
                        value={rescheduleSlot}
                        onChange={(e) => setRescheduleSlot(e.target.value)}
                        className="rounded-md border border-light-outline-variant px-2 py-1.5 font-body text-body-sm"
                      >
                        {[...TIME_SLOTS.morning, ...TIME_SLOTS.afternoon, ...TIME_SLOTS.evening].map(
                          (slot) => (
                            <option key={slot} value={slot}>
                              {slot}
                            </option>
                          ),
                        )}
                      </select>
                    </div>
                    <button
                      type="button"
                      onClick={async () => {
                        const res = await managePublicBooking({
                          bookingId: lookupResult.id,
                          mobile: lookupResult.mobile,
                          action: 'reschedule',
                          date: rescheduleDate,
                          timeSlot: rescheduleSlot,
                        });
                        if (!res.ok) {
                          setLookupMessage(res.error);
                          return;
                        }
                        setLookupMessage(null);
                        setLookupResult(res.booking);
                      }}
                      className="w-full rounded-full border border-royal-magenta py-2 text-royal-magenta font-label text-label-md hover:bg-soft-blush-pink cursor-pointer"
                    >
                      Request Reschedule
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        const res = await managePublicBooking({
                          bookingId: lookupResult.id,
                          mobile: lookupResult.mobile,
                          action: 'cancel',
                        });
                        if (!res.ok) {
                          setLookupMessage(res.error);
                          return;
                        }
                        setLookupMessage(null);
                        setLookupResult(res.booking);
                      }}
                      className="w-full rounded-full border border-light-error py-2 text-light-error font-label text-label-md hover:bg-light-error-container cursor-pointer"
                    >
                      Request Cancellation
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </PublicLayout>
  );
}
